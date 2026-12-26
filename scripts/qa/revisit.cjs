// node scripts/qa/revisit.cjs [단일 파일 또는 주소] [화면 너비...]
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const src=process.argv[2]||'http://127.0.0.1:5178/'
const url=/^https?:/.test(src)?src:pathToFileURL(resolve(src)).href
const widths=process.argv.length>3?process.argv.slice(3).map(Number):[320,390,1280]
const shots=process.env.REVISIT_SHOTS
const expected={
 공통:{B8:[0,1,1]},
 신체:{A8:[0,1],W5c:[0,1]},
 재물:{S37:[0,1],S39:[1],F21:[1,2,0,1]},
 차량:{V4:[0,1,0,1,0,1,0,1],V6:[2,0,1,1,1,0,0,1,0]}
}
async function check(browser,track,w){
 const ctx=await browser.newContext({locale:'ko-KR',viewport:{width:w,height:920},colorScheme:w===390?'dark':'light',reducedMotion:'reduce',serviceWorkers:'block',offline:url.startsWith('file:')})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(13000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||url.startsWith('file:')&&/^https?:/.test(r.url()))errors.push(r.method())})
 const prefix='sonhae-study:v2:'+track+':'
 const keep=({공통:'B2',신체:'M3',차량:'E1',재물:'K2'})[track]
 const left=Object.entries(expected[track]).flatMap(([id,key])=>key.map((right,i)=>({id,right,i})))
 const marks=Object.fromEntries(Object.entries(expected[track]).map(([id,key])=>[id,'2'.repeat(key.length)]))
 await p.addInitScript(({prefix,keep,marks,w})=>{
  if(sessionStorage.getItem('seeded'))return
  sessionStorage.setItem('seeded','yes')
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem(prefix+'tab','"today"')
  if(w===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  localStorage.setItem(prefix+'book:last',JSON.stringify(keep))
  localStorage.setItem(prefix+'book:route:'+keep[0],JSON.stringify('read:'+keep))
  for(const [id,v] of Object.entries(marks))localStorage.setItem(prefix+'book:condition:'+id,JSON.stringify(v))
 },{prefix,keep,marks,w})
 const get=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefix+'book:'+k)
 const home=p.locator('.sn-front button.sn-missed:visible')
 const capture=async k=>{if(shots)await p.screenshot({path:shots+'/review-'+track+'-'+w+'-'+k+'.png'})}
 const fit=async el=>{
  const bad=await el.evaluate((root,w)=>[root,...root.querySelectorAll('button,p,strong,.sn-signal,svg,small,summary')].filter(el=>{
   const b=el.getBoundingClientRect()
   return b.width>0&&(b.left<-.9||b.right>w+1||el.clientWidth>8&&el.scrollWidth>el.clientWidth+2)
  }).map(e=>[e.className?.baseVal||e.className,e.textContent.slice(0,42)]),w)
  assert.deepEqual(bad,[])
 }
 await p.goto(url+'#'+encodeURIComponent(track))
 await home.waitFor()
 assert.match(await home.innerText(),new RegExp(left.length+'개'))
 await fit(home)
 await home.scrollIntoViewIfNeeded()
 await capture('home')
 await home.click()
 const root=p.locator('.sn-return:visible')
 await root.waitFor()
 for(const [n,{id,right,i}] of left.entries()){
  const pane=root.locator('[data-retry="'+id+'"][data-index="'+i+'"]')
  const group=pane.locator(id==='B8'?'[aria-label="보고서를 내는 상대방"]':id==='W5c'?'.sn-limit-check .sn-switch':id.startsWith('V')?'.sn-ride-panel>.sn-switch':'.sn-machine-test>.sn-switch')
  await group.waitFor()
  assert.equal(await group.locator('button[aria-pressed=true]').count(),0,'답안 노출 '+id)
  await fit(pane)
  if(id==='W5c'){
   assert(!(await pane.innerText()).includes('18일부터 가입'))
   assert((await pane.innerText()).includes('갱신일 · 6월 '+(17+i)+'일'))
  }
  if(n===left.length-1)assert.equal(await root.locator(':scope>.sn-primary').count(),0)
  if(i===0){
   await capture(id)
   await group.getByRole('button').nth((right+1)%2).click()
   assert.match(await pane.innerText(),/틀렸어요/)
   assert.equal((await get('condition:'+id))[i],'2')
   await fit(pane)
   if(n===0){
    await p.goBack()
    await home.waitFor()
    await home.click()
    await group.waitFor()
    assert.equal(await group.locator('button[aria-pressed=true]').count(),0)
   }
  }
  await group.getByRole('button').nth(right).click()
  assert.match(await pane.innerText(),/맞아요/)
  assert.equal((await get('condition:'+id))[i],'1')
  assert.equal(await get('last'),keep)
  assert.equal(await get('route:'+keep[0]),'read:'+keep)
  await fit(pane)
  if(!i)await capture(id+'-result')
  if(n===0){
   await p.reload()
  }else{
   const main=root.locator(':scope>.sn-primary')
   assert.match(await main.innerText(),n===left.length-1?/복습 완료/:/다음 조건/)
   await main.click()
  }
 }
 await p.locator('.sn-front:visible').waitFor()
 assert.equal(await home.count(),0)
 for(const [id,row] of Object.entries(marks))assert.equal(await get('condition:'+id),'1'.repeat(row.length))
 assert.deepEqual(errors,[])
 console.log('PASS 조건 복습',track,w,left.length,'개 가리기·판정·새로고침·목차 위치·뒤로 가기')
 await ctx.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{for(const w of widths)for(const track of Object.keys(expected))await check(b,track,w)}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
