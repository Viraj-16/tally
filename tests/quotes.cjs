const assert = require('node:assert/strict')
const {chromium} = require('playwright')
const {once} = require('node:events')
const {createServer,parseQuote} = require('../quotes.cjs')
const fs = require('node:fs')
const path = require('node:path')
const now = Math.floor(Date.now()/1000)
const day = 86400

function sample(symbol) {
  const fx = symbol === 'CAD=X'
  const ca = symbol.endsWith('.TO')
  const meta = {symbol, regularMarketTime:now, regularMarketPrice:fx?1.4:100,
    instrumentType:fx?'CURRENCY':ca?'ETF':'EQUITY',currency:ca||fx?'CAD':'USD',
    longName:'Example <b>Security</b>'}
  return {chart:{result:[{meta,timestamp:[now-400*day],
    events:{dividends:{old:{amount:3,date:now-370*day},recent:{amount:2,date:now-day}}}}]}}
}

async function test(){
  assert.equal(parseQuote('AAPL',sample('AAPL')).yieldPct,2)
  assert.throws(()=>parseQuote('MSFT',sample('AAPL')))
  assert.throws(()=>parseQuote('AAPL',sample('AAPL'),now+8*day))
  let incomplete=sample('AAPL')
  incomplete.chart.result[0].timestamp=[now-2*day]
  assert.equal(parseQuote('AAPL',incomplete).yieldPct,null)
  const seen=[]
  const server=createServer(async symbol=>{
    seen.push(symbol)
    if(symbol==='MISSING')throw Error('missing')
    return parseQuote(symbol,sample(symbol))
  }).listen(0,'127.0.0.1')
  await once(server,'listening')
  const port=server.address().port
  const temp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'tally-quote-'))
  let browser
  try{
    const url='http://127.0.0.1:'+port+'/quote'
    const request=(origin,body)=>fetch(url,{method:'POST',headers:{origin,'Content-Type':'application/json','X-Tally-Quote':'1'},body:JSON.stringify(body)})
    assert.equal((await request('https://example.com',{symbol:'AAPL'})).status,403)
    assert.equal((await request('null',{symbol:'AAPL',quantity:1})).status,400)
    assert.equal((await request('null',{symbol:'not a ticker'})).status,400)
    const file=path.join(temp,'Tally.html')
    const html=fs.readFileSync('Tally.html','utf8').replaceAll('127.0.0.1:18742','127.0.0.1:'+port)
    const hash=require('node:crypto').createHash('sha256').update(html.split('<script>')[1].split('</script>')[0]).digest('base64')
    fs.writeFileSync(file,html.replace(/script-src 'sha256-[^']+'/, "script-src 'sha256-"+hash+"'"))
    browser=await chromium.launch({channel:'chrome'})
    const p=await browser.newPage()
    p.setDefaultTimeout(8000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e))
    await p.goto(require('node:url').pathToFileURL(file).href)
    await p.fill('#asset','aapl')
    assert.deepEqual(seen,[])
    await p.press('#asset','Enter')
    await p.waitForSelector('#quoteCard .note')
    assert.equal(await p.inputValue('#origin'),'direct')
    assert.equal(await p.inputValue('#dividend'),'2')
    assert.equal(await p.locator('#quoteCard b b').count(),0)
    await p.fill('#asset','XEQT')
    await p.click('#quoteBtn')
    await p.waitForSelector('#quoteCard .note')
    assert.equal(await p.inputValue('#origin'),'blend')
    assert.equal(await p.inputValue('#dividend'),'0.666')
    assert.match(await p.innerText('#result'),/Foreign withholding by account/)
    await p.fill('#asset','ZEQT')
    await p.click('#quoteBtn')
    await p.waitForSelector('#quoteCard button')
    assert.match(await p.innerText('#result'),/Review/)
    await p.fill('#asset','RY')
    await p.press('#asset','Enter')
    assert.match(await p.innerText('#quoteCard'),/explicitly/)
    await p.click('#accounts')
    await p.fill('#nick','Sample')
    await p.check('#online')
    async function preview(rows){
      await p.setInputFiles('#holdfile',{name:'fictional.csv',mimeType:'text/csv',buffer:Buffer.from('Ticker,Qty\n'+rows)})
      await p.click('#upload button')
    }
    await preview('MISSING,10')
    await p.getByText(/No recent quote/).waitFor()
    assert.equal(await p.locator('#commit').count(),0)
    await preview('AAPL,2\nVFV,3\nXEQT,1')
    await p.waitForSelector('#commit')
    assert.match(await p.innerText('#preview'),/680 CAD/)
    await p.click('#commit')
    const snapshot=await p.evaluate(()=>holdings[0])
    assert.equal(snapshot.total,680)
    assert.equal(snapshot.rows[1].profile.kind,'fund')
    assert.equal(snapshot.rows[1].profile.yieldRate,2.35)
    assert.equal(snapshot.rows[2].profile.kind,'blend')
    assert.deepEqual(seen.sort(),['AAPL','CAD=X','MISSING','VFV.TO','XEQT.TO','ZEQT.TO'])
    assert.deepEqual(errors,[])
    console.log('Ticker tests passed')
  }finally{
    if(browser)await browser.close()
    server.close()
    fs.rmSync(temp,{recursive:true,force:true})
  }
}
test().catch(err=>{console.error(err);process.exitCode=1})
