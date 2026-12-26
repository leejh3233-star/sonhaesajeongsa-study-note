// node scripts/qa/authorities.cjs [내려받은 파일 또는 주소] [320 390 1280]
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const data=require('../../src/learn/evidence.json')
const flow=require('../../src/learn/timingFlow.json')
const cases=require('../../src/cases.json')
const laws=require('../../src/laws.json')
const src=process.argv[2]||'http://127.0.0.1:5178/'
const url=/^https?:/.test(src)?src:pathToFileURL(resolve(src)).href
const widths=process.argv.length>3?process.argv.slice(3).map(Number):[320,390,1280]
async function one(browser,track,w){
 const ctx=await browser.newContext({viewport:{width:w,height:864},locale:'ko-KR',colorScheme:w===390?'dark':'light',isMobile:w<700,hasTouch:true,reducedMotion:'reduce',offline:url.startsWith('file:'),serviceWorkers:'block'})
 const p=await ctx.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||url.startsWith('file:')&&/^https?:/.test(r.url()))errors.push(r.method())})
 p.setDefaultTimeout(10200)
 const prefix='sonhae-study:v2:'+track+':'
 await p.addInitScript(({prefix,w})=>{
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem(prefix+'tab','"more"')
  if(w<=320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },{prefix,w})
 const rows=[...cases.map(c=>({key:c.case,track:c.track,date:c.date,url:c.url})),...laws.map(l=>({key:l.title+'|'+l.article,track:l.track,date:l.effective,url:l.url}))].filter(d=>d.track.split('·').includes(track))
 await p.goto(url+'#'+encodeURIComponent(track))
 const all=p.locator('section[aria-label="판례와 법령 공부"]:visible')
 await all.waitFor()
 const list=all.locator('article[data-ref-id]')
 const title=all.getByRole('searchbox')
 const task=p.locator('.sn-reader:visible .sn-time')
 const more=all.getByRole('button',{name:/^더 보기 · /})
 while(await more.count())await more.click()
 assert.equal(await list.count(),rows.length)
 const anchors=await all.evaluate(async(el,{data,rows,flow,w})=>{
  const wait=()=>new Promise(ok=>setTimeout(ok,4))
  const articles=[...el.querySelectorAll('article[data-ref-id]')]
  const check=(v,key)=>{if(!v)throw Error(key)}
  const clean=s=>s.replace(/[\s,]/g,'')
  const seen=[]
  for(const a of articles){
   const key=a.dataset.refId
   const {url,date}=rows.find(r=>r.key===key)
   const [id,,on,,q,right,,why]=data.find(row=>row[1]===key)
   check(!seen.includes(id)&&date===on,key+' 날짜')
   seen.push(id)
   const b=a.querySelector('button[aria-expanded]')
   check(!date||b.textContent.includes(date),key+' 날짜 문구')
   b.click()
   await wait()
   const note=a.querySelector('.sn-reference-note')
   check(note&&note.querySelector('[data-timing]').dataset.timing===id,key+' 연습')
   check(note.querySelector('a')?.getAttribute('href')===url&&url.startsWith('https://'),key+' 원문')
   check(note.querySelector('.sn-listen'),key+' 읽기')
   const exam=note.querySelector('details.sn-ref-example')
   exam.open=true
   for(const s of [q,right,why])check(clean(exam.textContent).includes(clean(s)),key+' 사례 '+s)
   check(exam.querySelectorAll('.sn-cell svg').length===3,key+' 그림')
   check([...exam.querySelectorAll('.sn-cell b')].every((b,i)=>b.textContent===flow[id][i].split(' ').slice(1).join(' ')),key+' 그림 문구')
   for(const e of [el,a,...a.querySelectorAll('button,div,span,p,b,a,h3,summary,svg')]){
    const r=e.getBoundingClientRect()
    if(r.width>1)check(r.left>=-1&&r.right<=w+1&&!(e.clientWidth>8&&e.scrollWidth>e.clientWidth+2),key+' 넘침 '+e.className+' '+r.left+' '+r.right+' '+e.textContent.slice(0,30))
   }
   b.click()
   await wait()
  }
  return seen
 },{data,rows,flow,w})
 for(const kind of ['c','l']){
  const k=anchors.findLastIndex(x=>x[0]===kind)
  if(k<0)continue
  const id=anchors[k]
  const a=list.nth(k)
  const toggler=a.locator('button[aria-expanded]')
  await toggler.click()
  await a.locator('.sn-ref-example summary').click()
  const jump=a.locator('[data-timing]')
  await jump.evaluate(el=>el.scrollIntoView({block:'center'}))
  const at=await jump.evaluate(b=>b.getBoundingClientRect().top)
  if(process.env.TIMING_SHOTS)await p.screenshot({path:process.env.TIMING_SHOTS+'/refs-'+track+'-'+w+'-'+kind+'.png'})
  await jump.click()
  await task.waitFor()
  assert.equal(await task.getAttribute('data-time-id'),id)
  assert.equal(await task.locator('[data-time-result]').count(),0)
  const answer=task.locator('.sn-time-options button').first()
  await answer.click()
  await task.locator('.sn-time-why').waitFor()
  await p.locator('.sn-reader:visible .sn-back button').first().click()
  await jump.waitFor()
  assert.equal(await toggler.getAttribute('aria-expanded'),'true')
  assert.equal(await a.locator('details[open]').count(),1)
  if(process.env.CHECK_POS){
   await p.waitForTimeout(350)
   console.log('check',id,at,await jump.evaluate(el=>[el.getBoundingClientRect().top,history.state?.studyReader,document.querySelector('[data-generated-space-root]').scrollTop]))
  }
  await p.waitForFunction(({at,id})=>[...document.querySelectorAll('.sn-reference-note [data-timing]')].some(el=>el.dataset.timing===id&&Math.abs(at-el.getBoundingClientRect().top)<12),{at,id})
  await toggler.click()
 }
 await title.fill('검색결과가없는단어')
 await all.getByText('일치하는 자료가 없어요.').waitFor()
 await all.getByRole('button',{name:'전체 자료 보기'}).click()
 assert.equal(await title.inputValue(),'')
 const court=rows.find(o=>!o.key.includes('|'))
 if(court){
  await title.fill(court.key.slice(0,4)+' '+court.key.slice(4))
  assert.equal(await list.count(),1)
  assert.equal(await list.getAttribute('data-ref-id'),court.key)
 }
 assert.deepEqual(errors,[])
 console.log('PASS 자료실',track,w,rows.length,'자료 · 그림 · 근거 · 연습 · 검색 · 돌아가기')
 await ctx.close()
 return anchors
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{for(const w of widths){
  const seen=new Set()
  for(const track of ['공통','신체','재물','차량'])for(const id of await one(b,track,w))seen.add(id)
  assert.equal(seen.size,93)
  console.log('PASS',w,'고유 자료',seen.size)
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
