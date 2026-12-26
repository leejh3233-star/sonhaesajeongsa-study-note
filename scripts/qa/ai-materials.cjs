// node scripts/qa/ai-materials.cjs work/sheets [단일 HTML] · 전송과 응답은 전부 로컬 모의 처리
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {randomUUID}=require('node:crypto')
const {chromium}=require('playwright')
const origin='http://127.0.0.1:43210'
const settings='sonhae-study:v1:ai-settings'
const historyKey='sonhae-study:v2:공통:store:ai-history'
const marker='개인자료-'+randomUUID()
const paper=fs.readFileSync(path.join(process.argv[2]||'work/sheets','1-보험업법-2026.pdf'))
const btn=(p,name)=>p.getByRole('button',{name,exact:true})
const pdf=buffer=>({name:'never-send.pdf',mimeType:'application/pdf',buffer})
function scan(jpeg) {
  const paint='q 600 0 0 150 0 0 cm /Im Do Q'
  const objects=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
    '<< /Type /Page /Parent 2 0 R /Resources << /XObject << /Im 5 0 R >> >> /MediaBox [0 0 600 150] /Contents 4 0 R >>',
    '<< /Length '+paint.length+' >>\nstream\n'+paint+'\nendstream',
    '<< /Type /XObject /Subtype /Image /Width 1200 /Height 300 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpeg.length+' >>\nstream\n'+jpeg.toString('latin1')+'\nendstream']
  let file='%PDF-1.4\n',ref='xref\n0 6\n0000000000 65535 f \n'
  for(const [i,o] of objects.entries()){
    ref+=String(file.length).padStart(10,'0')+' 00000 n \n'
    file+=(i+1)+' 0 obj\n'+o+'\nendobj\n'
  }
  return Buffer.from(file+ref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+file.length+'\n%%EOF\n','latin1')
}
async function run(browser,width,portable=false) {
  const ctx=await browser.newContext({viewport:{width,height:820},locale:'ko-KR',serviceWorkers:'block',reducedMotion:'reduce'})
  const issues=[],calls=[]
  const fake='fake-'+randomUUID()
  let bad=false,unknownCase=false,holdRequest=false,releaseRequest
  await ctx.route(/^https?:/,async r=>{
    const req=r.request(),u=new URL(req.url())
    if(portable||u.origin!==origin){issues.push('unexpected '+u.origin);return r.abort()}
    if(req.method()==='GET'){
      if(u.pathname==='/favicon.ico')return r.fulfill({status:204})
      return r.fulfill({path:path.join('dist',u.pathname==='/'?'index.html':u.pathname)})
    }
    if(u.pathname!=='/api/ai'||req.headers()['x-ai-key']!==fake){issues.push('unexpected post');return r.abort()}
    const {task,system,prompt,image}=req.postDataJSON()
    if(!['photo','paperSolution','decodeGen'].includes(task)||req.postData().includes('never-send')||req.postData().includes(fake))issues.push('request')
    if(task!=='decodeGen'&&(image?.mimeType!=='image/jpeg'||!image?.dataBase64.startsWith('/9j/')))issues.push('image')
    if(!['1차 공통','신체 2차','재물 2차','차량 2차','계약·사고','지시문'].every(w=>system.includes(w)))issues.push('system')
    calls.push({task,system,prompt})
    if(holdRequest)await new Promise(resolve=>{releaseRequest=resolve})
    const answer=unknownCase?'대법원 2001다9999999999 판례':bad?'최신 개정 공식 정답':'보험가액과 보상 범위\n문제 1 · 참고 풀이'
    const explanation='핵심 용어\n보험가액의 의미\n\n① 조건을 대조해요.\n\n20,000 × 50% = 10,000원'
    const base={oneLine:'연습 자료 풀이',annotations:[{word:'보험가액',easy:'피보험이익의 평가액',here:'계산의 기준',category:'money'}],
      questionAsk:'적용 조건을 설명해요.',choices:[{label:'①',easy:'금액을 확인해요.',note:'단위를 맞춰요.'}],answerWhy:answer+'\n'+explanation,traps:['틀린 예시 · 두 금액은 항상 같아요.\n틀린 이유 · 두 금액의 뜻이 달라요.\n맞는 설명 · 두 금액은 다를 수 있어요.','기존 단문 안내'],keywords:[]}
    const result=task==='paperSolution'?{answer,explanation,check:'조건을 다시 읽어요.'}:task==='photo'?
      {...base,extractedText:marker,parts:[{original:marker,easy:'비율을 확인해요.'}]}:{...base,partEasy:[{n:1,easy:'가액과 한도를 구별해요.'}]}
    return r.fulfill({json:{result}})
  })
  await ctx.addInitScript(()=>{
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  })
  const p=await ctx.newPage()
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>issues.push(e.name+': '+e.message.slice(0,110)))
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'가로 넘침 '+width)
  const notes=n=>p.waitForFunction(([key,n])=>JSON.parse(localStorage.getItem(key)||'[]').length===n,[historyKey,n])
  const input=p.getByLabel('공부할 PDF 선택')
  const solve=btn(p,'이 쪽 AI 풀이')
  const record=p.locator('section.aiHistory')
  const open=async buffer=>{
    await input.setInputFiles(pdf(buffer))
    await p.getByAltText('1쪽 미리보기').waitFor()
  }
  try{
    await p.goto((portable?pathToFileURL(path.resolve(process.argv[3])).href:origin+'/')+'#'+encodeURIComponent('공통'))
    await btn(p,'더보기').click()
    await p.getByRole('button',{name:/문장 · 사진 풀기/}).click()
    await btn(p,'사진 · PDF 열기').click()
    if(!portable)await p.getByText(/개인정보는 미리 가려 주세요.*사진은 선택 즉시.*PDF는 요청한 쪽만/).waitFor()
    await input.setInputFiles(pdf(Buffer.from('not a PDF')))
    await p.getByText(/PDF를 열지 못했어요/).waitFor()
    await open(paper)
    await p.getByText(/이 쪽에서 찾은 용어/).waitFor()
    await p.getByText(/2026년.*보험업법.*기본 해설 보기/).click()
    await p.getByText(/1번 · 확정답안/).first().waitFor()
    const guide=p.locator('.sn-pdf-answers')
    assert.equal(await guide.locator('[data-pdf-question]').getAttribute('data-pdf-question'),'49-보험업법-1')
    assert.equal(await guide.locator('.sn-path svg').count(),3)
    await guide.getByRole('button',{name:'2번',exact:true}).click()
    await guide.locator('[data-pdf-question="49-보험업법-2"]').waitFor()
    assert.equal(await guide.locator('[data-pdf-question]').count(),1)
    assert.equal(await guide.locator('.sn-compare').count(),1)
    assert(await solve.isDisabled())
    assert.equal(calls.length,0)
    await fit()
    await btn(p,'다음 쪽').click()
    await p.getByAltText('2쪽 미리보기').waitFor()
    await btn(p,'PDF 닫기').click()
    const jpeg=Buffer.from(await p.evaluate(()=>{
      const c=document.createElement('canvas');c.width=1200;c.height=300
      const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height)
      g.fillStyle='black';g.font='54px sans-serif';g.fillText('보험가액과 보험가입금액',40,110)
      g.fillText('화재보험에서 일부보험을 설명하시오.',40,205)
      return c.toDataURL('image/jpeg',.96).split(',')[1]
    }),'base64')
    await open(scan(jpeg))
    assert.equal(await p.getByText(/2026년.*보험업법.*기본 해설 보기/).count(),0)
    await p.getByRole('button',{name:/스캔 글자/}).click()
    await p.getByText(/인식한 글에서/).waitFor({timeout:64000})
    await p.getByText(/이 쪽에서 찾은 용어 [1-9]/).waitFor()
    await fit()
    assert.equal(calls.length,0)
    if(portable){assert.deepEqual(issues,[]);console.log('PASS 단일 HTML · 오프라인 스캔 PDF와 용어, 외부 통신 없음');return}
    await p.evaluate(([k,token])=>localStorage.setItem(k,JSON.stringify({provider:'gemini',keys:{gemini:token}})),[settings,fake])
    await p.reload()
    await btn(p,'PDF 선택').waitFor()
    await open(paper)
    await solve.click()
    await notes(1)
    assert(await solve.isDisabled())
    await p.getByText('여러 쪽 AI 풀이',{exact:true}).click()
    await p.getByLabel('끝 쪽').fill('2')
    await btn(p,'선택 범위 AI 풀이').click()
    await notes(2)
    assert.equal(calls.length,2)
    assert(calls[1].prompt.includes('2쪽'))
    assert(calls[0].system.includes('내장 기출 대조')&&calls[0].system.includes('확정답안'))
    await fit()
    await btn(p,'PDF 닫기').click()
    await open(scan(jpeg))
    await solve.click()
    await notes(3)
    assert(calls.at(-1).system.includes('내장 학습 자료에서 찾은 관련 개념'))
    await btn(p,'PDF 닫기').click()
    const camera=p.getByLabel('카메라로 사진 찍기')
    assert.equal(await camera.getAttribute('capture'),'environment')
    const photo={name:'never-send.jpg',mimeType:'image/jpeg',buffer:jpeg}
    await camera.setInputFiles(photo)
    await notes(4)
    await p.getByLabel('사진첩에서 사진 고르기').setInputFiles(photo)
    await notes(5)
    assert.equal(calls.filter(c=>c.task==='photo').length,2)
    assert(calls.at(-1).system.includes('내장 학습 자료에서 찾은 관련 개념'))
    assert(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes(marker),'사진 원문 저장')
    await p.locator('textarea:visible').first().fill('일부보험과 보험가액의 의미를 설명하시오.')
    await btn(p,'AI로 지문 전체 풀기').click()
    await notes(6)
    for(const label of ['틀린 예시','틀린 이유','맞는 설명']){
      await p.getByText(label,{exact:true}).first().waitFor()
      assert((calls.at(-1).system+' '+calls.at(-1).prompt).includes(label))
    }
    await p.getByText('기존 단문 안내',{exact:true}).first().waitFor()
    await p.getByText('두 금액은 다를 수 있어요.',{exact:true}).first().waitFor()
    assert(calls.at(-1).system.includes('내장 학습 자료에서 찾은 관련 개념'))
    const rows=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),historyKey)
    const stored=JSON.stringify(rows)
    assert.equal(rows.length,6)
    assert(!stored.includes(marker)&&!stored.includes(fake)&&!/never-send|image\/jpeg|dataBase64|extractedText|%PDF/.test(stored))
    assert(rows.every(r=>r.body.includes('10,000원')&&r.body.includes('\n')))
    await fit()
    bad=true
    await open(paper)
    await solve.click()
    await p.getByText(/풀이를 보류했어요/).first().waitFor()
    await notes(6)
    await btn(p,'PDF 닫기').click()
    await btn(p,'AI로 지문 전체 풀기').click()
    await p.getByText(/풀이를 보류했어요/).first().waitFor()
    await notes(6)
    bad=false
    unknownCase=true
    await camera.setInputFiles(photo)
    await p.getByText(/대조할 수 없는 사건번호/).first().waitFor()
    await notes(6)
    unknownCase=false
    await open(paper)
    await p.getByText('여러 쪽 AI 풀이',{exact:true}).click()
    await p.getByLabel('끝 쪽').fill('2')
    holdRequest=true
    await btn(p,'선택 범위 AI 풀이').click()
    const deadline=Date.now()+10000
    while(!releaseRequest&&Date.now()<deadline)await p.waitForTimeout(30)
    assert(releaseRequest,'요청 대기')
    await p.getByRole('button',{name:/중단 · 이미 보낸 요청/}).click()
    holdRequest=false
    releaseRequest()
    await p.getByText(/중단했어요. 1\/2쪽 풀이 완료/).waitFor()
    await notes(7)
    const count=calls.length
    await p.evaluate(k=>localStorage.removeItem(k),settings)
    await p.reload()
    await btn(p,'풀이 기록 보기').click()
    const toggle=record.locator('.ahToggle')
    await toggle.first().waitFor()
    assert.equal(await toggle.count(),7)
    await toggle.first().click()
    await record.getByText(/10,000원/).first().waitFor()
    await fit()
    await btn(record,'이 기록 삭제').click()
    await btn(record,'삭제 확인').click()
    await notes(6)
    assert.equal(calls.length,count)
    assert.deepEqual(issues,[])
    console.log('PASS',width,'기기 OCR · 손상 PDF · 범위와 중복 제외 · 카메라와 사진첩 · 과목 검색 · 근거 없는 주장 보류 · 재실행과 삭제')
  }catch(e){console.error({width,portable,issues,calls:calls.map(c=>c.task)});throw e}
  finally{await ctx.close()}
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--disable-gpu']})
  try{
    for(const w of [320,1280])await run(browser,w)
    if(process.argv[3])await run(browser,320,true)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
