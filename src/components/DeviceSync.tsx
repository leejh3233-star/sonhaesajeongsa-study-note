import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {
  cancelReset,clearPending,clearPreviousLink,disconnect,linked,loginPassword,mailLimitAt,openAccount,
  pendingEmail,pendingKind,recoveryEmail,requestMail,requestReset,requestedAt,resendMail,savePassword,
  signupPassword,syncedAt,synchronize,viaCode,viaRedirect,waitSeconds,type Conflict,type MailKind
} from '../lib/cloud'
import './deviceSync.css'

function explain(error:unknown){
  const e=error as {code?:string;message?:string;status?:number}
  if((e.code||e.message)==='over_email_send_rate_limit')
    return '인증 메일 발송 요청 한도에 도달해 새 메일이 발송되지 않았어요. 이미 받은 메일이 있다면 아직 열지 않은 최신 링크를 사용하세요.'
  if(e.status===429||e.code==='over_request_rate_limit')
    return '인증 요청 한도에 도달했어요. 반복해서 누르지 말고 잠시 뒤 한 번만 시도하세요.'
  if(e.code==='email_address_not_authorized'||/email address not authorized/i.test(e.message||''))
    return '이 주소는 발송 대상에 포함되지 않았어요. 기본 메일 서비스는 프로젝트 팀 주소만 지원해요. 운영자에게 발신 설정을 확인해 달라고 요청하세요.'
  if(e.message==='mail_service_error')
    return '메일 발송 서버에서 요청을 처리하지 못했어요. 잠시 뒤에도 같은 문제가 생기면 운영자에게 발신 주소와 SMTP 연결 상태를 확인해 달라고 요청하세요.'
  switch(e.code||e.message){
    case 'too_soon':return '같은 주소로 다시 요청하려면 1분간 기다려 주세요.'
    case 'offline':return '오프라인이에요. 기기 기록은 유지돼요. 인터넷 연결 후 다시 시도해 주세요.'
    case 'changed_request':return '다른 창에서 인증 요청이 바뀌었어요. 최신 요청의 이메일과 메일을 확인해 주세요.'
    case 'email_address_invalid':return '이메일 주소의 철자와 형식을 확인해 주세요.'
    case 'email_provider_disabled':case 'signup_disabled':return '현재 공부노트에서 이메일 가입이나 인증을 받지 않고 있어요. 운영자에게 문의하세요.'
    case 'different':return '다른 계정의 학습 기록이 남은 브라우저예요. 다른 계정은 별도의 브라우저 프로필에서 연결해 주세요.'
    case 'editing':return '작성 중인 답안을 마치고 동기화하면 다른 기기에서 바꾼 기록을 함께 확인해요.'
    case 'account':return '이메일과 로그인 상태를 확인하세요. 연결을 해제한 후 같은 계정으로 다시 인증할 수 있어요.'
    case 'email_not_confirmed':return '이메일 인증을 먼저 마쳐 주세요.'
    case 'invalid_credentials':return '이메일과 비밀번호를 확인해 주세요. 링크로만 로그인했다면 비밀번호 찾기에서 새 비밀번호를 설정할 수 있어요.'
    case 'weak_password':return '비밀번호는 8자 이상으로, 추측하기 어렵게 만들어 주세요.'
    case 'mismatch':return '비밀번호가 일치하지 않아요. 두 칸에 같은 비밀번호를 입력해 주세요.'
    case 'same_password':return '이전과 다른 비밀번호를 입력해 주세요.'
    case 'email_exists':case 'user_already_exists':return '이미 가입했다면 로그인하거나 비밀번호 찾기를 이용하세요.'
    case 'reauthentication_needed':case 'reauthentication_not_valid':return '다시 로그인한 뒤 비밀번호를 변경해 주세요.'
    case 'link':return '인증 주소를 확인하세요. 메일 버튼의 링크 주소나 인증 후 열린 주소 전체를 붙여 넣어 주세요.'
    case 'pkce_code_verifier_not_found':case 'bad_code_verifier':case 'bad_oauth_state':
      return '인증을 요청한 창을 찾지 못했어요. 처음 메일을 요청한 창에서 새 메일을 받아 주세요.'
    case 'redirect_failed':return '메일 인증을 마치지 못했어요. 메일을 요청한 창에서 새 링크로 다시 시도해 주세요.'
    case 'flow_state_expired':case 'flow_state_not_found':case 'expired':case 'otp_expired':
      return '인증 시간이 만료됐거나 이미 사용한 링크예요. 이 주소는 새로고침해도 사용할 수 없어요. 발송 제한이 풀린 뒤 새 메일을 한 번만 요청하세요.'
    case 'revision':case 'changed':return '기록이 다시 바뀌었어요. 두 기기의 변경을 다시 비교한 뒤 선택해 주세요.'
    case 'invalid':case 'storage':case 'failed':return '기록 형식이나 저장 공간을 확인하고 더보기에서 백업을 보관하세요.'
    default:return '연결하지 못했어요. 기기 기록은 유지돼요. 인터넷 연결과 인증 정보를 확인해 주세요.'
  }
}
function read<T>(fn:()=>T,def:T){try{return fn()}catch{return def}}

type Screen='login'|'signup'|'forgot'|'otp'|'change'
function PasswordFields({create,busy}:{create:boolean;busy:boolean}){
  return <>
    <label>{create?'새 비밀번호':'비밀번호'}
      <input type="password" id="sync-password" name="password" required readOnly={busy}
        autoComplete={create?'new-password':'current-password'} placeholder={create?'8자 이상 입력':undefined}/>
    </label>
    {create&&<label>비밀번호 확인<input type="password" id="sync-confirm" name="confirm" required readOnly={busy} autoComplete="new-password"/></label>}
  </>
}
function passwordFrom(form:HTMLFormElement,create:boolean){
  const fields=new FormData(form)
  const password=String(fields.get('password')??'')
  if(create&&Array.from(password).length<8)throw Error('weak_password')
  if(create&&password!==fields.get('confirm'))throw Error('mismatch')
  return password
}

function useRemaining(at:number){
  const [left,setLeft]=useState(()=>waitSeconds(at))
  useEffect(()=>{
    function tick(){
      const seconds=waitSeconds(at)
      setLeft(seconds)
      if(!seconds)window.clearInterval(timer)
    }
    const timer=window.setInterval(tick,1000)
    tick()
    return ()=>window.clearInterval(timer)
  },[at])
  return left
}

export function DeviceSync({open,onOpen}:{open:boolean;onOpen:(open:boolean)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [sent,setSent]=useState(()=>read(pendingEmail,''))
  const [kind,setKind]=useState(()=>read(pendingKind,'otp' as MailKind))
  const [resetFor,setResetFor]=useState(()=>read(recoveryEmail,''))
  const [screen,setScreen]=useState<Screen>('login')
  const [unconfirmed,setUnconfirmed]=useState(false)
  const [requestTime,setRequestTime]=useState(()=>read(requestedAt,0))
  const [limit,setLimit]=useState(()=>read(mailLimitAt,0))
  const left=useRemaining(Math.max(limit,sent?requestTime:0))
  const estimate=(requestTime&&requestTime+3600000>Date.now()?requestTime:limit)+3600000
  useEffect(()=>{
    if(!limit)return
    const timer=window.setTimeout(()=>setLimit(read(mailLimitAt,0)),Math.max(1,limit+3600000-Date.now()))
    return ()=>window.clearTimeout(timer)
  },[limit])
  const [email,setEmail]=useState(sent)
  const [secret,setSecret]=useState('')
  const [forward,setForward]=useState('')
  const [user,setUser]=useState('')
  const [connected,setConnected]=useState(()=>!!read(linked,null))
  const [syncDate,stamp]=useState(()=>read(syncedAt,0))
  const [message,notify]=useState('')
  const [summary,setSummary]=useState('')
  const [reload,refresh]=useState(false)
  const [conflict,setConflict]=useState<Conflict>()
  const [busy,working]=useState(false)
  const running=useRef(false)
  const started=useRef(false)
  async function run(job:()=>Promise<void>){
    if(running.current)return
    running.current=true;working(true)
    try{await job()}catch(error){setSecret('');notify(explain(error))}
    finally{working(false);running.current=false}
  }
  async function transfer(choice?:'local'|'server',manual=false){
    if(!linked()){setConnected(false);return}
    const result=await synchronize(choice&&conflict?{revision:conflict.revision,side:choice,snapshot:conflict.snapshot}:undefined)
    if(result.reload)refresh(true)
    if('conflicts' in result){
      setConflict(result)
      setSummary('')
    }else{
      setConflict(undefined)
      stamp(syncedAt())
      if(result.uploaded||result.received||manual||choice){
        setSummary(result.uploaded
          ?result.received?'두 기기의 변경을 합쳐 저장했어요.':'이 기기의 기록을 서버에 저장했어요.'
          :result.received?'다른 기기의 변경을 받았어요.':'서버와 이 기기의 기록이 같아요.')
      }
    }
    notify('')
  }
  function updateRequest(){
    const mail=pendingEmail()
    setSent(mail);setEmail(mail);setRequestTime(requestedAt());setSecret('');notify('')
    setKind(pendingKind());setResetFor(recoveryEmail());setUnconfirmed(false)
  }
  function navigate(next:Screen){
    setScreen(next);notify('');setUnconfirmed(false);setSecret('')
    dialog.current?.scrollTo(0,0)
  }
  async function back(next:Screen){
    if(sent){
      if(kind==='recovery')await cancelReset()
      else clearPending()
      updateRequest()
      setEmail(sent)
    }
    navigate(next)
  }
  async function send(form?:HTMLFormElement){
    notify('')
    try{
      if(sent)await resendMail(sent)
      else if(!form&&unconfirmed)await resendMail(email,'signup')
      else if(screen==='forgot')await requestReset(email)
      else if(screen==='signup'&&form){
        const mail=await signupPassword(email,passwordFrom(form,true))
        if(mail)return signed(mail)
      }else await requestMail(email)
    }finally{setLimit(read(mailLimitAt,0))}
    updateRequest()
  }
  async function submit(form:HTMLFormElement){
    notify('')
    if(sent){
      const result=await viaCode(secret,sent)
      if(result.kind==='recovery')return updateRequest()
      return signed(result.email)
    }
    if(screen!=='login')return send(form)
    setUnconfirmed(false)
    try{
      const mail=await loginPassword(email,passwordFrom(form,false))
      await signed(mail)
    }catch(error){
      if((error as {code?:string}).code==='email_not_confirmed')setUnconfirmed(true)
      throw error
    }
  }
  async function changePassword(form:HTMLFormElement){
    const mail=await savePassword(passwordFrom(form,true))
    if(resetFor)return signed(mail)
    navigate('login');setSummary('새 비밀번호를 저장했어요.')
  }
  async function signed(mail:string){
    setResetFor('');setScreen('login');setUnconfirmed(false)
    setUser(mail);setConnected(true);setSent('');setSecret('');notify('')
    await transfer(undefined,true)
  }
  useEffect(()=>{
    if(started.current)return
    started.current=true
    void run(async()=>{
      clearPreviousLink()
      const result=await viaRedirect().catch(error=>{onOpen(true);throw error})
      if(result){
        onOpen(true)
        if(result.kind==='forward'){setForward(result.address);return}
        if(result.kind==='recovery'){updateRequest();return}
        await signed(result.email)
        return
      }
      if(recoveryEmail()){updateRequest();return}
      const existing=await openAccount()
      if(existing)await signed(existing)
    })
  },[])
  useEffect(()=>{
    if(!forward)return
    const timer=window.setTimeout(()=>{setForward('');notify(explain(Error('expired')))},300000)
    return ()=>window.clearTimeout(timer)
  },[forward])
  useEffect(()=>{
    if(!connected||conflict||screen==='change')return
    const auto=()=>{
      if(!document.hidden&&navigator.onLine&&!document.querySelector('dialog input:focus'))
        void run(()=>transfer())
    }
    let delay=0
    const schedule=(event:Event)=>{
      if(event.type==='focusout' && !(event.target instanceof HTMLTextAreaElement))return
      window.clearTimeout(delay);delay=window.setTimeout(auto,2400)
    }
    const focus=()=>{if(Date.now()-read(syncedAt,0)>4000)auto()}
    const timer=window.setInterval(auto,30000)
    window.addEventListener('online',auto)
    document.addEventListener('focusout',schedule)
    window.addEventListener('focus',focus)
    window.addEventListener('study-record-change',schedule)
    document.addEventListener('visibilitychange',focus)
    return ()=>{
      window.clearInterval(timer);window.clearTimeout(delay)
      window.removeEventListener('online',auto)
      document.removeEventListener('focusout',schedule);window.removeEventListener('focus',focus)
      window.removeEventListener('study-record-change',schedule)
      document.removeEventListener('visibilitychange',focus)
    }
  },[connected,conflict,screen])
  useEffect(()=>{
    const change=(e:StorageEvent)=>{
      if(e.key==='sonhae:study221-linked' || e.key===null)location.reload()
      if(e.key==='sonhae:study221-synced')stamp(syncedAt())
      if(e.key==='sonhae:study221-mail-limit')setLimit(read(mailLimitAt,0))
      if(['pending','requested','mail-kind','recovery'].some(key=>e.key==='sonhae:study221-'+key))updateRequest()
    }
    window.addEventListener('storage',change)
    return ()=>window.removeEventListener('storage',change)
  },[])
  useEffect(()=>{
    if(open)dialog.current?.showModal()
    else{dialog.current?.close();setSecret('');setScreen('login');setUnconfirmed(false)}
  },[open])
  function close(){
    if(forward){setForward('');notify('')}
    onOpen(false)
    if(reload&&!conflict&&!busy)location.reload()
  }
  const ready=connected&&!message&&!conflict&&!busy&&!!syncDate
  const saving=!!resetFor||connected&&screen==='change'
  const submitText=sent?(kind==='recovery'?'인증하고 비밀번호 설정':'인증하고 연결'):
    screen==='login'?'로그인':screen==='signup'?'가입하고 인증 메일 받기':screen==='forgot'?'재설정 메일 받기':'인증 메일 받기'
  const waiting=!sent&&screen!=='login'&&left>0
  return <>
    <button type="button" aria-label="기기 연동" aria-haspopup="dialog" className="link-trigger" onClick={()=>onOpen(true)}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M8 18H6a5 5 0 0 1-1-10 7.5 7.5 0 0 1 14 2 4 4 0 0 1-1 8h-2"/><path d={ready?'m9 14 2 2 4-4':'M12 20v-9m-3 3 3-3 3 3'}/></svg>
      <span>{conflict?'충돌 확인':connected&&message?'연동 보류':reload?'기록 갱신':connected?'연동 중':sent?'인증 대기':'기기 연동'}</span>
    </button>
    {createPortal(<dialog className="link-box" ref={dialog} aria-labelledby="link-title" onCancel={e=>{e.preventDefault();close()}}>
      <div className="link-title"><h2 id="link-title">기기 연동</h2><button type="button" onClick={close} aria-label="기기 연동 닫기">닫기</button></div>
      {forward?<div>
        <strong>메일을 요청한 창에서 마무리해 주세요</strong>
        <p>지금은 다른 브라우저가 열렸어요. 아래 주소를 복사해 처음 메일을 요청한 공부노트의 <b>기기 연동</b> 입력칸에 바로 붙여 넣으세요.</p>
        <button type="button" className="link-main" onClick={async()=>{
          try{await navigator.clipboard.writeText(forward);notify('복사했어요. 처음 요청한 공부노트 창에 붙여 넣어 주세요.')}
          catch{notify('복사 권한이 없어요. 처음 요청한 창에서 새 메일을 받고 버튼을 열기 전에 링크를 복사하세요.')}
        }}>인증 주소 복사</button>
        <p>인증 주소는 한 번만 쓸 수 있어요. 다른 사람에게 보내지 마세요.</p>
      </div>:saving?<div>
        <strong>{resetFor?'비밀번호 재설정':'비밀번호 변경'}</strong>
        <p>{resetFor?'새 비밀번호를 저장하면 이 기기에 연결돼요.':'앞으로는 이 기기를 연결할 때 이메일과 새 비밀번호를 사용할 수 있어요.'}</p>
        {open&&<form method="post" key={resetFor||user} onSubmit={e=>{
          e.preventDefault()
          const form=e.currentTarget
          void run(()=>changePassword(form))
        }}>
          <label>이메일<input readOnly type="email" autoComplete="username" value={resetFor||user}/></label>
          <PasswordFields create busy={busy}/>
          <button className="link-main" disabled={busy} type="submit">새 비밀번호 저장</button>
        </form>}
        <button type="button" disabled={busy} onClick={()=>void run(()=>back('login'))}>{resetFor?'로그인으로 돌아가기':'취소'}</button>
      </div>:connected?<div>
        <b>{user||'이메일 계정'}</b>
        <p>{syncDate?'마지막 동기화 '+new Date(syncDate).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false}):'아직 첫 동기화를 마치지 않았어요.'}</p>
        {conflict?<div className="link-issue">
          <strong>같은 항목 {conflict.conflicts}건을 두 기기에서 바꿨어요.</strong>
          <ul>{[...conflict.groups].map(([label,n])=><li key={label}>{label} {n}건</li>)}</ul>
          <p>겹친 항목만 어느 쪽을 쓸지 선택하세요. 다른 변경은 합쳐요. 필요하면 더보기에서 먼저 백업하세요.</p>
          {(['local','server'] as const).map(side=><button key={side} type="button" disabled={busy} onClick={()=>{
            if(confirm('겹친 항목을 '+(side==='local'?'이 기기':'서버')+' 기록으로 통일할까요?'))void run(()=>transfer(side))
          }}>{side==='local'?'이 기기 기록 선택':'서버 기록 선택'}</button>)}
          <button type="button" className="link-compare" disabled={busy} onClick={()=>void run(()=>transfer(undefined,true))}>기록 다시 비교</button>
        </div>:<>
          {!message&&summary&&<strong className="link-result">{summary}</strong>}
          {reload&&<p>새로 받은 기록이 있어요. 창을 닫으면 새로고침해서 반영해요.</p>}
          <button type="button" className="link-main" disabled={busy} onClick={()=>void run(()=>transfer(undefined,true))}>지금 동기화</button>
          <p>기기를 바꾸기 전에 위 버튼을 눌러 동기화 시간을 확인하세요. 다른 기기에서도 같은 계정으로 로그인하면 이어서 공부할 수 있어요.</p>
          <button className="link-change" disabled={busy} type="button" onClick={()=>navigate('change')}>비밀번호 변경</button>
        </>}
        <button type="button" disabled={busy} onClick={()=>{
          if(confirm('이 기기의 자동 연동을 끌까요? 기기와 서버의 학습 기록은 그대로 남아요.'))void run(async()=>{
            try{await disconnect()}finally{setConnected(false);setUser('');setEmail('');setSent('');setConflict(undefined);setSummary('');navigate('login')}
          })
        }}>연결 해제</button>
      </div>:<>
        {!sent&&<p>{
          screen==='login'?'로그인하면 휴대폰과 PC에서 진도와 답안을 이어서 볼 수 있어요. 이 기기에는 로그인 상태가 유지돼요.':
          screen==='signup'?'가입할 때 이메일을 한 번 인증하면 다음부터 비밀번호로 로그인할 수 있어요.':
          screen==='forgot'?'가입한 이메일로 비밀번호 재설정 링크를 요청하세요. 처음 비밀번호를 설정할 때도 사용할 수 있어요.':
          '비밀번호 없이 이메일 인증 링크로 로그인할 수 있어요.'
        }</p>}
        {open&&<form key={sent||screen} method="post" onSubmit={e=>{
          e.preventDefault()
          const form=e.currentTarget
          void run(()=>submit(form))
        }}>
          <label>이메일<input type="email" id="sync-email" name="email" autoComplete="username" value={email} readOnly={!!sent||busy} onChange={e=>{setEmail(e.target.value);setUnconfirmed(false)}} required/></label>
          {!sent&&(screen==='login'||screen==='signup')&&<PasswordFields create={screen==='signup'} busy={busy}/>}
          {sent&&<>
            <strong className="link-result">인증 대기{requestTime>0&&' · '+new Date(requestTime).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false,timeZone:'Asia/Seoul'})+' 요청'}</strong>
            <p>받은편지함에 없다면 <b>스팸함</b>에서 ‘손해사정사 공부노트’를 검색하세요. 메일이 여러 통이면 가장 최근 것만 사용하세요.</p>
            {kind==='signup'&&<p>가입 확인 메일을 확인하세요. 이미 가입한 주소라면 로그인하거나 비밀번호 찾기를 이용하세요.</p>}
            {kind==='recovery'&&<p>비밀번호 재설정 메일로 인증한 뒤 새 비밀번호를 입력하세요.</p>}
            <p>인증번호가 왔다면 번호를 입력하세요. 링크가 왔다면 메일 버튼을 <b>열기 전에</b> 길게 누르거나 우클릭해 <b>링크 주소 복사</b>를 선택하고 여기에 붙여 넣으세요.</p>
            {['localhost','127.0.0.1'].includes(location.hostname)&&<p>이 PC의 로컬 앱을 사용 중이에요. 메일에서 운영 앱이 열리면 인증 주소를 복사해 이 창에 붙여 넣으세요.</p>}
            <label>인증번호 또는 인증 링크<input id="sync-code" type="password" autoComplete="one-time-code" placeholder="인증번호 또는 주소 붙여넣기" maxLength={4096} required value={secret} onChange={e=>setSecret(e.target.value)}/></label>
          </>}
          <button className="link-main" disabled={busy||waiting} type="submit">{submitText}{waiting?' · '+left+'초':''}</button>
        </form>}
      </>}
      <div role="status">{busy?saving?'비밀번호를 확인하고 있어요…':connected?'기록을 확인하고 있어요…':'연결 중…':message}</div>
      {!forward&&!connected&&!saving&&<>
        {unconfirmed&&!sent&&<button type="button" disabled={busy||left>0} onClick={()=>void run(()=>send())}>인증 메일 다시 받기{left>0?' · '+left+'초':''}</button>}
        {!sent&&screen==='login'&&<>
          <div className="link-actions">
            <button type="button" disabled={busy} onClick={()=>navigate('signup')}>회원가입</button>
            <button type="button" disabled={busy} onClick={()=>navigate('forgot')}>비밀번호 찾기</button>
          </div>
          <button type="button" className="link-change" disabled={busy} onClick={()=>navigate('otp')}>이메일 링크로 로그인</button>
        </>}
        {!!limit&&<div className="link-result">
          <b>메일 발송 제한 · {new Date(estimate).toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Seoul'})} 이후 재시도 권장</b>
          <p>공부노트는 모든 사용자가 시간당 30통의 발송 한도를 함께 써요. 재요청 대기 60초가 끝나도 제한이 남을 수 있어요. 위 시각은 한국 시간 기준 예상치예요.</p>
          <p>이메일을 바꾸거나 새로고침해도 한도는 초기화되지 않아요. 기다리는 동안 더보기에서 학습 기록을 백업할 수 있어요.</p>
        </div>}
        {sent&&<>
          <details className="link-help">
            <summary>이미 눌렀거나 localhost가 열렸나요?</summary>
            <p>주소에 <b>otp_expired</b>가 보이면 그 링크는 만료됐거나 이미 사용됐어요. 이 주소를 붙여 넣지 마세요.</p>
            <p>다른 브라우저가 열렸다면 <b>인증 주소 복사</b>를 누르세요. 연결 실패 화면에 <b>localhost:3000/?code=</b>가 보이면 주소 전체를 복사하세요. 처음 요청한 이 창에서 5분 이내에 한 번만 사용할 수 있어요.</p>
            <p>인증번호나 주소를 다른 사람에게 보내지 마세요.</p>
          </details>
          <button disabled={busy||left>0} type="button" onClick={()=>void run(()=>send())}>
            인증 메일 다시 받기{left>0?' · '+left+'초':''}
          </button>
          <button className="link-change" disabled={busy} type="button" onClick={()=>void run(()=>back(kind==='recovery'?'forgot':kind))}>이메일 변경</button>
        </>}
        {(sent||screen!=='login')&&<button type="button" disabled={busy} onClick={()=>void run(()=>back('login'))}>로그인으로 돌아가기</button>}
        {!sent&&<p className="link-result"><b>박손사와 같은 이메일을 써도 돼요.</b> 공부노트는 별도 계정이에요. 두 앱의 비밀번호와 학습 기록은 공유되지 않아요.</p>}
        <details className="link-help">
          <summary>인증 메일이 오지 않나요?</summary>
          <p>주소 철자를 확인하고 받은편지함과 스팸함에서 ‘손해사정사 공부노트’를 검색하세요. 메일이 여러 통이면 처음 요청한 브라우저에서 가장 최근 메일의 링크를 사용하세요. 계속 오지 않으면 운영자에게 요청 시각만 알려 주세요. 인증번호와 링크는 보내지 마세요.</p>
          <p>기기 연동 없이 옮기려면 <b>더보기 → 학습 기록 백업 · 복원</b>에서 내보낸 파일을 다른 기기에서 불러오세요. 빠진 기록만 추가돼요. 파일에는 답안이 있으니 공개하지 마세요.</p>
        </details>
      </>}
      <small>연결하면 네 과정의 학습 기록과 새 AI 풀이 글을 Supabase에 저장해요. 사진·PDF 원본 파일, API 키, 기기 전용 지문 내역과 약술 첨삭은 보내지 않아요. 연결을 해제해도 이 브라우저에 기록이 남으니 개인 기기에서만 사용하세요.</small>
    </dialog>,document.body)}
  </>
}
