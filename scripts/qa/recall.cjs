// node scripts/qa/recall.cjs work/StudyNote-2.6.0.html full
// 말하기 질문 순서와 회차를 원자료에서 다시 세고, 단독 연습 화면으로 이동해 대조한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const url=pathToFileURL(resolve(process.argv[2])).href,all=process.argv[3]==='full'
const tracks={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
const notes=require('../../src/learn/worked.json')
const hearings=require('../../src/learn/recite.json')
function expected(parts){
 const rows=Object.entries(notes).filter(([,r])=>parts.includes(r[0][0]))
 const set=[]
 const add=(key,unit,question,answer,cases,topic)=>{
  const times=[...new Set(cases.map(([id])=>Number(/^\d/.test(id)?id.split('-')[0]:id.split('-').at(-2))))].sort((a,b)=>a-b)
  set.push({key,unit,question,answer,times,top:topic&&(times.length>=7||times.filter(n=>n>=45).length>=3),topic,count:cases.length})
 }
 for(const part of parts)for(const [id,u] of Object.entries(require('../../src/learn/'+part+'.json'))){
  add(id,id,u[7],u[8],rows.filter(([,r])=>r[0]===id),false)
 }
 for(const [id,[title,anchor,question,answer]] of Object.entries(hearings)){
  const unit=notes[anchor][0]
  if(parts.includes(unit[0]))add(id,unit,question,answer,rows.filter(([,r])=>r[0][0]===unit[0]&&r[8]===title),true)
 }
 return set
}
async function run(b,track,parts){
 const rows=expected(parts)
 const ctx=await b.newContext({offline:true,serviceWorkers:'block',locale:'ko-KR',viewport:{width:320,height:810},colorScheme:'dark',reducedMotion:'reduce'})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(24000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url())||r.method()!=='GET')errors.push(r.url().slice(0,58))})
 await p.addInitScript(()=>{
  localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  localStorage.setItem('sonhae:clock-paused','1')
 })
 await p.goto(url+'#'+encodeURIComponent(track))
 await p.locator('.sn-pocket-banner .sn-choose').first().click()
 const shelf=p.locator('.sn-pick-list'),menu=shelf.locator('[aria-label="말하기 순서"]')
 await shelf.waitFor()
 const pick=label=>menu.getByRole('button',{name:label,exact:true}).click()
 const select=shelf.locator('[aria-label="말하기 과목"]')
 const count=async n=>assert.equal(await p.locator('.sn-pick-list + section h3').innerText(),n+'개의 질문')
 await count(rows.length)
 for(const part of parts){
  await select.selectOption(part)
  const topic=rows.filter(r=>r.topic&&r.unit.startsWith(part))
  await pick('필수 반복')
  const top=topic.filter(r=>r.top).length
  await count(top)
  if(top===0)await shelf.getByText(/기준을 채운 세부 쟁점이 없어요/).waitFor()
  await pick('과목별 최다')
  const max=Math.max(...topic.map(v=>v.times.length))
  await count(topic.filter(v=>v.times.length===max).length)
  await pick('단원 연습')
  await count(rows.filter(r=>!r.topic&&r.unit.startsWith(part)).length)
  await pick('막힌 곳')
  await count(0)
  await pick('복습할 때')
  await count(0)
  await pick('처음 보는 것')
  await count(rows.filter(r=>r.unit.startsWith(part)).length)
 }
 await select.selectOption('')
 await pick('추천')
 await count(rows.length)
 const search=shelf.getByRole('searchbox')
 await search.fill('빈칸없는검색결과999999')
 await count(0)
 await search.clear()
 await count(rows.length)
 const list=all?rows:parts.split('').flatMap(k=>[rows.find(r=>r.topic&&r.unit[0]===k),rows.findLast(r=>!r.topic&&r.unit[0]===k)])
 let total=0
 for(let i=0;i<list.length;i+=24){
  total+=await p.evaluate(async({batch,track})=>{
   const frame=()=>new Promise(r=>requestAnimationFrame(r))
   const clean=s=>s.replace(/[\s,\[\]\u200b]/g,'')
   for(const {key,question,answer,times,count,topic} of batch){
    function check(v,msg){if(!v)throw Error(key+' '+msg)}
    window.dispatchEvent(new PopStateEvent('popstate',{state:{studyReader:{track,tab:'learn',page:'say:'+key,y:0}}}))
    const find=()=>document.querySelector('.sn-turn[data-point="'+key+'"]')
    for(let j=0;j<20&&!find();j++)await frame()
    const el=find()
    check(el,'질문 이동')
    const $=s=>el.querySelector(s),all=s=>[...el.querySelectorAll(s)]
    const text=()=>el.innerText
    const replies='[aria-label="외울 핵심 문장"]'
    check(!$(replies)&&clean($('h2').innerText)===clean(question),'먼저 답 가리기')
    const click=async label=>{
     const e=all('button').find(x=>x.textContent===label);check(e,label)
     e.click();await frame()
    }
    await click('답 확인하기')
    check($(replies)&&clean($(replies).innerText).includes(clean(answer)),'핵심 문장')
    if(topic)check($(replies+' mark'),'중요어 강조')
    check(!/undefined|NaN|초등학생/.test(text()),'표현')
    const details=$('.sn-timeline').closest('details')
    details.open=true
    await frame()
    check(all('.sn-timeline i').length===13&&times.join()===all('.sn-timeline .in').map(t=>t.textContent).join(),'회차')
    check(details.querySelectorAll('button.sn-entry').length===count,'기출 수')
    const wide=[el,...all('div,p,h2,b,button,summary,small,select')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2)
    check(!wide.length,'넘침 '+wide.map(e=>e.className+' '+e.textContent.slice(0,18)))
    check($('.sn-voice-actions button')&&text().includes('가리고 다시 말하기'),'말하기 이동')
    if(key===batch[0].key){await click('가리고 다시 말하기');check(!$(replies),'다시 가리기')}
   }
   return batch.length
  },{batch:list.slice(i,i+24),track})
  if(total%120===0)console.log('OK',track,total)
 }
 assert.deepEqual(errors,[])
 console.log('PASS',track,rows.filter(r=>r.topic).length,'쟁점',rows.filter(r=>r.top).length,'필수 반복 · 화면',total)
 await ctx.close()
 return total
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 let total=0
 try{for(const [name,parts]of Object.entries(tracks))total+=await run(b,name,parts)}
 finally{await b.close()}
 assert.equal(total,all?1562:24)
 console.log('PASS 오프라인 320px 최대 글자 · 질문 / 핵심 답 / 출제 회차',total)
})().catch(e=>{console.error(e);process.exitCode=1})
