// node scripts/qa/atlas.cjs [주소 또는 단일 파일] [너비] · 의학 이론 도판의 표시 위치와 가림 연습
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:5178/'
const width=+(process.argv[3]||320)
const shots=process.env.ATLAS_SHOTS
const root=(/^https?:/.test(url)?url:pathToFileURL(resolve(url)).href)+'#'+encodeURIComponent('신체')
const key='sonhae-study:v2:신체:'
async function run(browser){
 const ctx=await browser.newContext({viewport:{width,height:1130},locale:'ko-KR',hasTouch:true,offline:root.startsWith('file:'),colorScheme:width===320?'dark':'light',serviceWorkers:'block',reducedMotion:'reduce'})
 const seen=new Set(),errors=[]
 let total=0
 const p=await ctx.newPage()
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||root.startsWith('file:')&&/^http/.test(r.url()))errors.push(r.method())})
 await p.addInitScript(([key,width])=>{
   localStorage.setItem(key+'tab','"learn"')
   localStorage.setItem('sonhae:clock-paused','1')
   if(width===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },[key,width])
 p.setDefaultTimeout(14500)
 const btn=(el,name)=>el.getByRole('button',{name,exact:true})
 await p.goto(root)
 await p.locator('.sn-reader').waitFor()
 for(const id of ['M2','M3','M13','M15','M16','M19','M20','M21','M22','M26','M1','M27','40-4','44-2','46-3','37-1','39-2']){
  console.log('Open',id)
  const first=!id.includes('-')
  await p.evaluate(([k,id])=>localStorage.setItem(k+'book:page',JSON.stringify(id)),[key,first?'read:'+id:'paper:신체-의학이론-'+id])
  await p.reload()
  if(!first)await p.getByRole('button',{name:/답안·해설 보기/}).first().click()
  const box=p.locator('.sn-atlas').first()
  await box.locator('summary').click()
  const board=box.locator('.sn-atlas-figure')
  await board.waitFor({timeout:4000}).catch(async e=>{console.error('details',await box.getAttribute('open',{timeout:250}).catch(()=>null),(await box.innerText().catch(()=>'' )).slice(0,85),errors);throw e})
  const choose=box.getByRole('group',{name:'해부 그림 고르기'}).locator('button')
  for(let i=0;i<Math.max(1,await choose.count());i++){
   if(i)await choose.nth(i).click()
   const n=await board.getAttribute('data-plate')
   if(!first){
    assert.equal(n,({'40-4':'219','44-2':'355','46-3':'219','37-1':'0','39-2':'0'})[id])
    break
   }
   const title=(await board.locator('figcaption').innerText()).split(' · ')[0]
   const tag=n+'-'+title
   if(seen.has(tag))continue
   const marks=board.locator('.sn-marks button')
   const names=await marks.evaluateAll(l=>l.map(b=>b.getAttribute('aria-label').split(' · ')[1]))
   const N=names.length
   assert.ok(N>1&&new Set(names).size===N)
   const signal=board.locator('.sn-signal')
   const svg=board.locator('svg.sn-plate-focus')
   const taps=svg.locator('.sn-atlas-taps')
   await taps.waitFor()
   const spots=await svg.locator('circle[fill="#1762be"]').evaluateAll(a=>a.map(c=>[c.cx.baseVal.value,c.cy.baseVal.value]))
   assert.equal(spots.length,N-1)
   for(let i=0;i<spots.length;i++){
     await taps.evaluate((el,[x,y])=>{
       const rect=el.getBoundingClientRect()
       el.dispatchEvent(new MouseEvent('click',{bubbles:true,clientX:rect.x+rect.width*x/340,clientY:rect.y+rect.height*y/el.height.baseVal.value}))
     },spots[i])
     await marks.nth(i+1).evaluate(b=>b.getBoundingClientRect())
     assert.equal(await marks.nth(i+1).getAttribute('aria-pressed'),'true',n+' 선택 '+names[i+1])
   }
   const natural=await svg.evaluate(async el=>{
     const node=el.querySelector('image'),img=new Image()
     img.src=node.href.baseVal
     await img.decode()
     return img.naturalWidth>100&&Math.abs(img.naturalWidth/img.naturalHeight-node.width.baseVal.value/node.height.baseVal.value)<.001
   })
   assert(natural,'판 크기 '+n)
   const fit=async()=>{
     const ok=await board.evaluate(el=>[el,document.querySelector('main'),...el.querySelectorAll('button,div,p,summary,b,a,svg')].filter(n=>n.clientWidth>1).every(n=>n.scrollWidth<=n.clientWidth+2))
     assert(ok,'도판 너비 '+n)
   }
   await btn(board,'가리고 말하기').click()
   for(let t=0;t<N;t++){
    await marks.nth(t).evaluate(b=>b.click())
    assert.equal(await marks.nth(t).getAttribute('aria-pressed'),'true')
    assert(!((await signal.innerText()).includes(names[t])),n+' '+names[t])
    assert.equal(await board.locator('.sn-marks button[aria-label*=" · "]').count(),0)
    await fit()
    await btn(board,'이름과 설명 확인').evaluate(b=>b.click())
    assert((await signal.innerText()).includes(names[t]),n+' '+names[t])
    await fit()
    if(shots&&process.env.ATLAS_STEPS)await svg.screenshot({path:resolve(shots,'atlas'+tag+'-'+t+'.png')})
    total++
   }
   await btn(board,'이름 켜기').click()
   await btn(board,'처음으로 ↺').click()
   assert((await signal.innerText()).includes(names[0]))
   await btn(board,'위치 확대').click()
   assert.equal(await taps.count(),0)
   await fit()
   await btn(board,'전체 보기').click()
   if(shots){
    await board.evaluate(e=>e.scrollIntoView({block:'center'}))
    await p.waitForTimeout(310)
    await board.screenshot({path:resolve(shots,'atlas-'+width+'-'+tag+'.png')})
   }
   seen.add(tag)
   console.log('OK',id,n,N)
  }
 }
 assert.deepEqual(errors,[])
 assert.equal(seen.size,22)
 assert.equal(new Set([...seen].map(x=>x.split('-')[0])).size,18)
 console.log('PASS',width+'px',seen.size,'개 도판',total,'개 표시·가림·읽기·확인')
 await ctx.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{await run(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
