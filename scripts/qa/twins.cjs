// node scripts/qa/twins.cjs [URL 또는 파일] [full] · 새 학습 기록만 사용한다.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const cards=require('../../src/learn/twins.json')
const cues=require('../../src/learn/twinCues.json')
const solutions=require('../../src/learn/worked.json')
const input=process.argv[2]||'http://127.0.0.1:5178/'
const full=process.argv[3]==='full'
const base=/^https?:/.test(input)?input:pathToFileURL(resolve(input)).href
const tracks={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
const shots=process.env.TWIN_SHOTS
const nap=ms=>new Promise(r=>setTimeout(r,ms))
async function test(b,track,width,parts){
 const ctx=await b.newContext({viewport:{width,height:845},hasTouch:true,isMobile:width<600,offline:base.startsWith('file:'),serviceWorkers:'block',locale:'ko-KR',reducedMotion:'reduce',colorScheme:width===390?'dark':'light'})
 const p=await ctx.newPage(),errors=[]
 const prefix='sonhae-study:v2:'+track+':'
 p.setDefaultTimeout(14500)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||base.startsWith('file:')&&/^https?:/.test(r.url()))errors.push(r.method()+' '+r.url().slice(0,63))})
 const init=parts[0]
 await p.addInitScript(({prefix,width,init})=>{
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem(prefix+'tab','"learn"')
    if(!localStorage.getItem(prefix+'book:page'))localStorage.setItem(prefix+'book:page',JSON.stringify('chapters:'+init))
    if(width===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },{prefix,width,init})
 const view=p.locator('.sn-reader')
 const map=view.locator('.sn-ch-map')
 const body=p.locator('.sn-twin')
 const step=body.locator('.sn-twin-at')
 const btn=(el,name)=>el.getByRole('button',{name,exact:typeof name==='string'}).first()
 const snap=async name=>{if(shots)await p.screenshot({path:resolve(shots,'pair-'+track+width+'-'+name+'.png')})}
 const read=key=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefix+key)
 const boot=async segment=>{
   await p.evaluate(([k,page])=>localStorage.setItem(k,JSON.stringify(page)),[prefix+'book:page',segment])
   await p.reload()
 }
 const fit=async name=>{
  const bad=await view.evaluate(box=>[document.querySelector('main'),box,...box.querySelectorAll('button,b,small,strong,p,.sn-twin,.sn-panel,.sn-ch-key,.sn-ch-more,.sn-map-link,.sn-twin-review span')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.tagName,e.className,e.clientWidth,e.scrollWidth,e.innerText.slice(0,25)]))
  assert.deepEqual(bad,[],name+' '+JSON.stringify(bad))
 }
 await p.goto(base+'#'+encodeURIComponent(track))
 const top=view.locator('.sn-back')
 const total=[]
 for(const part of parts){
   const ids=Object.keys(cards).filter(k=>k[0]===part)
   if(!ids.length)continue
   if(part!==init)await boot('chapters:'+part)
   await map.locator('.sn-twin-link').first().waitFor()
   const entries=map.locator('article')
   const keys=await entries.evaluateAll(items=>items.map(el=>el.dataset.map))
   assert.deepEqual(keys.slice().sort(),ids.slice().sort())
   const freq=await entries.evaluateAll(items=>items.map(el=>el.querySelectorAll('.sn-freq [data-in=true]').length))
   assert.deepEqual(freq,[...freq].sort((a,b)=>b-a))
   if(part==='E')assert.ok((await view.locator('[data-map="E22"]').innerText()).includes('13회 중 12회 · 15문제'))
   await fit(part+' 순위')
   if(part===init)await snap('rank')
   await btn(map,'목차순').click()
   assert.deepEqual(await entries.evaluateAll(items=>items.map(el=>el.dataset.map)),ids)
   await btn(map,'내 복습').click()
   assert.equal(await entries.count(),0)
   await btn(map,'목차순').click()
   for(const [i,first] of (full||width===320?ids:[ids[0]]).entries()){
    const card=cards[first]
    const link=map.locator('[data-twin="'+first+'"]')
    const back=btn(top,'보던 곳으로').or(btn(top,/보던 곳/)).first()
    await link.evaluate(e=>e.click())
    await body.waitFor()
    assert.equal(await body.getAttribute('data-ch'),first)
    await fit(first)
    const runKey='book:twin:'+first
    const readRun=()=>read(runKey)
    await p.waitForFunction(k=>localStorage.getItem(k),prefix+runKey)
    const seed=(await readRun()).seed
    if(!i&&part===init)await snap('first')
    for(const t of [0,1]){
      const side=(seed&1)^t
      const [paper,q,a,why]=card[2][side]
      assert.ok((await step.innerText()).includes((t+1)+' / 2'))
      assert.equal(await body.locator('[data-side]').count(),2)
      const selected=t||i%2?side:1-side
      const pick=body.locator('[data-side="'+selected+'"]')
      if(!i)await pick.tap()
      else await pick.evaluate(e=>e.click())
      await body.locator('.sn-twin-ok').waitFor()
      assert.equal(await body.locator('.sn-twin-no').count(),Number(selected!==side))
      assert.ok((await body.locator('.sn-twin-ok small').textContent()).includes(cues[first][side]))
      assert.equal(await body.locator('.sn-wrong-cue').count(),Number(!t&&selected!==side))
      if(!t&&selected!==side){
       const counter=body.locator('.sn-wrong-cue')
       await counter.locator('summary').evaluate(s=>s.click())
       const explanation=await counter.innerText()
       assert.ok(explanation.includes(cues[first][selected])&&explanation.includes(card[2][selected][2]))
       assert.ok(explanation.includes(card[2][selected][3].slice(0,8)))
       await fit(first+' 고른 보기가 맞는 경우')
       await counter.locator('summary').evaluate(s=>s.click())
      }
      assert.equal((await readRun()).picks[t],selected)
      assert.ok((await body.locator('.sn-twin-ok strong').textContent()).replaceAll(' ','')===a.replaceAll(' ',''))
      assert.ok((await body.locator('.sn-twin-ok p').textContent()).length>3)
      await fit(first+' '+t)
      if(!t){
       if(!i){
        if(part===init)await snap('answer')
        await p.reload()
        await body.locator('.sn-twin-ok').waitFor()
        assert.equal((await readRun()).picks[0],selected)
       }
       await btn(body,/두 번째 사례/).evaluate(b=>b.click())
       await body.locator('[data-side]').first().waitFor()
      }
    }
    const panel=body.locator('.sn-twin-review')
    await panel.waitFor()
    assert((await panel.innerText()).includes(card[1].slice(0,5)))
    assert.equal(await panel.locator('.sn-twin-line strong').count(),2)
    for(const j of [0,1]){
     const [pid,,a]=card[2][j]
     const explanation=await panel.locator('.sn-twin-line').nth(j).innerText()
     assert.ok(explanation.includes(cues[first][j])&&explanation.includes(a))
     const ground=panel.locator('.sn-twin-source').nth(j)
     await ground.locator(':scope > summary').evaluate(s=>s.click())
     await ground.locator('a').first().waitFor()
     assert.equal(await ground.locator('a').count()>=solutions[pid][9].split(' ').length,true,pid)
     assert.ok((await ground.innerText()).includes(solutions[pid][1].slice(0,6)),pid)
     if(solutions[pid][10])assert.ok((await ground.locator('.sn-change').innerText()).length>8)
     await fit(first+' 원 기출 근거 '+j)
     await ground.locator(':scope > summary').evaluate(s=>s.click())
    }
    await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k))?.picks?.length===2,prefix+runKey)
    const result=(await read('review'))['mk-twin-'+first]
    assert.equal(result.step,i%2)
    assert.equal(result.due,result.last+1)
    if(!i){
     await panel.evaluate(el=>el.scrollIntoView({block:'start'}))
     if(part===init)await snap('review')
     await btn(panel,'이 기출 풀기').click()
     await view.locator('.q-view,.q-error').first().waitFor()
     assert.equal(await read('book:page'),'paper:'+card[2][0][0])
     await back.click()
     await panel.waitFor()
     await btn(body,/첫 사례 다시/).click()
     assert.equal((await readRun()).turn,0)
     assert.equal(await body.locator('[data-side]').count(),0)
     await btn(body,/두 번째 사례/).click()
     assert.deepEqual((await read('review'))['mk-twin-'+first],result)
    }
    await back.evaluate(e=>e.click())
    await link.waitFor()
    assert.ok((await link.innerText()).includes(i%2?'두 문제 정답':'다시 확인'))
    total.push(first)
   }
   await btn(map,'내 복습').click()
   assert.equal(await entries.count(),0)
   await btn(map,'목차순').click()
   await btn(entries.first(),/기출 .*문제 보기/).click()
   assert.ok(await entries.first().locator('.sn-entry').count())
   await fit(part+' 기출 목록')
   if(part===init){
    // 목차에서 직접 펼친 부와 장은 구별 연습을 보고 돌아와도 열려 있어야 한다.
    await boot('shelf')
    await view.locator('.sn-subjects button').nth([...tracks[track]].indexOf(part)).click()
    const road=view.locator('.sn-road[data-subject="'+part+'"]')
    const volume=road.locator('[data-volume]').last()
    await volume.click()
    const sections=view.locator('.sn-book-section')
    const target=sections.last()
    const toggle=target.locator('.sn-chapter-toggle')
    if((await toggle.getAttribute('aria-expanded'))==='false')await toggle.click()
    const chapter=await target.getAttribute('data-chapter')
    const opened=target.locator('.sn-twin-link')
    const last=await opened.getAttribute('data-twin')
    await opened.click()
    await body.waitFor()
    assert.equal(await body.getAttribute('data-ch'),last)
    await btn(top,/보던 곳/).click()
    await opened.waitFor()
    assert.equal(await volume.getAttribute('aria-pressed'),'true')
    assert.equal(await target.getAttribute('data-chapter'),chapter)
    assert.equal(await toggle.getAttribute('aria-expanded'),'true')
    // 지난 복습일로 모의 설정하면 정답이 가려지고, 한 문제만 푼 경우 이어서 푼다.
    const key=ids[0]
    await p.evaluate(([prefix,key])=>{
     const k=prefix+'review',records=JSON.parse(localStorage.getItem(k))
     const prior=records['mk-twin-'+key]
     prior.last-=2
     prior.due-=2
     localStorage.setItem(k,JSON.stringify(records))
    },[prefix,key])
    await boot('focus')
    const due=view.locator('.sn-pair-due [data-twin="'+key+'"]')
    await due.waitFor()
    assert.match(await due.innerText(),/오늘 복습/)
    await due.tap()
    await body.locator('.sn-twin-choices').waitFor()
    assert.equal(await body.locator('.sn-twin-ok,.sn-twin-review').count(),0)
    await body.locator('[data-side]').first().tap()
    await body.locator('.sn-twin-ok').waitFor()
    const mid=await read('book:twin:'+key)
    assert.equal(mid.picks.length,1)
    await btn(top,/보던 곳/).click()
    await due.waitFor()
    assert.match(await due.innerText(),/이어서 풀기/)
    await p.reload()
    await due.tap()
    await body.locator('.sn-twin-ok').waitFor()
    assert.deepEqual(await read('book:twin:'+key),mid)
   }
   console.log('OK',part,width,total.length)
 }
 assert.deepEqual(errors,[])
 await ctx.close()
 return total.length
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
  for(const width of (process.env.TWIN_WIDTH?[Number(process.env.TWIN_WIDTH)]:[320,390,1280])){
   let count=0
   for(const [track,parts] of Object.entries(tracks)){
     const chosen=[...parts].filter(k=>Object.keys(cards).some(id=>id[0]===k)&&(!process.env.TWIN_PART||process.env.TWIN_PART.includes(k)))
     if(chosen.length)count+=await test(b,track,width,chosen)
   }
   console.log('PASS',width,'장별 출제표와 구별 연습',count,'개 장 · 오답/정답 · 첫 사례 복원 · 기출 왕복 · 복습 간격')
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
