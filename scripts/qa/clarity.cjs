// node scripts/qa/clarity.cjs <단일 HTML> · Bun과 Playwright를 사용한다.
const assert=require('node:assert/strict')
const {execFileSync}=require('node:child_process')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
const {chromium}=require('playwright')
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const clean=s=>s.replace(/\s/g,'')
const source=pathToFileURL(path.resolve(process.argv[2])).href
const fixtures=track=>JSON.parse(execFileSync('bun',['-e',[
  'Object.assign(globalThis,{location:{hash:"#'+track+'",protocol:"file:"},window:{addEventListener(){}},document:{documentElement:{dataset:{}}},localStorage:{getItem:()=>null,setItem:()=>{}}});',
  'const {NUMBER_BLANKS}=await import("./src/BlankQuiz");',
  'const {cautionFor}=await import("./src/lib/examCautions");',
  'const {MUST_KNOW_ITEMS}=await import("./src/MustKnow");',
  'console.log(JSON.stringify({cards:MUST_KNOW_ITEMS.map(i=>({key:i.key,...cautionFor(i.key)})),blanks:NUMBER_BLANKS.map(b=>({...b,...cautionFor(b.itemKey,b.answer)}))}))'
].join('\n')],{encoding:'utf8'}))

async function verify(browser,track,width,numCards,numBlanks) {
  const {cards,blanks}=fixtures(track)
  assert.equal(cards.length,numCards)
  assert.equal(blanks.length,numBlanks)
  blanks.sort((a,b)=>Number(b.itemKey==='mk-asset1t')-Number(a.itemKey==='mk-asset1t'))
  const rows=blanks.map(({itemKey,sentence,answer,options},i)=>{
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
  p.setDefaultTimeout(7000)
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 &&
    [...document.querySelectorAll('.examCaution p,.answerChip,.mistakeChip')].every(el=>el.scrollWidth<=el.clientWidth+1)),track+' '+width+' 가로 넘침')
  const check=async (box,item)=>{
    const texts=await box.locator('.exampleWrong p,.exampleWhy p,.exampleRight p').allTextContents()
    assert.deepEqual(texts,['“'+item.wrong+'”',item.why,item.right],item.key||item.itemKey)
    assert.match(clean(await box.innerText()),/시험에서는이렇게바꿔물을수있어요.*주의하세요.*틀린예시.*왜틀렸을까요.*맞는설명/)
  }
  try{
    await p.goto(source+'#'+encodeURIComponent(track))
    await button(p,'더보기').click()
    await button(p,/퀴즈 · 빈칸/).click()
    const quiz=p.getByRole('region',{name:'빈칸 퀴즈',exact:true})
    let score=0
    for(const [i,item] of blanks.entries()){
      const correct=i%2===1
      const pick=correct?item.answer:item.itemKey==='mk-asset1t'?'1,000억원':item.options.find(o=>o!==item.answer)
      await button(quiz,pick).click()
      if(correct)score++
      const status=quiz.getByRole('status')
      const box=status.locator('[data-caution="'+item.itemKey+'"]')
      await box.waitFor()
      assert.equal(await quiz.locator('.mistakeChip').count(),correct?0:1)
      if(!correct)assert.equal(clean(await quiz.locator('.mistakeChip').innerText()),clean(pick+'✕내가고른오답'))
      assert.equal(clean(await quiz.locator('.answerChip').innerText()),clean(item.answer+'✓'+(correct?'내가고른':'')+'정답'))
      assert.equal(clean(await status.locator('.correctText').innerText()),clean('✓빈칸정답'+item.answer))
      assert.doesNotMatch(await status.innerText(),/확인용|이렇게 바꿔 내요|이\(가\)/)
      assert.deepEqual(await quiz.locator('p span').first().evaluate(e=>[e.textContent,getComputedStyle(e).backgroundColor]),[item.answer,'rgb(8, 121, 87)'])
      await check(box,item)
      await fit()
      if(i===0){
        if(track==='공통'){
          assert.match(await status.innerText(),/10분의 1/)
          assert.match(await box.innerText(),/8천억 원인 회사도 자동차보험/)
        }
        await p.reload()
        await box.waitFor()
        await check(box,item)
        assert.equal(clean(await quiz.locator('.mistakeChip').innerText()),clean(pick+'✕내가고른오답'))
      }
      assert(clean(await quiz.innerText()).includes('맞힌문제'+score+'개'))
      await button(quiz,i+1===blanks.length?'결과 보기':'다음 문제').click()
    }
    await button(p,'새 빈칸 퀴즈 풀기').click()
    // 이전 기록과 별도로 지금 생성한 새 문제에도 해당 정답에 맞는 비교가 붙는지 확인한다.
    const first=await p.evaluate(track=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+track+':blank:'+(track==='공통'?'v3':'v2')+':questions'))[0],track)
    const fresh=blanks.find(b=>b.itemKey===first.recordKey&&b.answer===first.answer)
    assert(fresh)
    await button(quiz,fresh.answer).click()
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
    console.log('PASS',width,track,'필수 암기',cards.length,'빈칸',blanks.length,'정오·점수·해설 3단계·저장 복원·가로 넘침 없음')
  }finally{await ctx.close()}
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
  try{
    for(const [track,n,m] of [['공통',42,39],['신체',16,15],['재물',18,18],['차량',12,12]])await verify(browser,track,320,n,m)
    for(const w of [390,1280])await verify(browser,'공통',w,42,39)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
