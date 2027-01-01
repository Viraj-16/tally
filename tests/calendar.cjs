const {chromium}=require('playwright')
const assert=require('node:assert/strict')
async function test(){
  const b=await chromium.launch({channel:'chrome'})
  try{
    const p=await b.newPage()
    p.setDefaultTimeout(5000)
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('Tally.html')).href)
    const months=await p.evaluate(()=>{
      const row={symbol:'EX',c:'USD',quantity:10,cad:1000,profile:{kind:'us',yieldRate:6}}
      holdings=[0,1].map(type=>({type,nick:'Sample',fx:1.25,total:1000,date:day(),rows:[row]}))
      return buildCalendar([{nick:'Test',type:1,rows:[
        {...row,symbol:'VEQT',c:'CAD',profile:{kind:'blend',yieldRate:1}},
        {...row,symbol:'VZ'}]}],new Date(2026,11,10),{}).months
    })
    assert.equal(months[1].events[0].date,'2027-01-07')
    assert.ok(Math.abs(months[1].total-7.8563)<1e-6)
    assert.equal(months[2].total,15)
    await p.click('#accounts')
    await p.click('#calendarBtn')
    assert.match(await p.innerText('#body'),/2 unscheduled/)
    await p.click('#timing summary')
    await p.fill('#payDate','2027-01-31')
    await p.selectOption('#interval','1')
    await p.fill('#perUnit','1')
    await p.click('#payForm button')
    assert.equal(await p.locator('#payMonths details').count(),12)
    assert.equal(await p.locator('#payMonths .signal').count(),24)
    assert.match(await p.innerText('#payMonths'),/\$23.13/)
    assert.doesNotMatch(await p.locator('#payMonths').textContent(),/-02-31/)
    await p.click('#timing summary')
    await p.click('#payReset')
    assert.match(await p.innerText('#body'),/2 unscheduled/)
    assert.deepEqual(errors,[])
    console.log('Calendar tests passed')
  }finally{await b.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
