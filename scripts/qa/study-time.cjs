// Run after the production build: node scripts/qa/study-time.cjs
// Render dist in isolated browser contexts. All requests stay inside this test.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const dist=path.resolve(__dirname,'../../dist')
const origin='http://127.0.0.1:43210'
const tracks=['공통','신체','재물','차량']
const button=(root,name)=>root.getByRole('button',{name,exact:typeof name==='string'})
const clockText=seconds=>[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
  .map(n=>String(n).padStart(2,'0')).join(':')
const rows=p=>p.evaluate(list=>list.flatMap(track=>
  JSON.parse(localStorage.getItem('sonhae-study:v2:'+track+':store:study-time')||'[]')
    .map(row=>({...row,track}))),tracks)
const sum=records=>records.reduce((ms,row)=>ms+row.ms,0)
async function expectTime(p,seconds,selector='.time-today'){
  await p.locator(selector).filter({hasText:clockText(seconds)}).waitFor({timeout:1500})
  const displayed=await p.locator(selector).innerText()
  assert(displayed.includes(clockText(seconds)),selector+' expected '+clockText(seconds)+' got '+displayed)
}
async function expand(p){
  if(!await p.locator('#time-day').isVisible())
    await button(p,'학습 시간 기록 보기').tap()
  await p.locator('#time-day').waitFor()
}
async function pause(p){
  if(!await button(p,'기록 멈춤').isVisible())await expand(p)
  await button(p,'기록 멈춤').tap()
  await button(p,'기록 재개').waitFor()
}
async function openPage(ctx,track){
  const p=await ctx.newPage()
  await p.goto(origin+'/#'+encodeURIComponent(track))
  await p.locator('.study-time .time-today').waitFor()
  return p
}
async function test(browser,time,scenario){
  const ctx=await browser.newContext({viewport:{width:320,height:640},isMobile:true,
    hasTouch:true,locale:'ko-KR',timezoneId:'UTC',serviceWorkers:'block',reducedMotion:'reduce'})
  ctx.setDefaultTimeout(5000)
  try{
    const failures=[]
    ctx.on('page',p=>p.on('pageerror',e=>failures.push(e.message)))
    await ctx.route('**/*',route=>{
      const url=new URL(route.request().url())
      const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
      if(url.origin===origin && file.startsWith(dist+path.sep) && fs.statSync(file,{throwIfNoEntry:false})?.isFile())
        return route.fulfill({path:file})
      failures.push(url.pathname)
      return route.abort()
    })
    // UTC browser to catch code accidentally using the device's time zone.
    const start=Date.parse('2026-12-12T'+time+'+09:00')
    await ctx.clock.install({time:new Date(start-60000)})
    await ctx.clock.pauseAt(new Date(start))
    await scenario(await openPage(ctx,'신체'),ctx)
    assert.deepEqual(failures,[])
    console.log('PASS',scenario.name)
  }finally{await ctx.close()}
}
async function midnightAndIdle(p,ctx){
  await ctx.clock.runFor(30000)
  await expectTime(p,20)
  await ctx.clock.runFor(330000)
  await expectTime(p,290)
  const history=await rows(p)
  assert.equal(sum(history.filter(r=>r.day==='2026-12-12')),10000)
  assert.equal(sum(history.filter(r=>r.day==='2026-12-13')),290000)
  await ctx.clock.runFor(30000)
  await expectTime(p,290)
  await expand(p)
  await ctx.clock.runFor(10000)
  await expectTime(p,300)
  await expectTime(p,310,'.time-total')
}
async function hiddenAndBlurred(p,ctx){
  // Simulate mobile app backgrounding and loss of focus separately.
  await ctx.clock.runFor(10000)
  await p.evaluate(()=>{
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await ctx.clock.runFor(60000)
  await p.evaluate(()=>{
    delete document.hidden
    delete document.visibilityState
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await ctx.clock.runFor(10000)
  await expectTime(p,20)
  await p.evaluate(()=>{
    Object.defineProperty(document,'hasFocus',{configurable:true,value:()=>false})
    window.dispatchEvent(new Event('blur'))
  })
  await ctx.clock.runFor(60000)
  await p.evaluate(()=>{delete document.hasFocus;window.dispatchEvent(new Event('focus'))})
  await ctx.clock.runFor(10000)
  await expectTime(p,30)
  await button(p,'더보기').tap()
  await ctx.clock.runFor(30000)
  await expectTime(p,30)
  await button(p,'오늘').tap()
  await ctx.clock.runFor(10000)
  await expectTime(p,40)
}
async function twoTabs(p,ctx){
  const other=await openPage(ctx,'차량')
  await button(other,'학습 시간 기록 보기').tap()
  // Advance both tabs together so neither tab's clock gets ahead of the other.
  for(let i=0;i<30;i++)await ctx.clock.runFor(1000)
  await pause(other)
  const total=sum(await rows(p))
  assert.equal(total,30000,'두 탭 동시 실행 시 누적 밀리초 '+total)
}
async function pauseManualAndBackup(p,ctx){
  await ctx.clock.runFor(60000)
  await pause(p)
  await expectTime(p,60)
  await p.reload()
  await p.locator('.time-today').waitFor()
  await ctx.clock.runFor(20000)
  await expectTime(p,60)
  await button(p,'1차 공통').tap()
  await p.locator('html[data-course="공통"] .time-today').waitFor()
  await expand(p)
  await button(p,'기록 재개').tap()
  await ctx.clock.runFor(30000)
  await pause(p)
  await expectTime(p,90)
  const automatic=await rows(p)
  assert.equal(sum(automatic.filter(r=>!r.manual&&r.track==='신체')),60000)
  assert.equal(sum(automatic.filter(r=>!r.manual&&r.track==='공통')),30000)
  await button(p,'글자 크기와 줄 간격 설정').tap()
  await p.getByText('아주 크게',{exact:true}).tap()
  await p.getByText('아주 넓게',{exact:true}).tap()
  await button(p,'완료').tap()
  await expand(p)
  const add=async(track,day,min)=>{
    await p.locator('#time-track').selectOption(track)
    await p.locator('#time-day').fill(day)
    await p.locator('#time-minutes').fill(String(min))
    await button(p,'시간 추가').tap()
  }
  await add('공통','2026-12-12',5)
  await add('공통','2026-12-12',8)
  await add('재물','2026-12-11',10)
  await add('차량','2026-12-05',60)
  // Reject a full extra day when today's total already contains study time.
  await add('공통','2026-12-12',1440)
  await expectTime(p,870)
  await expectTime(p,1470,'.time-week')
  await expectTime(p,5070,'.time-total')
  assert.equal(await p.locator('.time-chart > *').count(),7)
  await button(p,'2026-12-11 학습 시간 00:10:00').tap()
  assert.equal(await p.locator('#time-day').inputValue(),'2026-12-11')
  assert.match(await p.locator('.time-tracks').innerText(),/재물 2차\s*00:10:00/)
  const overflow=await p.evaluate(()=>Array.from(document.querySelectorAll(
    '[data-generated-space-root],.study-time,.study-time form,.time-chart,.time-records'
  )).filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+1).map(el=>[el.className,el.clientWidth,el.scrollWidth]))
  assert.deepEqual(overflow,[])
  const expected=await rows(p)
  assert.equal(expected.filter(r=>r.manual).length,4)
  await button(p,'더보기').tap()
  const summary=p.locator('summary').filter({hasText:'학습 기록 백업'})
  await summary.tap()
  const download=p.waitForEvent('download')
  await button(p,'기록 내보내기').tap()
  const file=await (await download).path()
  const grouped=JSON.parse(fs.readFileSync(file,'utf8')).records.filter(([,key])=>key==='store:study-time')
  assert.equal(grouped.length,4)
  assert.equal(sum(grouped.flatMap(([,key,values])=>values)),5070000)
  await expand(p)
  p.on('dialog',dialog=>dialog.accept())
  await p.locator('.time-records button').first().tap()
  assert.equal((await rows(p)).length,expected.length-1)
  const restore=async()=>{
    if(!await button(p,'기록 내보내기').isVisible())await summary.tap()
    await p.getByLabel('학습 기록 JSON 파일').setInputFiles(file)
  }
  await restore()
  await Promise.all([p.waitForEvent('load'),button(p,'빈 기록 1건 복원').tap()])
  await expectTime(p,870)
  const byId=(a,b)=>(a.track+a.id).localeCompare(b.track+b.id)
  assert.deepEqual((await rows(p)).sort(byId),expected.sort(byId))
  await restore()
  assert(await button(p,'빈 기록 0건 복원').isDisabled())
}
async function run(){
  assert(fs.existsSync(path.join(dist,'index.html')),'Run the production build first')
  const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
  try{
    for(const scenario of [midnightAndIdle,hiddenAndBlurred,twoTabs,pauseManualAndBackup]){
      try{await test(browser,scenario===midnightAndIdle?'23:59:50':'08:30:00',scenario)}
      catch(error){console.error('FAIL',scenario.name,error);process.exitCode=1}
    }
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
