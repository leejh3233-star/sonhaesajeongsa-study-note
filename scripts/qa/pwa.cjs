const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
const {createHash}=require('node:crypto')
const previous='sonhae-note-v2-680ddb95f9d49e'
const papers='study-paper-files-v1'
const draft='sonhae-study:v2:신체:second:draft'
const progress='sonhae-study:v1:store:progress'
const records={
 [draft]:JSON.stringify('업데이트 전 작성한 가상 약술 답안'),
 [progress]:JSON.stringify([{termKey:'cheongyak',status:'know',correct:1,wrong:0},{termKey:'auto-daein1',status:'learning',correct:0,wrong:1}])
}
const digest=bytes=>createHash('sha256').update(bytes).digest('hex')

async function checkCaches(p,state){
 const actual=await p.evaluate(async({current,papers,paperURL,records})=>{
  const names=await caches.keys()
  const hash=async response=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),
   byte=>byte.toString(16).padStart(2,'0')).join('')
  const files={}
  if(names.includes(current)){
   const cache=await caches.open(current)
   for(const request of await cache.keys())files[new URL(request.url).pathname]=await hash(await cache.match(request))
  }
  const paper=names.includes(papers)&&await (await caches.open(papers)).match(paperURL)
  return {names,files,paper:paper&&await hash(paper),
   preserved:Object.entries(records).every(([key,value])=>localStorage.getItem(key)===value)}
 },state)
 assert(!actual.names.includes(previous),'이전 앱 캐시가 남음')
 assert(actual.names.includes(state.current),'새 서비스 워커 캐시 누락')
 assert.deepEqual(actual.files,state.files,'새 캐시 파일과 dist의 SHA-256 불일치')
 assert.equal(actual.paper,state.paperSha,'시험지 캐시 변경 또는 소실')
 assert(actual.preserved,'이전 진도 또는 약술 초안 변경')
}

// 첫 방문에 과목별 그림이 늦게 도착하는 경우. 별도 프로필에서 기존 캐시와 시험지 원본에 의존하지 않는다.
async function checkPending(browser,home){
 for(const mode of ['open','switch','scroll','failed']){
  const ctx=await browser.newContext({viewport:{width:320,height:740},hasTouch:true,isMobile:true,locale:'ko-KR',serviceWorkers:'block'})
  let finish,waiting=new Promise(r=>{finish=r}),held=0
  try{
   const p=await ctx.newPage(),errors=[]
   p.setDefaultTimeout(13000)
   p.on('pageerror',e=>errors.push(e.message))
   await p.route('**/api/paper?*',r=>r.fulfill({status:503,body:''}))
   await p.route('**/assets/BusinessScenes-*.js',async r=>{
    held++
    await waiting
    if(mode==='failed')await r.abort()
    else await r.continue()
   })
   await p.addInitScript(()=>{
    const pre='sonhae-study:v2:공통:'
    localStorage.setItem(pre+'tab','"learn"')
    localStorage.setItem(pre+'book:page','"paper:49-보험업법-1"')
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
   })
   await p.goto(home+'#'+encodeURIComponent('공통'),{waitUntil:'domcontentloaded'})
   const view=p.locator('.sn-reader'),choice=view.locator('[aria-label="연습 보기"] button').nth(1)
   await choice.click()
   const started=p.waitForRequest('**/assets/BusinessScenes-*.js')
   await view.getByRole('button',{name:'답안·해설 보기'}).first().click()
   await started
   const toc=view.locator('.answer-tools select')
   await view.locator('.sn-lab-load').waitFor()
   await toc.selectOption({label:'그림 연습 열기'})
   await p.waitForFunction(()=>document.activeElement.classList.contains('sn-lab-load'))
   assert.equal(held,1)
   if(mode==='switch')await toc.selectOption('.sn-path')
   if(mode==='scroll'){
    await p.mouse.move(150,383)
    await p.mouse.wheel(0,-420)
    await p.waitForTimeout(230)
   }
   finish()
   const sample=view.locator('[data-lab]')
   if(mode==='failed'){
    await view.getByRole('button',{name:'그림 다시 불러오기'}).waitFor()
    await toc.selectOption('.basicLesson')
    await p.waitForFunction(()=>document.activeElement.classList.contains('basicLesson'))
   }else{
    await view.locator('.sn-try summary').first().waitFor()
    if(mode==='open'){
     await sample.first().waitFor()
     assert(await view.locator('.sn-try summary').first().evaluate(el=>el===document.activeElement))
    }else{
     await p.waitForTimeout(200)
     assert.equal(await sample.count(),0)
     if(mode==='switch')assert(await view.locator('.sn-path').evaluate(el=>el===document.activeElement))
     await toc.selectOption({label:'그림 연습 열기'})
     await sample.first().waitFor()
    }
    const where=await view.locator('.sn-try summary').first().evaluate(el=>[el.getBoundingClientRect().top,document.querySelector('.answer-tools').getBoundingClientRect().bottom])
    assert(where[0]>=where[1]-2&&where[0]<550,mode+' '+JSON.stringify(where))
   }
   assert.equal(await choice.getAttribute('aria-pressed'),'true')
   assert.deepEqual(errors,[],mode+' '+JSON.stringify(errors))
  }finally{finish();await ctx.close()}
 }
 console.log('PASS 과목별 그림 지연 도착 · 이동 변경 · 스크롤 취소 · 연결 실패 시 기본 풀이와 선택 보존')
}

const run=async()=>{
 const dir=path.resolve(__dirname,'../../dist')
 const worker=fs.readFileSync(path.join(dir,'sw.js'),'utf8')
 const current=JSON.parse(worker.match(/^const CACHE=(.+)$/m)[1])
 const core=JSON.parse(worker.match(/^const CORE=(.+)$/m)[1])
 const assets=core.filter(p=>p.startsWith('/assets/'))
 assert.equal(new Set(core).size,core.length,'같은 캐시 경로를 두 번 등록하지 않는다')
 assert.deepEqual(assets,fs.readdirSync(path.join(dir,'assets')).map(file=>'/assets/'+file).sort(),'빌드 파일 누락 또는 순서 변경')
 assert.notEqual(current,previous,'이전 버전과 구별되는 빌드가 필요함')
 const files=Object.fromEntries(core.map(url=>[url,digest(fs.readFileSync(path.join(dir,url==='/'?'index.html':url)))]))
 const localPDF=path.resolve(__dirname,'../../work/sheets/2-의학이론-2026.pdf')
 // 시험지 원본이 없는 새 체크아웃에서는 캐시 보존만 검사하는 바이트 표본을 쓴다.
 const paper=fs.existsSync(localPDF)?fs.readFileSync(localPDF):Buffer.from('%PDF-1.4\n% QA cache fixture\n%%EOF')
 const paperSha=digest(paper),paperURL='/api/paper?id='+paperSha
 const state={current,papers,paperURL,paperSha,records,files}
 const verifyPaper=path.resolve(__dirname,'../../work/sheets/2-제3보험-2026.pdf')
 const allow=fs.existsSync(verifyPaper)
 const goodId=require('../../src/examRegions.json')['2-제3보험-2026'].sha
 const requests=[]
 let legacy=true
 const server=http.createServer((req,res)=>{
 res.setHeader('Cache-Control','no-store')
 if(req.url==='/qa-setup'){res.setHeader('Content-Type','text/html');res.end('<title>QA</title>');return}
 if(legacy&&req.url==='/sw.js'){
  // 같은 주소에 이전 워커를 먼저 등록해 실제 업데이트 수명 주기를 거친다.
  res.setHeader('Content-Type','text/javascript')
  res.end(`self.addEventListener('install',e=>e.waitUntil((async()=>{
    const cache=await caches.open(${JSON.stringify(previous)})
    await cache.put('/index.html',new Response('이전 앱'))
    await cache.put('/assets/previous.js',new Response('/* 이전 파일 */'))
    await self.skipWaiting()
   })()))
   self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))`)
  return
 }
 if(req.url.startsWith('/api/paper?')){
  requests.push(req.url)
  res.setHeader('Content-Type','application/pdf')
  res.end(allow&&req.url==='/api/paper?id='+goodId?fs.readFileSync(verifyPaper):Buffer.from('%PDF-1.4\\n전혀 다른 시험지'))
  return
 }
 const fname=path.join(dir,req.url==='/'?'index.html':req.url.split('?')[0]);if(!fname.startsWith(dir+path.sep)||!fs.existsSync(fname)||!fs.statSync(fname).isFile()){res.writeHead(404);res.end();return}
 const mime={'.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.html':'text/html','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'}
 res.setHeader('Content-Type',mime[path.extname(fname)]||'text/plain');res.end(fs.readFileSync(fname))})
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 let b
 const errors=[]
 try{
 const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
 b=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
 const ctx=await b.newContext({viewport:{width:360,height:730},isMobile:true,hasTouch:true,locale:'ko-KR'})
 const p=await ctx.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(e.message));
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first()
 const tap=async name=>{await btn(name).tap();await p.waitForTimeout(80)}
 const home='http://127.0.0.1:'+server.address().port+'/'
 await checkPending(b,home)
 await p.goto(home+'qa-setup')
 // 한 번만 넣어 두고 이후 새로고침에서 손실된 값을 다시 채우지 않는다.
 await p.evaluate(async({records,papers,paperURL,bytes})=>{
  for(const [key,value] of Object.entries(records))localStorage.setItem(key,value)
  const cache=await caches.open(papers)
  await cache.put(paperURL,new Response(Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),{headers:{'Content-Type':'application/pdf'}}))
  await navigator.serviceWorker.register('/sw.js',{updateViaCache:'none'})
 },{records,papers,paperURL,bytes:paper.toString('base64')})
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 assert(await p.evaluate(async key=>(await caches.keys()).includes(key)&&
  (await (await caches.open(key)).match('/index.html')).text().then(s=>s==='이전 앱'),previous))
 legacy=false
 await p.evaluate(async()=>{
  window.oldController=navigator.serviceWorker.controller
  await (await navigator.serviceWorker.ready).update()
 })
 await p.waitForFunction(()=>navigator.serviceWorker.controller&&navigator.serviceWorker.controller!==window.oldController&&
  navigator.serviceWorker.controller.state==='activated')
 await checkCaches(p,state)
 console.log('PASS',previous,'→',current,core.length+'개 파일 및 시험지 SHA-256, 진도·초안 보존')
 const test=await ctx.newPage()
 test.setDefaultTimeout(17000)
 test.on('pageerror',e=>errors.push(e.message))
 const link=test.locator('.sn-offline')
 const show=async()=>{
  await link.locator('summary').click()
  await link.getByText(/오프라인으로 볼 수 있어요/).waitFor()
 }
 await test.goto(home)
 await show()
 assert.equal(requests.length,0)
 if(fs.existsSync(localPDF))await link.getByRole('button',{name:'의학이론 1번 풀기'}).waitFor()
 await link.getByRole('button',{name:'자동차보험 시험지 저장'}).click()
 await link.getByText('저장 확인 실패',{exact:true}).waitFor()
 if(allow){
  await link.getByRole('button',{name:'제3보험 시험지 저장'}).click()
  await link.getByRole('button',{name:'제3보험 1번 풀기'}).waitFor()
 }
 assert.equal(requests.length,1+Number(allow))
 await test.close()
 // HTTP 캐시나 로컬 서버의 응답 없이 새 화면을 처음 실행하고 다시 연다.
 await ctx.setOffline(true)
 await new Promise(done=>server.close(done))
 await p.goto(home);await btn('5문제 시작').waitFor()
 await p.reload();await btn('5문제 시작').waitFor()
 const assets=await p.evaluate(()=>Array.from(document.querySelectorAll('script[type=module][src], link[rel=stylesheet]'),
  el=>new URL(el.src||el.href).pathname))
 assert(assets.some(file=>file.endsWith('.js'))&&assets.some(file=>file.endsWith('.css'))&&assets.every(file=>core.includes(file)))
 await checkCaches(p,state)
 console.log('PASS 오프라인 실행 및 새로고침',assets)
 if(allow){
  await p.reload()
  const menu=p.locator('.sn-offline')
  await menu.locator('summary').click()
  await menu.getByText(/오프라인으로 볼 수 있어요/).waitFor()
  await menu.getByRole('button',{name:'제3보험 1번 풀기'}).click()
  await p.locator('.q-view').waitFor()
  await tap(/답안·해설 보기/)
  await p.locator('.sn-try summary').first().click()
  await p.locator('[data-lab]').first().waitFor()
  await tap('오늘')
  console.log('PASS 시험지 명시 저장 · 잘못된 시험지 차단 · 오프라인 문제/해설/그림')
 }
 for(const [track,units] of Object.entries({공통:['B10','C1','R1'],신체:['M3','D1','W2','A7'],재물:['S6','F5','K2'],차량:['E1','V10']})){
   await p.evaluate(([track,units])=>{
    const key='sonhae-study:v2:'+track+':'
    localStorage.setItem(key+'tab','"learn"')
    localStorage.setItem(key+'book:page',JSON.stringify('read:'+units[0]))
   },[track,units])
   const one=await ctx.newPage()
   one.on('pageerror',e=>errors.push(e.message))
   for(const unit of units){
     await p.evaluate(([track,id])=>localStorage.setItem('sonhae-study:v2:'+track+':book:page',JSON.stringify('read:'+id)),[track,unit])
     if(unit===units[0])await one.goto(home+'#'+encodeURIComponent(track))
     else await one.reload()
     await one.locator('.sn-try summary').first().click({timeout:11000})
     await one.locator('[data-lab="'+unit+'"]').waitFor({timeout:6000})
   }
   await one.close()
   await p.evaluate(t=>localStorage.setItem('sonhae-study:v2:'+t+':tab','"today"'),track)
 }
 console.log('PASS 오프라인 12과목 분리된 그림 연습')
 await p.reload()
 await btn('5문제 시작').waitFor()
 const tracks=['신체','재물','차량','공통'];const names=['신체 2차','재물 2차','차량 2차','1차 공통']
 for(let i=0;i<4;i++){
 if(i){await tap(names[i]);await p.waitForFunction(name=>document.querySelector('.switcher button[aria-pressed=true]')?.textContent===name,names[i])}
 if(i!==3){
 await tap(/목차 게임/);await tap('세 문제 시작');await tap('일시정지');await p.reload();await tap('이어서 풀기')
 for(let j=0;j<3;j++){await tap('보기 펼치기');await tap(/^1[^차]/);await tap(j===2?'결과 보기':'다음 문제')}
 assert((await p.locator('body').innerText()).includes('첫 도전'));console.log('outline',names[i],'passed')
 }
 await tap('더보기');await tap(/문장 · 사진 풀기/);const str=['글래스고 혼수척도','선입선출법','대물배상','화재보험'][i]
 await p.getByLabel("풀어 볼 문장").fill(str+'과 그에 따른 지급요건을 설명하시오.')
 await p.locator('[aria-label="찾은 용어"] article').first().waitFor()
 const results=await p.locator('[aria-label="찾은 용어"] h3').allInnerTexts();assert(results.some(x=>x.includes(str)));if(i===3)assert(!results.includes("재보험"));console.log('lexicon',results)
 await tap('오늘');await tap('5문제 시작');await tap('정답 보기');await tap('알아요')
 const val=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),'sonhae-study:v2:'+tracks[i]+':review')
 assert.equal(Object.keys(val).length,1)
 }
 const migration=await p.evaluate(()=>['sonhae-study:v1:','sonhae-study:v2:공통:','sonhae-study:v2:신체:'].map(pre=>JSON.parse(localStorage.getItem(pre+'store:progress')).map(r=>r.termKey)))
 assert.equal(migration[0].length,2);assert(migration[1].includes('cheongyak')&&!migration[1].includes('auto-daein1'));assert(!migration[2].includes('cheongyak')&&migration[2].includes('auto-daein1'));console.log('PASS copy');assert.deepEqual(errors,[])
 }finally{await b?.close();if(server.listening)server.close()}}
run().catch(e=>{console.error(e);process.exitCode=1})
