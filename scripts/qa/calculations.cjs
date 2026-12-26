// node scripts/qa/calculations.cjs [주소 또는 단일 파일] [너비] [공통|신체|재물|차량]
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const origin=process.argv[2]||'http://127.0.0.1:5178/'
const width=Number(process.argv[3])||320
const url=/^https?:/.test(origin)?origin:pathToFileURL(resolve(origin)).href
const answers=require('./math-key.json')
const shots=process.env.QA_DIR
const track=process.argv[4]||'재물'
const subjects={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}[track]
assert(subjects,track)
const prefix='sonhae-study:v2:'+track+':'
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 const page=await browser.newPage({viewport:{width,height:870},colorScheme:width===390?'dark':'light',reducedMotion:'reduce'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(4200)
 try{
 await page.addInitScript(([prefix,width])=>{
   localStorage.setItem('sonhae:clock-paused','1')
   localStorage.setItem(prefix+'tab','"learn"')
   if(!localStorage.getItem(prefix+'book:page'))localStorage.setItem(prefix+'book:page','"math:unit"')
   if(width===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
   let queue=[]
   window.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
   Object.defineProperty(window,'speechSynthesis',{value:{
    getVoices:()=>[{voiceURI:'mock',name:'ko',localService:true,lang:'ko-KR'}],
    cancel(){queue=[]},speak(u){queue.push(u.text);window.readParts=queue;setTimeout(()=>u.onend?.(),3)},addEventListener(){},removeEventListener(){}
   }})
 },[prefix,width])
 await page.goto(url+'#'+encodeURIComponent(track))
 const panel=page.locator('.sn-case'),combo=page.getByLabel('계산 연습 주제')
 const raw=panel.locator('input'),confirm=panel.locator('button[type="submit"]')
 const button=name=>panel.getByRole('button',{name,exact:typeof name==='string'})
 const record=id=>page.evaluate(([prefix,key])=>JSON.parse(localStorage.getItem(prefix+'review')||'{}')[key],[prefix,'mk-math-'+id])
 const fit=async id=>{
   const bad=await page.locator('.sn-reader').evaluate(root=>[root,...root.querySelectorAll('main,button,details[open],div,p,b,h3,output,span,section,summary')].filter(el=>el.clientWidth>1&&el.scrollWidth>el.clientWidth+2).map(el=>[el.tagName,el.className,el.clientWidth,el.scrollWidth]))
   assert.deepEqual(bad,[],id+JSON.stringify(bad))
 }
 const amount=page.getByLabel('환산할 금액'),unit=page.getByLabel('입력 금액 단위'),out=page.locator('.sn-convert output')
 await unit.selectOption('억 원')
 await amount.fill('0.00000001');await amount.blur()
 assert.equal(await out.innerText(),'1원')
 await amount.fill('105,000')
 assert((await out.innerText()).includes('미만'))
 await amount.fill('12.34567891');await amount.blur()
 assert.ok((await out.innerText()).includes('1,234,567,891원'))
 await page.reload()
 await panel.waitFor()
 assert.equal(await amount.inputValue(),'12.34567891')
 await fit('환산')
 const categories=page.getByLabel('계산 분야')
 const tested=[]
 for(const name of await categories.locator('option').evaluateAll(els=>els.map(el=>el.value))){
  await categories.selectOption(name)
  const ids=await combo.locator('option').evaluateAll(els=>els.map(el=>el.value))
  tested.push(...ids)
  for(const id of ids){
  await combo.selectOption(id)
  for(let alt=0;alt<2;alt++){
   const key=id+'-'+alt,solution=answers[id][alt]
   if(alt)await button('숫자 바꿔 풀기').click()
   assert.equal(await panel.locator('.sn-stage').count(),alt?0:1,key)
   if(id==='mK9'&&alt){
    await page.evaluate(()=>{window.readParts=[];window.speechSynthesis.cancel()})
    await button('문제 듣기').click()
    await page.waitForFunction(()=>window.readParts?.length)
    assert(!(await page.evaluate(()=>window.readParts.join(' '))).includes('단계'))
   }
   if(!alt){
    await raw.fill('1,23,4')
    assert(await confirm.isDisabled())
    await raw.fill('987654321')
    await confirm.click()
    assert(await confirm.isDisabled())
    assert.ok(await panel.locator('.sn-retry').isVisible())
    assert.equal((await record(key)).lapses,1)
    await button(/다음 단계/).click()
    await button(/다음 단계/).click()
    assert.equal(await panel.locator('.sn-stage').count(),3)
    if(id==='mK50'||id==='unit'){
      await page.reload()
      await panel.waitFor()
      assert.equal(await raw.inputValue(),'987,654,321')
      assert.equal(await panel.locator('.sn-stage').count(),3)
      if(shots)await panel.screenshot({path:resolve(shots,'math-'+id+'-'+width+'.png')})
    }
    if(id==='mK9'){
      await button('여기까지 듣기').click()
      await page.waitForFunction(()=>window.readParts?.some(p=>p.includes('거꾸로')))
      assert((await page.evaluate(()=>window.readParts.join(' '))).includes('단계'))
      await page.locator('.sn-math-due summary').click()
      await page.locator('.sn-math-due .sn-entry').first().click()
      assert.equal(await raw.inputValue(),'')
      assert.equal(await panel.locator('.sn-stage').count(),0)
    }
    await fit(key)
   }
   await raw.fill(String(solution))
   await confirm.click()
   assert.ok(await panel.locator('.sn-right').isVisible(),key)
   assert((await panel.locator('.sn-right').innerText()).includes(solution.toLocaleString('ko-KR')))
   assert.equal((await record(key)).step,!alt&&id!=='mK9'?0:1,key)
   if(alt){
    await button(/풀이 시작/).click()
    await button(/다음 단계/).click()
    await button(/다음 단계/).click()
    await fit(key)
   }
   if(/^m[A-Z]/.test(id))assert.ok(await panel.locator('details.sn-words').count(),id)
  }
 }
 }
 const ids=tested
 assert.deepEqual(errors,[])
 assert.equal(await page.locator('.sn-math-due').count(),0)
 assert.deepEqual([...ids].sort(),Object.keys(answers).filter(k=>!/^m[A-Z]/.test(k)||subjects.includes(k[1])).sort())
 if(track==='재물'){
  assert.equal(ids.filter(x=>x.startsWith('mK')).length,49)
  assert(ids.includes('mK38')&&ids.includes('interest'),'새 회계 사례와 기존 공통 이자 연습을 모두 유지')
 }
 console.log('PASS',track,ids.length*2,'계산·단계·오답·복습·낭독·환산·저장',width)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
