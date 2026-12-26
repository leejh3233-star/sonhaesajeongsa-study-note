// node scripts/qa/pdf-guide.cjs PDF폴더 공부노트.html [320] [full|2026|...]
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const regions=require('../../src/examRegions.json')
const records=require('../../src/papers.json')
const items=require('../../src/learn/worked.json')
const w=Number(process.argv[4])||320
const scope=process.argv[5]||'2026'
const sheets=resolve(process.argv[2]||'work/sheets')
const href=pathToFileURL(resolve(process.argv[3])).href
const tag=process.env.PDF_SHOTS
const targets=new Map()
const seen=new Set()
const multiple=new Set(),common=new Set()
let scanned=0,pages=0,visits=0
for(const [key,sheet] of Object.entries(regions)){
 if(scope!=='full'&&!scope.split(',').some(s=>key.endsWith(s)))continue
 const [stage,subject,year]=key.split('-')
 const track=stage==='1'?'공통':records.find(r=>r.year===+year&&r.subject===subject).track
 const ids=sheet.items.map((_,i)=>(stage==='1'?'':track+'-')+(stage==='1'?(year-1977)+'-'+subject:subject+'-'+(year-1977))+'-'+(i+1))
 assert(ids.every(id=>items[id]),key)
 const file=resolve(sheets,key+'.pdf')
 assert.equal(createHash('sha256').update(fs.readFileSync(file)).digest('hex'),sheet.sha,key)
 const counts=new Map()
 for(const area of sheet.items)for(const rect of new Set(area.map(a=>a.join())))counts.set(rect,(counts.get(rect)??0)+1)
 const groups=sheet.items.map((areas,i)=>{
  const own=new Set(areas.filter(a=>counts.get(a.join())===1).map(a=>a[0]))
  return {number:i+1,id:ids[i],own,partial:own.size>1,shared:areas.some(a=>counts.get(a.join())>1),steps:items[ids[i]][5],isFirst:stage==='1'}
 })
 const tasks=Array.from({length:sheet.pages},(_,i)=>groups.filter(g=>g.own.has(i+1)).map(({own,...r})=>r))
 const list=targets.get(track)||[]
 list.push({file,key,tasks})
 targets.set(track,list)
}
const click=(p,name)=>p.getByRole('button',{name,exact:true}).click()
async function check(browser,track,list){
 const ctx=await browser.newContext({viewport:{width:w,height:865},locale:'ko-KR',isMobile:w<660,hasTouch:true,reducedMotion:'reduce',offline:true,serviceWorkers:'block',colorScheme:w===390?'dark':'light'})
 const p=await ctx.newPage()
 const errors=[]
 p.on('request',r=>{if(/^https?:/.test(r.url())||r.method()!=='GET')errors.push(r.method())})
 p.on('pageerror',e=>errors.push(e.message.slice(0,179)))
 p.setDefaultTimeout(18000)
 await ctx.addInitScript(({w})=>{
  localStorage.setItem('sonhae:clock-paused','1')
  if(w===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  window.voice=[]
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   getVoices:()=>[{lang:'ko-KR',localService:true}],speak(u){window.voice.push(u.text);u.onstart?.();setTimeout(()=>u.onend?.(),4)},cancel(){}
  }})
 },{w})
 await p.goto(href+'#'+encodeURIComponent(track))
 await click(p,'더보기')
 await p.getByRole('button',{name:/문장 · 사진 풀기/}).click()
 await click(p,'사진 · PDF 열기')
 const input=p.getByLabel('공부할 PDF 선택')
 const fold=p.locator('.sn-pdf-answers')
 const current=fold.locator('[data-pdf-question]')
 let sample=false,other=false
 for(const {key,file,tasks} of list){
  await input.setInputFiles(file)
  for(const [j,expected]of tasks.entries()){
   const mark=key+' '+(j+1)+'쪽'
   if(j)await click(p,'다음 쪽')
   await p.getByAltText((j+1)+'쪽 미리보기',{exact:true}).waitFor()
   assert.equal(await fold.count(),Number(!!expected.length),mark+' 연결')
   pages++
   if(!expected.length)continue
   assert(!await fold.evaluate(el=>el.open),mark+' 새 쪽 해설 미리 노출')
   await fold.locator(':scope>summary').click()
   await current.waitFor()
   assert.equal(await current.getAttribute('data-pdf-question'),expected[0].id)
   if(!sample){
    const voice=current.getByRole('button',{name:'세 칸과 풀이 듣기'})
    await voice.click()
    await p.waitForFunction(()=>window.voice.length>=4)
    assert((await p.evaluate(()=>window.voice[0])).includes('그림'))
    if(await current.locator('.sn-listen[aria-pressed=true]').count())await current.locator('.sn-listen[aria-pressed=true]').click()
    if(tag){
     await fold.locator(':scope>summary').evaluate(e=>e.scrollIntoView({block:'start'}))
     await p.screenshot({path:tag+'/pdf-guide-'+w+'-'+track+'.png'})
    }
    if(track!=='공통'){
     const d=current.locator('.sn-demand')
     await d.locator(':scope>summary').click()
     await d.locator('.sn-focus-start').click()
     await click(d,'예시 답안 보기')
     await d.locator('.sn-part-answer').waitFor()
     await d.locator(':scope>summary').click()
    }
    if(expected.length>1){
     await click(fold,'다음 문제 ›')
     assert.equal(await current.getAttribute('data-pdf-question'),expected[1].id)
     await click(fold,'‹ 이전 문제')
    }
    await click(fold,'해설 접고 시험지 보기')
    await current.waitFor({state:'detached'})
    await fold.locator(':scope>summary').click()
    await current.waitFor()
    sample=true
   }
   const result=await fold.evaluate(async(el,{expected,mark,w})=>{
    const $=(q,r=el)=>r.querySelector(q)
    const $$=(q,r=el)=>[...r.querySelectorAll(q)]
    const wait=()=>new Promise(ok=>setTimeout(ok,4))
    const check=(v,why)=>{if(!v)throw Error(mark+' '+why)}
    const options=$$('[role=group].sn-pdf-tabs button')
    check(options.length===(expected.length===1?0:expected.length),'문항 선택 수')
    for(const [i,x]of expected.entries()){
     const {id,number,isFirst,partial,shared,steps}=x
     if(options[i]){
      check(options[i].innerText===number+'번','버튼 번호')
      options[i].click()
      await wait()
      check(options[i].getAttribute('aria-pressed')==='true','선택 표시')
     }
     const node=$('[data-pdf-question]')
     check(node.dataset.pdfQuestion===id&&$$('[data-pdf-question]').length===1,'한 번호만 표시 '+id)
     check($('h4',node).textContent.startsWith(number+'번 · '),id+' 제목')
     check(node.textContent.includes('걸쳐 있어요')===partial,id+' 여러 쪽')
     check(!!$$('.sn-pdf-common',node).find(d=>d.textContent.includes('공통 자료는'))===shared,id+' 공통자료 쪽')
     check($$('.sn-cell svg',node).length===steps.split('>').length,id+' 그림')
     check(isFirst?!!$('.sn-compare,.answerText',node):!!$('.sn-demand',node)&&$$('.answerText',node).length>=2,id+' 기본 풀이')
     if(!isFirst)check($('.sn-retry',node)?.textContent.includes('틀리거나 부족해요')&&$('.sn-why',node)&&$('.sn-right',node),id+' 오답·누락·교정')
     check(!$('.sn-pdf-other',node),id+' 내 과정')
     check(!/NaN|undefined|이렇게 바꿔 내요/.test(node.textContent),id+' 미완성')
     for(const d of $$(':scope>details,.sn-compare>details',node))d.open=true
     check($$('a',node).length>0&&$$('a',node).every(a=>a.href.startsWith('https://')),id+' 근거')
     check(document.documentElement.scrollWidth<=w+1,'화면 너비')
     for(const n of [el,...$$('button,p,div,b,span,summary,svg,h4,a')]){
      const r=n.getBoundingClientRect()
      if(r.width<=1)continue
      const bad=r.left<-.9||r.right>w+1||n.clientWidth>8&&n.scrollWidth>n.clientWidth+2&&!n.classList.contains('sn-cell')
      if(bad)throw Error(mark+' '+id+' 가로 넘침 '+n.className+' '+r.left+' '+r.right+' '+n.scrollWidth+'/'+n.clientWidth+' '+n.textContent.slice(0,33))
     }
    }
    return true
   },{expected,mark,w})
   assert(result)
   for(const item of expected){seen.add(item.id);visits++;if(item.partial)multiple.add(item.id);if(item.shared)common.add(item.id)}
   if(!other){
    const jump=current.locator('.sn-entry')
    const id=await current.getAttribute('data-pdf-question')
    await jump.click()
    await p.locator('.sn-reader:visible .sn-back button').first().click()
    await jump.waitFor()
    assert.equal(await current.getAttribute('data-pdf-question'),id)
    other=true
   }
  }
  await click(p,'PDF 닫기')
  assert.equal(await fold.count(),0)
  assert.deepEqual(errors,[])
  scanned++
  if(scanned%12===0)console.log('CHECK',scanned,pages,seen.size,visits)
 }
 // 과정을 바꾸지 않아도 다른 과정의 원본을 읽을 수 있어야 한다. 현재 과정에 엉뚱한 항목을 저장하지 않는다.
 const alt=track==='공통'?'신체':'공통'
 const different=targets.get(alt)[0]
 await input.setInputFiles(different.file)
 await p.getByAltText('1쪽 미리보기',{exact:true}).waitFor()
 await fold.locator(':scope>summary').click()
 await current.waitFor()
 assert.equal(await current.getAttribute('data-pdf-question'),different.tasks[0][0].id)
 assert((await current.locator('.sn-pdf-other').innerText()).includes(alt))
 assert.equal(await current.locator('.sn-demand,.sn-entry').count(),0)
 assert.equal(await current.locator('.sn-cell svg').count(),3)
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.course),track)
 await click(p,'PDF 닫기')
 // 이름만 같은 파일과 원본 바이트가 다른 PDF는 일치로 다루지 않는다.
 const fake=Buffer.concat([fs.readFileSync(list[0].file),Buffer.from('\n% copy\n')])
 await input.setInputFiles({name:list[0].key+'.pdf',buffer:fake,mimeType:'application/pdf'})
 await p.getByAltText('1쪽 미리보기',{exact:true}).waitFor()
 assert.equal(await fold.count(),0)
 assert.deepEqual(errors,[])
 assert(!await p.evaluate(()=>Object.keys(localStorage).some(k=>k.endsWith(':ai-history')||k.endsWith(':ai-settings')||k.includes(':exam-attempts')||k.includes('first:answers'))))
 console.log('PASS',track,w,'번호·여러 쪽·공통 자료·그림·풀이·듣기·이론 왕복·다른 과정·사본 구분')
 await ctx.close()
}
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
 try{
  assert(targets.size>0)
  for(const [track,list]of targets)await check(b,track,list)
  if(scope==='full')assert.deepEqual([scanned,pages,seen.size,multiple.size,common.size],[156,822,2514,147,193])
  console.log('PASS 등록 PDF',w,scanned,'개',pages,'쪽',seen.size,'문제',visits,'회 표시 · 여러 쪽 문항',multiple.size,'공통 자료가 있는 문항',common.size)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
