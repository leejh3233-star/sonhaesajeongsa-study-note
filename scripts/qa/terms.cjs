// 단원 용어 찾기, 화면 넘침, 사용자가 요청한 문구만 음성으로 보내는지 확인한다.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const data=require('../../src/learn/unitWords.json')
const source=process.argv[2]||'http://127.0.0.1:5178/'
const link=/^https?:/.test(source)?source:pathToFileURL(resolve(source)).href
const shots=process.env.TERM_SHOTS
async function check(browser,track,id,query,width,i){
 const ctx=await browser.newContext({locale:'ko-KR',viewport:{width,height:840},reducedMotion:'reduce',colorScheme:i%2?'dark':'light',offline:link.startsWith('file:'),serviceWorkers:'block'})
 const p=await ctx.newPage(),bad=[]
 p.setDefaultTimeout(14000)
 p.on('pageerror',e=>bad.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))bad.push(r.method())})
 await p.addInitScript((track)=>{
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  localStorage.setItem('sonhae-study:v2:'+track+':tab','"learn"')
  localStorage.setItem('sonhae-study:v2:'+track+':book:page','"shelf"')
  window.logSay=[]
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   getVoices:()=>[{lang:'ko-KR',localService:true}],
   speak(item){window.logSay.push(item.text);item.onstart?.();setTimeout(()=>item.onend?.(),10)},
   cancel(){}
  }})
 },track)
 const capture=async s=>{if(shots)await p.screenshot({path:resolve(shots,'term-'+id+s+'.png')})}
 const fits=async area=>assert.deepEqual(await area.evaluate(e=>[document.querySelector('main'),e,...e.querySelectorAll('*')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.className,x.clientWidth,x.scrollWidth]).slice(0,5)),[],id+' overflow')
 await p.goto(link+'#'+encodeURIComponent(track))
 const field=p.getByLabel('이론서 단원 찾기')
 await field.waitFor({timeout:32000})
 await field.fill(query)
 const result=p.locator('.sn-search-result .sn-found[data-result="'+id+'"]')
 await result.locator('.sn-hit').waitFor()
 assert.ok((await result.locator('.sn-hit').innerText()).includes(data[id][0][0]))
 assert.ok(await result.evaluate(e=>e.previousElementSibling.matches('.sn-volume-top,.sn-found:has(.sn-hit)')))
 await result.locator('.sn-hit summary').click()
 const preview=result.locator('.sn-hit')
 const listen=preview.getByRole('button',{name:'용어 듣기'})
 await listen.waitFor()
 assert.equal(await preview.locator('dt').first().innerText(),data[id][0][0])
 assert.equal(await p.evaluate(()=>logSay.length),0)
 await listen.click()
 await p.waitForFunction(()=>logSay.length>0)
 await listen.waitFor()
 assert.ok((await p.evaluate(()=>logSay.join(''))).includes(data[id][0][1].match(/[가-힣]{2,}/g)[0]))
 await p.evaluate(()=>{logSay.length=0})
 await fits(result)
 await result.locator('.sn-entry').click()
 const area=p.locator('.sn-reader .sn-unit-words[data-vocab="'+id+'"]')
 await area.locator(':scope>summary').click()
 const voice=area.getByRole('button',{name:'용어 듣기'})
 await voice.waitFor()
 assert.equal(await area.locator('dt').count(),data[id].length)
 assert.deepEqual(await area.locator('dt').allInnerTexts(),data[id].map(a=>a[0]))
 assert.equal(await area.locator('dd').count(),data[id].length)
 assert.equal(await p.evaluate(()=>logSay.length),0)
 await area.evaluate(e=>e.scrollIntoView({block:'start'}))
 assert.ok(await area.evaluate(e=>e.getBoundingClientRect().top>=document.querySelector('.sn-back').getBoundingClientRect().bottom))
 await fits(area)
 await capture('-read')
 await voice.click()
 await p.waitForFunction(()=>logSay.length>0)
 await voice.waitFor()
 const said=await p.evaluate(()=>logSay.join(''))
 assert.ok(said.includes(data[id][0][1].match(/[가-힣]{2,}/g)[0]),said)
 await area.locator(':scope>summary').click()
 await voice.waitFor({state:'detached'})
 await p.goBack()
 assert.equal(await field.inputValue(),query)
 await result.waitFor()
 await listen.waitFor()
 await fits(result)
 await capture('-search')
 if(track==='공통'){
   await field.fill('보험')
   await p.getByRole('button',{name:/검색 결과 더 보기/}).click()
   const extra=p.locator('.sn-found').nth(45)
   const key=await extra.getAttribute('data-result')
   await extra.locator('.sn-entry').click()
   await p.locator('.sn-chapter .sn-unit-words[data-vocab="'+key+'"]').waitFor()
   await p.goBack()
   assert.equal(await field.inputValue(),'보험')
   assert.equal(await extra.getAttribute('data-result'),key)
   await p.waitForFunction(key=>{
     const result=document.querySelector('[data-result="'+key+'"] .sn-entry')
     return result&&result.getBoundingClientRect().top<innerHeight-60&&result.getBoundingClientRect().bottom>55
   },key)
   const data=await p.evaluate(()=>JSON.stringify({history:history.state,cache:{...localStorage}}))
   assert(!data.includes('회 전 근 개')&&!Object.hasOwn(await p.evaluate(()=>history.state),'search'))
 }
 assert.deepEqual(bad,[])
 console.log('PASS',id,track,width,query,'단원 용어 표시 · 소리 요청 · 접기 · 뒤로 복귀')
 await ctx.close()
}
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
 try{
  for(const [i,row] of [['신체','M12','회 전 근 개',320],['차량','E37','mdps',320],['재물','K52','투자수익률',390],['공통','R1','손인',320]].entries())await check(b,...row,i)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
