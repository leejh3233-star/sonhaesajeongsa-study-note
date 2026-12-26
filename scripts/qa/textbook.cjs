// node scripts/qa/textbook.cjs [local portable.html] [full] [width]
const {chromium}=require('playwright'),assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url')
const source=process.argv[2],full=process.argv[3]==='full',width=Number(process.argv[4])||320
const chapters=require('../../src/learn/chapterCases.json'),worked=require('../../src/learn/worked.json')
const ids=Object.fromEntries([...fs.readFileSync('src/learn/library.ts','utf8').matchAll(/ ([BCRMWDAKSFEV]):\['[^']+','([0-9 ]+)'\]/g)].map(m=>[m[1],m[2].split(' ').map(n=>m[1]+n)]))
const config={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
const url=pathToFileURL(path.resolve(source)).href
let seen=0,drawings=0,math=0,sections=0,dated=0
async function inspect(browser,track,parts){
 const list=[...parts].flatMap(p=>ids[p])
 const ctx=await browser.newContext({viewport:{width,height:852},offline:true,locale:'ko-KR',serviceWorkers:'block',reducedMotion:'reduce',colorScheme:process.env.CHECK_THEME||(['신체','차량'].includes(track)?'dark':'light')})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(21000)
 p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url().split('?')[0])})
 const k='sonhae-study:v2:'+track+':'
 await p.addInitScript(([k,id])=>{
  if(!localStorage.getItem(k+'tab')){
   localStorage.setItem(k+'tab','"learn"')
   localStorage.setItem(k+'book:page',JSON.stringify('read:'+id))
  }
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem('sonhae-study:reading:v1','{"size":2,"gap":2}')
 },[k,list[0]])
 await p.goto(url+'#'+encodeURIComponent(track))
 const first=full?list:[list[0],list[1],list.at(-1)]
 for(const [i,id] of first.entries()){
  if(!full&&i===2){await p.evaluate(([k,id])=>localStorage.setItem(k+'book:page',JSON.stringify('read:'+id)),[k,id]);await p.reload()}
  const root=p.locator('.sn-chapter')
  await p.locator('.sn-chapter [data-unit="'+id+'"]').first().waitFor()
  const metrics=await root.evaluate(async(el,[id,chapter])=>{
   const check=(ok,txt)=>{if(!ok)throw Error(id+' '+txt)}
   const wait=async f=>{for(let a=0;a<75&&!f();a++)await new Promise(r=>setTimeout(r,10));check(f(),'렌더링')}
   const one=(s,b=el)=>b.querySelector(s),every=(s,b=el)=>[...b.querySelectorAll(s)]
   const open=async s=>{if(!one(s).open)one(s+'>summary').click();await wait(()=>one(s).open)}
   await open('.rc-page'); await wait(()=>one('.rc-text'))
   const text=one('.rc-text'),review=one('.rc-review')
   check(text.dataset.bookText===id&&review.dataset.review===id,'keys')
   check(every('tbody tr',text).length===3&&every('dl dt',text).length>0,'comparison')
   if(chapter)check(one('.rc-opening h3').textContent.replace(/[\s,]/g,'')===chapter[0].replace(/[\s,]/g,''),'chapter')
   check(every('.rc-path li',text).length===3&&one('.rc-example .rc-label').innerText.match(/제(3[7-9]|4[0-9])회/),'question')
   await open('.rc-result')
   check(every('.rc-result .answerText',text).length===2&&one('.rc-result .sn-source a',text),'source')
   check(one('.rc-wrong p',text).textContent!==one('.rc-right p',one('.rc-test')).textContent,'trap')
   for(const b of every('.rc-pick button',text)){
    b.click()
    await wait(()=>b.getAttribute('aria-pressed')==='true'&&one('.rc-test [role=status]'))
    check(one('.rc-test [role=status]').textContent.includes('바른 문장'),'solution')
   }
   await open('.rc-review>details:first-of-type')
   await wait(()=>one('.rc-review li'))
   await open('.rc-issue');await wait(()=>one('.rc-issue textarea'))
   check(one('.rc-review small').textContent.includes('자료 기준'),'date')
   const link=new URL(one('.rc-issue a').href)
   check(link.hostname==='github.com'&&link.searchParams.get('title').includes('단원 '+id+' ·'),'issue')
   check(!/NaN|undefined|�|Infinity/.test(text.innerText),'text')
   const sizes=[el,text,...every('.rc-text :is(table,caption,td,th,h3,h4,label,dd,dt,p,strong,a,button,li,summary),.rc-review :is(summary,p,li,a,button,textarea,select)')]
   const wide=sizes.filter(s=>s.clientWidth&&s.scrollWidth>s.clientWidth+2)
   check(!wide.length,'가로 넘침 '+wide.slice(0,3).map(s=>[s.className,s.tagName,s.scrollWidth,s.clientWidth,s.textContent.slice(0,35)].join('/')).join(' '))
   check(text.querySelectorAll('button').length>=4,'interaction')
   const basis=every('[data-law-editions] a')
   for(const a of basis){
    const url=new URL(a.href)
    const day=url.searchParams.get('efYd')
    check(url.hostname.endsWith('law.go.kr')&&/^\d{8}$/.test(day)&&a.innerText.replaceAll('.','').includes(day),'시행본 원문 일치')
    if(day>'20261227')check(a.innerText.includes('시행 예정'),'예정 구분')
   }
   return {formula:!!one('.rc-formula'),illustration:!!one('.sn-cell'),dated:!!basis.length}
  },[id,chapters[id]])
  if(!i){
   const draft=p.locator('.rc-issue textarea').first()
   await draft.fill('비공개 답안 연습 8732')
   await p.getByRole('button',{name:'초안 저장',exact:true}).first().click()
   assert(!decodeURIComponent(await p.locator('.rc-issue a').first().getAttribute('href')).includes('8732'))
   await p.reload()
   await p.locator('.rc-text').waitFor()
   if(!await p.locator('.rc-issue').first().evaluate(e=>e.open))await p.locator('.rc-issue summary').first().click()
   assert.equal(await p.locator('.rc-issue textarea').first().inputValue(),'비공개 답안 연습 8732')
  }
  seen++;if(metrics.dated)dated++;if(metrics.formula)math++;if(metrics.illustration)drawings++;if(chapters[id])sections++
  if((full||i===0)&&i<first.length-1)await p.getByRole('button',{name:/^다음 단원/}).first().evaluate(e=>e.click())
  if(seen%100===0)console.log('OK',track,id,seen)
 }
 assert.deepEqual(errors,[])
 await ctx.close()
 console.log('PASS',track,first.length,width)
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
  for(const [track,parts]of Object.entries(config))await inspect(browser,track,parts)
  if(full){assert.equal(seen,new Set(Object.values(worked).map(a=>a[0])).size);assert.equal(sections,Object.keys(chapters).length);assert.equal(drawings,seen)}
  console.log('PASS',JSON.stringify({seen,drawings,math,sections,dated}))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
