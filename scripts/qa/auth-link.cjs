// node scripts/qa/auth-link.cjs — 새 브라우저에서 인증 메일·PKCE·동기화 응답을 모두 모의한다.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {createHash, randomUUID} = require('node:crypto')
const {chromium} = require('playwright')
const dist = path.resolve(__dirname,'../../dist')
const localHome = 'http://127.0.0.1:43211'
// 실제 운영 주소는 붙여 넣는 문자열로만 쓴다. 문서와 인증 응답은 모두 가로챈다.
const production = 'https://sonhaesajeongsa-study-note.vercel.app'
const email = 'qa-link@example.invalid'
const draft = 'sonhae-study:v2:신체:second:draft'
const localAnswer = '기존 답안 보존 확인'
const button = (p,name) => p.getByRole('button',{name,exact:true})
const sha256 = text => createHash('sha256').update(text).digest('base64url')
const expires = 'error=access_denied&error_code=otp_expired&error_description=TEST_MESSAGE_NOT_FOR_DISPLAY'

function mockSession(email){
  const user={id:randomUUID(),email,role:'authenticated',aud:'authenticated',
    app_metadata:{provider:'email',providers:['email']},user_metadata:{},created_at:new Date().toISOString()}
  const exp=Math.floor(Date.now()/1000)+3600
  const encode=object=>Buffer.from(JSON.stringify(object)).toString('base64url')
  const access_token=[encode({alg:'HS256',typ:'JWT'}),encode({sub:user.id,email,exp,role:user.role,
    aud:user.aud,session_id:randomUUID()}),encode('mock')].join('.')
  return {user,access_token,expires_at:exp,expires_in:3600,token_type:'bearer',refresh_token:randomUUID()}
}

function mock(state){
  return async route=>{
    const {home}=state
    const req=route.request(), url=new URL(req.url()), method=req.method()
    const headers={'access-control-allow-origin':home,'access-control-allow-methods':'GET,POST,OPTIONS',
      'access-control-allow-headers':req.headers()['access-control-request-headers']||'*'}
    const send=(json,status=200)=>route.fulfill({json,status,headers})
    try{
      const exchange=method==='POST'&&url.origin===state.project&&url.pathname==='/auth/v1/token'
      const verification=method==='POST'&&url.origin===state.project&&url.pathname==='/auth/v1/verify'
      // 콜백 HTML을 연 뒤 정적 파일 요청의 Referer나 학습 기록으로 값이 새지 않는지 확인한다.
      const headersJSON=JSON.stringify(req.headers())
      for(const value of [state.code,state.token]){
        assert(!headersJSON.includes(value))
        if(!(url.origin===home&&req.isNavigationRequest()))assert(!url.href.includes(value))
      }
      if(!exchange)assert(!req.postData()?.includes(state.code))
      if(!verification)assert(!req.postData()?.includes(state.token))
      if(url.origin===home&&method==='GET'){
        const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
        if(file.startsWith(dist+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile())
          return route.fulfill({path:file})
      }
      assert(url.protocol==='https:'&&url.hostname.endsWith('.supabase.co'))
      if(method==='OPTIONS')return route.fulfill({status:204,headers})
      if(method==='POST'&&url.pathname==='/auth/v1/otp'){
        const body=req.postDataJSON()
        assert(body.email===email&&body.create_user===true&&body.code_challenge_method==='s256'&&body.code_challenge)
        state.requests++
        if(state.failMail)return send({error_code:state.failMail,msg:'TEST_MESSAGE_NOT_FOR_DISPLAY'},
          state.failMail==='email_address_not_authorized'?403:state.failMail==='unexpected_failure'?500:429)
        state.project=url.origin
        state.challenge=body.code_challenge
        state.callback=new URL(url.searchParams.get('redirect_to'))
        assert(state.callback.origin===home&&state.callback.pathname==='/'&&!state.callback.hash)
        assert(!state.callback.username&&!state.callback.password)
        assert([...state.callback.searchParams.keys()].every(key=>key==='sb_flow_id'))
        state.callback.searchParams.set('code',state.code)
        return send({})
      }
      if(verification){
        const body=req.postDataJSON()
        assert(url.origin===state.project&&state.token&&body.token_hash===state.token)
        state.verified++
        state.session=mockSession(email)
        return send(state.session)
      }
      if(exchange){
        state.exchanged++
        const body=req.postDataJSON()
        assert(url.searchParams.get('grant_type')==='pkce'&&body.auth_code===state.code)
        assert(state.challenge&&sha256(body.code_verifier)===state.challenge)
        if(state.expired)return route.fulfill({status:400,headers:{...headers,'x-supabase-api-version':'2024-01-01'},
          json:{code:400,error_code:'flow_state_expired',msg:'Flow state expired'}})
        state.session=mockSession(state.mismatch?'other@example.invalid':email)
        return send(state.session)
      }
      assert(url.origin===state.project&&state.session&&req.headers().authorization==='Bearer '+state.session.access_token)
      if(method==='POST'&&url.pathname==='/auth/v1/logout'){
        state.session=null
        return route.fulfill({status:204,headers})
      }
      if(method==='GET'&&url.pathname==='/auth/v1/user')return send(state.session.user)
      assert(!state.mismatch&&url.pathname==='/rest/v1/note_sync_v1')
      if(method==='GET')return send(state.saved?[{revision:1}]:[])
      const body=req.postDataJSON()
      assert(method==='POST'&&body.user_id===state.session.user.id&&body.body.includes(localAnswer))
      assert(!body.body.includes(state.code)&&!body.body.includes(state.session.access_token))
      state.saved=true
      return send([{revision:1}],201)
    }catch(e){
      // 실패해도 인증 매개변수와 요청 본문을 콘솔에 노출하지 않는다.
      state.failures.push(e.stack?.split('\n').find(line=>line.includes('auth-link.cjs:'))?.trim()||'모의 요청 오류')
      return route.abort()
    }
  }
}

async function device(browser,width,home=localHome){
  const mobile=width===320
  const ctx=await browser.newContext({viewport:{width,height:mobile?680:900},isMobile:mobile,hasTouch:mobile,
    serviceWorkers:'block',locale:'ko-KR',timezoneId:'Asia/Seoul',reducedMotion:'reduce'})
  const state={home,failures:[],code:randomUUID(),token:'pkce_'+randomUUID().replaceAll('-',''),requests:0,exchanged:0,verified:0,saved:false}
  ctx.setDefaultTimeout(8000)
  await ctx.route('**/*',mock(state))
  await ctx.routeWebSocket('**/*',ws=>{state.failures.push('예상하지 않은 소켓');return ws.close()})
  await ctx.addInitScript(({draft,localAnswer,mobile,home})=>{
    if(location.origin!==home)return
    Object.defineProperty(navigator,'clipboard',{value:{writeText:async content=>{window.qaClipboard=content}}})
    if(localStorage.getItem('qa-initialized'))return
    localStorage.setItem('qa-initialized','1')
    localStorage.setItem('sonhae:clock-paused','1')
    localStorage.setItem(draft,JSON.stringify(localAnswer))
    if(mobile)localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  },{draft,localAnswer,mobile,home})
  const p=await ctx.newPage()
  p.on('pageerror',()=>state.failures.push('앱 실행 오류'))
  return {ctx,p,state}
}

async function request({p,state}){
  await p.goto(state.home+'/#'+encodeURIComponent('신체'))
  await button(p,'기기 연동').click()
  await button(p,'이메일 링크로 로그인').click()
  assert.match(await check({p,state}),/박손사와 같은 이메일/)
  await p.locator('#sync-email').fill(email)
  await button(p,'인증 메일 받기').click()
  if(state.failMail)return
  await p.locator('#sync-code').waitFor()
  assert.match(await check({p,state}),/인증 대기.*요청/)
  await p.getByText(/받은편지함에 없다면.*스팸함/).waitFor()
  assert(state.callback)
}

async function check({p,state}){
  const dialog=p.getByRole('dialog',{name:'기기 연동'})
  await dialog.waitFor()
  assert(!/[?#&](code|error|error_description|error_code)=/.test(p.url()),'인증 매개변수가 URL에 남음')
  const text=await dialog.innerText()
  assert(!text.includes(state.code)&&!text.includes('TEST_MESSAGE_NOT_FOR_DISPLAY'),'원문 인증 값 노출')
  assert(await p.evaluate(({draft,localAnswer})=>localStorage.getItem(draft)===JSON.stringify(localAnswer),
    {draft,localAnswer}),'기존 약술 답안 변경')
  assert(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+2&&el.getBoundingClientRect().right<=innerWidth+1),
    '인증 창 가로 넘침')
  assert.deepEqual(state.failures,[])
  return text
}

async function paste(p,value){
  await p.locator('#sync-code').fill(value)
  await button(p,'인증하고 연결').click()
}

async function rejected({p,state},value,message='인증 주소를 확인하세요'){
  await paste(p,value)
  await p.locator('dialog[open] [role=status]').filter({hasText:message}).waitFor()
  assert(await p.locator('#sync-code').inputValue()==='')
  await check({p,state})
  assert(new URL(p.url()).origin===state.home)
  assert(state.requests===1&&state.exchanged===0&&state.verified===0&&!state.saved&&!state.session)
  assert(await p.evaluate(mail=>localStorage.getItem('sonhae:study221-pending')===mail&&
    !localStorage.getItem('sonhae:study221-linked'),email))
}

async function successful({p,state},method='pkce'){
  await button(p,'지금 동기화').waitFor()
  await p.locator('dialog[open]').filter({hasText:'마지막 동기화'}).waitFor()
  assert((await check({p,state})).includes(email))
  assert(await p.evaluate(()=>!localStorage.getItem('sonhae:study221-pending')&&!localStorage.getItem('sonhae:study221-requested')))
  assert(state.saved&&state.exchanged===Number(method==='pkce')&&state.verified===Number(method==='link'))
  await p.reload()
  await button(p,'기기 연동').click()
  await button(p,'지금 동기화').waitFor()
  await check({p,state})
  assert(state.exchanged+state.verified===1,'새로고침 후 중복 교환')
}

async function runCase(browser,width,scenario){
  const home=scenario==='미리보기에서 운영 주소 거부'?'https://preview.example.invalid'
    :scenario==='운영 주소 복구'&&width===1280?'http://localhost:43211':localHome
  const original=await device(browser,width,home)
  const {p,state}=original
  try{
    if(scenario==='발송 주소 제한')state.failMail='email_address_not_authorized'
    if(scenario==='발신 서버 오류')state.failMail='unexpected_failure'
    if(scenario==='첫 요청 발송 한도')state.failMail='over_email_send_rate_limit'
    await request(original)
    if(scenario==='발신 서버 오류'){
      await p.locator('dialog[open] [role=status]').filter({hasText:'SMTP 연결 상태'}).waitFor()
      assert.doesNotMatch(await check(original),/재시도 권장|요청 한도/)
      assert.equal(state.requests,1)
      assert(!await p.locator('#sync-code').isVisible()&&!state.saved)
    }else if(scenario==='첫 요청 발송 한도'){
      await p.locator('dialog[open] [role=status]').filter({hasText:'발송 요청 한도'}).waitFor()
      assert.match(await check(original),/재시도 권장/)
      await p.reload()
      await button(p,'기기 연동').click()
      await button(p,'이메일 링크로 로그인').click()
      assert(await p.getByRole('button',{name:/인증 메일 받기 ·/}).isDisabled())
      assert.match(await check(original),/모든 사용자가 시간당 30통/)
      assert.match(await check(original),/재요청 대기 60초/)
      assert(!await p.locator('#sync-code').isVisible() && state.requests===1)
    }else if(scenario==='발송 주소 제한'){
      await p.locator('dialog[open] [role=status]').filter({hasText:'프로젝트 팀'}).waitFor()
      assert(await p.evaluate(()=>!localStorage.getItem('sonhae:study221-pending')&&!localStorage.getItem('sonhae:study221-requested')))
      assert(!await p.locator('#sync-code').isVisible())
      await p.getByText('인증 메일이 오지 않나요?',{exact:true}).click()
      assert.match(await check(original),/학습 기록 백업/)
      assert(state.requests===1&&!state.saved)
    }else if(scenario==='다시 받기'||scenario==='재요청 제한'){
      const retry=p.getByRole('button',{name:/인증 메일 다시 받기/})
      assert(await retry.isDisabled())
      const previous=state.challenge
      await p.reload()
      assert.match(await button(p,'기기 연동').innerText(),/인증 대기/)
      await button(p,'기기 연동').click()
      assert(await retry.isDisabled())
      assert.equal(state.requests,1)
      await p.evaluate(()=>localStorage.setItem('sonhae:study221-requested',String(Date.now()-61000)))
      await p.reload()
      await button(p,'기기 연동').click()
      if(scenario==='재요청 제한')state.failMail='over_email_send_rate_limit'
      await retry.click()
      if(state.failMail){
        await p.locator('dialog[open] [role=status]').filter({hasText:'요청 한도'}).waitFor()
        assert.match(await check(original),/재시도 권장/)
        assert(await retry.isDisabled()&&await p.locator('#sync-code').isEnabled())
      }
      else await p.getByRole('button',{name:/인증 메일 다시 받기 ·/}).waitFor()
      assert.equal(state.requests,2)
      assert((previous===state.challenge)===!!state.failMail)
      await check(original)
      await p.goto(state.callback.href)
      await successful(original)
    }else if(scenario==='다른 탭에서 변경'){
      const next=await original.ctx.newPage()
      await next.goto(home)
      await button(next,'기기 연동').click()
      await p.locator('#sync-code').fill('123456')
      await button(next,'이메일 변경').click()
      await button(p,'인증 메일 받기').waitFor()
      assert(!await p.locator('#sync-code').isVisible())
      assert(state.requests===1&&!state.saved)
      await check(original)
    }else if(scenario==='다른 브라우저'){
      const other=await device(browser,width===320?1280:320)
      try{
        other.state.code=state.code
        await other.p.goto(state.callback.href)
        const text=await check(other)
        assert.match(text,/요청한|처음|원래/)
        await button(other.p,'인증 주소 복사').click()
        await other.p.waitForFunction(()=>!!window.qaClipboard)
        const copied=await other.p.evaluate(()=>window.qaClipboard)
        assert(new URL(copied).origin===home&&new URL(copied).searchParams.get('code')===state.code)
        await paste(p,copied)
        await successful(original)
        assert.deepEqual(other.state.failures,[])
        assert(other.state.exchanged===0&&!other.state.saved)
      }finally{await other.ctx.close()}
    }else if(scenario==='만료 쿼리'||scenario==='만료 해시'){
      const target=new URL(state.callback)
      target.searchParams.delete('code')
      if(scenario==='만료 해시')target.hash=expires
      else for(const [key,value] of new URLSearchParams(expires))target.searchParams.set(key,value)
      // 메일 앱에서 돌아오는 새 문서로 검사한다. 해시만 바꾸면 기존 화면이 재사용된다.
      await p.goto('about:blank')
      await p.goto(target.href)
      assert.match(await check(original),/만료|이미 사용/)
      assert(state.exchanged===0&&!state.saved)
    }else if(scenario==='운영 주소 복구'){
      assert.match(await check(original),/운영 앱이 열리면/)
      const callback=production+'/?code='+state.code
      // 다른 요청의 흐름 ID가 붙으면 현재 브라우저의 기본 검증값을 대신 쓰지 않는다.
      await rejected(original,callback+'&sb_flow_id='+randomUUID(),'인증을 요청한 창을 찾지 못했어요')
      await paste(p,callback)
      await successful(original)
      assert(new URL(p.url()).origin===home&&state.requests===1)
    }else if(scenario==='미리보기에서 운영 주소 거부'){
      assert.doesNotMatch(await check(original),/운영 앱이 열리면/)
      await rejected(original,production+'/?code='+state.code)
    }else if(scenario==='외부 링크 거부'){
      const returned='/?code='+state.code
      for(const invalid of [
        production+'.example.invalid'+returned,
        production+'@example.invalid'+returned,
        production.replace('https://','https://invalid@')+returned,
        production.replace('https:','http:')+returned,
        production.replace('.vercel.app','-preview.vercel.app')+returned,
        production+':444'+returned,
        production+'/other'+returned,
        production+returned+'&code='+state.code,
        production+returned+'&sb_flow_id=short',
        production+'/?token='+state.token+'&type=magiclink',
        'https://other.example.invalid/auth/v1/verify?type=magiclink&token='+state.token,
        'http://localhost:3000.evil.example/?code='+state.code,
        'http://localhost:3000@evil.example/?code='+state.code,
        'http://localhost.evil.example:3000/?code='+state.code,
        'http://localhost:3000/?code=not-a-code'
      ]){
        await rejected(original,invalid)
      }
    }else if(scenario==='메일 원본 링크'){
      await rejected(original,'http://localhost:3000/?error=access_denied&error_code=otp_expired','만료')
      await paste(p,state.project+'/auth/v1/verify?token='+state.token+'&type=magiclink')
      await successful(original,'link')
    }else if(scenario==='이전 계정 보호'){
      const owner=randomUUID()
      await p.evaluate(value=>localStorage.setItem('sonhae:study221-owner',value),owner)
      await paste(p,state.callback.href)
      await p.locator('dialog[open] [role=status]').filter({hasText:'다른 계정'}).waitFor()
      assert(await p.evaluate(value=>localStorage.getItem('sonhae:study221-owner')===value&&!localStorage.getItem('sonhae:study221-linked'),owner))
      assert(state.exchanged===1&&!state.saved&&!state.session)
      await check(original)
    }else if(scenario==='로컬 주소 복구'||scenario==='이메일 불일치'){
      state.mismatch=scenario==='이메일 불일치'
      await paste(p,'http://localhost:3000/?code='+state.code)
      if(state.mismatch){
        await p.locator('dialog[open] [role=status]').filter({hasText:/이메일|계정/}).waitFor()
        await check(original)
        assert(state.exchanged===1&&!state.saved)
        assert(!await button(p,'지금 동기화').isVisible())
        assert(await p.evaluate(()=>!localStorage.getItem('sonhae:study221-linked')))
      }else await successful(original)
    }else{
      state.expired=scenario==='교환 실패'
      await p.goto(state.callback.href)
      if(state.expired){
        await p.locator('dialog[open] [role=status]').filter({hasText:/만료|다시 요청|유효하지/}).waitFor()
        await check(original)
        assert(state.exchanged===1&&!state.saved)
      }else await successful(original)
    }
    assert.deepEqual(state.failures,[])
    console.log('PASS',width,scenario)
  }finally{
    if(state.failures.length)console.error('모의 요청 검사 실패',state.failures)
    await original.ctx.close()
  }
}

async function run(){
  const executablePath=process.env.CHROME_BIN||(fs.existsSync('/tmp/chromium')?'/tmp/chromium':undefined)
  const browser=await chromium.launch({executablePath,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
  try{
    await Promise.all([320,1280].map(async width=>{
      for(const scenario of ['원래 브라우저','메일 원본 링크','외부 링크 거부','로컬 주소 복구',
        '운영 주소 복구','미리보기에서 운영 주소 거부',
        '이메일 불일치','다른 브라우저','만료 쿼리','만료 해시','교환 실패',
        '발송 주소 제한','발신 서버 오류','첫 요청 발송 한도','다시 받기','재요청 제한','다른 탭에서 변경','이전 계정 보호']){
        try{await runCase(browser,width,scenario)}
        catch(e){
          console.error('FAIL',width,scenario,e.name,e.stack?.split('\n').find(line=>line.includes('auth-link.cjs:'))?.trim())
          process.exitCode=1
        }
      }
    }))
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error.name);process.exitCode=1})
