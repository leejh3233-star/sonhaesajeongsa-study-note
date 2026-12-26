// node scripts/qa/course.cjs [주소 또는 파일] [full]
// 새 브라우저 프로필의 가상 학습만. 링크·기출과 노트·단원 이동을 확인한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:5178/'
const base=/^https?:/.test(url)?url:pathToFileURL(resolve(url)).href
const full=process.argv[3]==='full'
const courses=[['공통','BCR'],['신체','MWDA'],['재물','KSF'],['차량','EV']]
const assets=process.env.COURSE_SHOTS
async function test(browser,[track,parts],i){
 const width=[320,390,320,768][i]
 const ctx=await browser.newContext({viewport:{width,height:829},locale:'ko-KR',reducedMotion:'reduce',offline:base.startsWith('file:'),serviceWorkers:'block',colorScheme:i<2?'light':'dark'})
 const p=await ctx.newPage()
 p.setDefaultTimeout(13000)
 const failures=[],sent=[]
 p.on('pageerror',e=>failures.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))sent.push(r.url().split('?')[0])})
 const prefix='sonhae-study:v2:'+track+':'
 await p.addInitScript(([prefix,i])=>{
  localStorage.setItem('sonhae:clock-paused','1')
  if(i%2===0)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 },[prefix,i])
 await p.goto(base+'#'+encodeURIComponent(track))
 const find=s=>p.locator(s).first()
 const click=async el=>{await el.scrollIntoViewIfNeeded();await el.click()}
 const press=async(re,el=p)=>click(el.getByRole('button',{name:re,exact:typeof re==='string'}).first())
 const stored=k=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),prefix+k)
 const visit=async s=>p.waitForFunction(([key,s])=>JSON.parse(localStorage.getItem(key))===s,[prefix+'book:page',s])
 const shot=async name=>{if(assets)await p.screenshot({path:resolve(assets,'course-'+track+name+'.png')})}
 const widthCheck=async name=>{
  const failed=await p.evaluate(()=>{
   const q=document.querySelector('.sn-reader')
   const bad=[document.querySelector('main'),q,...q.querySelectorAll('button,span,p,b,i,a,h2,dt,dd,.sn-unit-words,.sn-unit-words summary,.sn-lesson,.sn-road,.sn-back,.sn-change,.sn-unit-case,.sn-index,.sn-cell,.sn-trail,.sn-trail summary,.sn-book-section,.sn-volume-top,.sn-compare,.sn-panel,.sn-source,.sn-mark-talk,.sn-ribbon')].filter(x=>x&&x.clientWidth&&x.scrollWidth>x.clientWidth+2&&!(x.matches('.sn-cell:not(:last-child)')&&getComputedStyle(x,'::after').content!=='none'&&x.scrollWidth<=x.clientWidth+14))
   return bad.map(x=>[x.tagName,String(x.className).slice(0,75),x.clientWidth,x.scrollWidth,x.innerText?.slice(0,26)]).slice(0,7)
  })
  assert.deepEqual(failed,[],track+' '+name+JSON.stringify(failed))
 }
 const shelf=async()=>{
   await press('목차',find('.sn-back'))
   await visit('shelf')
   await find('.sn-road').waitFor()
 }
 await find('.sn-front').waitFor({timeout:32000})
 await press('전체 목차',find('.sn-front'))
 await find('.sn-road').waitFor()
 assert.equal(await p.locator('.sn-subjects button').count(),parts.length)
 const ordered=[],pathById={}
 let numberOfChapters=0
 const volume=async n=>{
   const button=find('.sn-road button[data-volume="'+n+'"]')
   if(await button.getAttribute('aria-pressed')!=='true')await click(button)
   await p.waitForFunction(n=>document.querySelector('.sn-road button[aria-pressed=true]')?.dataset.volume===String(n),n)
 }
 const open=async n=>{
   const button=find('[data-chapter="'+n+'"] .sn-chapter-toggle')
   if(await button.getAttribute('aria-expanded')!=='true')await click(button)
   assert.equal(await button.getAttribute('aria-expanded'),'true')
 }
 let prevTopic=''
 for(let j=0;j<parts.length;j++){
  const part=parts[j]
  await click(p.locator('.sn-subjects button').nth(j))
  await find('.sn-road[data-subject="'+part+'"]').waitFor()
  const ids=[]
  assert.equal(await p.locator('.sn-road>button').count(),3)
  let chapter=0
  for(const n of [1,2,3]){
    await volume(n)
    const chapters=await p.locator('.sn-book-section').evaluateAll(list=>list.map(x=>+x.dataset.chapter))
    assert(chapters.length>=2)
    for(const c of chapters){
     assert.equal(c,++chapter)
     numberOfChapters++
     await open(c)
     const list=await p.locator('.sn-entry[data-id]').evaluateAll(list=>list.map(el=>el.dataset.id))
     assert(list.length>=3&&list.length<=10)
     list.forEach(k=>{assert(!pathById[k]);pathById[k]={n,c}})
     ids.push(...list)
     await widthCheck(part+n+'부'+c+'장')
    }
  }
  await volume(1)
  assert(ids.length>=6&&ids.every(k=>k.startsWith(part)),part)
  ordered.push(...ids)
  assert.equal(await p.locator('.sn-volume-title').count(),1)
  assert(await find('.sn-recap-start').isVisible())
  await widthCheck(part+' 목차')
  await click(find('.sn-course-next'))
  const id=ids[0]
  await visit('read:'+id)
  await widthCheck(part+' 시작')
  await click(find('.sn-trail summary'))
  assert.equal(await p.locator('.sn-trail-steps i[aria-current=step]').count(),1)
  const group=ids.filter(k=>pathById[k].c===pathById[id].c)
  assert.equal(await p.locator('.sn-trail .sn-entry').count(),group.length)
  assert.equal(await p.locator('.sn-trail .sn-recap-start').count(),1)
  await widthCheck(part+' 본문 차례')
  await click(find('.sn-trail summary'))
  await click(find('.sn-figure .sn-cell[data-i="3"]'))
  await p.waitForFunction(k=>localStorage.getItem(k)==='2',prefix+'book:step:'+id)
  await press(/기출로 개념 다지기/)
  await visit('notes:'+id)
  const topic=find('button[data-topic]'),a=await topic.getAttribute('data-topic')
  await click(topic)
  await visit('lesson:'+a)
  await widthCheck(part+' 쟁점')
  await press('가리고 한 번 설명해 보기')
  assert.equal(await p.locator('.sn-unit-case').count(),0)
  await press(/다시 펼쳐서/)
  await click(find('.sn-unit-case details summary'))
  await find('.sn-lesson .sn-correction').waitFor()
  await widthCheck(part+' 교정')
  await press(/설명했어요/,find('.sn-mark-talk'))
  assert((await find('.sn-lesson [role="status"]').innerText()).includes('내일'))
  assert(Object.keys(await stored('review')).some(k=>k.startsWith('mk-lesson-'+part+'-')))
  if(j===0){
   prevTopic=a
   await p.reload()
   await find('.sn-unit-case').waitFor()
   assert.equal(await stored('book:route:'+part),'lesson:'+a)
   await shot('-case')
  }
  await press('본문',find('.sn-back'))
  await visit('read:'+id)
  assert.equal(await find('.sn-figure .sn-cell[aria-pressed="true"]').getAttribute('data-i'),'3')
  await press(/빈칸과 표현 바꾸기/)
  await visit('drill:'+id)
  const attempt=await stored('book:recall:'+id)
  const pick=async n=>click(p.locator('.sn-drill .sn-picks button').nth(n))
  await pick(Number(attempt.order))
  await press(/표현을 바꿔/)
  if(j===0){
    await p.reload()
    await find('.sn-drill').waitFor()
    assert.match(await find('.sn-quizcount').innerText(),/2 \/ 2/)
  }
  await pick(Number(attempt.flip))
  assert.match(await find('.sn-finish').innerText(),/2 \/ 2/)
  assert.equal((await stored('review'))['mk-course-'+id].step,1)
  await widthCheck(part+' 확인')
  await shelf()
  await press(/다음 단원/,find('.sn-road'))
  await visit('read:'+ids[1])
  if(j===0){
   await p.goBack()
   await visit('shelf')
   await press(/그림과 개념 이어서/,find('.sn-road'))
   await visit('read:'+ids[1])
  }
  await shelf()
 }
 assert(prevTopic)
 await click(p.locator('.sn-subjects button').first())
 await press(/그림과 개념 이어서/,find('.sn-road'))
 await visit('read:'+ordered[1])
 await shot('-second')
 // 짧은 연습과 별도로 장 전체를 소리 없이 풀고 말하다 멈춘 위치와 재도전을 살핀다.
 await shelf()
 const first=ordered[0],keys=ordered.filter(k=>k[0]===first[0]&&pathById[k].c===1)
 const rapid={keys:[ordered.at(-1)],marks:[],revealed:true}
 await p.evaluate(([prefix,rapid])=>localStorage.setItem(prefix+'book:pocket',JSON.stringify(rapid)),[prefix,rapid])
 await click(find('.sn-recap-start'))
 await visit('recap:'+first)
 const complete=async(k,skip)=>{
  const turn=find('.sn-turn[data-point="'+k+'"]')
  await turn.waitFor()
  await widthCheck('말하기 '+k)
  if(!skip)await press('답 확인하기',turn)
  await click(turn.locator('.sn-mark-talk button').nth(skip?0:2))
 }
 await press('답 확인하기')
 await p.reload()
 await find('.sn-readback .sn-model').waitFor()
 await widthCheck('장별 이어서')
 assert((await stored('book:recap:'+first)).revealed)
 await shot('-talk')
 await complete(first,true)
 await shelf()
 await press(/장별 말하기 이어서/,find('.sn-road'))
 await visit('recap:'+first)
 for(const k of keys.slice(1))await complete(k,false)
 await press(/막힌 1개 다시/)
 await complete(first,false)
 await find('.sn-readback .sn-turn h2').waitFor()
 assert.deepEqual(await stored('book:pocket'),rapid)
 assert.deepEqual((await stored('book:recap:'+first)).keys,[first])
 await press(/다음 장 시작/)
 await visit('read:'+ordered[keys.length])
 await shelf()
 const search=p.getByLabel('이론서 단원 찾기')
 const keyword=(await find('.sn-entry[data-id="'+ordered[keys.length]+'"] b').innerText())
 await search.fill(keyword)
 await click(find('.sn-search-result .sn-entry[data-id="'+ordered[keys.length]+'"]'))
 await visit('read:'+ordered[keys.length])
 await p.goBack()
 await visit('shelf')
 assert.equal(await search.inputValue(),keyword)
 await press('차례로 돌아가기')
 await click(find('.sn-course-next'))
 let count=0
 // 전수 모드에서는 화면 전환을 반복하고 실제 DOM의 각 주제·링크·그림·다음 버튼 및 너비를 검사한다.
 if(full){
  for(const id of ordered){
    await shelf()
    await click(p.locator('.sn-subjects button').nth(parts.indexOf(id[0])))
    await volume(pathById[id].n)
    await open(pathById[id].c)
    await click(find('.sn-entry[data-id="'+id+'"]'))
    await visit('read:'+id)
    const vocab=find('.sn-chapter .sn-unit-words[data-vocab="'+id+'"]')
    await vocab.locator(':scope>summary').evaluate(el=>el.click())
    await vocab.locator('.sn-listen').waitFor()
    assert.ok(await vocab.locator('dd').count(),id+' 용어')
    await widthCheck(id)
    await press(/기출로 개념 다지기/)
    await visit('notes:'+id)
    const group=await p.locator('button[data-topic]').evaluateAll(list=>list.map(el=>el.dataset.topic))
    assert(group.length)
    await click(find('button[data-topic]'))
    for(const [n,key]of group.entries()){
      await p.locator('.sn-lesson[data-topic="'+key+'"] .sn-memory').waitFor()
      const data=await p.evaluate(()=>{
        const root=document.querySelector('.sn-lesson')
        const flow=[...root.querySelectorAll('.sn-path .sn-cell')]
        const links=[...root.querySelectorAll('a')]
        const arrow=getComputedStyle(flow[0],'::after')
        return [flow.length,flow.every(x=>x.innerText.trim()),links.every(x=>/^https:\/\//.test(x.href)),root.querySelector('.sn-memory').innerText.trim().length>5,
          flow[0].offsetLeft!==flow[1].offsetLeft||arrow.display==='none'||parseFloat(arrow.top)>flow[0].clientHeight-12]
      })
      assert.deepEqual(data,[3,true,true,true,true],id+' '+key+' '+data)
      assert.ok(await p.locator('.sn-unit-case .sn-unit-words[data-vocab="'+id+'"] dd').count(),id+' 세부 용어')
      await widthCheck(key)
      count++
      if(n<group.length-1)await find('.sn-lesson>.sn-actions button.sn-primary').evaluate(el=>el.click())
    }
    console.log('checked',id,count)
  }
 }
 assert.deepEqual(sent,[])
 assert.deepEqual(failures,[])
 console.log('PASS',track,width,parts.length,'과목',numberOfChapters,'장',ordered.length,'단원',count,'세부 주제 · 단원·창 복구·약점·복습·뒤로 가기')
 await ctx.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
  for(const [i,t] of courses.entries())if(!process.env.COURSE_TRACK||process.env.COURSE_TRACK===t[0])await test(browser,t,i)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
