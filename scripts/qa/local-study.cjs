// 테스트는 새 브라우저 컨텍스트에만 시드한다. 개발 서버에서는 시험지 요청만 검증용 로컬 파일로 응답한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url'),path=require('node:path'),assert=require('node:assert/strict')
const index=require('../../src/examRegions.json')
const sheets=new Map(Object.entries(index).map(([id,v])=>[v.sha,path.resolve(process.env.QA_SHEETS||'work/sheets',id+'.pdf')]))
async function withBrowser(test){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{await test(browser)}finally{await browser.close()}
}
async function session(browser,{source=process.argv[2],width=320,theme='light',track,tab='learn',book='shelf',entries={},max=true,offline}){
 const local=/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(source)
 const origin=local?new URL(source).origin:pathToFileURL(path.resolve(source)).href
 const ctx=await browser.newContext({viewport:{width,height:858},isMobile:width<600,hasTouch:width<600,serviceWorkers:'block',offline:offline??!local,locale:'ko-KR',reducedMotion:'reduce',colorScheme:theme})
 const errors=[],p=await ctx.newPage(),k='sonhae-study:v2:'+track+':'
 p.setDefaultTimeout(14000)
 ctx.on('request',r=>{if(r.url().startsWith('http')&&(!local||new URL(r.url()).origin!==origin||r.method()!=='GET'))errors.push(r.method()+' '+r.url().split('?')[0].slice(0,90))})
 if(local)await ctx.route('**/*',async r=>{
  const req=r.request(),url=new URL(req.url())
  if(url.origin!==origin||req.method()!=='GET')return r.abort()
  if(url.pathname==='/api/paper')return r.fulfill({path:sheets.get(url.searchParams.get('id')),contentType:'application/pdf'})
  if(url.pathname.startsWith('/api/')){errors.push(url.pathname);return r.abort()}
  return r.continue()
 })
 p.on('pageerror',err=>errors.push(err.message))
 await p.addInitScript(({k,max,entries})=>{
  if(sessionStorage.getItem('qa-init'))return
  localStorage.setItem('sonhae:clock-paused','1')
  if(max)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  for(const [name,v] of Object.entries(entries))localStorage.setItem(k+name,JSON.stringify(v))
  sessionStorage.setItem('qa-init','yes')
 },{k,max,entries:{tab,'book:page':book,...entries}})
 const read=name=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),k+name)
 const write=(name,value)=>p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[k+name,value])
 const shot=async(loc,name)=>{
  if(!process.env.QA_IMAGES)return
  await loc.first().evaluate(e=>e.scrollIntoView({block:'start'}))
  await p.waitForTimeout(160)
  await p.screenshot({path:path.resolve(process.env.QA_IMAGES,name+'.png')})
 }
 const url=origin+'#'+encodeURIComponent(track)
 await p.goto(url)
 async function close(){
  await ctx.close()
  assert.deepEqual(errors,[])
 }
 return {ctx,p,k,read,write,shot,close,url,errors}
}
async function fit(loc,context=''){
 const wide=await loc.evaluateAll(nodes=>nodes.flatMap(root=>[root,...root.querySelectorAll('div,li,p,b,strong,label,summary,button,h2,h3,h4,h5,a,small,span,dl,dd,dt,table,td,th,select,textarea')].filter(s=>s.clientWidth&&s.scrollWidth>s.clientWidth+3&&!s.matches('input,textarea,[data-allow-pan],.q-page,.q-scroll')).map(s=>[s.className,s.tagName,s.clientWidth,s.scrollWidth,s.innerText?.slice(0,50)])))
 assert.deepEqual(wide.slice(0,6),[],context)
}
module.exports={session,withBrowser,fit}
