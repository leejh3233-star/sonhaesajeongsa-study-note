// node scripts/qa/word-steps.cjs work/260/study.html [full]
// Offline. The synthetic voice records phrases, never uses the OS microphone or a remote service.
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const full=process.argv.includes('full')
const url=pathToFileURL(path.resolve(process.argv[2])).href
const steps=require('../../src/learn/termSteps.json')
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const fixture=track=>JSON.parse(execFileSync('bun',['-e',[
 'Object.assign(globalThis,{location:{hash:"#'+track+'",protocol:"file:"},window:{addEventListener(){}},document:{documentElement:{dataset:{}}},localStorage:{getItem:()=>null,setItem:()=>{}}})',
 'const {TERMS,ALL_TERMS}=await import("./src/lib/catalog")',
 'const {distractorsFor}=await import("./src/lib/wordSteps")',
 'const {wordReferences}=await import("./src/learn/TermSources")',
 'const {sketchFor}=await import("./src/learn/sketches")',
 'const featured=["junyong","ganju","chujeong","daman","seonui-agui","hayeo-ya","daehang","goji","boheom-gyeyakja","piboheomja"]',
 'const ordered=[...featured,...ALL_TERMS.map(t=>t.key).filter(k=>!featured.includes(k))]',
 'const words=Object.fromEntries(ALL_TERMS.map(t=>[t.key,{term:t.term,at:ordered.indexOf(t.key),refs:wordReferences(t.key).map(x=>x[1]),sketch:sketchFor(t.key)?.scene}]))',
 'const rows=TERMS.map(t=>{const list=[t,...distractorsFor(t,TERMS)];return {id:"term-"+t.key,recordKey:t.key,before:"기존 질문",after:"끝",answer:t.term,kindLabel:t.subject+" 빈칸",options:list.map(o=>o.term),optionKeys:list.map(o=>o.key),explainTitle:t.term,explainBody:"구형 안내"}})',
 'console.log(JSON.stringify({rows,words}))'
].join('\n')],{encoding:'utf8',maxBuffer:3000000}))

async function verify(browser,track,width,{rows,words}){
 const cases=full&&width===320?rows:rows.filter((r,i)=>i===0||i===rows.length-1||words[r.recordKey].sketch||i%28===0)
 const context=await browser.newContext({viewport:{width,height:width<360?660:849},isMobile:width<600,hasTouch:width<600,
   colorScheme:width===390?'dark':'light',offline:true,locale:'ko-KR',reducedMotion:'reduce',serviceWorkers:'block'})
 const p=await context.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('crash',()=>errors.push('브라우저 탭 중지 '+track+width))
 p.setDefaultTimeout(14000)
 await context.route(/^https?:/,route=>{errors.push('network '+new URL(route.request().url()).origin);return route.abort()})
 await p.addInitScript(({track,items})=>{
   window.spoken=[]
   Object.defineProperty(window,'speechSynthesis',{value:{
    getVoices:()=>[{lang:'ko-KR',name:'local',localService:true}],
    speak(u){window.spoken.push(u.text);u.onstart?.();setTimeout(()=>u.onend?.(),1)},cancel(){}
   }})
   Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}}})
   if(localStorage.getItem('seeded'))return
   localStorage.setItem('seeded','true')
   localStorage.setItem('sonhae:clock-paused','1')
   localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
   const prefix='sonhae-study:v2:'+track+':'
   for(const [name,value] of Object.entries({'quiz:mode':'blank','blank:source':'term',
     [track==='공통'?'blank:v3:questions':'blank:v2:questions']:items,'blank:index':0,'blank:picked':null,'blank:score':0})){
     localStorage.setItem(prefix+name,JSON.stringify(value))
   }
 },{track,items:cases})
 const click=l=>width<600?l.tap():l.click()
 const guide=p.locator('dialog.wordGuide[open]')
 const score=()=>p.evaluate(t=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+t+':blank:score')),track)
 const id=cases[0].recordKey
 const nav=guide.locator('.sn-word-links .sn-fact-deeper')
 const open=guide.locator('[data-word-bridge]')
 const fit=async label=>{
   const issues=await p.evaluate(()=>[...document.querySelectorAll('.wordGuide,.guideBody,.guideWord,.sn-word-bridge,.sn-word-bridge :is(button,a,summary,figcaption,li,.sn-cell),.sn-word-options button,.sn-step-question,.sn-step-question>span,.sn-word-reason,.sn-terms-blank,.sn-question-key,.sn-question-last,.sn-terms-blank .answerReview')]
    .filter(e=>e.clientWidth&&e.getClientRects().length&&e.scrollWidth>e.clientWidth+2)
    .map(e=>[e.className,e.textContent.slice(0,55),e.clientWidth,e.scrollWidth]).slice(0,3))
   assert.deepEqual(issues,[],track+' '+width+' '+label+' '+JSON.stringify(issues))
 }
 try{
  await p.goto(url+'#'+encodeURIComponent(track))
  await click(p.locator('.guideOpen'))
  await guide.locator('.guideNav select').selectOption(String(words[id].at))
  await click(open.locator(':scope > summary'))
  await nav.first().waitFor()
  assert.equal(await nav.count(),2)
  await fit('links')
  for(let n=0;n<2;n++){
    await nav.nth(n).scrollIntoViewIfNeeded()
    const y=await guide.locator('.guideBody').evaluate(e=>e.scrollTop)
    await click(nav.nth(n))
    await guide.waitFor({state:'hidden'})
    await p.locator('.sn-reader:visible .sn-back').waitFor()
    assert.equal(await p.evaluate(()=>history.state?.studyReader?.page),(n?'examples:':'read:')+steps[id][0])
    if(n)await p.goBack()
    else await click(p.locator('.sn-reader:visible .sn-back button').first())
    await guide.waitFor()
    assert.equal(await guide.locator('.guideWord').getAttribute('data-word'),id)
    await nav.first().waitFor()
    const newY=await guide.locator('.guideBody').evaluate(e=>e.scrollTop)
    assert(Math.abs(y-newY)<=8,'restored '+y+' → '+newY)
  }
  const off=Object.keys(steps).find(k=>!rows.some(r=>r.recordKey===k))
  await guide.locator('.guideNav select').selectOption(String(words[off].at))
  await click(open.locator(':scope > summary'))
  await click(open.locator('.sn-inplace>summary'))
  await click(open.locator('.sn-inplace .sn-cell').last())
  await fit('other course')
  let count=0,sketches=0,pins=0,dayCases=0
  const books=new Set()
  for(const [i,row] of cases.entries()){
    const term=row.recordKey
    await guide.locator('.guideNav select').selectOption(String(words[term].at))
    await open.locator(':scope > summary').evaluate(el=>el.click())
    const flow=open.locator('[data-steps="'+term+'"]')
    await flow.waitFor()
    const refs=flow.locator(':scope > [data-term-source]')
    assert.deepEqual(await refs.locator('a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),words[term].refs,term)
    await refs.locator('summary').evaluate(el=>el.click())
    const sketch=flow.locator('.sn-sketch')
    if(words[term].sketch){
      sketches++
      assert.equal(await sketch.getAttribute('data-scene'),words[term].sketch)
      assert.equal(await sketch.locator('figcaption>strong').textContent(),words[term].term)
      const swap=sketch.locator('.sn-sketch-tabs button[aria-pressed=false]')
      if(await swap.count()){
       const picture=()=>sketch.locator('svg').first().evaluate(e=>e.innerHTML)
       const first=await picture()
       await swap.first().evaluate(e=>e.click())
       await sketch.locator('.sn-sketch-back').waitFor()
       assert.notEqual(first,await picture())
       await sketch.locator('.sn-sketch-back').evaluate(e=>e.click())
      }
      const labels=await sketch.locator('.sn-sketch-key li').evaluateAll(els=>els.map(e=>e.lastChild.textContent))
      assert(labels.length>=2&&labels.length<=5)
      await sketch.locator('.sn-pin-start').evaluate(e=>e.click())
      const round=sketch.locator('.sn-pin-quiz')
      const seen=new Set()
      for(let turn=0;turn<labels.length;turn++){
        await round.locator('.sn-pin-options').waitFor()
        const n=Number(await sketch.locator('.sn-sketch-sheet').getAttribute('data-focus'))
        assert(!seen.has(n)&&n>0&&n<=labels.length,term)
        seen.add(n)
        const pick=turn===0?1+n%labels.length:n
        assert.equal(await sketch.locator('.sn-sketch-key').count(),0)
        assert.equal(await round.locator('.sn-pin-options button').count(),labels.length)
        await fit(term+' pin')
        await round.locator('[data-at="'+pick+'"]').evaluate(e=>e.click())
        const text=await round.locator('p').first().innerText()
        assert(text.includes(n+'번은 ‘'+labels[n-1]+'’'),text)
        if(n!==pick)assert(text.includes(labels[pick-1])&&text.includes(pick+'번에'),text)
        else assert(text.includes('맞혔어요'),text)
        if(turn!==labels.length-1)await round.locator('.sn-again').evaluate(e=>e.click())
        else assert.match(await round.locator('p').last().innerText(),/한 번 더 짚기/)
        pins++
      }
      await button(round,'그림 설명으로').evaluate(e=>e.click())
      if(words[term].sketch==='absence'){
       const auto=term==='auto-hyueop-sonhae'
       const day=sketch.locator('.sn-day-pay')
       await day.locator('summary').evaluate(e=>e.click())
       for(const pay of [100000,120000]){
        await button(day,pay.toLocaleString('ko-KR')+'원').evaluate(e=>e.click())
        for(const d of [3,4,5,7]){
         await button(day,d+'일').evaluate(e=>e.click())
         const expected=auto?d*pay*85/100:d>3?d*pay*7/10:0
         assert.equal(await day.locator('.sn-day-total').textContent(),'계산 결과 · '+expected.toLocaleString('ko-KR')+'원')
         assert.equal(await day.locator('.sn-day-strip span').count(),d)
         assert.equal(await day.locator('.sn-day-strip').getAttribute('data-paid'),String(expected!==0))
         await fit(term+' 일수 바꾸기')
         dayCases++
        }
       }
       await day.locator('summary').evaluate(e=>e.click())
      }
      if(!books.has(steps[term][0])&&width===320){
       books.add(steps[term][0])
       await flow.locator('.sn-word-links .sn-fact-deeper').first().evaluate(e=>e.click())
       await guide.waitFor({state:'hidden'})
       const panel=p.locator('.sn-reader:visible details.sn-book-sketch')
       await panel.first().waitFor()
       let found=false
       for(const entry of await panel.all()){
        await entry.locator(':scope>summary').evaluate(el=>el.click())
        const deck=entry.locator('.sn-sketch')
        await deck.waitFor()
        if((await deck.getAttribute('data-scene'))===words[term].sketch)found=true
        await fit('이론서 '+term)
       }
       assert(found,'이론서 그림 '+term)
       await p.goBack()
       await guide.waitFor()
       await sketch.waitFor()
      }
      await p.evaluate(()=>{window.spoken=[]})
      await sketch.locator('figcaption>.sn-narration .sn-listen').first().evaluate(e=>e.click())
      await p.waitForFunction(()=>window.spoken.length>0)
      await p.evaluate(()=>{window.spoken=[]})
    }
    await fit(term)
    for(let turn=0;turn<2;turn++){
     const start=button(flow,turn?'반대쪽도 맞혀 보기':'답 가리고 두 말 중 고르기')
     await start.evaluate(el=>el.click())
     const pair=flow.locator('.sn-word-pair')
     await pair.waitFor()
     assert.equal(await pair.locator('button').count(),2,term)
     const target=await flow.getAttribute('data-word-target')
     const solved=flow.locator('.sn-said')
     assert.equal(await flow.locator('[data-term-source],.sn-sketch-tabs,figcaption,.sn-word-links').count(),0)
     assert.equal(await flow.locator('.sn-cell:last-child b').first().textContent(),'어떤 용어일까요?')
     if(i===0){
      await p.evaluate(()=>{window.spoken=[]})
      await click(button(flow,/단서만 듣기/))
      await p.waitForFunction(()=>window.spoken.some(s=>s.includes('어느 쪽')))
      const spoken=await p.evaluate(()=>window.spoken.join(''))
      assert(!spoken.includes(words[target].term),spoken)
      await fit('가림')
     }
     const pick=turn?target:(target===term?steps[term][1]:term)
     await pair.locator('[data-word-choice="'+pick+'"]').evaluate(el=>el.click())
     await solved.waitFor()
     assert((await solved.innerText()).includes(turn?'맞혔어요':'다시 볼게요'),term)
     assert((await solved.innerText()).includes(words[target].term),target)
     assert.equal(await refs.getAttribute('data-term-source'),target)
     await fit(term+' '+turn)
     count++
    }
  }
  assert.equal(await score(),0)
  await click(button(guide,'닫기'))

  await click(button(p,'더보기'))
  await click(button(p,/퀴즈 · 빈칸/))
  const quiz=p.getByRole('region',{name:'빈칸 퀴즈',exact:true})
  let total=0
  for(const [i,row] of cases.entries()){
   const key=row.recordKey
   const prompt=quiz.locator('[data-step-prompt="'+key+'"]')
   await prompt.waitFor()
   assert.deepEqual(await prompt.locator('b').allTextContents(),steps[key].slice(3))
   assert.equal(await quiz.locator('.answerReview:visible').count(),0)
   const pos=i%4
   const index=i===0?1:i===1?0:pos
   const picked=row.optionKeys[index]
   const opt=quiz.locator('.sn-word-options button').nth(index)
   if(i===0)await click(opt)
   else await opt.evaluate(e=>e.click())
   const reason=quiz.locator('.sn-word-reason')
   const flow=quiz.locator('.sn-word-bridge')
   await reason.waitFor()
   const correct=index===0
   if(correct)total++
   assert.equal(await reason.locator('.sn-word-pick').count(),Number(!correct),key)
   if(!correct)assert.equal(await reason.locator('.sn-word-pick b').textContent(),words[picked].term)
   assert.equal(await reason.locator('div b').last().textContent(),words[key].term)
   assert.equal(await reason.locator('div p').last().textContent(),steps[key].slice(3).join(' → '))
   if(i===0){
    await p.reload()
    await reason.waitFor()
    assert.equal(await reason.locator('.sn-word-pick b').textContent(),words[picked].term)
    assert.equal(await score(),0)
   }
   if(i<3||words[key].sketch){
     await flow.locator(':scope > summary').evaluate(e=>e.click())
     await flow.locator('.sn-word-compare').waitFor()
     assert((await flow.locator('.sn-word-compare b').textContent()).includes(words[correct?steps[key][1]:picked].term))
   }
   await fit(key+' blank')
   if(i<cases.length-1)await button(quiz,'다음 문제').evaluate(e=>e.click())
  }
  assert.equal(await score(),total)
  assert.deepEqual(errors,[])
  console.log('PASS',track,width,'용어',cases.length,'단서',count,'그림',sketches,'번호',pins,'일수',dayCases,'본문',books.size,'빈칸',cases.length,'정답',total)
 }catch(e){
  console.error('검사 실패',track,width,e.message)
  if(process.env.WORD_SHOTS)await p.screenshot({path:path.resolve(process.env.WORD_SHOTS,'wordFail-'+track+width+'.png'),timeout:4000}).catch(err=>console.error(err.message))
  console.error('교재',track,width,'용어',await p.locator('.guideWord').first().getAttribute('data-word',{timeout:1000}).catch(()=>'-'))
  console.error(errors)
  throw e
 }finally{await context.close()}
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
  const tracks=process.env.WORD_TRACK?[process.env.WORD_TRACK]:['공통','신체','재물','차량']
  for(const track of tracks){
   const set=fixture(track)
   for(const width of (process.env.WORD_WIDTH?[Number(process.env.WORD_WIDTH)]:[320,390,1280]))await verify(browser,track,width,set)
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
