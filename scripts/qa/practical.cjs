// bun run build 후 node scripts/qa/practical.cjs. 외부 인증·AI·네트워크를 사용하지 않는다.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {chromium} = require('playwright')
const writing = require('../../src/writing.json')
const dist = path.resolve(__dirname,'../../dist')
const origin = 'http://127.0.0.1:43210'
const courses = {신체:['의학이론','책임·근재','제3보험','자동차보험'],재물:['회계원리','해상보험','책임·화재·기술'],차량:['대물·차량','구조·정비']}
const button = (scope,name) => scope.getByRole('button',{name,exact:typeof name==='string'})
const plain = text => text.replace(/\s+/g,'')
const id = (track,subject,title) => 's2-'+track+'-'+subject+'-'+title
const items = subject => writing.filter(x=>x.subject===subject)

async function fit(page,where){
  const errors = await page.evaluate(()=>Array.from(document.querySelectorAll(
    '[data-generated-space-root], .topic-list, .topic-list :is(button,p,ol,li,.topic-row), [aria-label="약술 답안 쓰기"]'
  )).filter(el=>el.clientWidth && el.scrollWidth>el.clientWidth+2)
    .map(el=>[el.tagName,el.className,el.clientWidth,el.scrollWidth]))
  assert.deepEqual(errors,[],where+' 가로 넘침 '+JSON.stringify(errors))
}

async function verify(browser,width){
  const mobile=width===320, failures=[]
  const ctx=await browser.newContext({
    viewport:{width,height:mobile?640:900},isMobile:mobile,hasTouch:mobile,
    locale:'ko-KR',serviceWorkers:'block',reducedMotion:'reduce',colorScheme:mobile?'light':'dark',
  })
  ctx.setDefaultTimeout(25000)
  try{
    await ctx.route('**/*',route=>{
      const url=new URL(route.request().url())
      const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
      if(url.origin===origin && file.startsWith(dist+path.sep) && fs.statSync(file,{throwIfNoEntry:false})?.isFile())
        return route.fulfill({path:file})
      failures.push(url.pathname)
      return route.abort()
    })
    // 2.2.1에서 쓰던 키로 초기화한다. 새로고침해도 표본을 덮어쓰지 않는다.
    const seed={'sonhae:clock-paused':'1'}
    if(mobile)seed['sonhae-study:reading:v1']=JSON.stringify({size:2,gap:2})
    for(const track of ['재물','차량']){
      const subject=courses[track][0], title=items(subject)[0].title
      seed['sonhae-study:v2:'+track+':practical:'+track+':'+id(track,subject,title)+':draft']=JSON.stringify(track+' 기존 초안')
    }
    await ctx.addInitScript(seed=>{
      if(localStorage.getItem('qa-practical'))return
      for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v)
      localStorage.setItem('qa-practical','1')
    },seed)
    const p=await ctx.newPage()
    p.on('pageerror',e=>failures.push(e.message))
    const press=locator=>mobile?locator.tap():locator.click()
    const list=p.locator('.topic-list:visible')
    const rows=list.locator('.topic-row:visible')
    const mastered=n=>list.getByText(n+' / 12개 외움',{exact:true}).first().waitFor()
    const pick=p.getByRole('group',{name:'2차 과목 고르기'})
    const subjectPicker=p.getByLabel('약술 연습 주제 고르기')
    const answer=p.getByLabel('약술 답안 쓰기')
    const jumpToEssay=async locator=>{
      await press(locator)
      await p.locator('section:focus').filter({has:subjectPicker}).waitFor()
      await p.waitForFunction(()=>document.querySelector('[aria-label="약술 연습 주제 고르기"]').getBoundingClientRect().top<innerHeight)
    }
    await p.goto(origin+'/#'+encodeURIComponent('신체'))
    if(mobile)await p.locator('html[data-read-size="2"][data-read-gap="2"]').waitFor()
    for(const [track,subjects] of Object.entries(courses)){
      if(track!=='신체'){
        await press(button(p,track+' 2차'))
        await p.locator('html[data-course="'+track+'"]').waitFor()
      }
      await press(button(p,'실전'))
      assert.deepEqual(await pick.getByRole('button').allInnerTexts(),subjects)
      let count=0,parts=0
      for(const subject of subjects){
        await press(button(pick,subject))
        await list.getByRole('heading',{name:new RegExp(subject+' 핵심 목차 12주제')}).waitFor()
        await button(list,new RegExp(subject+' 용어 카드로 외우기 \\([1-9]\\d*개\\)')).waitFor()
        await mastered(0)
        const lessons=items(subject)
        assert.equal(lessons.length,12)
        assert.equal(await rows.count(),12)
        for(const [i,lesson] of lessons.entries()){
          const row=rows.nth(i)
          const toggle=row.locator('button[aria-expanded]')
          const label=track+' '+subject+' '+lesson.title
          assert((await toggle.innerText()).includes(lesson.title),label)
          assert.equal(await toggle.getAttribute('aria-expanded'),'false',label)
          await press(toggle)
          assert.equal(await toggle.getAttribute('aria-expanded'),'true',label)
          assert.equal(await rows.locator('button[aria-expanded=true]').count(),1,label)
          const body=await row.innerText()
          assert(plain(body).includes(plain(lesson.prompt)),label+' 질문 누락')
          assert.match(body,track==='신체'?/함정\s*·\s*\S.{5}/:/쉽게 생각하기\s*·\s*\S.{5}/,label+' 도움말 누락')
          for(const action of ['외웠어요','헷갈려요','이 주제로 쓰기'])
            assert(await button(row,action).isVisible(),label+' '+action)
          const expected=lesson.parts.map(([heading,,sentence])=>plain(heading+sentence))
          assert.deepEqual((await row.getByRole('listitem').allInnerTexts()).map(plain),expected,label)
          parts+=expected.length
          await fit(p,label)
          count++
        }
        const last=rows.last(), title=lessons.at(-1).title
        if(track==='신체'){
          await jumpToEssay(button(last,'이 주제로 쓰기'))
          assert.equal(await subjectPicker.locator('option:checked').textContent(),title)
          continue
        }
        const termKey=id(track,subject,title)
        const key='sonhae-study:v2:'+track+':store:progress'
        for(const [name,status] of [['헷갈려요','learning'],['외웠어요','know']]){
          await press(button(last,name))
          await last.getByRole('button',{name,pressed:true}).waitFor()
          await p.waitForFunction(({key,termKey,status})=>JSON.parse(localStorage.getItem(key)||'[]')
            .some(x=>x.termKey===termKey&&x.status===status),{key,termKey,status})
        }
        await mastered(1)
        assert.equal(await subjectPicker.inputValue(),lessons[0].title)
        const legacy=subject===subjects[0]?track+' 기존 초안':''
        assert.equal(await answer.inputValue(),legacy)
        await jumpToEssay(button(last,'이 주제로 쓰기'))
        assert.equal(await subjectPicker.inputValue(),title)
        assert.equal(await answer.inputValue(),'')
        await press(button(p,'목차 틀 넣기'))
        const outline=await answer.inputValue()
        for(const [heading] of lessons.at(-1).parts)assert(outline.includes(heading),title+' 목차 틀 불일치')
        await answer.fill(subject+' 작성한 답안')
        await subjectPicker.selectOption({value:lessons[0].title})
        assert.equal(await answer.inputValue(),legacy)
        await subjectPicker.selectOption({value:title})
        assert.equal(await answer.inputValue(),subject+' 작성한 답안')
        await press(button(p,'계산 연습'))
        const calc=p.getByRole('region',{name:'계산 연습',exact:true})
        await press(button(calc,'풀이 보기'))
        await calc.getByRole('status').waitFor()
        await fit(p,subject+' 계산 연습')
        await press(button(p,'목차·약술'))
        await jumpToEssay(button(list,/약술 바로 쓰기/))
        assert.equal(await answer.inputValue(),subject+' 작성한 답안')
      }
      if(track!=='신체'){
        await p.reload()
        await answer.waitFor()
        await mastered(1)
        await rows.last().getByRole('button',{expanded:true}).waitFor()
        await rows.last().getByRole('button',{name:'외웠어요',pressed:true}).waitFor()
        assert.equal(await answer.inputValue(),subjects.at(-1)+' 작성한 답안')
        const saved=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),'sonhae-study:v2:'+track+':store:progress')
        assert.deepEqual(saved.map(r=>r.termKey).sort(),subjects.map(s=>id(track,s,items(s).at(-1).title)).sort())
        assert(saved.every(r=>r.status==='know'))
        await press(button(pick,subjects[0]))
        await subjectPicker.selectOption({value:items(subjects[0])[0].title})
        assert.equal(await answer.inputValue(),track+' 기존 초안')
      }
      console.log('PASS',width,track,count+'주제',parts+'문단')
    }
    assert.deepEqual(failures,[])
  }finally{await ctx.close()}
}
async function run(){
  const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
  try{
    const results=await Promise.allSettled([320,1280].map(width=>verify(browser,width)))
    for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
