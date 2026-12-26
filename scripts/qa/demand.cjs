// node scripts/qa/demand.cjs [파일 또는 로컬 주소] [full]
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const prompts=require('../../src/learn/demands.json')
const types=require('../../src/learn/demandKinds.json')
const notes=require('../../src/learn/worked.json')
const source=process.argv[2]||'http://127.0.0.1:5178/'
const link=/^https?:/.test(source)?source:pathToFileURL(resolve(source)).href
const full=process.argv[3]==='full'
const shots=process.env.CHECK_SHOTS
const routes={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
const choices=['x','n','g','v','o']
async function visit(browser,track,width){
 const mobile=width<760
 const ctx=await browser.newContext({locale:'ko-KR',isMobile:mobile,hasTouch:true,viewport:{width,height:851},reducedMotion:'reduce',colorScheme:width===390?'dark':'light',offline:link.startsWith('file:'),serviceWorkers:'block'})
 const p=await ctx.newPage(),bad=[]
 p.setDefaultTimeout(15500)
 p.on('pageerror',e=>bad.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||link.startsWith('file:')&&/https?:/.test(r.url()))bad.push(r.method())})
 const prefix='sonhae-study:v2:'+track+':'
 await p.addInitScript((pre)=>{
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  if(!localStorage.getItem(pre+'book:page')){
   localStorage.setItem(pre+'tab','"learn"')
   localStorage.setItem(pre+'book:page','"focus"')
  }
  window.logSay=[]
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   getVoices:()=>[{lang:'ko-KR',localService:true}],
   speak(item){window.logSay.push(item.text);item.onstart?.();setTimeout(()=>item.onend?.(),6)},
   cancel(){}
  }})
 },prefix)
 const first=track==='공통'
 const top=p.locator('.sn-reader'),shelf=top.locator('.sn-pattern')
 const scrollArea=e=>e.scrollIntoView({block:'start',behavior:'instant'})
 const capture=async (area,s)=>{
   if(!shots)return
   await area.evaluate(scrollArea)
   await p.screenshot({path:resolve(shots,'demand-'+track+'-'+width+'-'+s+'.png')})
 }
 const fits=async area=>assert.deepEqual(await area.evaluate(e=>[document.querySelector('main'),e,...e.querySelectorAll('*')].filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2).map(x=>[x.tagName,x.className,x.clientWidth,x.scrollWidth,x.textContent.slice(0,16)]).slice(0,5)),[])
 const value=key=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefix+key)
 const btn=(root,name)=>root.getByRole('button',{name,exact:true})
 const subject=top.getByLabel('기출 빈도 과목')
 const route=()=>value('book:page')
 const checks=top.locator('.sn-demand')
 const canary='연습장에만 둔 글'
 const inputs=top.locator('.sn-draft textarea')
 await p.goto(link+'#'+encodeURIComponent(track))
 await shelf.waitFor({timeout:30000})
 let n=0
 for(const [index,code]of [...routes[track]].entries()){
   if(!full&&index)break
   await subject.selectOption(code)
   const expected=first?choices:Object.keys(types[code])
   assert.equal(await shelf.locator('.sn-pattern-link').count(),3)
   await shelf.locator('.sn-pattern-more').click()
   const rows=shelf.locator('.sn-pattern-row')
   assert.equal(await rows.count(),expected.length)
   for(const row of await rows.all()){
    const key=await row.getAttribute('data-type')
    const label=first?null:types[code][key][0]
    assert.ok(expected.includes(key))
    const active=Object.entries(notes).filter(([id,r])=>r[0][0]===code&&(first?r[11]===key:prompts[id].some(i=>i[0].includes(key))))
    const dates=new Set(active.map(([id])=>+(first?id.split('-')[0]:id.split('-').at(-2))))
    const toggle=row.locator('.sn-pattern-link')
    await toggle.click()
    const card=row.locator('.sn-pattern-sample')
    await card.waitFor()
    if(label)assert.equal(await toggle.locator('strong').evaluate(s=>s.firstChild.textContent),label)
    assert.equal(await toggle.locator('strong small').innerText(),active.length+'문제')
    assert.equal(await toggle.locator('i.on').count(),dates.size)
    assert.ok((await card.innerText()).includes('최근 5회 중 '+[...dates].filter(y=>y>=45).length+'회 · 전체 '+active.length+'문제'))
    assert.equal(await card.locator('.sn-entry').count(),Math.min(active.length,4))
    await fits(row)
    n++
    if(!full||index===0&&n===1){
      if(n===1){
       await capture(shelf,'shelf')
       await btn(card,'공부법 듣기').tap()
       await p.waitForFunction(()=>window.logSay.length>0)
       await btn(card,'공부법 듣기').waitFor()
      }else break
      await card.locator('button.sn-primary').tap()
      await top.locator('.sn-panel>.sn-memory').waitFor()
      const initial=await route()
      assert.ok(initial.startsWith('pattern:')&&initial.endsWith(':'+key))
      const id=initial.split(':')[1]
      await top.locator('.q-view,.q-error').first().waitFor()
      assert.equal(await top.locator('.sn-demand').count(),first?0:1)
      if(!first){
       await inputs.fill(canary)
       await checks.locator('summary').click()
       const list=checks.locator('li')
       await list.first().waitFor()
       assert.equal(await list.count(),prompts[id].length)
       const press=i=>list.first().locator('button').nth(i).tap()
       await press(0)
       assert.equal(await value('book:demand:'+id),'1'.padEnd(prompts[id].length,'0'))
       await press(1)
       assert.equal(await value('book:demand:'+id),'2'.padEnd(prompts[id].length,'0'))
       if(prompts[id].length>1)await list.nth(1).locator('button').first().click()
       await fits(checks)
       await capture(checks,'list')
       await p.evaluate(()=>window.logSay=[])
       await btn(checks,'물음 듣기').click()
       await p.waitForFunction(()=>window.logSay.length>1)
       await btn(checks,'물음 듣기').waitFor()
       assert.ok(!(await p.evaluate(()=>window.logSay.join(''))).includes(canary))
       const part=checks.locator('.sn-answer-part')
       const get=text=>btn(part,text)
       const activate=async()=>{await btn(checks,'한 항목씩 말해 보기').tap();await part.waitFor();assert.equal(await part.getAttribute('data-item'),'0')}
       const listen=async(label,expected)=>{
        await p.evaluate(()=>{window.logSay=[]})
        await get(label).tap()
        await p.waitForFunction(()=>window.logSay.length>0)
        await get(label).waitFor()
        const clips=await p.evaluate(()=>window.logSay)
        assert.ok(clips.every(v=>v&&v.length<=120&&!v.includes(canary)&&!v.match(/undefined|NaN/)))
        const speech=clips.join(' ')
        if(expected)assert(speech.includes(expected),label+' '+speech.slice(0,90))
        return speech
       }
       await activate()
       await fits(part)
       assert.equal(await part.locator('.sn-part-clue,.answerText').count(),0)
       const question=await listen('이 물음 듣기')
       await get('힌트').tap()
       const hint=await listen('단서 듣기')
       assert.notEqual(hint,question)
       assert.equal(await part.locator('.answerText').count(),0)
       await fits(part)
       await capture(part,'cue')
       await get('예시 답안 보기').tap()
       assert.equal(await part.locator('aside').count(),0)
       assert.equal(await part.locator('.sn-part-why').count(),0)
       await listen('이 부분 듣기','학습용 예시')
       await part.locator('.sn-part-explain').tap()
       await listen('전체 풀이 듣기','전체 풀이')
       await fits(part)
       await capture(part.locator('.sn-part-answer'),'part')
       await get('가리고 다시 말하기').tap()
       assert.equal(await part.locator('.sn-part-clue,.answerText').count(),0)
       assert.equal(await listen('이 물음 듣기'),question)
       if(prompts[id].length>1){
        await get('힌트').tap()
        await get('다음 물음 ›').tap()
        assert.equal(await part.getAttribute('data-item'),'1')
        assert.equal(await part.locator('.sn-part-clue,.answerText').count(),0)
        assert.notEqual(await listen('이 물음 듣기'),question)
        await get('‹ 이전 물음').tap()
        assert.equal(await part.getAttribute('data-item'),'0')
       }
       await get('점검 목록으로').tap()
       await list.first().waitFor()
       assert.equal((await value('book:demand:'+id))[0],'2')
       assert.equal(await inputs.inputValue(),canary)
       assert.equal(await top.locator('.basicLesson').count(),0)
       await top.getByRole('button',{name:/답안·해설 보기/}).first().click()
       await top.locator('.answer-tools select').selectOption('.sn-demand')
       await checks.locator('.sn-demand-pick').first().waitFor()
       assert.equal(await list.first().locator('button').nth(1).getAttribute('aria-pressed'),'true')
       assert.equal(await inputs.inputValue(),canary)
       await fits(checks)
       await capture(checks,'reveal')
      }
      await btn(top,'다음 기출 ›').click()
      await p.waitForFunction(([key,v])=>JSON.parse(localStorage.getItem(key))!==v,[prefix+'book:page',initial])
      assert.ok((await route()).startsWith('pattern:')&&(await route()).endsWith(':'+key))
      if(!first)assert.equal(await inputs.inputValue(),'')
      await p.goBack()
      await p.waitForFunction(([key,v])=>JSON.parse(localStorage.getItem(key))===v,[prefix+'book:page',initial])
      if(!first)assert.equal(await inputs.inputValue(),canary)
      await top.locator('.sn-back button').first().click()
      await card.waitFor()
      if(!first){
        const pending=shelf.locator('.sn-pattern-retry')
        await pending.getByRole('button',{name:/다시 확인할 답안/}).tap()
        assert.equal(await pending.locator('.sn-entry').count(),1)
        assert.ok((await pending.innerText()).includes(prompts[id][0][2]))
        await pending.locator('.sn-entry').tap()
        await p.reload()
        await checks.locator('summary').waitFor()
        assert.equal(await inputs.inputValue(),canary)
        assert.equal(await route(),'paper:'+id)
        await checks.locator('summary').click()
        await btn(checks,'한 항목씩 말해 보기').tap()
        assert.equal(await checks.locator('.sn-answer-part').getAttribute('data-item'),'0')
        assert.equal(await checks.locator('.sn-answer-part .answerText').count(),0)
        await btn(checks,'예시 답안 보기').tap()
        const again=btn(checks,'✓ 다시 확인')
        assert.equal(await again.getAttribute('aria-pressed'),'true')
        await again.tap()
        await btn(checks,'점검 목록으로').tap()
        assert.equal((await value('book:demand:'+id)).includes('2'),false)
        await top.locator('.sn-back button').first().click()
        await shelf.waitFor()
        assert.equal(await pending.count(),0)
        await toggle.click()
      }
    }
    if(!full)break
   }
 }
 assert.deepEqual(bad,[])
 await ctx.close()
 console.log('PASS',track,width,n,'유형 합계와 회차 · 연속 풀기 · 듣기 · 복습 · 이전 화면')
}
;(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_BIN})
 try{for(const tr of Object.keys(routes))for(const width of full?[320,390,1280]:[320])await visit(browser,tr,width)}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
