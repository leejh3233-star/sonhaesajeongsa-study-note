// node scripts/qa/pocket.cjs [앱 URL 또는 단일 HTML 경로] [full]
// Chrome의 가짜 입력 장치만 사용한다. 실제 기기의 음성, 사용자 마이크와 무관하다.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const source=process.argv[2]||'http://127.0.0.1:5178/'
const link=/^https?:/.test(source)?source:pathToFileURL(resolve(source)).href
const file=link.startsWith('file:')
const captures=process.env.POCKET_SHOTS
const tracks=['공통','신체','재물','차량']
async function check(browser,t,i){
 const screens=[390,320,412,768]
 const width=screens[i],height=880
 const context=await browser.newContext({locale:'ko-KR',viewport:{width,height},reducedMotion:'reduce',colorScheme:i%2?'dark':'light',offline:file,serviceWorkers:'block'})
 const page=await context.newPage(),prefix='sonhae-study:v2:'+t+':'
 const errors=[],outbound=[]
 page.setDefaultTimeout(11000)
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{if(!['GET','HEAD'].includes(req.method()))outbound.push(req.url().split('?')[0])})
 await page.addInitScript(i=>{
  localStorage.setItem('sonhae:clock-paused','1')
  if(i===1||i===2)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  window.logSay=[]
  window.cancelled=0
  window.tests={voice:'local',long:false}
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
    getVoices:()=>[{lang:'ko-KR',localService:tests.voice==='local'}],
    speak(item){window.logSay.push(item.text);item.onstart?.();if(!tests.long)setTimeout(()=>item.onend?.(),20)},
    cancel(){window.cancelled++}
  }})
  window.testStreams=[]
  if(navigator.mediaDevices){
   const request=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices)
   navigator.mediaDevices.getUserMedia=async args=>{
    if(tests.denied)throw new Error('fake denial')
    const stream=await request(args)
    testStreams.push(stream)
    return stream
   }
  }
 },i)
 const checkWidths=async(label)=>{
  const bad=await page.evaluate(()=>{
    const root=document.querySelector('main')
    return [root,...root.querySelectorAll('.sn-turn *,.sn-pocket-banner *,.sn-pick-list *')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth,e.innerText?.slice(0,14)]).slice(0,5)
  })
  assert.deepEqual(bad,[],t+' '+label+' '+JSON.stringify(bad))
  if(captures)await page.screenshot({path:resolve(captures,'say-'+t+'-'+label+'.png')})
 }
 const press=async (name,el=page)=>el.getByRole('button',{name,exact:typeof name==='string'}).first().click()
 const run=async()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefix+'book:pocket')
 const turn=page.locator('.sn-turn')
 const revealed=turn.locator('[aria-label="외울 핵심 문장"]')
 await page.goto(link+'#'+encodeURIComponent(t))
 await page.locator('.sn-pocket-banner').waitFor({timeout:30000})
 await checkWidths('today')
 await press('3분 틈새 학습')
 await turn.waitFor()
 assert.equal((await run()).keys.length,3)
 const code=(await run()).keys[0]
 assert.equal(await turn.getAttribute('data-point'),code)
 assert.equal(await revealed.count(),0)
 assert.equal(await page.evaluate(()=>logSay.length),0)
 await checkWidths('before')
 if(i===0){
   await press('듣고 말하기')
   await page.locator('.sn-counting').waitFor()
   await press('안내 멈춤')
   assert.equal(await revealed.count(),0)
   await press('듣고 말하기')
   await revealed.waitFor()
   await page.waitForFunction(()=>window.logSay.some(s=>s.includes('답을 확인해요')))
   await page.waitForTimeout(240)
   assert.match((await page.evaluate(()=>logSay)).join(' | '),/동의|말|해요/)
   await press('가리고 다시 말하기')
   assert.equal(await revealed.count(),0)
   await page.evaluate(()=>tests.voice='remote')
   const before=await page.evaluate(()=>logSay.length)
   await press('듣고 말하기')
   await page.getByText(/설치된 한국어 음성/).waitFor()
   assert.equal(await page.evaluate(()=>logSay.length),before)
   await press('이 창에서 기본 음성도 허용')
   await page.evaluate(()=>tests.long=true)
   await press('듣고 말하기')
   await page.waitForFunction(()=>tests.long&&speechSynthesis&&logSay.length>0)
   await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
   await page.waitForFunction(()=>window.cancelled>0)
   await page.evaluate(()=>{tests.voice='local';tests.long=false})
   await press('기기 음성만 사용')
   assert.equal(await revealed.count(),0)
 }
 await press('답 확인하기')
 await revealed.waitFor()
 await checkWidths('reply')
 await page.reload()
 await revealed.waitFor({timeout:20000})
 assert.equal((await run()).keys[0],code)
 assert.equal(await page.evaluate(()=>logSay.length),0)
 await press(/^다시\s*오늘 다시/,turn)
 assert.deepEqual((await run()).marks,['unknown'])
 const book=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefix+'review')
 assert.equal(book['mk-say-'+code].step,0)
 await press(/여기까지 저장/)
 await page.locator('.sn-pick-list').waitFor()
 await checkWidths('pause')
 const shelf=page.locator('.sn-pick-list')
 const beforeLoop=await run()
 await press('막힌 곳',shelf)
 await page.getByRole('heading',{name:'1개의 질문',exact:true}).waitFor()
 const loop=shelf.locator('details').filter({hasText:'연속으로 듣기'})
 await loop.locator('summary').click()
 await loop.getByLabel('말할 시간').selectOption('12')
 await press('질문과 답 연속 듣기',loop)
 await loop.locator('.sn-guide').filter({hasText:'12초'}).waitFor()
 await checkWidths('listen')
 if(i===0){
   await loop.locator('.sn-guide').filter({hasText:'모두 들었어요'}).waitFor({timeout:30000})
   assert.ok(await page.evaluate(()=>logSay.some(s=>s.includes('답을 확인해요'))))
 }else{
   await press('연속 듣기 멈춤',loop)
   assert.equal(await loop.locator('.sn-guide').count(),0)
 }
 assert.deepEqual(await run(),beforeLoop)
 assert.deepEqual(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefix+'review'),book)
 await loop.locator('summary').click()
 await press('복습할 때',shelf)
 await page.getByRole('heading',{name:'1개의 질문',exact:true}).waitFor()
 await press('추천',shelf)
 await press(/풀던 질문/)
 await turn.waitFor()
 assert.equal(await turn.getByLabel('말할 시간').inputValue(),'12')
 await turn.getByLabel('말할 시간').selectOption('6')
 await turn.waitFor()
 const echo=turn.locator('.sn-echo')
 assert.equal(await page.evaluate(()=>testStreams.length),0)
 if(i===1){
  await echo.locator('summary').click()
  await page.evaluate(()=>tests.denied=true)
  await press('마이크 켜고 녹음',echo)
  await echo.locator('[role="alert"]').waitFor()
  assert.equal(await page.evaluate(()=>testStreams.length),0)
  await echo.locator('summary').click()
 }
 if(i===2){
  await echo.locator('summary').click()
  await press('마이크 켜고 녹음',echo)
  await echo.getByRole('button',{name:/녹음 끝내기/}).waitFor()
  await page.waitForTimeout(600)
  await press(/녹음 끝내기/,echo)
  await echo.getByRole('button',{name:'내 답 듣기'}).waitFor()
  assert(await page.evaluate(()=>testStreams.length===1&&testStreams.every(s=>s.getTracks().every(t=>t.readyState==='ended'))))
  assert.ok((await echo.locator('audio').getAttribute('src')).startsWith('blob:'))
  await press('내 답 듣기',echo)
  await page.waitForTimeout(110)
  await page.waitForFunction(()=>document.querySelector('.sn-echo audio').currentTime>0)
  await press('녹음 지우기',echo)
  assert.equal(await echo.locator('audio').getAttribute('src'),null)
  await press('마이크 켜고 녹음',echo)
  await echo.getByRole('button',{name:/녹음 끝내기/}).waitFor()
  await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')))
  await page.waitForFunction(()=>testStreams.length===2&&testStreams.every(s=>s.getTracks().every(t=>t.readyState==='ended')))
  if(process.argv[3]==='full'){
   await press('마이크 켜고 녹음',echo)
   await echo.getByRole('button',{name:/녹음 끝내기/}).waitFor()
   const start=Date.now()
   await echo.getByRole('button',{name:'내 답 듣기'}).waitFor({timeout:43000})
   const elapsed=Date.now()-start
   assert(elapsed>=28500&&elapsed<42000,'30초 자동 종료 대기 '+elapsed)
   assert(await page.evaluate(()=>testStreams.length===3&&testStreams.every(s=>s.getTracks().every(t=>t.readyState==='ended'))))
   const previous=await echo.locator('audio').getAttribute('src')
   assert(previous?.startsWith('blob:'))
   await echo.locator('summary').click()
   await page.waitForFunction(()=>!document.querySelector('.sn-echo audio').getAttribute('src'))
   await echo.locator('summary').click()
   assert.equal(await echo.getByRole('button',{name:'내 답 듣기'}).count(),0)
   await press('마이크 켜고 녹음',echo)
   await echo.getByRole('button',{name:/녹음 끝내기/}).waitFor()
   await echo.locator('summary').click()
   await page.waitForFunction(()=>testStreams.length===4&&testStreams.every(s=>s.getTracks().every(t=>t.readyState==='ended')))
   console.log('PASS 30초 자동 종료와 비교 창을 닫을 때 녹음 중단·사본 해제',elapsed,'ms')
  }
  assert.equal(await page.evaluate(()=>Object.keys(localStorage).some(k=>/blob:|data:audio|base64,/i.test(localStorage.getItem(k)))),false)
 }
 await press('답 확인하기')
 await press(/헷갈려요\s*내일 다시/,turn)
 await press('답 확인하기')
 await turn.getByText(/기출 기록과 근거/).click()
 await checkWidths('evidence')
 await press(/말했어요\s*간격 복습/,turn)
 await turn.getByText('질문과 답 연속 듣기').waitFor()
 assert.deepEqual((await run()).marks,['unknown','learning','know'])
 await checkWidths('finish')
 await press(/막힌 2개 다시/)
 assert.equal((await run()).keys.length,2)
 assert.equal((await run()).keys[0],code)
 assert.equal(await revealed.count(),0)
 assert.deepEqual(errors,[])
 assert.deepEqual(outbound,[])
 console.log('PASS',t,width,'중단·재개·복습',i===2?'합성 마이크·재생·삭제':i===0?'모의 음성·대기·중지':i===1?'마이크 거부':'')
 await context.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
 try{for(const [i,t] of tracks.entries())await check(b,t,i)}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
