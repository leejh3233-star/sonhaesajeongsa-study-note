// 로컬 빌드와 원문, 모의 AI만 사용한다. 외부 링크는 이동하지 않고 href를 대조한다.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const rows=require('../../src/papers.json'),index=require('../../src/examRegions.json')
const refs=require('../../src/secondReferences.json')
const sheets=path.resolve(process.argv[2]||'work/sheets')
const files=new Map(Object.entries(index).map(([id,v])=>[v.sha,path.join(sheets,id+'.pdf')]))
const origin='http://127.0.0.1:43210', dist=path.resolve('dist')
const mock='① 5월 4일 급여 64,000원, 비급여 40,000원\n② 7월 3일 급여 48,000원, 비급여 0원\n합계 152,000원'
const button=(p,name)=>p.getByRole('button',{name,exact:true})
const panel=p=>p.getByRole('region',{name:'2차 답안·해설',exact:true})
const selectSubject=(p,s)=>button(p.getByRole('group',{name:'기출 과목'}),s).click()

async function verify(browser,width) {
  const ctx=await browser.newContext({viewport:{width,height:860},isMobile:width===320,hasTouch:true,locale:'ko-KR',
    serviceWorkers:'block',colorScheme:width===320?'light':'dark',reducedMotion:'reduce'})
  const failures=[]
  let n=0
  await ctx.route('**/*',async r=>{
    try{
      const req=r.request(),url=new URL(req.url())
      assert.equal(url.origin,origin)
      if(url.pathname==='/api/paper')return r.fulfill({path:files.get(url.searchParams.get('id')),contentType:'application/pdf'})
      if(url.pathname==='/api/ai'){
        assert.equal(req.method(),'POST')
        const {system,prompt}=req.postDataJSON()
        for(const word of ['띄어쓰기','2026-05-06','2026-12-26','152,000원'])assert(system.includes(word),word)
        assert(prompt.includes('제3보험 6번')&&!req.postData().includes('초안 비공개'))
        const answer=['최신 개정으로 검증 완료',mock.replace('48,000','44,000'),mock][n++]
        assert(answer)
        return r.fulfill({json:{result:{answer,explanation:'(1) 급여 산정\n계약 전환일을 먼저 봅니다.통원일을 구분합니다.\n80,000원 − 32,000원 = 48,000원',check:'각 계약의 적용 시점을 살펴보세요.'}}})
      }
      const f=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
      assert(f.startsWith(dist+path.sep)&&fs.existsSync(f))
      return r.fulfill({path:f})
    }catch(e){failures.push(e.message);return r.abort()}
  })
  await ctx.addInitScript(()=>{
    if(location.protocol!=='http:')return
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
    localStorage.setItem('sonhae-study:v1:ai-settings',JSON.stringify({provider:'gemini',keys:{gemini:'qa-only-fake'}}))
  })
  const p=await ctx.newPage()
  p.setDefaultTimeout(11000)
  p.on('pageerror',e=>failures.push(e.message))
  const load=async track=>{
    await p.goto(origin+'/#'+encodeURIComponent(track))
    await p.locator('html[data-course="'+track+'"]').waitFor()
    await button(p,'기출').click()
  }
  const open=async (year,subject,no)=>{
    await button(p,year+'년 '+subject+' '+no+'번 답안·해설 보기').click()
    await panel(p).waitFor()
    await p.getByRole('article',{name:no+'번 문제 본문',exact:true}).waitFor()
  }
  try {
    await load('신체')
    await selectSubject(p,'제3보험')
    await open(2026,'제3보험',6)
    const box=panel(p),ai=box.getByRole('region',{name:'문항별 AI 해설'})
    assert.match(await box.innerText(),/2026-05-06 출시/)
    assert.equal(await box.locator('.reviewNote a').first().getAttribute('href'),'https://www.fsc.go.kr/no010101/86831')
    const draft=p.locator('#paper-answer')
    await draft.fill('초안 비공개')
    for(const word of ['출처나 개정','검산 기준']){
      await button(ai,'AI 해설 만들기').click()
      await ai.getByRole('status').filter({hasText:word}).waitFor()
      assert.equal(await ai.locator('.answerText').count(),0)
    }
    await button(ai,'AI 해설 만들기').click()
    await button(ai,'AI 해설 다시 만들기').waitFor()
    assert.match(await ai.innerText(),/지급액 4개와 합계/)
    assert.match(await ai.innerText(),/봅니다\. 통원일/)
    assert.equal(await ai.locator('.answerHeading').count(),3)
    assert.equal(await ai.locator('.answerText').first().locator('p').count(),7)
    assert.equal(await ai.locator('.answerMath').count(),1)
    const style=await ai.locator('.answerText p').first().evaluate(e=>{
      const s=getComputedStyle(e)
      return [s.fontSize,s.lineHeight,s.wordBreak]
    })
    assert.deepEqual(style,['22px','46.2px','keep-all'])
    assert.deepEqual(await box.evaluate(e=>[e,...e.querySelectorAll('a,p,h4,button')].filter(u=>u.clientWidth&&u.scrollWidth>u.clientWidth+2).map(u=>u.innerText.slice(0,36))),[])
    await ai.locator('.answerText').first().evaluate(e=>e.scrollIntoView({block:'center'}))
    await p.screenshot({path:'work/review-'+width+'.png'})
    await button(p,'답안·해설 닫기').click()
    await button(p,'답안·해설 보기').click()
    await button(ai,'AI 해설 다시 만들기').waitFor()
    assert.equal(await draft.inputValue(),'초안 비공개')
    await button(p,'← 기출 목록').click()
    await p.getByLabel(/대표 예제만 보기/).check()
    assert.equal(await p.locator('.answerLink').count(),await p.locator('.answerLink span').count())
    await p.getByLabel(/대표 예제만 보기/).uncheck()
    await p.goto('about:blank')
    await load('차량')
    for(const [year,subject,id] of [[2016,'대물·차량','2543'],[2018,'구조·정비','2612']]){
      await selectSubject(p,subject)
      await p.getByLabel('시험 연도',{exact:true}).selectOption(String(year))
      await open(year,subject,2)
      await p.getByRole('link',{name:'보험개발원 시험지 자료실 ↗',exact:true}).first().waitFor()
      assert.equal(await p.getByRole('link',{name:'보험개발원 시험지 자료실 ↗',exact:true}).first().getAttribute('href'),'https://certi.kidi.or.kr:10443/exam/library/past-list/view/'+id)
      assert.equal(await box.locator('.sourceLinks a').count(),1)
      await button(p,'← 기출 목록').click()
    }
    assert.equal(n,3)
    assert.deepEqual(failures,[])
    console.log('PASS',width,'개정 근거·오류 차단·수치 대조·초안 보호·글자·줄 간격·차량 복원')
    if(width!==320)return
    let count=0,links=0,examples=0
    for(const [track,slug] of Object.entries({신체:'sinche',재물:'jaemul',차량:'chayang'})){
      await p.goto('about:blank')
      await load(track)
      for(const subject of new Set(rows.filter(q=>q.track===track).map(q=>q.subject))){
        const qs=rows.filter(q=>q.subject===subject).sort((a,b)=>b.year-a.year||a.number-b.number)
        await selectSubject(p,subject)
        await p.getByLabel('시험 연도',{exact:true}).selectOption('all')
        const report=await p.evaluate(async({qs,refs,slug})=>{
          const wait=()=>new Promise(r=>requestAnimationFrame(r))
          let n=0,links=0,examples=0
          for(const q of qs){
            if(n&&n%10===0){
              const next=Array.from(document.querySelectorAll('main button')).find(b=>b.textContent==='다음'&&!b.disabled)
              if(!next)throw Error('페이지 이동 '+q.id)
              next.click()
              await wait()
            }
            const b=document.querySelectorAll('.answerLink')[n%10]
            const label=q.year+'년 '+q.subject+' '+q.number+'번 답안·해설 보기'
            if(b?.ariaLabel!==label||b.offsetHeight<44||b.scrollWidth>b.clientWidth+2)throw Error('목록 '+q.id+' '+b?.ariaLabel)
            const tag=!!b.querySelector('span')
            b.click()
            await wait()
            const box=document.querySelector('section[aria-label="2차 답안·해설"]')
            if(!box?.textContent.includes(q.topic)||!box.textContent.includes('답안 작성 순서')||!box.textContent.includes('학습용 예시 답안')||!box.textContent.includes('첨삭 예시'))throw Error('답안 '+q.id)
            const basic=box.querySelector('[aria-label="기본 해설"]')
            if(!basic||basic.dataset.kind!==(tag?'example':'individual')||basic.textContent.length<65||basic.scrollWidth>basic.clientWidth+2)throw Error('기본 해설 '+q.id)
            const actual=Array.from(box.querySelectorAll('.sourceLinks a')).map(a=>a.href)
            const expected=refs[q.id].map(no=>'https://gichulkok.com/sonhae-sajeongsa-2cha-'+slug+'/'+q.round+'/'+no)
            if(actual.join()!==expected.join()||box.scrollWidth>box.clientWidth+2)throw Error('해설 '+q.id)
            n++; links+=actual.length; examples+=Number(tag)
            Array.from(document.querySelectorAll('main button')).find(b=>b.textContent==='← 기출 목록').click()
            await wait()
          }
          return {n,links,examples}
        },{qs,refs,slug})
        count+=report.n;links+=report.links;examples+=report.examples
        console.log('PASS',subject,report)
      }
    }
    assert.deepEqual([count,links,examples,n],[954,1292,32,3])
    assert.deepEqual(failures,[])
    console.log('PASS 전체 954문항 버튼 열기·닫기, 1292개 링크, 예시 답안·교정 954개, 대표 예제 32개, 자동 호출 없음')
  }catch(e){
    console.error(failures.slice(0,2))
    await p.screenshot({path:'work/failed-review-'+width+'.png'})
    throw e
  }finally{await ctx.close()}
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--disable-gpu']})
  try{for(const width of [1280,320])await verify(browser,width)}
  finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
