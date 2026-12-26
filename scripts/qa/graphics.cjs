// node scripts/qa/graphics.cjs [URL 또는 오프라인 파일] [너비] [선택 과목 문자]
// 과목 첫 단원부터 다음 단원으로 이동한다. 그림의 외곽과 도해 내부 글자가 겹치는지도 각각 검사한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const {pages}=require('./labs.cjs')
const url=process.argv[2]||'http://127.0.0.1:5178/'
const base=/^https?:/.test(url)?url:pathToFileURL(resolve(url)).href
const width=+(process.argv[3]||320)
const parts=process.argv[4]||'BCRMWDAKSFEV'
const courses=[['공통','BCR'],['신체','MWDA'],['재물','KSF'],['차량','EV']]
async function test(browser,[track,subjects]){
 if(![...subjects].some(x=>parts.includes(x)))return
 const ctx=await browser.newContext({viewport:{width,height:837},locale:'ko-KR',reducedMotion:'reduce',offline:base.startsWith('file:'),serviceWorkers:'block',colorScheme:width<340?'dark':'light'})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(26000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))errors.push(r.method())})
 await p.addInitScript(()=>{
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 })
 await p.goto(base+'#'+encodeURIComponent(track))
 await p.locator('.sn-front').getByRole('button',{name:'전체 목차',exact:true}).click()
 for(const [idx,part] of [...subjects].entries()){
  if(!parts.includes(part))continue
  await p.locator('.sn-subjects button').nth(idx).click()
  await p.locator('.sn-road[data-subject="'+part+'"] .sn-course-next').click()
  const samples=Object.fromEntries(Object.entries(pages).filter(([key])=>key.startsWith(part)))
  const all=Object.keys(require('../../src/learn/'+part+'.json'))
  const r=await p.evaluate(async({samples,all})=>{
   const chapters=[],tried=[],failures=new Set()
   const q=(s,el=document)=>el.querySelector(s),qa=(s,el=document)=>[...el.querySelectorAll(s)]
   const wait=async(f,label)=>{
    let r,t=performance.now()
    while(!(r=f())){
     if(performance.now()-t>6000)throw new Error(label+' '+chapters.at(-1))
     await new Promise(done=>setTimeout(done,3))
    }
    return r
   }
   let id='',phase='',count=0,plans=0,taps=0
   function gap(x,y){return Math.min(x.right,y.right)-Math.max(x.left,y.left)}
   function layer(x,y){return Math.min(x.bottom,y.bottom)-Math.max(x.top,y.top)}
   function saw(el){
    const fail=msg=>failures.add(id+' '+phase+' '+msg)
    if(el.scrollWidth>el.clientWidth+2)fail('넘침 '+el.scrollWidth+' > '+el.clientWidth)
    for(const graph of qa('svg[role="img"]',el)){
     const rect=graph.getBoundingClientRect()
     if(rect.width<2||rect.height<2)continue
     count++
     const visible=qa('text',graph).filter(s=>s.getBoundingClientRect().height>0&&getComputedStyle(s).visibility!=='hidden')
     const bounds=visible.map(s=>s.getBoundingClientRect())
     for(const [i,b]of bounds.entries()){
      const name=visible[i].textContent
      if(b.top<rect.top-1||b.bottom>rect.bottom+1||b.left<rect.left-1||b.right>rect.right+1)fail('그림 밖 '+name)
      for(let j=0;j<i;j++){
       const a=bounds[j]
       if(gap(a,b)>1.5&&layer(a,b)>Math.min(a.height,b.height)*0.14)fail('겹침 '+name+' / '+visible[j].textContent)
      }
     }
    }
   }
   await document.fonts.ready
   for(const key of all){
    const fig=await wait(()=>{const f=q('.sn-chapter .sn-figure');return f&&f.dataset.unit!==id&&f},'다음 단원이 열리지 않음')
    id=fig.dataset.unit
    if(!all.includes(id)||chapters.includes(id))throw Error('다른 단원 '+id)
    chapters.push(id)
    const cells=qa('button.sn-cell',fig)
    for(const [i,button]of cells.entries()){
     if(button.getAttribute('aria-pressed')!=='true'){
      button.click()
      await wait(()=>button.getAttribute('aria-pressed')==='true','개념 단계')
     }
     phase='본문'+(i+1);saw(fig)
    }
    const lab=qa('.sn-chapter summary').find(s=>s.innerText.includes('그림 연습 ·'))
    const example=samples[id]
    if(lab||example){
      if(!lab||!example)throw Error(id+' 그림 예제 누락')
      if(!lab.innerText.includes(example[0]))throw Error(id+' 그림 제목 '+example[0])
      lab.click()
      const panel=await wait(()=>q('[data-lab="'+id+'"]'),'그림 연습')
      tried.push(id)
      const [_,first,...settings]=example
      phase='처음';saw(panel)
      if(!panel.innerText.includes(first))throw Error(id+' 첫 상태 '+first)
      for(const [pick,want]of settings){
       const item=qa('button',panel).find(x=>x.innerText.trim()===pick||x.getAttribute('aria-label')===pick)
       if(!item)throw Error(id+' 버튼 누락 '+pick)
       item.click()
       await wait(()=>panel.innerText.includes(want),id+' 선택 '+pick+' 결과 '+want)
       phase=pick;plans++;saw(panel)
      }
      const controls=qa('button[aria-pressed]',panel)
      for(const slot of qa('[data-tap]',panel)){
       const step=Number(slot.dataset.tap),button=controls[step]
       if(!button)throw Error(id+' 그림 선택 대상 없음 '+step)
       slot.dispatchEvent(new MouseEvent('click',{bubbles:true}))
       await wait(()=>button.getAttribute('aria-pressed')==='true',id+' 그림 클릭 '+step)
       const want=step===0?first:settings[step-1][1]
       if(!panel.innerText.includes(want))throw Error(id+' 그림 설명 불일치 '+step)
       taps++
      }
      lab.click()
    }
    if(chapters.length===all.length)break
    const next=q('button.sn-peek')
    if(!next)throw Error(id+' 다음 이동 누락')
    next.click()
   }
   return {chapters,tried,failures:[...failures],count,plans,taps}
  },{samples,all})
  assert.deepEqual(new Set(r.chapters),new Set(all),part)
  assert.deepEqual(new Set(r.tried),new Set(Object.keys(samples)),part)
  console.log(part,width,r.chapters.length,'단원',r.tried.length,'그림 연습',r.plans,'선택',r.taps,'그림 직접 선택',r.count,'도해 상태',r.failures.length,'점검 대상')
  if(r.failures.length){console.log(r.failures.join('\n'));process.exitCode=1}
  await p.locator('.sn-back').getByRole('button',{name:'목차',exact:true}).first().click()
 }
 assert.deepEqual(errors,[])
 await ctx.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{for(const course of courses)await test(browser,course)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
