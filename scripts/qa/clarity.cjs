// node scripts/qa/clarity.cjs <단일 HTML> · Bun과 Playwright를 사용한다.
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {chromium}=require('playwright')
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const printed=s=>s.replace(/([천만억조])원/g,'$1 원')
  .replace(/(\d[조억])\s*(?=\d+(?:천)?[억만] 원)/g,'$1 ')
  .replace(/(?<![\d,])(\d)만\s*(\d)천\s*원/g,(_,a,b)=>Number(a+b+'000').toLocaleString('ko-KR')+'원')
  .replace(/(?<![\d,])(\d)천([만억]?)\s*원/g,(_,n,u)=>n+',000'+(u?u+' 원':'원'))
const extended=process.argv.includes('full')
const clean=s=>s.replace(/\s/g,'')
const source=pathToFileURL(path.resolve(process.argv[2])).href
const fixtures=track=>JSON.parse(execFileSync('bun',['-e',[
  'Object.assign(globalThis,{location:{hash:"#'+track+'",protocol:"file:"},window:{addEventListener(){}},document:{documentElement:{dataset:{}}},localStorage:{getItem:()=>null,setItem:()=>{}}});',
  'const {NUMBER_BLANKS}=await import("./src/BlankQuiz");',
  'const {cardRows}=await import("./src/learn/factGuide");',
  'const {cautionFor}=await import("./src/lib/examCautions");',
  'const {MUST_KNOW_ITEMS}=await import("./src/MustKnow");',
  'console.log(JSON.stringify({cards:MUST_KNOW_ITEMS.map(i=>({key:i.key,...cautionFor(i.key)})),blanks:NUMBER_BLANKS.map(b=>({...b,reasons:cardRows(b.itemKey,b.answer)[0].why,labels:cardRows(b.itemKey,b.answer)[0].labels,...cautionFor(b.itemKey,b.answer)}))}))'
].join('\n')],{encoding:'utf8'}))

async function verify(browser,track,width,numCards,numBlanks) {
  const {cards,blanks}=fixtures(track)
  assert.equal(cards.length,numCards)
  assert.equal(blanks.length,numBlanks)
  blanks.sort((a,b)=>Number(b.itemKey==='mk-asset1t')-Number(a.itemKey==='mk-asset1t'))
  const cases=extended&&width===320?Array.from({length:4},(_,test)=>blanks.map(b=>({...b,test}))).flat():blanks
  const rows=cases.map(({itemKey,sentence,answer,options},i)=>{
    const [before,after]=sentence.split(/\(?___\)?/)
    assert(after!==undefined)
    return {id:'num-'+itemKey+'-'+i,recordKey:itemKey,kindLabel:'숫자·관계 빈칸',before,after,answer,options,
      explainTitle:'과거 제목',explainBody:'이전 해설 확인용',trap:'이전 안내 확인용'}
  })
  const ctx=await browser.newContext({locale:'ko-KR',offline:true,colorScheme:width===390?'dark':'light',
    viewport:{width,height:850},reducedMotion:'reduce',serviceWorkers:'block'})
  await ctx.addInitScript(({track,rows})=>{
    if(localStorage.getItem('seeded'))return
    localStorage.setItem('seeded','true')
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
    const prefix='sonhae-study:v2:'+track+':'
    for(const [name,value] of Object.entries({'quiz:mode':'blank','blank:source':'number',
      [track==='공통'?'blank:v3:questions':'blank:v2:questions']:rows,'blank:index':0,'blank:picked':null,'blank:score':0})){
      localStorage.setItem(prefix+name,JSON.stringify(value))
    }
  },{track,rows})
  const p=await ctx.newPage()
  p.setDefaultTimeout(22000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 &&
    [...document.querySelectorAll('.examCaution p,.answerChip,.mistakeChip,.sn-why-choice,.sn-fact-bridge,.sn-fact-flow .sn-cell,.sn-fact-tools,.sn-untimed,.sn-fact-flow button')].every(el=>el.scrollWidth<=el.clientWidth+1)),track+' '+width+' 가로 넘침')
  const check=async (box,item)=>{
    const texts=await box.locator('.exampleWrong p,.exampleWhy p,.exampleRight p').allTextContents()
    assert.deepEqual(texts,['“'+item.wrong+'”',item.why,item.right].map(printed),item.key||item.itemKey)
    assert.match(clean(await box.innerText()),/시험에서는이렇게바꿔물을수있어요.*주의하세요.*틀린예시.*왜틀렸을까요.*맞는설명/)
  }
  try{
    await p.goto(source+'#'+encodeURIComponent(track))
    await button(p,'더보기').click()
    await button(p,/퀴즈 · 빈칸/).click()
    const quiz=p.getByRole('region',{name:'빈칸 퀴즈',exact:true})
    let score=0
    for(const [i,item] of cases.entries()){
      const correct=item.test!=null?item.test===3:i%2===1
      const pick=correct?item.answer:item.options.filter(o=>o!==item.answer)[item.test??0]
      await button(quiz,printed(pick)).click()
      if(correct)score++
      const status=quiz.getByRole('status')
      const box=status.locator('[data-caution="'+item.itemKey+'"]')
      await box.waitFor()
      assert.equal(await quiz.locator('.mistakeChip').count(),correct?0:1)
      if(!correct)assert.equal(clean(await quiz.locator('.mistakeChip').innerText()),clean(printed(pick)+'✕내가고른오답'))
      assert.equal(clean(await quiz.locator('.answerChip').innerText()),clean(printed(item.answer)+'✓'+(correct?'내가고른':'')+'정답'))
      assert.equal(clean(await status.locator('.correctText').innerText()),clean('✓빈칸정답'+printed(item.answer)))
      assert.doesNotMatch(await status.innerText(),/확인용|이렇게 바꿔 내요|이\(가\)/)
      assert.deepEqual(await quiz.locator('p span').first().evaluate(e=>[e.textContent,getComputedStyle(e).backgroundColor]),[printed(item.answer),'rgb(8, 121, 87)'])
      await check(box,item)
      if(!correct)assert((await status.locator('.sn-why-choice').innerText()).includes(printed(item.reasons[pick]||'NO-REASON')),item.itemKey+' '+pick)
      if(extended||i===0){
        const flow=status.locator('.sn-fact-bridge')
        await flow.locator(':scope>summary').click()
        const art=flow.locator('.sn-ribbon .sn-cell b')
        await art.first().waitFor()
        assert.equal(await flow.locator('.sn-ribbon .sn-icon').count(),3)
        assert.deepEqual(await art.allTextContents(),item.labels.map(printed))
        await flow.locator('.sn-cover').click()
        assert.equal((await art.allTextContents()).at(-1),'마지막은?')
        await flow.locator('.sn-cover').click()
        assert((await art.allTextContents()).at(-1)===printed(item.labels[2]))
        await flow.locator(':scope>.sn-source>summary').click()
        assert((await flow.locator(':scope>.sn-source a').count())>0)
        await fit()
        if(i===0){
          await flow.locator('.sn-fact-deeper').click()
          await p.locator('main .sn-reader:visible .sn-back button').first().click()
          await box.waitFor()
          assert.equal(await status.locator('.sn-fact-bridge[open]').count(),1)
        }
      }
      await fit()
      if(i===0){
        if(track==='공통'){
          assert.match(await status.innerText(),/10분의 1/)
          assert.match(await box.innerText(),/8,000억 원인 회사도 자동차보험/)
        }
        await p.reload()
        await box.waitFor()
        await check(box,item)
        assert.equal(clean(await quiz.locator('.mistakeChip').innerText()),clean(printed(pick)+'✕내가고른오답'))
      }
      assert(clean(await quiz.innerText()).includes('맞힌문제'+score+'개'))
      await button(quiz,i+1===cases.length?'결과 보기':'다음 문제').click()
    }
    await button(p,'새 빈칸 퀴즈 풀기').click()
    // 이전 기록과 별도로 지금 생성한 새 문제에도 해당 정답에 맞는 비교가 붙는지 확인한다.
    const first=await p.evaluate(track=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+track+':blank:'+(track==='공통'?'v3':'v2')+':questions'))[0],track)
    const fresh=blanks.find(b=>b.itemKey===first.recordKey&&b.answer===first.answer)
    assert(fresh)
    await button(quiz,printed(fresh.answer)).click()
    const newBox=quiz.locator('[data-caution="'+fresh.itemKey+'"]')
    await newBox.waitFor()
    await check(newBox,fresh)
    await fit()
    await button(p,'더보기').click()
    await button(p,/필수 암기/).click()
    const pane=p.getByRole('region',{name:'필수 암기 숫자·관계'})
    await pane.locator('.examCaution').first().waitFor()
    assert.equal(await pane.locator('.examCaution').count(),cards.length)
    await pane.locator('.examCaution details').evaluateAll(els=>els.forEach(el=>el.open=true))
    for(const card of cards)await check(pane.locator('[data-caution="'+card.key+'"]'),card)
    await fit()
    assert.deepEqual(errors,[])
    console.log('PASS',width,track,'필수 암기',cards.length,'빈칸',cases.length,'정오·점수·해설 3단계·저장 복원·가로 넘침 없음')
  }finally{await ctx.close()}
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
  try{
    for(const [track,n,m] of [['공통',42,48],['신체',16,17],['재물',18,18],['차량',12,12]])await verify(browser,track,320,n,m)
    for(const w of [390,1280])await verify(browser,'공통',w,42,48)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
