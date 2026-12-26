// node scripts/qa/fact-games.cjs [단일 HTML 파일 또는 앱 주소] [full]
// 합성음성은 로컬 모형이다. 타이머와 클릭, 탭 전환, 오프라인 재실행은 Chrome으로 확인한다.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const {execFileSync}=require('node:child_process')
const src=process.argv[2]||'http://127.0.0.1:5178/'
const base=/^https?:/.test(src)?src:pathToFileURL(resolve(src)).href
const snapshots=process.env.FACT_SHOTS
const full=process.argv.includes('full')
const all=JSON.parse(execFileSync('bun',['-e',[
  'const {allBlanks,blankId,factText,promptFor}=await import("./src/lib/factBlanks");',
  'console.log(JSON.stringify(Object.fromEntries(allBlanks.map(b=>[blankId(b),{...b,prompt:promptFor(b),printed:b.options.map(factText)}]))))'
].join('\n')],{encoding:'utf8'}))
const facts=require('../../src/learn/factGuide.json')
const subject={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'VE'}
const available=t=>Object.keys(all).filter(k=>facts[k][0]==='test'?t==='신체':subject[t].includes(facts[k][0][0]))
const tight=s=>s.replace(/\s/g,'')
async function check(browser,t,width){
 const ctx=await browser.newContext({locale:'ko-KR',viewport:{width,height:832},
   colorScheme:width===390?'dark':'light',reducedMotion:'reduce',serviceWorkers:'block',offline:base.startsWith('file:')})
 const p=await ctx.newPage(),prefix='sonhae-study:v2:'+t+':'
 const issues=[]
 p.setDefaultTimeout(12000)
 p.on('pageerror',e=>issues.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))issues.push('외부 요청')})
 await p.addInitScript(()=>{
   localStorage.setItem('sonhae:clock-paused','1')
   localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
   window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
   window.logSay=[]
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
    getVoices:()=>[{lang:'ko-KR',localService:true}],
    speak(item){window.logSay.push(item.text);item.onstart?.();setTimeout(()=>item.onend?.(),10)},
    cancel(){}
   }})
 })
 const load=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefix+k)
 const tap=(name,el=p)=>el.getByRole('button',{name,exact:typeof name==='string'}).first().click()
 const slow=p.locator('main .sn-untimed:visible')
 const goNext=()=>tap(/다음 문제|결과 보기/,slow)
 const assertFit=async tag=>{
  const bad=await p.evaluate(()=>[document.documentElement,document.querySelector('main'),...document.querySelectorAll('main .sn-untimed *,main .sn-game-row,main [data-game],main .answerReview *')]
   .filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1&&e.checkVisibility?.()).map(el=>[String(el.className).slice(0,43),el.clientWidth,el.scrollWidth,el.innerText?.slice(0,30)]).slice(0,3))
  assert.deepEqual(bad,[],tag+' '+JSON.stringify(bad))
  if(snapshots)await p.screenshot({path:resolve(snapshots,'memory-'+t+width+'-'+tag+'.png')})
 }
 async function answer(right){
   const prompt=tight(await slow.locator('h3').innerText())
   const id=available(t).find(k=>tight(all[k].prompt)===prompt)
   assert(id,'등록된 범위에 없는 문제 '+prompt)
   const {printed,options,answer}=all[id]
   const buttons=slow.locator('.grid button'),names=await buttons.allInnerTexts()
   assert.deepEqual(names.slice().sort(),printed.slice().sort(),id)
   const picked=right?answer:options.find(x=>x!==answer)
   await buttons.nth(names.indexOf(printed[options.indexOf(picked)])).click()
   await slow.locator('.answerReview').waitFor()
   assert.equal(await slow.locator('.mistakeChip').count(),right?0:1)
   assert.equal(await slow.locator('.answerChip').count(),1)
   if(!right)assert((await slow.locator('.sn-why-choice').innerText()).includes(facts[id][2][picked]))
   assert(tight(await slow.locator('.correctText').innerText()).endsWith(tight(printed[options.indexOf(answer)])))
   return id
 }
 try{
   await p.goto(base+'#'+encodeURIComponent(t))
   await tap('게임')
   await p.locator('main [data-game="number"]').waitFor()
   await assertFit('menu')
   await p.locator('main [data-practice="slow"]').click()
   const first=await answer(false)
   await assertFit('wrong')
   const prev=await load('game:slow-round')
   assert.equal(prev.items.length,5)
   assert.deepEqual(await load('game:best-number'),null)
   await p.reload()
   await slow.locator('.sn-why-choice').waitFor()
   assert.deepEqual(await load('game:slow-round'),prev)
   const card=slow.locator('.sn-fact-bridge')
   await card.locator(':scope>summary').click()
   const labels=card.locator('.sn-ribbon b')
   await labels.first().waitFor()
   assert.equal(await labels.count(),3)
   await assertFit('flow')
   await tap('마지막 칸 가리고 말하기',card)
   assert.equal((await labels.allInnerTexts()).at(-1),'마지막은?')
   await tap('단서만 듣기',card)
   await p.waitForFunction(()=>window.logSay.length>0)
   await tap('말한 뒤 확인하기',card)
   await tap('흐름과 설명 듣기',card)
   await p.waitForFunction(()=>window.logSay.length>1)
   await card.locator('.sn-fact-deeper').click()
   await p.locator('.sn-reader:visible .sn-back button').first().click()
   await slow.locator('.sn-why-choice').waitFor()
   assert.equal(await slow.locator('.sn-fact-bridge[open]').count(),1)
   await tap('게임 목록',slow)
   await tap(/천천히 이어 풀기/)
   await slow.locator('.sn-why-choice').waitFor()
   assert.deepEqual(await load('game:slow-round'),prev)
   await goNext()
   for(let i=1;i<5;i++){await answer(true);await goNext()}
   await p.getByText('5개 중 4개를 맞혔어요.').waitFor()
   await tap('오답 1개만 다시 풀기')
   assert.equal(await answer(true),first)
   await goNext()
   await p.getByText('숫자 오답 복습 완료').waitFor()
   await tap('게임 목록으로')
   assert.equal(await load('game:best-number'),null)
   const hist=await load('store:progress'),key=first.split('|')[0]
   assert.equal(hist.find(r=>r.termKey===key).wrong,1)
   assert.equal(hist.find(r=>r.termKey===key).correct,1)
   assert.equal(hist.reduce((n,r)=>n+r.correct+r.wrong,0),6)
   assert.equal((await load('review'))[key].step,1)
   console.log('PASS',t,width,'5문제, 오답 복원, 재도전, 음성, 돌아오기, 중복 채점 없음')


   if(width===320){
     await p.clock.install()
     await p.locator('[data-game="number"]').click()
     await tap('게임 일시정지')
     const clock=p.locator('main [aria-label^="남은 시간 "]')
     const remain=await clock.innerText()
     await p.clock.runFor(2500)
     assert.equal(await clock.innerText(),remain)
     await tap('게임 계속하기')
     const title=p.locator('main p.min-h-16:visible')
     const q=tight(await title.innerText()),id=available(t).find(k=>tight(all[k].prompt)===q)
     assert(id,'숫자 스피드 출제 범위')
     const {options,printed,answer:solution}=all[id]
     const wrong=options.find(o=>o!==solution)
     const choices=title.locator('..').locator('.grid button')
     assert.deepEqual((await choices.allInnerTexts()).sort(),printed.slice().sort())
     await tap(printed[options.indexOf(wrong)])
     await p.clock.runFor(63500)
     await p.getByText('틀린 것 복습하기').waitFor()
     assert((await p.locator('main .sn-why-choice:visible').innerText()).includes(facts[id][2][wrong]))
     await assertFit('result')
     await tap('숫자 오답 다시 풀기')
     assert.equal(await answer(true),id)
     await goNext()
     await tap('게임 목록으로')
     await p.locator('[data-game="survival"]').click()
     for(let round=0;round<3;round++){
       const first=title.locator('..').locator('.grid button').first()
       let lost=false
       for(let attempt=0;attempt<35;attempt++){
         await first.click()
         lost=await first.evaluate(b=>b.classList.contains('mistakeChip'))
         await p.clock.runFor(1620)
         if(lost)break
       }
       assert(lost)
     }
     await p.getByText('틀린 것 복습하기').waitFor()
     const reviews=p.locator('main ul:visible .answerReview')
     assert(await reviews.count()>0)
     for(const row of await reviews.all()){
       assert(await row.locator('.pickedWrong').count())
       assert.match(await row.innerText(),/뜻은 다음과|해당해요/)
       assert(await row.locator('.correctText').count())
     }
     await assertFit('terminology')
     console.log('PASS',t,width,'일시정지, 스피드, 서바이벌, 오답별 교정')
   }
   assert.deepEqual(issues,[])
 }catch(e){
   console.error(t,width,(await p.locator('main').innerText().catch(()=>'' )).slice(-280),issues)
   if(snapshots)await p.screenshot({path:resolve(snapshots,'memory-'+t+width+'-error.png')})
   throw e
 }finally{await ctx.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
   for(const w of full?[320,390,1280]:[320]){
    for(const t of Object.keys(subject))await check(browser,t,w)
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
