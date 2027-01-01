const {chromium}=require('playwright'),assert=require('node:assert/strict');(async()=>{let b=await chromium.launch({channel:'chrome',headless:true});try{let p=await b.newPage();let errors=[];p.on('pageerror',e=>{console.log(e);errors.push(e)});p.on('console',m=>{if(m.type()==='error')console.log(m.text())});p.setDefaultTimeout(7000);await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('Tally.html')).href)
let click=s=>p.click(s),fill=(s,v)=>p.fill('#'+s,String(v)),select=(s,v)=>p.selectOption('#'+s,v),txt=s=>p.innerText(s),csv=(s,v)=>p.setInputFiles('#'+s,{name:'test.csv',mimeType:'text/csv',buffer:Buffer.from(v)})
console.log(await txt('#result'))
await click('#locationNav');await click('#demoBtn');console.log((await txt('#locationResult')).slice(0,1200))
await click('#demoBtn');await click('#importBtn')
for(let [t,n] of [[0,'TFSA'],[1,'RRSP'],[3,'Taxable']]){
await fill('nick',n);await select('atype',String(t));await p.setInputFiles('#holdfile',n+'-example.csv');await click('#upload button');await click('#commit')}
await p.evaluate(()=>{
  window.locationRenders=0
  const original=locationPage
  locationPage=(...args)=>{window.locationRenders++;return original(...args)}
  window.accountsClosed=new Promise(resolve=>document.getElementById('modal').addEventListener('close',()=>resolve(true),{once:true}))
})
await click('#locateBtn')
await p.evaluate(()=>window.accountsClosed)
assert.equal(await p.evaluate(()=>window.locationRenders),1)
console.log((await txt('#locationResult')).slice(0,1100))
let result=await p.evaluate(()=>{
let rows=holdings.flatMap(h=>h.rows.map(r=>({h,r}))),s=current.s
function calc(rows,o=locationOpts){let m=locationModel(rows,s,o);return [m.net,m.annual,m.tax,m.fees,m.gain,m.chosen.length,m.pool.map(a=>a.left),m.excluded]}
let a=calc(rows),b=calc(rows,{...locationOpts,fee:10000}),c=calc([rows[0],rows[2]]),d=calc([rows[1],rows[3]])
return {a,b,c,d}})
console.log(result)
assert.equal(result.b[5],0);assert.ok(Math.abs(result.c[1]-60)<1e-5);assert.ok(Math.abs(result.d[2]-74.125)<.001);assert.ok(Math.abs(result.a[4]-500)<.001)
let acb=p.locator('[data-field=acb]');await acb.fill('');await click('#positionForm button');assert.match(await txt('#locationResult'),/missing ACB/)
await acb.fill('11000');await click('#positionForm button');assert.match(await txt('#locationResult'),/superficial loss/)
await acb.fill('9000');await click('#positionForm button');await click('#status');let pass='sample-test-phrase-12345';await fill('pass',pass);await fill('again',pass);await click('#secure button');await p.waitForSelector('#modal',{state:'hidden'});await p.reload();await click('#status');await fill('pass',pass);await click('#secure button');await p.waitForSelector('#modal',{state:'hidden'});await click('#locationNav');assert.equal(await acb.inputValue(),'9000')
await p.setViewportSize({width:375,height:800});console.log('mobile width',await p.evaluate(()=>document.body.scrollWidth));assert.equal(errors.length,0);console.log('ALL PASS')}finally{await b.close()}})()
