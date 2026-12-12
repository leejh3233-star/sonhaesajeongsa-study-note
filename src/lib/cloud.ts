import { AuthClient, type Session } from '@supabase/auth-js'
import {serverURL,publishable} from './cloudConfig'
import {collectSync,mergeSync} from './deviceRecords'
import {forwardAddress,parseLink,readReturnLink,type MailKind} from './passwordLinks'
export type {MailKind} from './passwordLinks'

const authKey='sonhae:study221-auth'
const bound='sonhae:study221-owner'
const enabled='sonhae:study221-linked'
const pending='sonhae:study221-pending'
const requested='sonhae:study221-requested'
const emailLimit='sonhae:study221-mail-limit'
const mailKind='sonhae:study221-mail-kind'
const recovery='sonhae:study221-recovery'
export function mailLimitAt(){
  const at=Number(localStorage.getItem(emailLimit))
  return at>0&&at<=Date.now()&&Date.now()-at<3600000?at:0
}
// 이전 미리보기에서 쓴 연결 상태는 새 계정의 인증이나 전송에 이용하지 않는다.
// 기기 안의 학습 기록과 다른 앱의 저장소는 건드리지 않는다.
export function clearPreviousLink(){
  for(const name of ['auth','auth-code-verifier','auth-user','pending','linked','owner','synced'])
    localStorage.removeItem('sonhae:note-'+name)
}
const endpoint=serverURL+'/rest/v1/note_sync_v1'
const lastUpdate='sonhae:study221-synced'
let instance:InstanceType<typeof AuthClient>|undefined
const client=()=>instance??=new AuthClient({
  url:serverURL+'/auth/v1',headers:{apikey:publishable},storageKey:authKey,
  persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,flowType:'pkce'
})
const normal=(s:string)=>s.trim().toLowerCase()
function check(session:Session|null,mail?:string){
  if(!session?.user.email || (mail && normal(session.user.email)!==normal(mail)))throw Error('account')
  return session
}
async function current(){
  const {data,error}=await client().getSession()
  if(error)throw error
  return check(data.session)
}
export function pendingEmail(){return localStorage.getItem(pending)||''}
export function requestedAt(){return Number(localStorage.getItem(requested))||0}
export function waitSeconds(at:number){
  return at>0&&at<=Date.now()?Math.max(0,60-Math.floor((Date.now()-at)/1000)):0
}
export function syncedAt(){return Number(localStorage.getItem(lastUpdate)||0)}
export function linked(){return localStorage.getItem(enabled)}
export function pendingKind():MailKind{
  const kind=localStorage.getItem(mailKind)
  return kind==='signup'||kind==='recovery'?kind:'otp'
}
const verifier=authKey+'-code-verifier'
// SDK 2.120은 최신 PKCE 값과 flow ID별 값을 함께 보관한다. 취소·완료한 요청을 재사용하지 않는다.
function clearVerifiers(){
  for(let i=localStorage.length-1;i>=0;i--){
    const key=localStorage.key(i)
    if(key&&(key===verifier||key===authKey+'-flows-code-verifier'||
      key.startsWith(authKey+'-flow-')&&key.endsWith('-code-verifier')))localStorage.removeItem(key)
  }
}
export function clearPending(){
  if(!linked()&&localStorage.getItem(recovery)){
    localStorage.removeItem(authKey)
    localStorage.removeItem(authKey+'-user')
  }
  for(const key of [recovery,mailKind,pending,requested])localStorage.removeItem(key)
  clearVerifiers()
}
type Recovery={id:string;email:string;expires:number}
function resetSession():Recovery|null{
  if(linked()||pendingKind()!=='recovery'||!pendingEmail()||!localStorage.getItem(authKey))return null
  try{
    const value:Recovery=JSON.parse(localStorage.getItem(recovery)||'null')
    return value?.id&&value.email===pendingEmail()&&value.expires>Date.now()?value:null
  }catch{return null}
}
export function recoveryEmail(){return resetSession()?.email||''}

// 같은 브라우저에서 다른 탭이 로그인·재요청·취소하는 동안 이전 응답으로 상태를 바꾸지 않는다.
const authState=()=>JSON.stringify([linked(),pendingEmail(),pendingKind(),requestedAt(),localStorage.getItem(recovery)])
function authStep<T>(run:(unchanged:()=>boolean)=>Promise<T>):Promise<T>{
  const before=authState()
  const unchanged=()=>before===authState()
  const execute=()=>{
    if(!unchanged())throw Error('changed_request')
    return run(unchanged)
  }
  return navigator.locks?navigator.locks.request('sonhae:study221-login',execute):execute()
}
export async function openAccount(){
  if(!linked())return null
  const who=await current()
  stillLinked(who.user.id)
  return who.user.email!
}

function validatePassword(password:string){
  if(Array.from(password).length<8)throw Error('weak_password')
}
function checkOwner(id:string){
  const owner=localStorage.getItem(bound)
  if(owner&&owner!==id)throw Error('different')
}
async function signOutLocal(){
  try{await client().signOut({scope:'local'})}
  finally{
    for(const name of [authKey,authKey+'-user'])localStorage.removeItem(name)
    clearVerifiers()
    instance?.stopAutoRefresh()
    instance=undefined
  }
}
function enable(id:string,email:string){
  localStorage.setItem(bound,id)
  localStorage.setItem(enabled,id)
  localStorage.removeItem(emailLimit)
  clearPending()
  return email
}
type Confirmation={kind:'connected'|'recovery';email:string}
async function accept(session:Session|null,email:string,kind:MailKind,unchanged:()=>boolean):Promise<Confirmation>{
  // SDK는 인증 성공 시 세션을 먼저 저장한다. 계정 확인 및 비밀번호 저장 전에는 linked를 쓰지 않는다.
  try{
    if(!unchanged()||linked())throw Error('changed_request')
    const {user,expires_at,expires_in}=check(session,email)
    if(!user.id)throw Error('account')
    checkOwner(user.id)
    if(kind==='recovery'){
      if(pendingKind()!=='recovery'||pendingEmail()!==email)throw Error('changed_request')
      const expires=expires_at?expires_at*1000:Date.now()+expires_in*1000
      if(!Number.isFinite(expires)||expires<=Date.now())throw Error('expired')
      clearVerifiers()
      localStorage.setItem(recovery,JSON.stringify({id:user.id,email,expires}))
      return {kind:'recovery',email}
    }
    return {kind:'connected',email:enable(user.id,user.email!)}
  }catch(error){
    if(session&&!linked())await signOutLocal().catch(()=>{})
    throw error
  }
}
export function loginPassword(email:string,password:string){
  return authStep(async unchanged=>{
    if(linked()||pendingEmail())throw Error('changed_request')
    if(!navigator.onLine)throw Error('offline')
    const mail=normal(email)
    if(!mail||!password)throw Error('invalid_credentials')
    const {data,error}=await client().signInWithPassword({email:mail,password})
    if(error)throw error
    return (await accept(data.session,mail,'otp',unchanged)).email
  })
}

async function deliver(email:string,kind:MailKind,password?:string){
  const redirectTo=location.origin+'/'
  const options={emailRedirectTo:redirectTo}
  if(kind==='signup'&&password!==undefined){
    const {data,error}=await client().signUp({email,password,options})
    return {session:data.session,error}
  }
  const {error}=kind==='signup'?await client().resend({type:'signup',email,options})
    :kind==='recovery'?await client().resetPasswordForEmail(email,{redirectTo})
    :await client().signInWithOtp({email,options})
  return {session:null,error}
}
function sendMail(email:string,kind:MailKind,mode:'new'|'resend'|'otp',password?:string){
  return authStep(async unchanged=>{
    const mail=normal(email),previous=pendingEmail()
    if(!mail)throw Error('email_address_invalid')
    if(linked()||recoveryEmail()||(previous&&(previous!==mail||pendingKind()!==kind))||
      (mode==='new'&&previous)||(mode==='resend'&&!previous))throw Error('changed_request')
    if(password!==undefined)validatePassword(password)
    if(waitSeconds(mailLimitAt()))throw Error('over_email_send_rate_limit')
    if(previous&&waitSeconds(requestedAt()))throw Error('too_soon')
    if(!navigator.onLine)throw Error('offline')
    const saved=previous&&localStorage.getItem(verifier)
    const {session,error}=await deliver(mail,kind,password)
    if(error){
      if(saved&&unchanged())localStorage.setItem(verifier,saved)
      if(error.code==='over_email_send_rate_limit')localStorage.setItem(emailLimit,String(Date.now()))
      else if((error.status??0)>=500)throw Error('mail_service_error')
      throw error
    }
    if(session)return (await accept(session,mail,kind,unchanged)).email
    if(!unchanged())throw Error('changed_request')
    localStorage.removeItem(emailLimit)
    localStorage.removeItem(recovery)
    localStorage.setItem(mailKind,kind)
    localStorage.setItem(requested,String(Date.now()))
    localStorage.setItem(pending,mail)
    return null
  })
}
export async function requestMail(email:string){await sendMail(email,'otp','otp')}
export function signupPassword(email:string,password:string){return sendMail(email,'signup','new',password)}
export async function requestReset(email:string){await sendMail(email,'recovery','new')}
export async function resendMail(email:string,initial?:'signup'){
  await sendMail(email,initial??pendingKind(),initial?'new':'resend')
}

async function verifyLink(auth:ReturnType<typeof parseLink>,email:string,kind:MailKind,unchanged:()=>boolean){
  if(auth.type&&((auth.type==='recovery')!==(kind==='recovery')||
    (kind==='signup'&&auth.type==='magiclink')))throw Error('link')
  if('hash' in auth){
    const type=kind==='recovery'?'recovery':'email'
    const {data,error}=await client().verifyOtp({type,token_hash:auth.hash})
    if(error)throw error
    return accept(data.session,email,kind,unchanged)
  }
  // 새 메일을 발송한 뒤 과거 flow ID에 해당하는 검증값을 대신 쓰지 않는다.
  if(auth.flowId&&localStorage.getItem(authKey+'-flow-'+auth.flowId+'-code-verifier')!==localStorage.getItem(verifier))
    throw Error('pkce_code_verifier_not_found')
  const {data,error}=await client().exchangeCodeForSession(auth.code,auth.flowId?{flowId:auth.flowId}:undefined)
  if(error)throw error
  const reset='redirectType' in data&&data.redirectType==='recovery'
  return accept(data.session,email,reset?'recovery':kind,unchanged)
}

function confirm(email:string,unchanged:()=>boolean){
  if(!email||linked()||pendingEmail()!==email||recoveryEmail())throw Error('changed_request')
  if(!navigator.onLine)throw Error('offline')
  if(!unchanged())throw Error('changed_request')
  return pendingKind()
}
export function viaCode(input:string,expected:string){
  return authStep(async unchanged=>{
    const kind=confirm(expected,unchanged),token=input.trim()
    if(/^\d{4,12}$/.test(token)){
      const type=kind==='recovery'?'recovery':'email'
      const {data,error}=await client().verifyOtp({type,token,email:expected})
      if(error)throw error
      return accept(data.session,expected,kind,unchanged)
    }
    let link:URL
    try{link=new URL(token)}catch{throw Error('link')}
    return verifyLink(parseLink(link),expected,kind,unchanged)
  })
}
export async function viaRedirect(){
  const auth=readReturnLink()
  if(!auth)return null
  const email=pendingEmail()
  // 다른 브라우저에서는 코드를 사용하지 않고, 원래 요청한 창으로 넘길 값만 만든다.
  if(!email)return {kind:'forward' as const,address:forwardAddress(auth)}
  return authStep(async unchanged=>verifyLink(auth,email,confirm(email,unchanged),unchanged))
}

export function savePassword(password:string){
  return authStep(async unchanged=>{
    const reset=resetSession(),id=reset?.id||linked()
    if(!id)throw Error('expired')
    validatePassword(password)
    if(!navigator.onLine)throw Error('offline')
    const session=await current()
    const email=normal(session.user.email!)
    if(!unchanged()||session.user.id!==id||(reset&&reset.email!==email))throw Error('account')
    if(reset)checkOwner(id)
    else stillLinked(id)
    const {data,error}=await client().updateUser({password})
    if(error)throw error
    if(!unchanged()||data.user?.id!==id||!data.user.email||normal(data.user.email)!==email)throw Error('account')
    if(!reset){stillLinked(id);return data.user.email}
    checkOwner(id)
    return enable(id,data.user.email)
  })
}
export function cancelReset(){
  return authStep(async()=>{
    if(linked()||pendingKind()!=='recovery')throw Error('changed_request')
    try{if(localStorage.getItem(recovery))await signOutLocal()}
    finally{clearPending()}
  })
}
export function disconnect(){
  return authStep(async()=>{
    localStorage.removeItem(enabled)
    try{await signOutLocal()}
    finally{clearPending()}
  })
}

// 기준본은 답안과 별도로 보관해 localStorage의 진도 저장 공간을 줄이지 않는다.
type Base={revision:number;body:string}
function baseline(id:string,value?:Base){
  return new Promise<Base|null>((resolve,reject)=>{
    const open=indexedDB.open('sonhae-independent-sync-v1',1)
    open.onupgradeneeded=()=>open.result.createObjectStore('base')
    open.onerror=()=>reject(Error('storage'))
    open.onsuccess=()=>{
      const db=open.result
      const tx=db.transaction('base',value?'readwrite':'readonly')
      const table=tx.objectStore('base')
      const op=value?table.put(value,id):table.get(id)
      tx.oncomplete=()=>{db.close();resolve(value??op.result??null)}
      tx.onabort=()=>{db.close();reject(Error('storage'))}
    }
  })
}
type Decision={revision:number;side:'local'|'server';snapshot:string}
export type Conflict={reload:boolean;conflicts:number;revision:number;groups:Map<string,number>;snapshot:string}
type Result=Conflict|{reload:boolean;uploaded:boolean;received:boolean}
const progress=(body:string)=>JSON.stringify(JSON.parse(body).records.filter((r:unknown[])=>r[1]!=='store:study-time'))
function stillLinked(id:string){
  if(linked()!==id||localStorage.getItem(bound)!==id)throw Error('account')
}
async function sync(decision?:Decision):Promise<Result>{
  if(!navigator.onLine)throw Error('offline')
  const session=await current()
  const id=session.user.id
  stillLinked(id)
  const headers={apikey:publishable,Authorization:'Bearer '+session.access_token}
  const filter='?user_id=eq.'+encodeURIComponent(id)
  async function query(search:string,method='GET',payload?:unknown){
    stillLinked(id)
    const response=await fetch(endpoint+search,{method,headers:{...headers,'Content-Type':'application/json',Prefer:'return=representation'},cache:'no-store',redirect:'error',signal:AbortSignal.timeout(15000),body:payload?JSON.stringify(payload):undefined})
    if(response.status===401||response.status===403)throw Error('account')
    if(response.status===409)throw Error('revision')
    if(!response.ok)throw Error('network')
    const data=await response.json()
    if(!Array.isArray(data)||data.length>1)throw Error('invalid')
    stillLinked(id)
    return data[0]
  }
  const base=await baseline(id)
  const info=await query(filter+'&select=revision')
  const rev=info?.revision??0
  if(!Number.isSafeInteger(rev)||rev<0||rev<(base?.revision??0))throw Error('invalid')
  const remote:Base|undefined=rev===0?undefined:base?.revision===rev?base:await query(filter+'&select=body,revision')
  // 입력하는 도중에는 다른 기기의 수정분으로 열린 편집기를 바꾸지 않는다.
  if(!decision&&remote&&remote.revision!==base?.revision&&document.querySelector('main textarea:focus,main input:focus,[contenteditable]:focus'))
    throw Error('editing')
  if(decision&&remote?.revision!==decision.revision)throw Error('revision')
  if(rev && (!remote||remote.revision!==rev||typeof remote.body!=='string'))throw Error('revision')
  stillLinked(id)
  window.dispatchEvent(new Event('study-clock-flush'))
  const before=collectSync()
  // 선택 직전 다른 탭에서 바뀐 답안에는 이전의 일괄 선택을 적용하지 않는다.
  if(decision&&progress(before)!==decision.snapshot)throw Error('changed')
  let reload=false,received=false
  if(remote&&base?.revision!==rev){
    const {changed,conflicts,groups}=mergeSync(remote.body,base?.body??null,decision?.side==='server')
    if(changed){
      received=true
      window.dispatchEvent(new Event('study-clock-reload'))
      reload=progress(collectSync())!==progress(before)
    }
    if(conflicts&&!decision)return {reload,conflicts,revision:rev,groups,snapshot:progress(collectSync())}
  }
  const body=collectSync()
  let revision=rev
  if(body!==remote?.body){
    revision++
    const patch={body,revision}
    const saved=rev?await query(filter+'&revision=eq.'+rev+'&select=revision','PATCH',patch)
      :await query('?select=revision','POST',{user_id:id,...patch})
    if(saved?.revision!==revision)throw Error('revision')
  }
  if(base?.revision!==revision)await baseline(id,{body,revision})
  stillLinked(id)
  localStorage.setItem(lastUpdate,String(Date.now()))
  return {reload,received,uploaded:revision>rev}
}
export function synchronize(decision?:Decision){
  const run=()=>sync(decision)
  return navigator.locks?navigator.locks.request('sonhae:study221-sync',run):run()
}
