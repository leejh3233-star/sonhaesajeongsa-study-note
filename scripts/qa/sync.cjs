// node scripts/qa/sync.cjs — 빌드된 앱으로만 실행한다. 메일·인증·DB는 모두 메모리에서 모의 처리한다.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const path=require('node:path')
const fs=require('node:fs')
const {setTimeout:delay}=require('node:timers/promises')
const dist=path.resolve(__dirname,'../../dist')
const home='http://127.0.0.1:43210'
const email='study@example.invalid',code='240912'
const user={id:randomUUID(),email,role:'authenticated',aud:'authenticated',
  app_metadata:{provider:'email',providers:['email']},user_metadata:{},created_at:new Date().toISOString()}
const events=[],failures=[]
const apiCanary='local-only-ai-key-'+randomUUID(),photoCanary='local-only-photo-'+randomUUID()
const key='sonhae-study:v2:공통:store:study-time'
const progress='sonhae-study:v2:공통:store:progress', draft='sonhae-study:v2:신체:second:draft'
const historyName='store:ai-history',historyKey='sonhae-study:v2:공통:'+historyName
const pcNote={id:randomUUID(),createdAt:'2025-03-21T01:00:00.000Z',kind:'pdf',
  subject:'보험계약법',title:'고지의무 복습',body:'계약을 맺을 때 알린 중요한 사실을 확인합니다.'}
const phoneNote={id:randomUUID(),createdAt:'2025-03-21T02:00:00.000Z',kind:'photo',
  subject:'손해사정이론',title:'자기부담금 복습',body:'정액공제 후에는 남은 손해액과 한도를 비교합니다.'}
const progressRows=[{termKey:'cheongyak',status:'know',correct:1,wrong:0}]
const trainingNames=['공통:study:first:38-보험업법-1','신체:study:essay:신체-의학이론-49-5','공통:study:mocks','공통:study:due:38-보험업법-1']
const draftText='휴대폰에서 기록한 연습용 약술 답안'
const day='2025-03-21'
const button=(p,name)=>p.getByRole('button',{name,exact:true})
let row=null

function mockSession(){
  const expires_at=Math.floor(Date.now()/1000)+3600
  const encode=obj=>Buffer.from(JSON.stringify(obj)).toString('base64url')
  const access_token=[encode({alg:'HS256',typ:'JWT'}),encode({sub:user.id,exp:expires_at,
    aud:user.aud,role:user.role,email,session_id:randomUUID()}),encode('mock')].join('.')
  return {user,access_token,expires_at,expires_in:3600,token_type:'bearer',refresh_token:randomUUID()}
}
function mockRequests(device){
  let session,requested=false
  return async route=>{
    const request=route.request(),url=new URL(request.url()),method=request.method()
    const endpoint=method+' '+url.pathname
    const headers={'access-control-allow-origin':home,'access-control-allow-methods':'GET,POST,PATCH,OPTIONS',
      'access-control-allow-headers':request.headers()['access-control-request-headers']||'*'}
    const send=(json,status=200)=>route.fulfill({status,headers,json})
    try{
      const wire=[request.url(),JSON.stringify(request.headers()),request.postData()||''].join(' ')
      assert(!wire.includes(apiCanary)&&!wire.includes(photoCanary),'기기 전용 데이터가 요청에 포함됨')
      if(url.origin===home&&method==='GET'){
        const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
        if(file.startsWith(dist+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile())
          return route.fulfill({path:file})
      }
      if(method==='OPTIONS')return route.fulfill({status:204,headers})
      events.push([device,endpoint])
      if(endpoint==='POST /auth/v1/otp'){
        assert.equal(request.postDataJSON().email,email)
        requested=true
        return send({})
      }
      if(endpoint==='POST /auth/v1/verify'){
        const data=request.postDataJSON()
        assert(requested&&data.email===email&&data.token===code&&data.type==='email','인증 코드 요청 불일치')
        requested=false
        session=mockSession()
        return send(session)
      }
      assert(session&&request.headers().authorization==='Bearer '+session.access_token,'인증되지 않은 요청')
      if(endpoint==='GET /auth/v1/user')return send(user)
      if(endpoint==='POST /auth/v1/logout'){
        session=null
        return route.fulfill({status:204,headers})
      }
      assert.equal(url.pathname,'/rest/v1/note_sync_v1')
      if(method!=='POST')assert.equal(url.searchParams.get('user_id'),'eq.'+user.id)
      if(method==='GET')return send(row?[url.searchParams.get('select')==='revision'?{revision:row.revision}:row]:[])
      assert(method==='POST'||method==='PATCH')
      const body=request.postDataJSON()
      const data=Array.isArray(body)?body[0]:body
      assert.equal(typeof data.body,'string')
      assert(!/ai-settings|store:passages|access_token|refresh_token|errata:local:|exam:shown|exam:quiet/.test(data.body),'기기 전용 항목이 동기화 본문에 포함됨')
      if(method==='POST'){
        assert.equal(data.user_id,user.id)
        if(row)return send({code:'23505'},409)
      }else{
        assert(row,'저장 전 수정 요청')
        const condition=url.searchParams.get('revision')
        assert(condition?.startsWith('eq.'),'수정 조건에 버전이 없음')
        if(condition!=='eq.'+row.revision)return send([])
      }
      const revision=(row?.revision??0)+1
      assert.equal(data.revision,revision)
      row={user_id:user.id,body:data.body,revision}
      return send([{revision}],method==='POST'?201:200)
    }catch(e){
      failures.push(device+' '+endpoint+' '+e.message)
      return route.abort()
    }
  }
}
async function device(browser,name,width){
  const mobile=width<600
  const ctx=await browser.newContext({viewport:{width,height:mobile?720:900},isMobile:mobile,hasTouch:mobile,
    locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block',reducedMotion:'reduce'})
  // 어떤 분기에서도 route.continue()를 호출하지 않는다.
  await ctx.route('**/*',mockRequests(name))
  await ctx.routeWebSocket('**/*',ws=>{failures.push('unexpected websocket');return ws.close()})
  await ctx.addInitScript(({apiCanary,photoCanary,mobile,progress,draft,progressRows,draftText,historyKey,note})=>{
    if(localStorage.getItem('qa-initialized'))return
    localStorage.setItem('qa-initialized','1')
    localStorage.setItem('sonhae:note-linked','obsolete')
    localStorage.setItem('sonhae:note-owner','obsolete')
    localStorage.setItem('sonhae:note-pending','obsolete@example.invalid')
    localStorage.setItem('sonhae:note-auth','obsolete')
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem('sonhae-study:v1:ai-settings',JSON.stringify({provider:'gemini',keys:{gemini:apiCanary}}))
    localStorage.setItem('sonhae-study:v2:공통:store:passages',JSON.stringify([{text:photoCanary}]))
    localStorage.setItem(historyKey,JSON.stringify([note]))
    localStorage.setItem(mobile?draft:progress,JSON.stringify(mobile?draftText:progressRows))
    const prefix='sonhae-study:v2:'
    const at=1750000000000+Number(mobile)
    const id=mobile?'mock-phone':'mock-office'
    localStorage.setItem(prefix+'공통:exam:shown','"49-보험업법-1"')
    localStorage.setItem(prefix+'공통:exam:quiet','true')
    localStorage.setItem(prefix+'공통:errata:local:B1',JSON.stringify(photoCanary))
    localStorage.setItem(prefix+'공통:study:first:38-보험업법-1',JSON.stringify([{at,id,mode:'reader',pick:mobile?1:3}]))
    localStorage.setItem(prefix+'신체:study:essay:신체-의학이론-49-5',JSON.stringify([{at,id,mode:'exam',text:'두 기기 예시 '+id,elapsed:86,limit:180,marks:mobile?'222x22':'112x02',done:true}]))
    localStorage.setItem(prefix+'공통:study:mocks',JSON.stringify([{id,at,round:38,answers:(mobile?'3':'2').repeat(120),firstEnd:at+5000,secondStart:at+7000,end:at+9000}]))
    if(!mobile)localStorage.setItem(prefix+'공통:study:due:38-보험업법-1',JSON.stringify({day:20001,at}))
    const book='sonhae-study:v2:공통:book:'
    if(mobile){
      localStorage.setItem(book+'pick:40-보험업법-10','3')
      localStorage.setItem('sonhae-study:v2:신체:book:twin:M3',JSON.stringify({seed:3,turn:1,picks:[1]}))
      localStorage.setItem('sonhae-study:v2:재물:book:twin:S5',JSON.stringify({seed:4,turn:0,picks:[]}))
      localStorage.setItem('sonhae-study:v2:신체:book:demand:신체-의학이론-49-5','"102"')
      localStorage.setItem(book+'condition:B8','"210"')
      localStorage.setItem('sonhae-study:v2:신체:book:condition:W5c','"02"')
      localStorage.setItem('sonhae-study:v2:재물:book:condition:S39','"2"')
      localStorage.setItem(book+'again','["40-보험업법-10"]')
      localStorage.setItem('sonhae-study:v2:신체:second:draft:med-t01','"관절 범위"')
    }else{
      localStorage.setItem(book+'recap:B10',JSON.stringify({keys:['B10','B11','B12','B1','B13','B14','B15','B16'],marks:['learning','know'],revealed:true}))
      localStorage.setItem('sonhae-study:v2:차량:book:demand:차량-구조·정비-38-4','"2121"')
      localStorage.setItem('sonhae-study:v2:차량:book:condition:V6','"122100000"')
      localStorage.setItem(book+'route:R','"recap:R1"')
      localStorage.setItem(book+'twin:B94',JSON.stringify({seed:4,turn:1,picks:[0,1]}))
      localStorage.setItem('sonhae-study:v2:차량:book:route:E','"twin:E22"')
      localStorage.setItem(book+'last','"B2"')
      localStorage.setItem(book+'route:B','"drill:B2"')
      localStorage.setItem(book+'route:C','"paper:39-보험계약법-12"')
      localStorage.setItem(book+'pocket',JSON.stringify({keys:['IB1','IC2','R5'],marks:['learning'],revealed:true}))
      const due={last:20000,due:20001,lapses:0,step:0}
      localStorage.setItem('sonhae-study:v2:공통:review',JSON.stringify({'mk-say-IB1':due,'mk-lesson-B-48-5':due,'mk-twin-B94':{...due,step:1}}))
      localStorage.setItem(book+'step:B2','2')
      localStorage.setItem(book+'recall:B2',JSON.stringify({round:2,order:false,flip:true,choices:[0,1]}))
      localStorage.setItem(book+'recall:B1','null')
      localStorage.setItem(book+'again','["37-보험업법-1"]')
      localStorage.setItem(book+'converter',JSON.stringify(photoCanary))
    }
    if(mobile)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  },{apiCanary:apiCanary+name,photoCanary,mobile,progress,draft,progressRows,draftText,historyKey,note:mobile?phoneNote:pcNote})
  const p=await ctx.newPage()
  p.setDefaultTimeout(15000)
  p.on('pageerror',e=>failures.push(name+' '+e.message))
  p.on('dialog',d=>d.accept())
  await p.goto(home+'/#'+encodeURIComponent('공통'))
  await button(p,'기기 연동').waitFor()
  return p
}
async function layout(p){
  const wide=await p.evaluate(()=>Array.from(document.querySelectorAll(
    '[data-generated-space-root],header,dialog[open],dialog[open] form,#sync-email,#sync-code'
  )).filter(el=>el.clientWidth&&(el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>innerWidth+1))
    .map(el=>[el.tagName,el.className,el.clientWidth,el.scrollWidth]))
  assert.deepEqual(wide,[])
}
async function addMinutes(p,minutes){
  if(!await p.locator('#time-day').isVisible())await button(p,'학습 시간 기록 보기').click()
  await p.locator('#time-track').selectOption('공통')
  await p.locator('#time-day').fill(day)
  await p.locator('#time-minutes').fill(String(minutes))
  await button(p,'시간 추가').click()
  await button(p,'학습 시간 접기').click()
}
async function login(p){
  await button(p,'기기 연동').click()
  await button(p,'이메일 링크로 로그인').click()
  assert.equal(await p.locator('#sync-password').count(),0)
  assert.equal(await p.locator('#sync-email').inputValue(),'')
  assert(await p.evaluate(()=>['linked','owner','auth','pending'].every(x=>!localStorage.getItem('sonhae:note-'+x))))
  await p.locator('#sync-email').fill(email)
  await layout(p)
  await button(p,'인증 메일 받기').click()
  await p.locator('#sync-code').fill(code)
  await layout(p)
  await button(p,'인증하고 연결').click()
  await button(p,'지금 동기화').waitFor()
  await layout(p)
}
async function sync(p){
  if(!await button(p,'지금 동기화').isVisible())await button(p,'기기 연동').click()
  await button(p,'지금 동기화').click()
}
const ready=p=>p.locator('dialog[open] .link-main:enabled').waitFor()
async function checkReload(p){
  await ready(p)
  await Promise.all([p.waitForEvent('load'),button(p,'기기 연동 닫기').click()])
  await button(p,'학습 시간 기록 보기').click()
  assert.equal(await p.locator('.time-total').innerText(),'00:18:00')
  await button(p,'학습 시간 접기').click()
  await button(p,'기기 연동').click()
  await button(p,'지금 동기화').waitFor()
  await ready(p)
}
async function conflict(writer,reader,preferLocal){
  const revision=row.revision
  const save=(p,text)=>p.evaluate(({draft,text})=>localStorage.setItem(draft,JSON.stringify(text)),{draft,text})
  let remote='먼저 동기화한 답안 '+revision,local='이 기기에서 수정한 답안 '+revision
  await save(writer,remote)
  await save(reader,local)
  await sync(writer)
  await waitForRevision(revision+1)
  await ready(writer)
  await sync(reader)
  await button(reader,'서버 기록 선택').waitFor()
  assert.equal(row.revision,revision+1)
  await layout(reader)
  const read=p=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),draft)
  assert.equal(await read(reader),local)
  assert.match(await reader.locator('.link-issue').innerText(),/신체 2차 · 약술 답안 1건/)
  // 충돌을 확인한 뒤 다른 탭 또는 다른 기기에서 고친 경우에는 이전 선택을 적용하지 않는다.
  if(preferLocal){
    local+=' (다른 탭에서 다시 수정)'
    await save(reader,local)
  }else{
    remote+=' (다른 기기에서 다시 수정)'
    await save(writer,remote)
    await sync(writer)
    await waitForRevision(revision+2)
    await ready(writer)
  }
  const latest=row.revision
  await button(reader,preferLocal?'서버 기록 선택':'이 기기 기록 선택').click()
  await reader.locator('dialog[open] [role=status]').filter({hasText:'다시 비교'}).waitFor()
  assert.equal(row.revision,latest)
  assert.equal(await read(reader),local)
  await button(reader,'기록 다시 비교').click()
  await reader.waitForFunction(()=>document.querySelector('dialog[open] [role=status]')?.textContent==='')
  await button(reader,preferLocal?'이 기기 기록 선택':'서버 기록 선택').click()
  await ready(reader)
  const chosen=preferLocal?local:remote
  assert.equal(await read(reader),chosen)
  assert.equal(row.revision,latest+Number(preferLocal))
  await sync(writer)
  await ready(writer)
  assert.equal(await read(writer),chosen)
  await records(writer,[7,11])
  await records(reader,[7,11])
}
async function checkTraining(p,changed=false){
 const [tries,essay,mocks,due]=await p.evaluate(names=>names.map(name=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+name))),trainingNames)
 for(const rows of [tries,essay,mocks])assert.deepEqual(rows.map(a=>a.id).sort(),['mock-office','mock-phone'])
 assert.deepEqual(tries.map(x=>x.pick).sort(),[1,3])
 assert.equal(essay.find(a=>a.id==='mock-office').marks,changed?'222x12':'112x02')
 assert.equal(essay.find(a=>a.id==='mock-phone').marks,'222x22')
 assert.deepEqual(mocks.map(a=>a.answers).sort(),['2'.repeat(120),'3'.repeat(120)])
 assert.equal(due.day,20001)
}
async function markConflict(pc,phone){
 const change=(p,marks)=>p.evaluate(([key,marks])=>{
  const rows=JSON.parse(localStorage.getItem(key))
  rows.find(a=>a.id==='mock-office').marks=marks
  localStorage.setItem(key,JSON.stringify(rows))
 },['sonhae-study:v2:'+trainingNames[1],marks])
 const latest=row.revision
 await change(pc,'222x12')
 await change(phone,'000x02')
 await sync(pc);await waitForRevision(latest+1);await ready(pc)
 await sync(phone)
 const select=button(phone,'서버 기록 선택')
 await select.waitFor()
 assert.match(await phone.locator('.link-issue').innerText(),/2차 제출 답안과 자기채점/)
 assert.equal(row.revision,latest+1)
 await select.click()
 await ready(phone)
 await checkTraining(phone,true)
 await checkTraining(pc,true)
}
async function records(p,minutes){
  await p.waitForFunction(({key,n})=>JSON.parse(localStorage.getItem(key)||'[]').length===n,{key,n:minutes.length})
  const data=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),key)
  assert.deepEqual(data.map(r=>r.ms/60000).sort((a,b)=>a-b),minutes)
  assert(data.every(r=>r.day===day&&r.manual))
  assert.equal(new Set(data.map(r=>r.id)).size,data.length)
}
async function checkNotes(p,expected){
  const notes=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),historyKey)
  const byId=(a,b)=>a.id.localeCompare(b.id)
  assert.deepEqual(notes.sort(byId),[...expected].sort(byId))
  if(row){
    const records=JSON.parse(row.body).records.filter(([,name])=>name===historyName)
    assert.equal(records.length,1)
    assert.equal(records[0][0],'공통')
    assert.deepEqual(records[0][2].sort(byId),[...expected].sort(byId))
  }
}
async function removeSyncedNote(pc,phone){
  // PC에서 모바일이 만든 풀이만 삭제한다. UUID가 다른 PC 풀이와 양쪽의 시간 기록은 남아야 한다.
  await button(pc,'기기 연동 닫기').click()
  await button(pc,'더보기').click()
  const history=pc.getByRole('region',{name:'AI 풀이 학습 기록'})
  await history.getByRole('button',{name:new RegExp(phoneNote.title)}).click()
  await history.getByText(phoneNote.body,{exact:true}).waitFor()
  await button(history,'이 기록 삭제').click()
  const revision=row.revision
  await button(history,'삭제 확인').click()
  await history.getByText(phoneNote.title,{exact:true}).waitFor({state:'detached'})
  await history.getByText(pcNote.title,{exact:true}).waitFor()
  await sync(pc)
  await waitForRevision(revision+1)
  await ready(pc)
  await sync(phone)
  await ready(phone)
  for(const p of [pc,phone]){
    await checkNotes(p,[pcNote])
    await records(p,[7,11])
  }
}
async function refuseDamagedRecord(p){
  const current=row
  const before=()=>p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),[draft,key,progress,historyKey,'sonhae:study221-synced'])
  const snapshot=await before()
  const updates=()=>events.filter(([,path])=>/^(PATCH|POST) \/rest\//.test(path)).length
  const count=updates()
  const wrong=JSON.parse(current.body)
  const unsafeNote=JSON.parse(current.body)
  const badAnswer=JSON.parse(current.body),badUnit=JSON.parse(current.body),unknown=JSON.parse(current.body)
  const badPocket=JSON.parse(current.body),badRoad=JSON.parse(current.body)
  const mixed=JSON.parse(current.body),extra=JSON.parse(current.body)
  const over=JSON.parse(current.body),misplaced=JSON.parse(current.body),invalidMark=JSON.parse(current.body)
  const invalidPairs=[
   ['공통','study:first:38-보험업법-2',[{at:3500,id:'sample-bad',mode:'reader',pick:5}]],
   ['공통','study:essay:38-보험업법-1',[]],
   ['신체','study:essay:신체-의학이론-49-1',[{at:3500,id:'sample-bad',mode:'reader',text:'뒤섞임',elapsed:86,limit:87,marks:'-11x22',done:true}]],
   ['신체','study:mocks',[]],
   ['공통','study:due:38-보험업법-2',{at:2000,day:-1}],
   ['차량','book:condition:V4','1200000'],
   ['신체','book:condition:V4','12100000'],
   ['공통','book:condition:B8','1122'],
   ['공통','book:condition:B4','100'],
   ['재물','book:condition:W5c','02'],
   ['신체','book:condition:W5c','110'],
   ['신체','book:condition:W5','02'],
   ['공통','book:condition:B8','AB0'],
   ['신체','book:twin:B94',{seed:1,turn:1,picks:[1]}],
   ['공통','book:twin:B11',{seed:7,turn:0,picks:[1]}],
   ['공통','book:twin:C4',{seed:8,turn:1,picks:[1]}],
   ['공통','book:twin:C4',{seed:2,turn:1,picks:[]}],
   ['공통','book:twin:C4',{seed:1,turn:1,picks:[0,2]}],
   ['신체','book:twin:D10',{seed:4,turn:0,picks:[1],source:'추가 항목'}]
  ].map(item=>{const pair=JSON.parse(current.body);pair.records.push(item);return pair})
  over.records.push(['신체','book:demand:신체-의학이론-49-2','101'])
  misplaced.records.push(['재물','book:demand:신체-의학이론-49-1','12'])
  invalidMark.records.push(['신체','book:demand:신체-의학이론-49-1','A2'])
  mixed.records.push(['신체','book:recap:M3',{keys:['M3','M21'],marks:[],revealed:false}])
  extra.records.push(['신체','book:recap:M3',{keys:['M3'],marks:[],revealed:false,source:'추가 항목'}])
  badPocket.records.push(['신체','book:pocket',{keys:['IB1'],marks:[],revealed:false}])
  badRoad.records.push(['재물','book:route:F','paper:49-보험업법-1'])
  badAnswer.records.push(['공통','book:pick:39-보험계약법-12',5])
  badUnit.records.push(['신체','book:recall:B9',{round:1,order:true,flip:true,choices:[0]}])
  unknown.records.push(['공통','book:pick:37-보험업법-51',2])
  unsafeNote.records.find(([,name])=>name===historyName)[2][0].original='허용하지 않는 입력 원문'
  // 유효한 약술 변경분 뒤에 허용하지 않은 키가 있어도 전체를 적용하지 않는다.
  wrong.records.find(([track,name])=>track==='신체'&&name==='second:draft')[2]='적용되면 안 되는 답안'
  wrong.records.push(['공통','ai-settings','허용 목록 밖의 값'])
  for(const fake of [{...current,revision:current.revision+1,body:JSON.stringify(wrong)},
    {...current,revision:current.revision+1,body:JSON.stringify(unsafeNote)},
    ...[badAnswer,badUnit,badPocket,badRoad,unknown,mixed,extra,over,misplaced,invalidMark,...invalidPairs].map(body=>({...current,revision:current.revision+1,body:JSON.stringify(body)})),
    {...current,revision:current.revision-1}]){
    row=fake
    await sync(p)
    await ready(p)
    assert.match(await p.locator('dialog[open] [role=status]').innerText(),/기록 형식/)
    assert.deepEqual(await before(),snapshot)
    assert.equal(updates(),count)
  }
  row=current
  await sync(p)
  await ready(p)
  assert.equal(await p.locator('dialog[open] [role=status]').innerText(),'')
}
async function waitForRevision(n){
  for(let i=0;i<100&&!failures.length;i++){
    if(row?.revision>=n)return
    await delay(50)
  }
  assert.fail('동기화 버전 '+n+' 미도달')
}
async function run(){
  const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
  try{
    const pc=await device(browser,'PC',1280)
    const phone=await device(browser,'mobile',320)
    await addMinutes(pc,11)
    await addMinutes(phone,7)
    await records(pc,[11])
    await records(phone,[7])
    await checkNotes(pc,[pcNote])
    await checkNotes(phone,[phoneNote])
    await login(pc)
    await ready(pc)
    assert.match(await pc.locator('dialog[open] .link-result').innerText(),/서버에 저장/)
    await sync(pc)
    await waitForRevision(1)
    await checkNotes(pc,[pcNote])
    await login(phone)
    await ready(phone)
    assert.match(await phone.locator('dialog[open] .link-result').innerText(),/합쳐 저장/)
    await sync(phone)
    await records(phone,[7,11])
    await waitForRevision(2)
    await sync(pc)
    await ready(pc)
    assert.match(await pc.locator('dialog[open] .link-result').innerText(),/변경을 받았어요|기록이 같아요/)
    await records(pc,[7,11])
    for(const [p,name] of [[pc,'PC'],[phone,'mobile']]){
      const data=await p.evaluate(({progress,draft})=>[progress,draft,'sonhae-study:v1:ai-settings']
        .map(k=>JSON.parse(localStorage.getItem(k))),{progress,draft})
      assert.deepEqual(data[0],progressRows)
      assert.equal(data[1],draftText)
      assert.equal(data[2].keys.gemini,apiCanary+name)
      const checks=await p.evaluate(()=>['신체:book:demand:신체-의학이론-49-5','차량:book:demand:차량-구조·정비-38-4'].map(k=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+k))))
      assert.deepEqual(checks,['102','2121'])
      const comparisons=await p.evaluate(()=>['공통:book:condition:B8','차량:book:condition:V6','신체:book:condition:W5c','재물:book:condition:S39'].map(k=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+k))))
      assert.deepEqual(comparisons,['210','122100000','02','2'])
      const pairs=await p.evaluate(()=>['신체:book:twin:M3','공통:book:twin:B94','차량:book:route:E'].map(k=>JSON.parse(localStorage.getItem('sonhae-study:v2:'+k))))
      assert.deepEqual(pairs,[{seed:3,turn:1,picks:[1]},{seed:4,turn:1,picks:[0,1]},'twin:E22'])
      assert(!row.body.includes('book:twin:S5'))
      const book=await p.evaluate(()=>['last','step:B2','recall:B2','pick:40-보험업법-10','again','route:B','route:C','pocket','route:R','recap:B10'].map(k=>JSON.parse(localStorage.getItem('sonhae-study:v2:공통:book:'+k))))
      assert.deepEqual(book.slice(0,4),['B2',2,{round:2,order:false,flip:true,choices:[0,1]},3])
      assert.deepEqual(book.slice(5),['drill:B2','paper:39-보험계약법-12',{keys:['IB1','IC2','R5'],marks:['learning'],revealed:true},'recap:R1',{keys:['B10','B11','B12','B1','B13','B14','B15','B16'],marks:['learning','know'],revealed:true}])
      const review=await p.evaluate(()=>JSON.parse(localStorage.getItem('sonhae-study:v2:공통:review')))
      assert.deepEqual(review['mk-twin-B94'],{last:20000,due:20001,lapses:0,step:1})
      for(const id of ['mk-say-IB1','mk-lesson-B-48-5'])assert.deepEqual(review[id],{last:20000,due:20001,lapses:0,step:0})
      assert.deepEqual(book[4].sort(),['37-보험업법-1','40-보험업법-10'])
      assert.equal(await p.evaluate(()=>localStorage.getItem('sonhae-study:v2:신체:second:draft:med-t01')),'"관절 범위"')
    }
    await checkTraining(pc)
    await checkTraining(phone)
    await checkReload(pc)
    await checkReload(phone)
    await checkNotes(pc,[pcNote,phoneNote])
    await checkNotes(phone,[pcNote,phoneNote])
    await removeSyncedNote(pc,phone)
    await pc.context().setOffline(true)
    await pc.waitForFunction(()=>!navigator.onLine)
    const last=await pc.evaluate(()=>localStorage.getItem('sonhae:study221-synced'))
    await sync(pc)
    await pc.locator('dialog[open] [role=status]').filter({hasText:'오프라인'}).waitFor()
    assert.equal(await pc.evaluate(()=>localStorage.getItem('sonhae:study221-synced')),last)
    await records(pc,[7,11])
    await pc.context().setOffline(false)
    await pc.waitForFunction(()=>navigator.onLine&&document.querySelector('dialog[open] [role=status]')?.textContent==='')
    await ready(pc)
    await conflict(phone,pc,false)
    await conflict(pc,phone,true)
    await markConflict(pc,phone)
    await checkNotes(pc,[pcNote])
    await checkNotes(phone,[pcNote])
    await button(pc,'연결 해제').click()
    await pc.locator('#sync-email').waitFor()
    await records(pc,[7,11])
    assert(await pc.evaluate(()=>!localStorage.getItem('sonhae:study221-linked')&&!localStorage.getItem('sonhae:study221-auth')))
    await checkTraining(pc,true)
    await refuseDamagedRecord(phone)
    await checkTraining(phone,true)
    for(const device of ['PC','mobile']){
      for(const endpoint of ['POST /auth/v1/otp','POST /auth/v1/verify','GET /rest/v1/note_sync_v1'])
        assert(events.some(([name,path])=>name===device&&path===endpoint),device+' '+endpoint)
    }
    assert(events.some(([,path])=>path==='PATCH /rest/v1/note_sync_v1'))
    assert(events.some(([,path])=>path==='POST /auth/v1/logout'))
    assert.deepEqual(failures,[])
    console.log('PASS 모의 이메일 인증, PC ↔ 모바일, 시간 7분 + 11분, 기출 재도전·자기채점·모의·복습일 병합과 동일 제출 충돌 선택, AI 풀이 UUID 병합·선택 삭제 전달, 오프라인·재접속·연결 해제, 변경 재비교와 충돌 양방향 선택, 기기 전용 데이터 제외, 손상·구버전 기록 거부')
  }catch(e){console.error(failures,events);throw e}
  finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1})
