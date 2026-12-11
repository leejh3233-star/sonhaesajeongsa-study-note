import {useEffect,useRef,useState} from 'react'
import {createPortal} from 'react-dom'
import {clearPending,disconnect,linked,openAccount,pendingEmail,requestMail,syncedAt,synchronize,viaCode,viaPassword,viaRedirect,type Result} from '../lib/cloud'
import './deviceSync.css'

function explain(error:unknown){
  const e=error as {code?:string;message?:string;status?:number}
  if(e.status===429)return '인증 메일 요청이 많아요. 잠시 후 시도하거나 기존 계정으로 로그인하세요.'
  if(e.status===500||e.code==='email_address_not_authorized')return '이 주소로 메일을 보낼 수 없어요. 기존 계정이 있으면 비밀번호로 로그인하세요.'
  switch(e.code||e.message){
    case 'different':return '다른 계정의 학습 기록이 남은 브라우저예요. 다른 계정은 별도의 브라우저 프로필에서 연결해 주세요.'
    case 'editing':return '작성 중인 답안을 마치고 동기화하면 다른 기기에서 바꾼 기록을 함께 확인해요.'
    case 'account':return '이메일과 로그인 상태를 확인하세요. 연결을 해제한 후 같은 계정으로 다시 인증할 수 있어요.'
    case 'invalid_credentials':return '이메일 또는 비밀번호를 확인해 주세요.'
    case 'email_not_confirmed':return '이메일 인증을 먼저 마쳐 주세요.'
    case 'link':return '인증번호 또는 인증 메일에 있는 로그인 링크를 복사해 넣어 주세요.'
    case 'expired':case 'otp_expired':return '인증번호나 링크가 만료됐어요. 다시 요청해 주세요.'
    case 'revision':case 'changed':return '다른 기기에서 기록을 바꿨어요. 다시 동기화하면 두 기기의 변경을 비교해요.'
    case 'invalid':case 'storage':case 'failed':return '기록 형식이나 저장 공간을 확인하고 더보기에서 백업을 보관하세요.'
    default:return '연결하지 못했어요. 기기 기록은 유지돼요. 인터넷 연결과 인증 정보를 확인해 주세요.'
  }
}
function read<T>(fn:()=>T,def:T){try{return fn()}catch{return def}}

export function DeviceSync({open,onOpen}:{open:boolean;onOpen:(open:boolean)=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const [sent,setSent]=useState(()=>read(pendingEmail,''))
  const [email,setEmail]=useState(sent)
  const [password,mode]=useState(false)
  const [secret,setSecret]=useState('')
  const [user,setUser]=useState('')
  const [connected,setConnected]=useState(()=>!!read(linked,null))
  const [syncDate,stamp]=useState(()=>read(syncedAt,0))
  const [message,notify]=useState('')
  const [reload,refresh]=useState(false)
  const [conflict,setConflict]=useState<Result>()
  const [busy,working]=useState(false)
  const running=useRef(false)
  const started=useRef(false)
  async function run(job:()=>Promise<void>){
    if(running.current)return
    running.current=true;working(true)
    try{await job()}catch(error){notify(explain(error))}
    finally{working(false);running.current=false}
  }
  async function transfer(choice?:'local'|'server'){
    if(!linked()){setConnected(false);return}
    const result=await synchronize(choice&&conflict?{revision:conflict.revision,side:choice}:undefined)
    if(result.reload)refresh(true)
    setConflict(result.conflicts?result:undefined)
    if(!result.conflicts)stamp(syncedAt())
    notify('')
  }
  async function signed(mail:string){
    setUser(mail);setConnected(true);setSent('');setSecret('');notify('')
    await transfer()
  }
  useEffect(()=>{
    if(started.current)return
    started.current=true
    void run(async()=>{
      const mail=await viaRedirect()
      if(mail){onOpen(true);await signed(mail);return}
      const existing=await openAccount()
      if(existing)await signed(existing)
    })
  },[])
  useEffect(()=>{
    if(!connected||conflict)return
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
  },[connected,conflict])
  useEffect(()=>{
    const change=(e:StorageEvent)=>{
      if(e.key==='sonhae:note-linked' || e.key===null)location.reload()
      if(e.key==='sonhae:note-synced')stamp(syncedAt())
    }
    window.addEventListener('storage',change)
    return ()=>window.removeEventListener('storage',change)
  },[])
  useEffect(()=>{
    if(open)dialog.current?.showModal()
    else{dialog.current?.close();setSecret('')}
  },[open])
  function close(){
    onOpen(false)
    if(reload&&!conflict&&!busy)location.reload()
  }
  const ready=connected&&!message&&!conflict
  return <>
    <button type="button" aria-label="기기 연동" aria-haspopup="dialog" className="link-trigger" onClick={()=>onOpen(true)}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M8 18H6a5 5 0 0 1-1-10 7.5 7.5 0 0 1 14 2 4 4 0 0 1-1 8h-2"/><path d={ready?'m9 14 2 2 4-4':'M12 20v-9m-3 3 3-3 3 3'}/></svg>
      <span>{conflict?'충돌 확인':connected&&message?'연동 보류':reload?'기록 갱신':connected?'연동 중':'기기 연동'}</span>
    </button>
    {createPortal(<dialog className="link-box" ref={dialog} aria-labelledby="link-title" onCancel={e=>{e.preventDefault();close()}}>
      <div className="link-title"><h2 id="link-title">기기 연동</h2><button type="button" onClick={close} aria-label="기기 연동 닫기">닫기</button></div>
      {connected?<div>
        <b>{user||'이메일 계정'}</b>
        <p>{syncDate?'마지막 동기화 '+new Date(syncDate).toLocaleString('ko-KR',{timeZone:'Asia/Seoul',hour12:false}):'첫 동기화를 준비하고 있어요.'}</p>
        {conflict?<div className="link-issue">
          <strong>같은 항목 {conflict.conflicts}건을 두 기기에서 바꿨어요.</strong>
          <p>겹친 항목만 어느 쪽을 쓸지 선택하세요. 다른 변경은 합쳐요. 필요하면 더보기에서 먼저 백업하세요.</p>
          {(['local','server'] as const).map(side=><button key={side} type="button" disabled={busy} onClick={()=>{
            if(confirm('겹친 항목을 '+(side==='local'?'이 기기':'서버')+' 기록으로 통일할까요?'))void run(()=>transfer(side))
          }}>{side==='local'?'이 기기 기록 선택':'서버 기록 선택'}</button>)}
        </div>:<>
          {reload&&<p role="status">새로 받은 기록이 있어요. 창을 닫으면 새로고침해서 반영해요.</p>}
          <p>앱을 열거나 다시 돌아오면 기록을 확인해요. 공부 중에는 주기적으로 동기화해요. 다른 기기로 옮기기 전에 동기화 시간을 확인해 주세요.</p>
          <button type="button" className="link-main" disabled={busy} onClick={()=>void run(()=>transfer())}>지금 동기화</button>
        </>}
        <button type="button" disabled={busy} onClick={()=>{
          if(confirm('이 기기의 자동 연동을 끌까요? 기기와 서버의 학습 기록은 그대로 남아요.'))void run(async()=>{
            try{await disconnect()}finally{setConnected(false);setUser('');setEmail('');setSent('');mode(false);setConflict(undefined);notify('')}
          })
        }}>연결 해제</button>
      </div>:<>
        <p>휴대폰과 PC에서 같은 이메일로 연결하면 학습 시간, 진도, 기출 응답과 작성한 답안을 이어서 쓸 수 있어요.</p>
        {!sent&&<div className="link-modes">
          <button type="button" aria-pressed={!password} onClick={()=>{mode(false);setSecret('');notify('')}}>이메일로 연결</button>
          <button type="button" aria-pressed={password} onClick={()=>{mode(true);setSecret('');notify('')}}>기존 계정 로그인</button>
        </div>}
        {password&&<p>박손사 학습 앱에 가입할 때 쓴 이메일과 비밀번호를 입력하세요. 두 앱의 학습 기록은 별개예요.</p>}
        <form onSubmit={e=>{
          e.preventDefault()
          void run(async()=>{
            notify('')
            if(password)await signed(await viaPassword(email,secret))
            else if(sent)await signed(await viaCode(secret))
            else{await requestMail(email);setSent(pendingEmail());setSecret('')}
          })
        }}>
          <label>이메일<input type="email" id="sync-email" autoComplete="username" value={email} readOnly={!!sent} onChange={e=>setEmail(e.target.value)} required/></label>
          {sent&&<p>인증 메일을 확인하세요. 숫자가 없다면 메일 속 버튼을 길게 누르거나 우클릭해 <b>링크 주소를 복사</b>하고, 아래 칸에 붙여 넣으세요. 링크는 다른 사람과 공유하지 마세요.</p>}
          {(sent||password)&&<label>{password?'비밀번호':'인증번호 또는 인증 링크'}<input id={password?'sync-password':'sync-code'} type="password" autoComplete={password?'current-password':'one-time-code'} maxLength={4096} required value={secret} onChange={e=>setSecret(e.target.value)}/></label>}
          <button className="link-main" disabled={busy} type="submit">{password?'로그인하고 연결':sent?'인증하고 연결':'인증 메일 받기'}</button>
          {sent&&<button disabled={busy} type="button" onClick={()=>{clearPending();setSent('');setSecret('');notify('')}}>이메일 변경 · 다시 요청</button>}
        </form>
      </>}
      <div role="status">{busy?'연결 중…':message}</div>
      {!connected&&!password&&!sent&&<small>인증 메일은 발송 제한이 있을 수 있어요. 이미 박손사 앱에 가입했다면 기존 계정 로그인을 사용할 수 있어요.</small>}
      <small>연결하면 네 과정의 백업 대상 기록을 Supabase에 저장해요. 사진, API 키, AI 첨삭 내용은 보내지 않아요. 연결을 해제해도 이 브라우저에 기록이 남으니 개인 기기에서만 사용하세요.</small>
    </dialog>,document.body)}
  </>
}
