// node scripts/qa/contrast.cjs [파일 또는 주소] [full]
// 단색 배경의 실제 텍스트 노드를 검사한다. 그라데이션·이미지·그림 위의 글자는 실화면 확인 대상.
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const twins=require('../../src/learn/twins.json')
const worked=require('../../src/learn/worked.json')
const input=process.argv[2]||'http://127.0.0.1:5178/'
const base=/^https?:/.test(input)?input:pathToFileURL(resolve(input)).href
const full=process.argv[3]==='full'
const routes={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
function colors(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1
 const pixels=canvas.getContext('2d',{willReadFrequently:true})
 const cache=new Map()
 const rgb=c=>{
  if(cache.has(c))return cache.get(c)
  pixels.clearRect(0,0,1,1)
  pixels.fillStyle=c
  pixels.fillRect(0,0,1,1)
  const a=Array.from(pixels.getImageData(0,0,1,1).data)
  a[3]/=255
  cache.set(c,a)
  return a
 }
 const mix=(under,over)=>[0,1,2].map(i=>over[i]*over[3]+under[i]*(1-over[3]))
 const lum=rgb=>rgb.map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0)
 const ratio=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 const issue=[],seen=new Set()
 let count=0,layers=0
 const describe=node=>node.localName+(node.classList.length?'.'+Array.from(node.classList).slice(0,2).join('.'):node.ariaPressed?'['+node.ariaPressed+']':'')
 for(const el of document.querySelectorAll('main *,nav *,[role="dialog"] *,dialog *')){
  if(!(el instanceof HTMLElement)||!el.getClientRects().length||el.closest('template,style,script,option,button:disabled,.sr-only')||!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))continue
  const text=[...el.childNodes].map(n=>n.nodeType===3?n.textContent.trim():'').join(' ').trim()
  if(!text||text.match(/^[\s\d_•·→‹›✓+×=·\-]+$/)&&text.length<2)continue
  const style=getComputedStyle(el)
  const f=rgb(style.color)
  if(!f[3])continue
  const colors=[]
  let image=false
  for(let e=el;e;e=e.parentElement){
   const s=getComputedStyle(e)
   const bg=rgb(s.backgroundColor)
   if(e.matches('.sn-front,.sn-booktop')){
    // 표지의 밝은 바탕에서 가장 짙은 쪽을 근사. 그림과 글자 겹침은 별도로 본다.
    colors.push(rgb(s.getPropertyValue('--sn-tone').trim()))
    break
   }
   if(s.backgroundImage!=='none'||s.opacity<1){image=true;break}
   if(bg[3]>0)colors.push(bg)
   if(bg[3]===1)break
  }
  if(image){layers++;continue}
  const background=colors.reverse().reduce(mix,matchMedia('(prefers-color-scheme: dark)').matches?[18,18,18]:[255,255,255])
  const ink=mix(background,f)
  const r=ratio(lum(ink),lum(background)),size=parseFloat(style.fontSize)
  const required=size>=24||(size>=18.66&&+style.fontWeight>=700)?3:4.5
  count++
  if(r+.001<required){
    const where=[describe(el.parentElement),describe(el)].join('>')
    const hex=v=>v.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('')
    const tag=where+' '+hex(ink)+'/'+hex(background)
    if(!seen.has(tag))issue.push({where:tag,r:+r.toFixed(3),min:required,text:text.slice(0,29)})
    seen.add(tag)
  }
 }
 return {count,layers,issue}
}
async function visit(b,track,parts,scheme,failures){
 const width=scheme==='dark'?390:320
 const ctx=await b.newContext({viewport:{width,height:848},isMobile:true,hasTouch:true,colorScheme:scheme,locale:'ko-KR',offline:base.startsWith('file:'),reducedMotion:'reduce',serviceWorkers:'block'})
 const p=await ctx.newPage(),prefix='sonhae-study:v2:'+track+':',errors=[]
 p.setDefaultTimeout(15000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',req=>{if(!['GET','HEAD'].includes(req.method()))errors.push(req.method())})
 await p.addInitScript(width=>{
  localStorage.setItem('sonhae:clock-paused','1')
  if(width===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },width)
 await p.goto(base+'#'+encodeURIComponent(track))
 const find=sel=>p.locator(sel).first()
 const click=sel=>find(sel).evaluate(el=>el.click())
 let total=0,photos=0,steps=0
 const scan=async name=>{
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const {count,layers,issue}=await p.evaluate(colors)
  total+=count;photos+=layers;steps++
  for(const r of issue){
   const key=scheme+' '+r.where
   if(failures.has(key))continue
   failures.add(key);console.log(scheme,track,name,JSON.stringify(r))
  }
  if(process.env.CONTRAST_SHOTS&&['today','shelf','focus','map','twin','answer','read'].includes(name))await p.screenshot({path:resolve(process.env.CONTRAST_SHOTS,'theme-'+track+width+'-'+name+'.png')})
 }
 const open=async page=>{
  await p.evaluate(([key,v])=>{
   localStorage.setItem(key+'tab','"learn"')
   localStorage.setItem(key+'book:page',JSON.stringify(v))
  },[prefix,page])
  await p.reload()
  await find('.sn-reader .sn-back').waitFor()
 }
 await find('.sn-front').waitFor()
 await scan('today')
 const tap=async(name,label)=>{
  await p.getByRole('button',{name,exact:typeof name==='string'}).first().evaluate(e=>e.click())
  await scan(label)
 }
 if(full||process.env.CHECK_MENUS){
  await tap('5문제 시작','flash')
  await tap('정답 보기','flip')
  await tap('몰라요','flash2')
  await tap('잠깐 쉬기','pause')
  await tap(/비교 · 단서/,'hints')
  await tap('단서 하나씩 시작','hint')
  await tap(/첫 단서/,'hint1')
  await tap('게임','game')
  await click('main [data-practice="slow"]')
  await scan('slow')
  await click('main .sn-untimed:visible .grid button')
  await scan('picked')
  await click('main .sn-untimed:visible .sn-fact-bridge>summary')
  await find('main .sn-untimed:visible .sn-fact-flow').waitFor()
  await scan('flow')
  await tap('마지막 칸 가리고 말하기','masked')
  await tap('말한 뒤 확인하기','revealed')
  await tap('게임 목록','resume')
  await tap('더보기','more')
  for(const [name,tag] of [[/필수 암기 숫자/,'must'],[/용어 찾기 쉬운/,'search'],[/용어 카드 뒤집/,'cards'],[/문장 · 사진 풀기/,'photo'],[/내 용어 추가 나만/,'add'],[/퀴즈 · 빈칸 약한/,'quiz']]){
   await tap(name,tag)
   if(tag==='quiz'){
    await p.getByRole('tab',{name:/빈칸/}).first().evaluate(t=>t.click())
    await scan('blankStart')
    await tap('빈칸 퀴즈 시작하기','blankQuestion')
    await click('main section[aria-label="빈칸 퀴즈"] .grid.grid-cols-2.gap-2 button:visible')
    await find('main section[aria-label="빈칸 퀴즈"] .answerReview').waitFor()
    await scan('blankAnswer')
   }
   await tap('더보기','menu')
  }
  await tap('기출','exam')
  if(track!=='공통'){
   await tap(/2026년 · 제49회 1번/,'written')
   await tap('실전','practice')
   if(track!=='신체')await tap('계산 연습','calculate')
   await tap(/약술 따라 쓰기/,'essay')
  }else await tap('기출 단어 분석 보기','terms')
 }
 if(!process.env.MENU_ONLY){
 for(const page of ['shelf','focus','math:unit','pocket','picks']){
  await open(page)
  await scan(page)
  if(page==='focus'){
   await click('.sn-strategy>.sn-primary')
   await click('.sn-strategy .sn-import button:first-child')
   await click('.sn-target-top')
   await scan('target')
  }
 }
 for(const part of (full?parts:parts[0])){
  const first=Object.keys(twins).find(k=>k[0]===part)
  if(first){
   await open('chapters:'+part)
   await find('.sn-ch-map').waitFor()
   await scan('map')
   await click('[data-twin="'+first+'"]')
   await find('.sn-twin').waitFor()
   await scan('twin')
   await click('.sn-twin [data-side]')
   await find('.sn-twin-ok').waitFor()
   await scan('twinPick')
  }
  const pid=Object.keys(worked).find(k=>worked[k][0][0]===part&&worked[k][11]!=='a')
  const unit=worked[pid][0]
  for(const key of ['read','drill','lesson','notes','examples','paper']){
   await open(key+':'+(['lesson','paper'].includes(key)?pid:unit))
   if(key==='paper'){
    await find('.q-view,.q-error').waitFor()
    await scan('paper')
    await p.getByRole('button',{name:'답안·해설 보기',exact:true}).first().evaluate(b=>b.click())
    await find('.sn-reader .answer-tools').waitFor()
    await scan('answer')
   }else await scan(key)
  }
 }
 }
 assert.deepEqual(errors,[])
 assert(total>120)
 console.log('READ',scheme,track,width,steps,'views',total,'flat text nodes',photos,'manual')
 await ctx.close()
}
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
 const failures=new Set()
 try{
  for(const scheme of ['light','dark'])for(const [track,parts] of Object.entries(routes)){
    if(!process.env.CONTRAST_TRACK||process.env.CONTRAST_TRACK.includes(track))await visit(b,track,parts,scheme,failures)
  }
  assert.equal(failures.size,0,'점검할 색 조합 '+failures.size)
  console.log('PASS 밝은 화면과 어두운 화면의 단색 배경 글자 대비')
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
