const {chromium}=require('playwright'),assert=require('node:assert/strict');(async()=>{let b=await chromium.launch({channel:'chrome',headless:true});try{let p=await b.newPage();let errors=[];p.on('pageerror',e=>{console.log(e);errors.push(e)});p.on('console',m=>{if(m.type()==='error')console.log(m.text())});p.setDefaultTimeout(7000);await p.goto(require('node:url').pathToFileURL(require('node:path').resolve('Tally.html')).href)
let click=s=>p.click(s),fill=(s,v)=>p.fill('#'+s,String(v)),select=(s,v)=>p.selectOption('#'+s,v),txt=s=>p.innerText(s),csv=(s,v)=>p.setInputFiles('#'+s,{name:'test.csv',mimeType:'text/csv',buffer:Buffer.from(v)})
console.log(await txt('#result'))
await click('#locationNav');await click('#demoBtn');console.log((await txt('#locationResult')).slice(0,1200))
await click('#demoBtn');await click('#importBtn')
for(let [t,n] of [[0,'TFSA'],[1,'RRSP'],[3,'Taxable']]){
await fill('nick',n);await select('atype',String(t));await p.setInputFiles('#holdfile',n+'-example.csv');await click('#upload button');await click('#commit')}
await click('#locateBtn')
await click('#buyMode')
console.log((await txt('#flowReport')).slice(0,1600))
let field=k=>p.locator('#flowInputs [data-field='+k+']')
await field('deposit').fill('1500');await field('newTF').fill('7500');await field('newRR').fill('5000');await click('#flowInputs button.btn')
console.log((await txt('#flowReport')).slice(0,1650))
await click('#flowNext');assert.equal(await p.inputValue('#flowMonth'),'1');await select('flowMonth','119');assert.equal(await p.isDisabled('#flowNext'),true)
console.log(await p.evaluate(()=>{
let rows=holdings.flatMap(h=>h.rows.map(r=>({h,r}))),s=current.s,o=locationOpts,m=locationModel(rows,s,o)
let b=o.monthly
let summary=[]
for(let test of [b,{...b,deposit:500},{...b,deposit:453.29,newTF:0,newRR:0,overflow:'cash'},{...b,deposit:1999.99,newTF:0,newRR:0,overflow:'taxable'},{...b,deposit:0.01}]){
let z=monthlyModel(m,s,o,test),spent=0
for(let q of z.projection){
spent+=q.buys.reduce((a,x)=>a+x.c,0)
if(spent+q.reserve!==Math.round(test.deposit*100)*q.month||q.room.some(n=>n<0)||!Number.isFinite(q.score)||q.score>100.001||q.score<0)throw Error('budget or room error')
}
summary.push([test.deposit,z.hit,z.end.wealth,z.end.delta,z.reserve,z.peak])}
return summary}))
await p.setViewportSize({width:375,height:800});console.log('mobile',await p.evaluate(()=>document.body.scrollWidth))
await click('#sellMode');await click('#buyMode');assert.equal(await field('deposit').inputValue(),'1500')
await click('#status');let pass='sample-test-phrase-12345';await fill('pass',pass);await fill('again',pass);await click('#secure button');await p.waitForSelector('#modal',{state:'hidden'});await p.reload();await click('#status');await fill('pass',pass);await click('#secure button');await p.waitForSelector('#modal',{state:'hidden'});await click('#locationNav');await click('#buyMode');assert.equal(await field('deposit').inputValue(),'1500');assert.equal(errors.length,0);console.log('ALL PASS')}finally{await b.close()}})()
