// node scripts/qa/timing.cjs [설치 전 한 파일 또는 로컬 주소] [화면 너비...]
const {chromium}=require('playwright')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')
const data=[...require('../../src/learn/timing.json'),...require('../../src/learn/evidence.json').map(([id,key,date,,...parts])=>[id,key,['l59','l62'].includes(id)?'2026-12-31':date,...parts])]
const flows=require('../../src/learn/timingFlow.json')
const src=process.argv[2]||'http://127.0.0.1:5178/'
const url=/^https?:/.test(src)?src:pathToFileURL(resolve(src)).href
const widths=process.argv.length>3?process.argv.slice(3).map(Number):[320,390,1280]
const shots=process.env.TIMING_SHOTS
const settings={공통:[115,15,'B1'],신체:[118,8,'M1'],재물:[54,3,'K1'],차량:[48,3,'V2']}
async function visit(b,t,w){
 const ctx=await b.newContext({locale:'ko-KR',viewport:{width:w,height:873},hasTouch:true,isMobile:w<700,reducedMotion:'reduce',colorScheme:w===390?'dark':'light',offline:url.startsWith('file:'),serviceWorkers:'block'})
 const p=await ctx.newPage(),errors=[]
 p.setDefaultTimeout(12100)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method())||url.startsWith('file:')&&/^https?:/.test(r.url()))errors.push(r.method())})
 const [total,plan,keep]=settings[t]
 const prefix='sonhae-study:v2:'+t+':'
 await p.addInitScript(({prefix,keep,w})=>{
  localStorage.setItem('sonhae:clock-paused','1')
  if(!sessionStorage.getItem('init')){
   sessionStorage.setItem('init','1')
   localStorage.setItem(prefix+'book:page','"focus"')
   localStorage.setItem(prefix+'book:last',JSON.stringify(keep))
   localStorage.setItem(prefix+'book:route:'+keep[0],JSON.stringify('read:'+keep))
   localStorage.setItem(prefix+'tab','"learn"')
   if(w===320)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  }
  window.spoken=[]
  window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
  Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
   getVoices:()=>[{lang:'ko-KR',localService:true}],
   speak(item){window.spoken.push(item.text);item.onstart?.();setTimeout(()=>item.onend?.(),3)},cancel(){}
  }})
 },{prefix,keep,w})
 const get=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),prefix+k)
 const capture=async(key)=>{if(shots)await p.screenshot({path:shots+'/timing-'+t+'-'+w+'-'+key+'.png'})}
 const root=p.locator('.sn-reader:visible'),task=root.locator('.sn-time')
 const link=root.locator('.sn-time-link')
 const back=root.locator('.sn-back button').first()
 const wrong=task.locator('[data-time-result=no]'),right=task.locator('[data-time-result=yes]')
 const retry=task.getByRole('button',{name:'가리고 다시'})
 const choices=task.locator('.sn-time-options button')
 const id=()=>task.getAttribute('data-time-id')
 const row=async()=>{const k=await id();return data.find(r=>r[0]===k)}
 const pool=k=>task.locator('[data-pool="'+k+'"]')
 const choose=async ok=>{
  const target=(await row())[ok?4:5].replace(/\s/g,'')
  const answers=(await choices.locator('span:first-of-type').evaluateAll(els=>els.filter(e=>e.parentNode.tagName==='BUTTON').map(e=>e.textContent.replace(/\s/g,''))))
  assert(answers.includes(target),JSON.stringify({answers,target}))
  await choices.nth(answers.indexOf(target)).click()
  await (ok?right:wrong).waitFor()
 }
 await p.goto(url+'#'+encodeURIComponent(t))
 assert((await link.innerText()).includes(total+'문제'))
 await link.click()
 await task.waitFor()
 const first=await id()
 const subjectPicker=task.locator('select[aria-label="개정·판례 과목 선택"]')
 const parts=await subjectPicker.locator('option').evaluateAll(o=>o.map(opt=>[opt.value,opt.textContent]))
 assert.deepEqual(parts.slice(1).map(o=>o[0]),[...({공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'})[t]])
 for(const [k,v] of parts.slice(1)){
  await subjectPicker.selectOption(k)
  await task.locator('.sn-time-head small').filter({hasText:v.split(' ·')[0]}).waitFor()
  assert((await task.locator('.sn-time-head small').innerText()).includes('/ '+v.match(/(\d+)문제/)[1]))
 }
 await subjectPicker.selectOption('')
 await task.locator('[data-pool=all]').filter({hasText:String(total)}).waitFor()
 assert.equal(await id(),first)
 assert((await pool('plan').innerText()).includes(String(plan)))
 assert.equal(await pool('due').isDisabled(),true)
 await capture('start')
 await task.locator('.sn-listen').first().click()
 await p.waitForFunction(()=>!document.querySelector('.sn-time .sn-listen[aria-pressed=true]')&&window.spoken.length>=3)
 const script=await p.evaluate(()=>window.spoken.join(' '))
 assert.match(script,/첫 번째 보기/)
 assert.match(script,/두 번째 보기/)
 assert(!script.includes('틀린 표현'))
 await choose(false)
 assert.equal(await choices.locator('b').getByText('내 선택').count(),1)
 assert.equal((await get('review'))['mk-time-'+first].step,0)
 await wrong.locator('.sn-listen').first().click()
 await p.waitForFunction(()=>window.spoken.some(v=>v.includes('틀린 표현'))&&window.spoken.some(v=>v.includes('맞는 표현')))
 await task.locator('.sn-time-options').evaluate(e=>e.scrollIntoView({block:'center'}))
 await capture('miss')
 const flow=task.locator('[data-flow]')
 await p.waitForFunction(()=>!document.querySelector('.sn-time .sn-listen[aria-pressed=true]'))
 await flow.getByRole('button',{name:'그림 순서 듣기'}).click()
 await p.waitForFunction(()=>window.spoken.some(v=>v.includes('마지막 칸'))&&!document.querySelector('.sn-time .sn-listen[aria-pressed=true]'))
 await flow.evaluate(el=>el.scrollIntoView({block:'center'}))
 await capture('flow')
 const peek=task.locator('[data-recall-step]')
 await peek.click()
 await task.locator('[data-count="0"]').waitFor()
 await capture('hide')
 assert.equal(await choices.count(),0)
 await p.evaluate(()=>window.spoken.length=0)
 await task.getByRole('button',{name:'질문만 듣기'}).click()
 await p.waitForFunction(()=>window.spoken.length&&!document.querySelector('.sn-time .sn-listen[aria-pressed=true]'))
 assert(!/틀린 표현|맞는 표현|첫 칸|첫 번째 보기/.test(await p.evaluate(()=>window.spoken.join(' '))))
 await task.getByRole('button',{name:'전체 보기',exact:true}).click()
 await task.locator('[data-count="3"]').waitFor()
 assert.equal((await get('review'))['mk-time-'+first].step,0)
 await task.getByRole('button',{name:'다음 문제'}).click()
 await p.waitForFunction(k=>document.querySelector('.sn-time')?.dataset.timeId!==k,first)
 await p.reload()
 await task.waitFor()
 assert.notEqual(await id(),first)
 assert.equal(await choices.locator('b').getByText('내 선택').count(),0)
 await back.click()
 assert.match(await link.innerText(),/오늘 복습 1개/)
 await link.click()
 assert.equal(await id(),first)
 await pool('due').click()
 await task.locator('[data-pool=due][aria-pressed=true]').waitFor()
 await choose(true)
 assert.equal((await get('review'))['mk-time-'+first].step,1)
 assert.match(await right.innerText(),/다 맞혔어요/)
 await right.getByRole('button',{name:'보던 곳으로'}).click()
 await link.waitFor()
 assert.equal(await get('book:last'),keep)
 assert.equal(await get('book:route:'+keep[0]),'read:'+keep)
 assert(!/오늘 복습/.test(await link.innerText()))
 await link.click()
 await pool('plan').click()
 await task.locator('[data-pool=plan][aria-pressed=true]').waitFor()
 assert.equal((await row())[2].slice(0,4),'2027')
 await choose(false)
 await right.or(wrong).locator('.sn-pending').waitFor()
 await retry.click()
 assert.equal(await task.locator('[data-time-result]').count(),0)
 await pool('all').click()
 await task.locator('[data-pool=all][aria-pressed=true]').waitFor()
 await capture('planned')
 const result=await p.evaluate(async({data,total,w,prefix,flows})=>{
  const seen=[],fail=[]
  let paper
  const $=(q,par=document)=>par.querySelector(q)
  const $$=(q,par=document)=>[...par.querySelectorAll(q)]
  const root=()=>$('.sn-time')
  const wait=()=>new Promise(resolve=>setTimeout(resolve,2))
  const simplify=s=>s.replace(/[\s,]/g,'')
  const check=(val,k)=>{if(!val)throw Error(root()?.dataset.timeId+' '+k)}
  const fit=()=>{
   for(const node of [root(),...$$('button,b,div,svg,summary,h3,span,p,small,a',root())]){
    const box=node.getBoundingClientRect()
    if(box.width>1&&(box.left<-.9||box.right>w+1||node.clientWidth>8&&node.scrollWidth>node.clientWidth+2))
     fail.push([root().dataset.timeId,node.className?.baseVal||node.className,node.textContent.slice(0,51),node.clientWidth,node.scrollWidth])
   }
  }
  for(let i=0;i<total;i++){
   const pane=root(),id=pane.dataset.timeId
   check(!seen.includes(id),'중복')
   seen.push(id)
   const [,title,date,prompt,right,wrong,why]=data.find(d=>d[0]===id)
   check(!pane.querySelector('[data-time-result],.sn-time-source,a,.sn-pending,.sn-applied,[data-flow]'),'풀이 먼저 표시')
   check(simplify($('h3',pane).textContent)===simplify(prompt),'질문')
   fit()
   const choose=async text=>{
    const btn=$$('.sn-time-options button>span',pane).find(b=>simplify(b.textContent)===simplify(text))
    check(btn,'선택지')
    btn.parentElement.click()
    await wait()
    const ok=text===right
    check($('[data-time-result="'+(ok?'yes':'no')+'"]',pane),'정오 판정')
    check($('.sn-right b',pane).textContent.includes('맞는 표현'),'정답 표시')
    check($('.sn-retry b',pane).textContent.includes('틀린 표현'),'오답 표시')
    check($('.sn-time-options [aria-pressed="true"]>b',pane).innerText.includes('내 선택'),'누른 답')
    check(simplify($('.sn-time-why p',pane).textContent)===simplify(why),'맞는 이유')
    check($(date>'2026-12-26'?'.sn-pending':'.sn-applied',pane),'시점')
    if(id==='d052')check($('.sn-pending',pane).textContent.includes('유효기간 말일'),'기한')
    const record=JSON.parse(localStorage.getItem(prefix+'review'))['mk-time-'+id]
    check(record.step===(ok?1:0),'복습 입력')
    check(record.due===record.last+(ok?1:0),'복습일')
    fit()
   }
   await choose(wrong)
   const original=localStorage.getItem(prefix+'review')
   const expected=flows[id].map(s=>s.slice(s.indexOf(' ')+1))
   for(let count=0;count<=3;count++){
    $('[data-recall-step]',pane).click()
    await wait()
    const flow=$('[data-flow="'+id+'"][data-count="'+count+'"]',pane)
    check(flow&&$$('.sn-cell svg',flow).length===3,'그림과 회상 단계 '+count)
    const cells=$$('.sn-cell b',flow).map(b=>b.textContent)
    check(cells.every((s,i)=>i<count?s===expected[i]:s.endsWith('?')),'그림 문구 '+count)
    if(count<3)check(!$('.sn-time-options,.sn-time-why,.sn-time-source,[data-time-next],.sn-judgment .sn-listen',pane),'회상 중 정답 노출')
    fit()
   }
   check(original===localStorage.getItem(prefix+'review'),'회상 중 재채점')
   const detail=$('.sn-time-source',pane)
   detail.open=true
   check(id.startsWith('d')?$('h3',detail).textContent===title:$('a',detail).textContent.includes(title.split('|')[0]),'자료 제목')
   check(!!$('a',detail)&&$$('a',detail).every(a=>a.href.startsWith('https://')),'자료')
   check($('[data-time-chapter]',pane),'이론 연결')
   if(!paper&&$('[data-time-paper]',pane))paper=id
   fit()
   if(fail.length)throw Error('가로 넘침 '+JSON.stringify(fail.slice(0,2)))
   $('.sn-actions button',pane).click()
   await wait()
   check(!$('.sn-time-source,[data-time-result]',pane),'답 숨기기')
   await choose(right)
   $('.sn-time-options .sn-retry',pane).click()
   await wait()
   check($('[data-time-result=yes]',pane),'중복 방지')
   $('[data-time-next]',pane).click()
   for(let tries=0;tries<100&&root()?.dataset.timeId===id;tries++)await wait()
  }
  check(seen.length===total&&root()?.dataset.timeId===seen[0],'한 바퀴')
  check(!Object.keys(localStorage).some(s=>s.startsWith(prefix+'first:answers')||s.startsWith(prefix+'papers:')||s.endsWith('exam-attempts')),'기출 점수 혼입')
  for(let i=0;root().dataset.timeId!==paper&&i<total;i++){
   $$('.sn-time-pager button',root())[1].click()
   await wait()
  }
  return {seen,paper}
 },{data,total,w,prefix,flows})
 assert.equal(await get('book:last'),keep)
 await choose(true)
 const open=right.locator('[data-time-paper]')
 const paper=await open.getAttribute('data-time-paper')
 await open.click()
 await task.waitFor({state:'detached'})
 await p.waitForFunction(({prefix,paper})=>JSON.parse(localStorage.getItem(prefix+'book:page'))==='paper:'+paper,{prefix,paper})
 await back.click()
 await right.waitFor()
 assert.equal(await id(),result.paper)
 await back.click()
 await link.waitFor()
 await root.locator('.sn-back').getByRole('button',{name:'목차'}).click()
 const details=root.locator('details.sn-changebox').first()
 await details.locator(':scope>summary').click()
 const info=details.locator('.sn-datecard').first()
 await info.locator('summary').click()
 const direct=info.locator('[data-timing]')
 const jump=await direct.getAttribute('data-timing')
 await direct.click()
 assert.equal(await id(),jump)
 assert.equal(await task.locator('[data-time-result]').count(),0)
 await back.click()
 await direct.waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS 개정·판례 연습',t,w,result.seen.length,'문제 · 정오·복습·낭독·그림·회상·가로 넘침·기출과 자료 원위치')
 await ctx.close()
 return result.seen
}
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{for(const w of widths){
  const total=new Set()
  for(const t of Object.keys(settings))for(const id of await visit(b,t,w))total.add(id)
  assert.equal(total.size,data.length)
  console.log('PASS',w,total.size,'개 고유 문항')
 }}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
