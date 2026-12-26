const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const input=process.argv[2]||'http://127.0.0.1:5178/'
const file=!/^https?:/.test(input)
const url=file?pathToFileURL(resolve(input)).href:input
const shots=process.env.PEEK_SHOTS
async function run(browser,track,id,width){
 const ctx=await browser.newContext({viewport:{width,height:830},hasTouch:true,isMobile:width<600,offline:file,serviceWorkers:'block',locale:'ko-KR',reducedMotion:'reduce',colorScheme:width===390?'dark':'light'})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(22000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(file&&/^https?:/.test(r.url())||!['GET','HEAD'].includes(r.method()))errors.push(r.method())})
 await p.addInitScript(({id,track,width})=>{
  const pre='sonhae-study:v2:'+track+':'
  localStorage.setItem(pre+'tab','"learn"')
  localStorage.setItem(pre+'book:page',JSON.stringify('paper:'+id))
  localStorage.setItem('sonhae:clock-paused','1')
  if(width===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },{id,track,width})
 await p.goto(url+'#'+encodeURIComponent(track))
 const view=p.locator('.sn-reader'),back=view.locator('.sn-back')
 const first=track==='공통'
 await view.locator('.q-view').first().waitFor()
 const input=view.locator('textarea').first(),pick=view.locator('[aria-label="연습 보기"] button').nth(1)
 if(first)await pick.click()
 else await input.fill('제2문을 쓰고 있어요.')
 await view.getByRole('button',{name:'답안·해설 보기'}).first().click()
 const tools=view.locator('.answer-tools')
 const toc=tools.getByRole('combobox')
 await toc.waitFor()
 const options=await toc.locator('option').evaluateAll(items=>items.map(e=>e.value).filter(Boolean))
 assert.ok(options.includes('.sn-unit-words')&&options.includes('.sn-path')&&options.includes('.basicLesson')&&options.includes('last'))
 const scroll=()=>p.evaluate(()=>document.querySelector('[data-generated-space-root]').scrollTop)
 const check=async selector=>{
   const bad=await tools.evaluate((e,selector)=>{
     const a=e.getBoundingClientRect(),b=e.closest('.sn-reader').querySelector('.sn-back').getBoundingClientRect()
     const t=selector==='last'?null:e.parentElement.querySelector(selector)
     const overflow=[e,...e.querySelectorAll('button,select')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2)
     return [Math.round(a.top),Math.round(b.bottom),Math.round(t?.getBoundingClientRect().top??500),Math.round(a.bottom),overflow.map(x=>x.className),t?.tagName==='DETAILS'&&!t.open]
   },selector)
   const [bar,menu,item,bottom,wide,closed]=bad
   assert.ok(bar>=menu-2&&bottom<660&&!wide.length&&!closed&&item>=bottom-2,track+' '+id+' '+selector+' '+JSON.stringify(bad))
 }
 for(const item of options){
  await toc.selectOption(item)
  await p.waitForTimeout(135)
  await check(item)
  if(item==='.sn-unit-words')await view.locator('.sn-unit-words .sn-listen').waitFor()
 }
 await toc.selectOption('.sn-path')
 const press=tools.getByRole('button',{name:'문제 다시 보기',exact:true})
 await press.waitFor()
 if(shots)await p.screenshot({path:resolve(shots,'jump-'+track+width+'.png')})
 const y=await scroll()
 await press.tap()
 const dialog=p.getByRole('dialog',{name:'풀던 문제 다시 보기'})
 await dialog.locator('.q-view').waitFor()
 const original=dialog.getByRole('button',{name:'원본 보기'})
 if(await original.count())await original.click()
 await dialog.locator('canvas[data-painted="true"]').first().waitFor()
 await dialog.getByRole('button',{name:'문제 확대'}).click()
 assert.match(await dialog.getByRole('button',{name:'화면 폭에 맞추기'}).innerText(),/150%/)
 assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.querySelector('.q-frame').scrollWidth>el.querySelector('.q-frame').clientWidth))
 if(shots)await p.screenshot({path:resolve(shots,'peek-'+track+width+'.png')})
 if(first)await p.keyboard.press('Escape')
 else await dialog.getByRole('button',{name:'해설로',exact:true}).click()
 await dialog.waitFor({state:'detached'})
 assert.equal(await press.evaluate(el=>el===document.activeElement),true)
 assert.ok(Math.abs(y-await scroll())<3,'풀이 줄이 이동했음 '+y+' → '+await scroll())
 if(first)assert.equal(await pick.getAttribute('aria-pressed'),'true')
 else assert.equal(await input.inputValue(),'제2문을 쓰고 있어요.')
 // 펼친 도식 때문에 페이지 길이가 달라져도 마지막에 누른 버튼으로 복귀한다.
 const say=view.locator('.sn-quick>.sn-pocket-slim')
 await say.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}))
 const expectedY=await say.evaluate(b=>b.getBoundingClientRect().top)
 await say.click()
 await view.locator('.sn-turn').waitFor()
 if(first)await p.goBack()
 else await back.getByRole('button',{name:/보던 곳으로/}).click()
 await toc.waitFor()
 await p.waitForFunction(y=>{
   const b=document.querySelector('.sn-quick>.sn-pocket-slim')
   return b&&Math.abs(b.getBoundingClientRect().top-y)<3
 },expectedY)
 await p.waitForTimeout(280)
 assert.ok(Math.abs(await say.evaluate(b=>b.getBoundingClientRect().top)-expectedY)<3,'듣고 돌아온 줄')
 if(first)assert.equal(await pick.getAttribute('aria-pressed'),'true')
 else assert.equal(await input.inputValue(),'제2문을 쓰고 있어요.')
 await p.reload()
 await toc.waitFor()
 await view.getByRole('button',{name:'답안·해설 닫기'}).first().click()
 await p.reload()
 await view.getByRole('button',{name:'답안·해설 보기'}).first().waitFor()
 assert.equal(await tools.count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS',id,width,options.length,'풀이 이동 · 원본 확대 · 같은 줄 복귀 · 듣고 돌아오기 · 열고 닫은 상태 복원')
 await ctx.close()
}
;(async()=>{
 const b=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
 try{
  for(const [track,id,width] of [['공통','49-보험업법-1',320],['재물','재물-회계원리-38-5',320],['신체','신체-제3보험-49-6',390],['차량','차량-구조·정비-49-1',1280]])await run(b,track,id,width)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
