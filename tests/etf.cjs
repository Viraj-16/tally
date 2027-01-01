const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6, x+' differs from '+y)

async function test(){
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    const errors=[],requests=[]
    page.setDefaultTimeout(5000)
    page.on('pageerror',e=>errors.push(e.message))
    page.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())})
    await page.goto(require('node:url').pathToFileURL(require('node:path').resolve('Tally.html')).href)
    const fill=(k,v)=>page.fill('#'+k,String(v))
    await fill('years',1)
    await page.selectOption('#home','q')
    await fill('amount',5000)
    for(const [symbol,us,can,divs,foreign,paid] of [
      ['XEQT',45.51,24,.23478,.43118,.04850],
      ['veqt.to',45.64,30.49,.31986,.50620,.07295]
    ]){
      await fill('asset',symbol)
      const info=await page.innerText('#result .etfReport')
      assert.ok(info.includes(us.toFixed(2)+'%')&&info.includes(can.toFixed(2)+'%'))
      assert.equal(await page.locator('#result .fundTax tbody tr').count(),4)
      await fill('dividend',2)
      await fill('ftc',100)
      const expected=100*paid/(divs+foreign)
      const rows=await page.evaluate(()=>current.c.rows)
      for(const row of rows.slice(0,4))near(row.withheld,expected)
      for(const row of rows.slice(0,3))near(row.used,0)
      near(rows[3].used,expected)
      const tax=100*(divs*.15+foreign*.2965)/(divs+foreign)
      near(rows[3].tax,tax+5000*.04*.15)
      await fill('ftc',0)
      let noCredit=await page.evaluate(()=>current.c.rows)
      for(let j=0;j<3;j++)near(noCredit[j].net,rows[j].net)
      near(rows[3].net-noCredit[3].net,expected)
      const portfolio=await page.evaluate(symbol=>{
        const h={type:3,nick:'Example'},r={symbol,cad:5000,profile:{kind:'blend',yieldRate:2,growth:4,acb:5000}}
        return locationModel([{h,r}],current.s,{...optsDefault,credit:0}).pool[0].units.map(u=>u.drag)
      },symbol)
      near(portfolio[1]*5000,expected)
      near(portfolio[3]*5000,expected+tax)
    }
    await page.setViewportSize({width:375,height:812})
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
    await page.click('#result .btn')
    await page.click('#save button')
    await page.click('[data-act="frozen-0"]')
    assert.match(await page.innerText('#body .etfReport'),/VEQT/)
    await page.click('[data-act="close"]')
    await page.click('#accounts')
    await fill('nick','Example')
    await page.setInputFiles('#holdfile',{name:'fund.csv',mimeType:'text/csv',buffer:Buffer.from('Symbol,Quantity,Market Value,Currency\nXEQT,10,450,CAD\nVEQT.TO,11,660,CAD')})
    await page.click('#upload button')
    await page.click('#commit')
    assert.deepEqual(await page.evaluate(()=>holdings[0].rows.map(x=>x.profile.kind)),['blend','blend'])
    await page.click('#locateBtn')
    assert.equal(await page.evaluate(()=>document.querySelector('#positionForm').checkValidity()),true)
    assert.deepEqual(requests,[])
    assert.deepEqual(errors,[])
    console.log('ETF tests passed')
  }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
