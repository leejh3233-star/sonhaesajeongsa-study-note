// node scripts/qa/answers.cjs [시험지 디렉터리] — 빌드된 앱과 로컬 시험지로만 실행한다.
const assert = require('node:assert/strict')
const {randomUUID,createHash} = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')
const {chromium} = require('playwright')
const papers = require('../../src/papers.json')
const regions = require('../../src/examRegions.json')
const dist = path.resolve(__dirname,'../../dist')
const sheets = path.resolve(process.argv[2] || path.join(__dirname,'../../../work/sheets'))
const origin = 'http://127.0.0.1:43210'
const files = new Map(Object.entries(regions).map(([id,sheet])=>[sheet.sha,id]))
const mockKey = 'qa-only-'+randomUUID()
const marker = '작성하던 답안 보존 검사 '+randomUUID()
const mock = {answer:'시험용 예시 답안',explanation:'시험용 해설 문단',check:'시험용 검토 사항'}
const button = (scope,name)=>scope.getByRole('button',{name,exact:typeof name==='string'})

async function verify(browser,width) {
  const mobile=width===320
  const ctx=await browser.newContext({
    viewport:{width,height:mobile?710:900},isMobile:mobile,hasTouch:mobile,
    locale:'ko-KR',colorScheme:mobile?'light':'dark',reducedMotion:'reduce',serviceWorkers:'block'
  })
  const failures=[],calls=[]
  let wrongUnit=false
  let expectedAI=false
  try {
    await ctx.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url())
      try {
        assert(url.origin===origin)
        if(url.pathname==='/api/ai'){
          assert(expectedAI && req.method()==='POST' && req.headers()['x-ai-key']===mockKey)
          const {stage,subject,year,no}=expectedAI
          expectedAI=false
          const body=req.postDataJSON()
          assert(!req.postData().includes(marker) && !req.postData().includes(mockKey))
          assert(body.task==='paperSolution'&&body.image.mimeType==='image/jpeg')
          for(const word of [year+'년',stage+'차',subject,no+'번'])assert(body.prompt.includes(word))
          if(stage===1){
            assert.match(body.prompt,/대조된 정답은 ③·④/)
            assert.match(body.prompt,/복수 정답/)
          }
          const bytes=Buffer.from(body.image.dataBase64,'base64')
          assert(bytes.length>1000&&bytes.readUInt16BE(0)===0xffd8)
          const sof=bytes.indexOf(Buffer.from([0xff,0xc0]))
          assert(sof>0)
          const height=bytes.readUInt16BE(sof+5),width=bytes.readUInt16BE(sof+7)
          const areas=regions[[stage,subject,year].join('-')].items[no-1]
          const minRatio=areas.reduce((sum,r)=>sum+r[4]-r[2],0)/Math.max(...areas.map(r=>r[3]-r[1]))
          assert(height/width>=minRatio*.99,'문항의 공통 조건 또는 이어지는 지문 누락')
          calls.push(createHash('sha256').update(bytes).digest('hex'))
          assert(body.system.includes('내장 학습용 풀이')&&body.system.includes('바로잡은 표현'))
          if(stage===1)assert(body.system.includes('answer에는 확인한 정답 기호 ③·④'))
          if(subject==='회계원리'&&stage===2){
            assert(body.system.includes('수치를 각각')&&body.system.includes('300원'))
            const answer=wrongUnit?'300달러':mock.answer+' · 당기손익 −300원'
            return route.fulfill({json:{result:{...mock,answer}}})
          }
          return route.fulfill({json:{result:stage===1?{...mock,answer:'③·④',explanation:mock.answer+'\n'+mock.explanation}:mock}})
        }
        assert(req.method()==='GET')
        if(url.pathname==='/api/paper'){
          const sha=url.searchParams.get('id'),id=files.get(sha)
          assert(id)
          const body=fs.readFileSync(path.join(sheets,id+'.pdf'))
          assert.equal(createHash('sha256').update(body).digest('hex'),sha)
          return route.fulfill({body,contentType:'application/pdf'})
        }
        const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
        assert(file.startsWith(dist+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile())
        return route.fulfill({path:file})
      } catch(e) {
        failures.push((url.origin===origin?url.pathname:'외부 요청')+' '+e.name)
        return route.abort()
      }
    })
    await ctx.routeWebSocket('**/*',ws=>{failures.push('예상하지 않은 소켓');return ws.close()})
    await ctx.addInitScript(()=>{
      localStorage.setItem('sonhae:clock-paused','1')
      localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
    })
    const p=await ctx.newPage()
    p.on('pageerror',e=>failures.push(e.name))
    p.setDefaultTimeout(9000)
    const click=(name,scope=p)=>mobile?button(scope,name).tap():button(scope,name).click()
    const fit=async region=>{
      const issues=await region.evaluate(el=>{
        const root=document.querySelector('[data-generated-space-root]')
        return [root,el,...el.querySelectorAll('button, p, li, h3, h4, summary, a')].filter(n=>
          n.clientWidth && n.scrollWidth>n.clientWidth+2
        ).map(n=>[n.tagName,n.clientWidth,n.scrollWidth])
      })
      assert.deepEqual(issues,[],width+'px 해설 영역 가로 넘침 '+JSON.stringify(issues))
    }
    const question=async n=>{
      await p.getByRole('article',{name:n+'번 문제 본문',exact:true}).waitFor()
      await button(p,'답안·해설 보기').waitFor()
      assert(!await button(p,'답안·해설 닫기').isVisible(),'이전 문항 해설이 열려 있음')
      assert(!await p.getByText(mock.answer,{exact:false}).isVisible())
    }
    const open=async stage=>{
      const before=calls.length
      await click('답안·해설 보기')
      await button(p,'답안·해설 닫기').waitFor()
      const panel=p.getByRole('region',{name:stage===1?'1차 답안과 해설':'2차 답안·해설',exact:true})
      await panel.waitFor()
      const basic=panel.locator('[aria-label="기본 해설"]')
      assert.equal(await basic.count(),1)
      assert((await basic.innerText()).length>65)
      assert(await panel.evaluate(e=>{
        const basic=e.querySelector('.basicLesson'),ai=e.querySelector('.aiExtra')
        return !ai||!!(basic.compareDocumentPosition(ai)&Node.DOCUMENT_POSITION_FOLLOWING)
      }))
      await fit(panel)
      assert.equal(calls.length,before)
      assert.deepEqual(failures,[])
      return panel
    }
    const ai=async (panel,stage,subject,year,no=1)=>{
      const before=calls.length
      expectedAI={stage,subject,year,no}
      await click('AI 해설 만들기',panel)
      await panel.getByText(mock.answer,{exact:false}).waitFor()
      assert.equal(calls.length,before+1)
      const body=await panel.innerText()
      assert(body.includes(mock.explanation)&&body.includes(mock.check))
      assert(!body.includes(mockKey))
      await fit(panel)
      await click('답안·해설 닫기')
      const again=await open(stage)
      await again.getByText(mock.answer,{exact:false}).waitFor()
      assert.equal(calls.length,before+1,'해설을 다시 열면서 AI를 중복 호출함')
    }
    const first=async (year,subject)=>{
      await p.getByLabel('시험 연도',{exact:true}).selectOption(String(year))
      await p.getByLabel('시험 과목',{exact:true}).selectOption(subject)
      await click('한 문제씩 풀기')
      await question(1)
    }
    const jump=async n=>{
      await click('답안표')
      await click(new RegExp('^'+n+'번 문제'),p.getByRole('group',{name:'시험 문제 번호'}))
      await question(n)
    }
    await p.goto(origin+'/#'+encodeURIComponent('공통'))
    await p.locator('html[data-read-size="2"][data-read-gap="2"]').waitFor()
    await click('기출')
    await first(2026,'보험업법')
    const choices=p.getByRole('group',{name:'1번 답 선택',exact:true})
    await click('①',choices)
    let panel=await open(1)
    assert.equal(await panel.getByRole('link',{name:/제49회 보험개발원 확정 공지/}).getAttribute('href'),'https://certi.kidi.or.kr:10443/exam/exam-guide/notice/view/3047')
    assert.equal(await panel.getByRole('link',{name:/시험지·확정답안 자료실/}).getAttribute('href'),'https://certi.kidi.or.kr:10443/exam/library/past-list/view/3043')
    assert.match(await panel.innerText(),/정답\s*②/)
    assert.match(await panel.innerText(),/내 답\s*①/)
    assert.match(await panel.innerText(),/자회사란/)
    assert.match(await panel.innerText(),/고를 번호 [①②③④] · 내용은 틀림/)
    assert.match(await panel.innerText(),/틀린 설명을 고르는 문제예요/)
    const initial=panel.locator('.basicLesson')
    assert.match(await initial.innerText(),/100주라면 11주도.*최소 16주/)
    await initial.locator('summary').filter({hasText:'풀이 전체 더 보기'}).click()
    assert.match(await initial.innerText(),/1,000주라면 150주로는 부족하고 151주/)
    assert.equal(await initial.getAttribute('data-kind'),'individual')
    await initial.locator('.sn-correction').first().evaluate(e=>e.scrollIntoView({block:'center'}))
    await p.screenshot({path:'work/basic-first-'+width+'.png'})
    await click('답안·해설 닫기')
    assert.equal(await button(choices,'①').getAttribute('aria-pressed'),'true')
    await open(1)
    await click('다음 문제 →')
    await question(2)
    for(const [no,answer] of [[14,'①'],[27,'③'],[32,'②']]){
      await jump(no)
      const panel=await open(1)
      assert.match(await panel.innerText(),new RegExp('정답\\s*'+answer))
      assert(await panel.getByRole('link',{name:'근거 확인 ↗'}).isVisible())
      assert.match(await panel.innerText(),/고를 번호 [①②③④] · 내용은 틀림/)
      if(no===27){
        const report=await panel.innerText()
        assert.match(report,/다음 달 말일이라는 기한은 맞아요.*제118조 제2항의 제출처를 금융감독원으로 바꿔서 틀렸어요/)
        assert.match(report,/법 제118조의 제출처는 금융위원회다.*다음 달 말일까지.*접수는 시행령에 따라 금융감독원장이 맡는다/)
        assert.match(report,/관련 개정·판례 2건 · 시행 예정 1건/)
      }
    }
    await click('답안표')
    await p.getByText(/시험 중 답안·해설 확인 4문항/).waitFor()
    await click('시험 마치기')
    await p.getByText(/채점 결과 · 40문항 중 0개 정답/).waitFor()
    await click(/^1번 문제/)
    await question(1)
    assert.match(await (await open(1)).innerText(),/정답\s*②/)
    await click('결과로 돌아가기')
    await click('이 시험 다시 풀기')
    await click('답안 지우기')
    await question(1)
    await click('답안표')
    assert.equal(await p.getByText(/시험 중 답안·해설 확인/).count(),0)
    await click('← 시험 선택')
    for(const [year,subject,no,check] of [
      [2026,'보험계약법',40,/정답\s*③/],
      [2026,'손해사정이론',32,/전항 인정.*채점 제외/],
      [2025,'손해사정이론',37,/개념 연습.*비채점/],
    ]){
      await first(year,subject)
      await jump(no)
      panel=await open(1)
      const body=await panel.innerText()
      assert.match(body,check)
      if(no===40)assert(!/정답\s*③\s*[·,]\s*④/.test(body))
      else assert.equal(await button(panel,'AI 해설 만들기').count(),0)
      if(no===37){
        assert.match(body,/확정답안 ① · 개념 연습 · 비채점/)
        assert.match(body,/확률(?: 합이|의 합이) 1\.1/)
      }
      if(no===32){
        for(const n of [35,37]){
          await jump(n)
          assert.match(await (await open(1)).innerText(),/정답\s*③/)
        }
      }
      await click('← 시험 선택')
    }
    await first(2024,'보험업법')
    panel=await open(1)
    assert.match(await panel.innerText(),/정답\s*②/)
    await panel.getByText('자료실이 열리지 않을 때').click()
    assert.match(await panel.getByRole('link',{name:/제47회 확정답안 사본/}).getAttribute('href'),/^https:/)
    await click('← 시험 선택')
    await first(2022,'보험업법')
    await jump(19)
    const pick19=p.getByRole('group',{name:'19번 답 선택',exact:true})
    await click('①',pick19)
    panel=await open(1)
    assert.match(await panel.innerText(),/정답\s*②·④/)
    assert.match(await panel.innerText(),/오답/)
    await panel.getByText('자료실이 열리지 않을 때').click()
    assert.match(await panel.getByRole('link',{name:/정답 변경 공지/}).getAttribute('href'),/^https:/)
    for(const mark of ['②','④']){
      await click(mark,pick19)
      await panel.getByText('맞았어요',{exact:true}).waitFor()
    }
    await click('← 시험 선택')
    await first(2017,'보험계약법')
    for(const n of [12,30]){
      await jump(n)
      panel=await open(1)
      assert.match(await panel.innerText(),/전항 인정.*채점 제외/)
      assert.equal(await button(panel,/AI 해설/).count(),0)
      assert(await button(panel,'풀이 듣기').isVisible())
    }
    await click('← 시험 선택')
    await first(2020,'보험업법')
    panel=await open(1)
    await panel.getByText('자료실이 열리지 않을 때').click()
    assert.match(await panel.getByRole('link',{name:/보험개발원 확정답안/}).getAttribute('href'),/^https:\/\/www\.kidi\.or\.kr\//)
    await click('← 시험 선택')
    await first(2016,'손해사정이론')
    await jump(40)
    panel=await open(1)
    assert.match(await panel.innerText(),/③ 500억 원, ④ 600억 원/)
    assert.match(await panel.innerText(),/정답\s*③/)
    await click('← 시험 선택')
    await first(2014,'보험업법')
    panel=await open(1)
    assert.match(await panel.innerText(),/정답\s*③/)
    await click('AI 해설 만들기',panel)
    await panel.getByRole('status').filter({hasText:/API 키/}).waitFor()
    assert.deepEqual(calls,[])
    assert.deepEqual(failures,[])
    // 모의 응답만 제공한다. 개인 답안과 키를 AI 프롬프트에 포함하지 않는다.
    await p.evaluate(key=>localStorage.setItem('sonhae-study:v1:ai-settings',JSON.stringify({
      provider:'gemini',keys:{gemini:key}
    })),mockKey)
    await p.reload()
    await question(1)
    await jump(39)
    panel=await open(1)
    assert.match(await panel.innerText(),/정답\s*③·④/)
    await ai(panel,1,'보험업법',2014,39)
    await click('다음 문제 →')
    await question(40)
    assert(!(await (await open(1)).innerText()).includes(mock.answer))
    console.log('PASS',width,'1차 정답·정정·복수 정답·채점 제외·시험 복습·모의 해설')

    for(const [track,subject] of [['신체','의학이론'],['재물','회계원리'],['차량','대물·차량']]){
      await click(track+' 2차')
      await p.locator('html[data-course="'+track+'"]').waitFor()
      await click('기출')
      await click(subject,p.getByRole('group',{name:'기출 과목'}))
      await p.getByLabel('한 문제씩 풀 연도',{exact:true}).selectOption('2026')
      await click('한 문제씩 풀기')
      await question(1)
      const row=papers.find(r=>r.subject===subject&&r.year===2026&&r.number===1)
      const field=p.locator('#paper-answer')
      await field.fill(marker+track)
      panel=await open(2)
      const body=await panel.innerText()
      assert(body.includes(row.topic)&&body.includes('답안 작성 순서'),row.id)
      if(track!=='차량'){
        assert(body.includes('학습용 예시 답안'),row.id)
        assert(body.includes(track==='신체'?'지방색전증':'당기손실'),row.id)
        assert.match(await panel.getByRole('link',{name:/근거/}).first().getAttribute('href'),/^https:/)
      }
      if(track!=='재물'){
        assert(body.includes('관련 약술 예시'),row.id)
        await panel.locator('summary').first().click()
        await fit(panel)
      }
      if(track==='재물')await p.getByText('공통 조건',{exact:true}).waitFor()
      if(subject==='회계원리'){
        wrongUnit=true
        expectedAI={stage:2,subject,year:2026,no:1}
        await click('AI 해설 만들기',panel)
        await panel.locator('.aiExtra [role="status"]').filter({hasText:'금액·통화·비율'}).waitFor()
        assert.equal(await panel.locator('.aiExtra .answerText').count(),0)
        wrongUnit=false
      }
      await ai(panel,2,subject,2026)
      assert.equal(await field.inputValue(),marker+track)
      await click('다음 문제 →')
      await question(2)
      assert.equal(await field.inputValue(),'')
      assert(!(await (await open(2)).innerText()).includes(mock.answer))
      await click('← 이전 문제')
      await question(1)
      await p.reload()
      await question(1)
      assert.equal(await field.inputValue(),marker+track)
      await (await open(2)).getByText(mock.answer,{exact:false}).waitFor()
      assert.deepEqual(failures,[])
    }
    await click('← 기출 목록')
    await click('구조·정비',p.getByRole('group',{name:'기출 과목'}))
    await p.getByLabel('한 문제씩 풀 연도',{exact:true}).selectOption('2026')
    await click('한 문제씩 풀기')
    await question(1)
    panel=await open(2)
    const text=await panel.innerText()
    assert(text.includes('학습용 예시 답안')&&text.includes('커먼레일')&&!text.includes(mock.answer))
    assert.equal(new Set(calls).size,4,'모의 AI로 보낸 문항 이미지 중복')
    console.log('PASS',width,'2차 세 과정 해설·문항 이동·초안 보존·모의 AI')
  } finally {
    await ctx.close()
    assert.deepEqual(failures,[])
  }
}

async function main(){
  const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--host-resolver-rules=MAP * ~NOTFOUND']})
  try{
    const results=await Promise.allSettled([320,1280].map(w=>verify(browser,w)))
    for(const result of results)if(result.status==='rejected'){console.error(result.reason);process.exitCode=1}
  } finally {await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
