// 빌드 후 node scripts/qa/password.cjs. 브라우저와 모의 서버는 시나리오마다 새로 만든다.
// 실제 메일 발송이나 계정 생성 없이 가상 응답, 예시 답안, 임의의 일회용 문자열만 사용한다.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {createHash, randomUUID} = require('node:crypto')
const {chromium} = require('playwright')
const dist = path.resolve(__dirname, '../../dist')
const home = 'http://127.0.0.1:43212'
const email = 'test-password@example.invalid'
const draft = 'sonhae-study:v2:신체:second:draft'
const answer = '이전 기기 기록 보존용 가상 약술 답안'
const prefix = 'sonhae:study221-'
const errorMarker = 'QA_PRIVATE_PROVIDER_ERROR'
const button = (p,name) => p.getByRole('button',{name,exact:true})
const marker = () => 'Qa!9'+randomUUID().slice(0,12)
const digest = value => createHash('sha256').update(value).digest('base64url')
const line = error => error.stack?.split('\n').find(l=>l.includes('password.cjs:'))?.trim()||'검사 실패'

function session(user) {
  const expires_at=Math.floor(Date.now()/1000)+3600
  const encode=value=>Buffer.from(JSON.stringify(value)).toString('base64url')
  const access_token=[encode({alg:'HS256',typ:'JWT'}),encode({sub:user.id,email:user.email,
    role:user.role,aud:user.aud,exp:expires_at,session_id:randomUUID()}),encode('mock')].join('.')
  return {user,access_token,refresh_token:randomUUID(),token_type:'bearer',expires_at,expires_in:3600}
}

function intercept(s){
  return async route=>{
    const req=route.request(),url=new URL(req.url()),method=req.method()
    const headers={'access-control-allow-origin':home,
      'access-control-allow-methods':'GET,POST,OPTIONS,PUT,PATCH',
      'access-control-allow-headers':req.headers()['access-control-request-headers']||'*',
      'x-supabase-api-version':'2024-01-01'}
    const send=(json,status=200)=>route.fulfill({json,status,headers})
    const fail=(code,status=400)=>send({code:status,error_code:code,msg:errorMarker},status)
    const issue=()=>{
      s.session=session(s.mismatch?{...s.user,email:'elsewhere@example.invalid'}:s.user)
      return send(s.session)
    }
    try{
      const payload=req.postData()||'', meta=JSON.stringify(req.headers())
      const api=method+' '+url.pathname
      const grant=url.searchParams.get('grant_type')
      const signIn=api==='POST /auth/v1/token'&&grant==='password'
      for(const value of s.secrets){
        assert(!meta.includes(value)&&!decodeURIComponent(url.href).includes(value))
        if(payload.includes(value)){
          assert(signIn||api==='POST /auth/v1/signup'||api==='PUT /auth/v1/user')
          const {password,...rest}=req.postDataJSON()
          assert(password===value&&!JSON.stringify(rest).includes(value))
        }
      }
      if(s.code){
        assert(!meta.includes(s.code))
        if(!req.isNavigationRequest())assert(!url.href.includes(s.code))
        if(grant!=='pkce')assert(!payload.includes(s.code))
      }
      assert(!meta.includes(s.hash)&&!url.href.includes(s.hash))
      if(api!=='POST /auth/v1/verify')assert(!payload.includes(s.hash))
      if(url.origin===home&&method==='GET'){
        const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
        assert(file.startsWith(dist+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile())
        return route.fulfill({path:file})
      }
      // 모의 경로만 처리한다. 그 외 네트워크 요청은 모두 중단한다.
      assert(url.protocol==='https:'&&url.hostname.endsWith('.supabase.co'))
      s.project??=url.origin
      assert(url.origin===s.project)
      if(method==='OPTIONS')return route.fulfill({status:204,headers})
      const data=payload?req.postDataJSON():{}
      if(signIn){
        assert(data.email===email&&data.password===s.current)
        s.login++
        return s.loginError?fail(s.loginError):issue()
      }
      if(['POST /auth/v1/signup','POST /auth/v1/recover','POST /auth/v1/resend'].includes(api)){
        const action=url.pathname.split('/').pop()
        s.mail.push(action)
        assert(data.email===email&&data.code_challenge_method==='s256'&&data.code_challenge)
        if(action==='signup')assert(data.password===s.current)
        else assert(!('password' in data))
        if(action==='resend')assert(data.type==='signup'&&(s.flow==='signup'||s.loginError==='email_not_confirmed'))
        const callback=new URL(url.searchParams.get('redirect_to'))
        assert(callback.origin===home&&callback.pathname==='/'&&!callback.hash)
        assert([...callback.searchParams.keys()].every(k=>k==='sb_flow_id'))
        if(s.mailError)return fail(s.mailError,429)
        if(action==='signup'&&s.autoConfirm)return issue()
        s.flow=action==='recover'?'recovery':'signup'
        s.challenge=data.code_challenge
        s.code=randomUUID()
        callback.searchParams.set('code',s.code)
        s.callback=callback.href
        return send(action==='signup'?{...s.user,identities:[{id:s.user.id,provider:'email'}]}:{})
      }
      if(api==='POST /auth/v1/token'&&grant==='pkce'){
        assert(s.challenge&&data.auth_code===s.code&&digest(data.code_verifier)===s.challenge)
        s.verified++
        if(s.expired)return fail('flow_state_expired')
        return issue()
      }
      if(api==='POST /auth/v1/verify'){
        assert(s.flow&&data.type===(s.flow==='recovery'?'recovery':'email'))
        if(data.token_hash)assert(data.token_hash===s.hash)
        else assert(data.token===s.otp&&data.email===email)
        s.verified++
        return issue()
      }
      assert(s.session&&req.headers().authorization==='Bearer '+s.session.access_token)
      if(api==='POST /auth/v1/logout'){
        s.session=null
        s.logout++
        return route.fulfill({status:204,headers})
      }
      if(api==='GET /auth/v1/user')return send(s.session.user)
      if(api==='PUT /auth/v1/user'){
        assert(!s.owner&&!s.mismatch&&data.password===s.next)
        s.updates++
        if(s.updateError)return fail(s.updateError,422)
        s.current=s.next
        s.changed=true
        return send(s.user)
      }
      assert(url.pathname==='/rest/v1/note_sync_v1'&&!s.owner&&!s.mismatch)
      assert(s.flow!=='recovery'||s.changed,'비밀번호 저장 전 학습 기록 접근')
      s.sync++
      if(method==='GET'){
        assert(url.searchParams.get('user_id')==='eq.'+s.user.id)
        return send(s.row?[url.searchParams.get('select')==='revision'?{revision:s.row.revision}:s.row]:[])
      }
      assert((method==='POST'&&!s.row&&data.user_id===s.user.id)||
        (method==='PATCH'&&s.row&&url.searchParams.get('user_id')==='eq.'+s.user.id&&
        url.searchParams.get('revision')==='eq.'+s.row.revision))
      assert(data.body.includes(answer)&&data.revision===(s.row?.revision||0)+1)
      assert(![s.session.access_token,s.session.refresh_token,s.hash,'study221-auth','sync-password'].some(v=>data.body.includes(v)))
      s.row={body:data.body,revision:data.revision}
      return send([{revision:data.revision}],method==='POST'?201:200)
    }catch(error){
      s.failures.push(line(error))
      return route.abort()
    }
  }
}

async function device(browser,width,options){
  const mobile=width===320
  const ctx=await browser.newContext({viewport:{width,height:mobile?680:900},isMobile:mobile,hasTouch:mobile,
    locale:'ko-KR',timezoneId:'Asia/Seoul',serviceWorkers:'block',reducedMotion:'reduce',colorScheme:mobile?'light':'dark'})
  const s={login:0,logout:0,updates:0,verified:0,sync:0,mail:[],failures:[],current:marker(),next:marker(),
    hash:'pkce_'+randomUUID().replaceAll('-',''),otp:'360421',
    user:{id:randomUUID(),email,role:'authenticated',aud:'authenticated',created_at:new Date().toISOString(),
      user_metadata:{},app_metadata:{provider:'email',providers:['email']}},...options}
  s.secrets=[s.current,s.next]
  ctx.setDefaultTimeout(15000)
  ctx.setDefaultNavigationTimeout(30000)
  await ctx.route('**/*',intercept(s))
  await ctx.routeWebSocket('**/*',ws=>{s.failures.push('예상하지 않은 소켓');return ws.close()})
  await ctx.addInitScript(({home,mobile,draft,answer,prefix,owner,secrets})=>{
    if(location.origin!==home)return
    const original=Storage.prototype.setItem
    Storage.prototype.setItem=function(key,value){
      if(secrets.some(x=>String(key).includes(x)||String(value).includes(x)))console.error('QA_STORAGE_LEAK')
      return original.call(this,key,value)
    }
    if(localStorage.getItem('qa-initialized'))return
    localStorage.setItem('qa-initialized','1')
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem(draft,JSON.stringify(answer))
    if(owner)localStorage.setItem(prefix+'owner',owner)
    if(mobile)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  },{home,mobile,draft,answer,prefix,owner:s.owner,secrets:s.secrets})
  const p=await ctx.newPage()
  p.on('console',msg=>{
    if([...s.secrets,'QA_STORAGE_LEAK',errorMarker].some(v=>msg.text().includes(v)))s.failures.push('인증값 저장 또는 출력')
  })
  p.on('pageerror',()=>s.failures.push('앱 실행 오류'))
  p.on('dialog',dialog=>dialog.accept())
  return {ctx,p,s,box:p.getByRole('dialog',{name:'기기 연동',exact:true})}
}

async function check({p,box,s},connected=false){
  await box.waitFor()
  assert(new URL(p.url()).origin===home&&!/[?#&](code|token_hash|token|sb_flow_id|error|error_description|error_code)=/.test(p.url()))
  const text=await box.innerText()
  assert(![...s.secrets,s.code,s.hash,errorMarker].filter(Boolean).some(v=>text.includes(v)))
  assert(await box.evaluate(dialog=>{
    return [dialog,...dialog.querySelectorAll('form,button,label,p,small,input,[role=status]')].every(el=>{
      const box=el.getBoundingClientRect()
      return !el.clientWidth||(box.left>=-1&&box.right<=innerWidth+1&&
        (el.tagName==='INPUT'||el.scrollWidth<=el.clientWidth+2))
    })
  }),'기기 연동 창 가로 넘침')
  assert(await p.evaluate(({prefix,draft,answer,owner,id,secrets,connected})=>{
    const get=key=>localStorage.getItem(prefix+key)
    const stored=JSON.stringify([localStorage,sessionStorage])
    return get('owner')===(owner||(connected?id:null))&&get('linked')===(connected?id:null)&&
      localStorage.getItem(draft)===JSON.stringify(answer)&&!secrets.some(v=>stored.includes(v))
  },{prefix,draft,answer,owner:s.owner,id:s.user.id,secrets:s.secrets,connected}),'저장소 내용 또는 소유자 오류')
  if(!connected)assert(!s.sync&&!s.row,'연동 전에 데이터 요청 발생')
  assert.deepEqual(s.failures,[])
}

async function open(d,reload=false){
  const {p,box}=d
  if(reload)await p.reload()
  else await p.goto(home+'/#'+encodeURIComponent('신체'))
  await button(p,'기기 연동').click()
  await box.waitFor()
}
async function fields(d,value,confirm=value){
  const password=d.box.locator('#sync-password'),repeat=d.box.locator('#sync-confirm')
  assert.equal(await password.getAttribute('type'),'password')
  assert.equal(await password.getAttribute('autocomplete'),await repeat.isVisible()?'new-password':'current-password')
  await password.fill(value)
  if(await repeat.isVisible()){
    assert.equal(await repeat.getAttribute('type'),'password')
    assert.equal(await repeat.getAttribute('autocomplete'),'new-password')
    await repeat.fill(confirm)
  }
}
async function login(d){
  await d.box.locator('#sync-email').fill(email)
  await fields(d,d.s.current)
  await button(d.box,'로그인').click()
}
async function connected(d,refresh=true){
  const {box,p,s}=d
  await button(box,'지금 동기화').waitFor()
  await box.filter({hasText:'마지막 동기화'}).filter({hasText:email}).waitFor()
  assert(s.row&&s.sync&&s.session)
  assert(!await box.locator('#sync-password').isVisible())
  assert(await p.evaluate(prefix=>!['pending','requested','recovery'].some(k=>localStorage.getItem(prefix+k)),prefix))
  await check(d,true)
  if(refresh){
    const previous=[s.login,s.mail.length,s.verified,s.updates]
    await open(d,true)
    await connected(d,false)
    assert.deepEqual([s.login,s.mail.length,s.verified,s.updates],previous,'새로고침 후 인증 중복 호출')
  }
}
async function status(d,pattern){
  await d.box.getByRole('status').filter({hasText:pattern}).waitFor()
  await check(d)
}
async function register(d){
  const {box,s}=d
  await button(box,'회원가입').click()
  await box.locator('#sync-email').fill(email)
  await box.locator('#sync-confirm').waitFor()
  await fields(d,s.current)
  await check(d)
  await button(box,'가입하고 인증 메일 받기').click()
  if(s.autoConfirm)return
  await box.locator('#sync-code').waitFor()
  assert(!await box.locator('#sync-password').isVisible())
  assert.deepEqual(s.mail,['signup'])
  await check(d)
}
async function requestReset(d){
  const {box,s}=d
  await button(box,'비밀번호 찾기').click()
  await box.locator('#sync-email').fill(email)
  await check(d)
  await button(box,'재설정 메일 받기').click()
  await box.locator('#sync-code').waitFor()
  assert.deepEqual(s.mail,['recover'])
  assert(!s.session&&!s.verified)
  await check(d)
}
async function verify(d,method){
  const {p,s,box}=d
  if(method==='redirect'){
    await p.goto(s.callback)
    return
  }
  const value=method==='hash'?s.project+'/auth/v1/verify?type='+s.flow+'&token='+s.hash:
    method==='template'?home+'/auth/confirm?token_hash='+s.hash+'&type='+s.flow:s.otp
  await box.locator('#sync-code').fill(value)
  await button(box,s.flow==='recovery'?'인증하고 비밀번호 설정':'인증하고 연결').click()
}
async function update(d){
  const {box,s}=d
  await box.locator('#sync-confirm').waitFor()
  assert(await box.locator('#sync-password').inputValue()==='')
  await fields(d,s.next)
  await button(box,'새 비밀번호 저장').click()
  await button(box,'비밀번호 변경').waitFor()
  assert(s.changed&&s.session)
  await connected(d)
}
async function logout(d){
  await button(d.box,'연결 해제').click()
  await button(d.box,'로그인').waitFor()
  const {p,s}=d
  assert(!s.session&&s.logout===1)
  assert(await p.evaluate(({prefix,id,draft,answer})=>localStorage.getItem(prefix+'owner')===id&&
    !localStorage.getItem(prefix+'linked')&&localStorage.getItem(draft)===JSON.stringify(answer),
    {prefix,id:s.user.id,draft,answer}))
}

const scenarios=[
  ['로그인 및 재연결',async d=>{
    await login(d)
    await connected(d)
    await logout(d)
    await login(d)
    await connected(d,false)
    assert(d.s.login===2&&!d.s.mail.length&&!d.s.verified&&!d.s.updates)
  }],
  ['잘못된 로그인',async d=>{
    d.s.loginError='invalid_credentials'
    await login(d)
    await status(d,/비밀번호|로그인/)
    assert(d.s.login===1&&!d.s.mail.length&&!d.s.session)
  }],
  ['미인증 로그인 후 명시적 재발송',async d=>{
    const {s,box}=d
    s.loginError='email_not_confirmed'
    await login(d)
    await status(d,/인증|확인/)
    const retry=button(box,'인증 메일 다시 받기')
    await retry.waitFor()
    assert(s.login===1&&!s.mail.length&&!s.session&&!await box.locator('#sync-code').isVisible())
    await retry.click()
    await box.locator('#sync-code').waitFor()
    assert.deepEqual(s.mail,['resend'])
    await verify(d,'redirect')
    await connected(d)
    assert(s.verified===1&&s.mail.length===1)
  }],
  ['가입 전환 및 입력 검사',async d=>{
    const {box,s}=d
    await fields(d,s.current)
    await button(box,'회원가입').click()
    assert(await box.locator('#sync-password').inputValue()==='')
    await box.locator('#sync-email').fill(email)
    await fields(d,s.current.slice(0,7))
    const submit=button(box,'가입하고 인증 메일 받기')
    if(await submit.isEnabled()){
      await submit.click()
      if(await box.locator('#sync-password').evaluate(el=>el.validity.valid))
        await status(d,/8자|8글자|비밀번호/)
    }
    assert(!s.mail.length)
    await fields(d,s.current,s.next)
    if(await submit.isEnabled()){
      await submit.click()
      await status(d,/일치|같|다[르른]|확인/)
    }
    assert(!s.mail.length)
    await fields(d,s.current)
    await button(box,'로그인으로 돌아가기').click()
    assert(await box.locator('#sync-password').inputValue()==='')
    await fields(d,s.current)
    await button(box,'기기 연동 닫기').click()
    await button(d.p,'기기 연동').click()
    assert(await box.locator('#sync-password').inputValue()==='')
    await check(d)
  }],
  ['가입 확인 링크',async d=>{
    await register(d)
    await verify(d,'redirect')
    await connected(d)
    assert(d.s.verified===1&&!d.s.login)
  }],
  ['가입 메일 발송 한도',async d=>{
    const {box,s}=d
    s.mailError='over_email_send_rate_limit'
    await button(box,'회원가입').click()
    await box.locator('#sync-email').fill(email)
    await fields(d,s.current)
    await button(box,'가입하고 인증 메일 받기').click()
    await status(d,/한도|제한/)
    assert.deepEqual(s.mail,['signup'])
    assert(!s.session&&!s.verified&&!await box.locator('#sync-code').isVisible())
  }],
  ['가입 즉시 세션',async d=>{
    d.s.autoConfirm=true
    await register(d)
    await connected(d)
    assert.deepEqual(d.s.mail,['signup'])
    assert(!d.s.verified&&!d.s.login)
  }],
  ['가입 다시 받기',async d=>{
    await register(d)
    const {box,s,p}=d
    const again=box.getByRole('button',{name:/인증 메일 다시 받기/})
    assert(await again.isDisabled())
    const challenge=s.challenge
    await p.evaluate(prefix=>localStorage.setItem(prefix+'requested',String(Date.now()-61000)),prefix)
    await open(d,true)
    await again.click()
    await box.getByRole('button',{name:/인증 메일 다시 받기 ·/}).waitFor()
    assert.deepEqual(s.mail,['signup','resend'])
    assert(challenge!==s.challenge)
    await verify(d,'redirect')
    await connected(d)
    assert(s.verified===1)
  }],
  ['연결 중 비밀번호 변경',async d=>{
    await login(d)
    await connected(d,false)
    await button(d.box,'비밀번호 변경').click()
    await update(d)
    await logout(d)
    await login(d)
    await connected(d,false)
    assert(d.s.updates===1&&d.s.login===2&&!d.s.mail.length)
  }],
  ...['redirect','hash','otp','template'].map((method,i)=>[['재설정 인증 주소','재설정 메일 원본','재설정 인증번호','재설정 앱 확인 링크'][i],async d=>{
    const {s,box}=d
    await requestReset(d)
    await verify(d,method)
    await button(box,'새 비밀번호 저장').waitFor()
    assert(s.verified===1&&!s.updates&&!s.sync)
    await check(d)
    if(method==='redirect'){
      await open(d,true)
      await button(box,'새 비밀번호 저장').waitFor()
      await check(d)
      assert(s.verified===1&&!s.updates&&!s.sync)
    }
    await update(d)
    assert(s.updates===1&&!s.login)
  }]),
  ['새 비밀번호 거절 후 재시도',async d=>{
    const {s,box}=d
    await requestReset(d)
    await verify(d,'otp')
    await box.locator('#sync-confirm').waitFor()
    s.updateError='weak_password'
    await fields(d,s.next)
    await button(box,'새 비밀번호 저장').click()
    // 진행 중의 "비밀번호를 확인하고 있어요"와 서버의 거절 안내를 구분한다.
    await status(d,/8자 이상/)
    assert(s.updates===1&&!s.changed&&!s.sync)
    s.updateError=undefined
    await fields(d,s.next)
    await button(box,'새 비밀번호 저장').click()
    await connected(d)
    assert(s.updates===2&&s.changed&&s.verified===1)
  }],
  ['재설정 링크 만료',async d=>{
    d.s.expired=true
    await requestReset(d)
    await verify(d,'redirect')
    await status(d,/만료|다시 요청/)
    assert(d.s.verified===1&&!d.s.session&&!d.s.updates)
    assert(!await button(d.box,'새 비밀번호 저장').isVisible())
  }],
  ['인증 후 재설정 취소',async d=>{
    const {s,box,p}=d
    await requestReset(d)
    await verify(d,'otp')
    await box.locator('#sync-confirm').waitFor()
    await fields(d,s.next)
    await button(box,'로그인으로 돌아가기').click()
    await button(box,'로그인').waitFor()
    assert(s.verified===1&&s.logout===1&&!s.session&&!s.updates&&!s.sync)
    assert(await box.locator('#sync-password').inputValue()==='')
    assert(await p.evaluate(prefix=>!['auth','pending','requested','recovery','mail-kind'].some(k=>localStorage.getItem(prefix+k)),prefix))
    await open(d,true)
    await button(box,'로그인').waitFor()
    await check(d)
  }],
  ['가입 링크로 비밀번호 재설정 차단',async d=>{
    await requestReset(d)
    await d.box.locator('#sync-code').fill(d.s.project+'/auth/v1/verify?type=signup&token='+d.s.hash)
    await button(d.box,'인증하고 비밀번호 설정').click()
    await status(d,/주소|링크/)
    assert(!d.s.verified&&!d.s.session&&!d.s.updates)
    await button(d.box,'로그인으로 돌아가기').click()
    await button(d.box,'로그인').waitFor()
    assert(await d.p.evaluate(prefix=>!['pending','requested','recovery','mail-kind'].some(k=>localStorage.getItem(prefix+k)),prefix))
    await check(d)
  }],
  ['이메일 불일치',async d=>{
    d.s.mismatch=true
    await login(d)
    await status(d,/계정|이메일/)
    assert(!d.s.session&&d.s.login===1)
  }],
  ...['로그인','가입','재설정'].map(mode=>[mode+' 시 기존 계정 보호',async d=>{
    if(mode==='로그인')await login(d)
    else{
      if(mode==='가입')await register(d)
      else await requestReset(d)
      await verify(d,'redirect')
    }
    await status(d,/다른 계정/)
    assert(!d.s.session&&!d.s.updates&&!d.s.sync)
    assert(!await button(d.box,'새 비밀번호 저장').isVisible())
  },{owner:randomUUID()}])
]

async function runCase(browser,width,[name,run,options]){
  const d=await device(browser,width,options)
  try{
    await open(d)
    await check(d)
    await run(d)
    assert.deepEqual(d.s.failures,[])
    console.log('PASS',width,name)
  }catch(error){
    // 실패 메시지에 독립 테스트의 인증 값이나 입력 내역을 출력하지 않는다.
    console.error('FAIL',width,name,error.name,line(error),d.s.failures)
    process.exitCode=1
  }finally{await d.ctx.close()}
}
;(async()=>{
  const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
  const browser=await chromium.launch({executablePath,args:['--disable-background-networking','--disable-gpu']})
  try{
    await Promise.all([320,1280].map(async width=>{
      for(const test of scenarios)await runCase(browser,width,test)
    }))
  }finally{await browser.close()}
})().catch(error=>{console.error(error.name,line(error));process.exitCode=1})
