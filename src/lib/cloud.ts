import { AuthClient, type Session } from '@supabase/auth-js'
import {serverURL,publishable} from './cloudConfig'
import {collectSync,mergeSync} from './deviceRecords'

const authKey='sonhae:study221-auth'
const bound='sonhae:study221-owner'
const enabled='sonhae:study221-linked'
const pending='sonhae:study221-pending'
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
export function syncedAt(){return Number(localStorage.getItem(lastUpdate)||0)}
export function linked(){return localStorage.getItem(enabled)}
export function clearPending(){localStorage.removeItem(pending)}
export async function openAccount(){
  if(!linked())return null
  const who=await current()
  if(who.user.id!==linked())throw Error('account')
  return who.user.email!
}
export async function requestMail(email:string){
  const {error}=await client().signInWithOtp({email:normal(email),options:{emailRedirectTo:location.origin+'/'}})
  if(error)throw error
  localStorage.setItem(pending,normal(email))
}
async function enable(session:Session|null,email:string){
  const user=check(session,email).user
  const owner=localStorage.getItem(bound)
  if(owner&&owner!==user.id){
    await client().signOut({scope:'local'})
    throw Error('different')
  }
  localStorage.setItem(bound,user.id)
  localStorage.setItem(enabled,user.id)
  clearPending()
  return user.email!
}
export async function viaCode(input:string){
  const email=pendingEmail(),token=input.trim()
  if(!email)throw Error('expired')
  const parse=()=>{
    if(/^\d{4,12}$/.test(token))return {type:'email' as const,token,email}
    // 메일 양식이 링크인 경우 인증 토큰만 같은 프로젝트로 보낸다.
    let link:URL
    try{link=new URL(token)}catch{throw Error('link')}
    if(link.origin!==serverURL||link.pathname!=='/auth/v1/verify'||
      !['signup','magiclink','email'].includes(link.searchParams.get('type')||''))throw Error('link')
    const hash=link.searchParams.get('token')
    if(!hash||!/^[A-Za-z0-9_-]{24,256}$/.test(hash))throw Error('link')
    return {type:'email' as const,token_hash:hash}
  }
  const {data,error}=await client().verifyOtp(parse())
  if(error)throw error
  return enable(data.session,email)
}
export async function viaRedirect(){
  const url=new URL(location.href),code=url.searchParams.get('code'),email=pendingEmail()
  if(!code||!email)return null
  url.searchParams.delete('code')
  history.replaceState(history.state,'',url)
  const {data,error}=await client().exchangeCodeForSession(code)
  if(error)throw error
  return enable(data.session,email)
}
export async function disconnect(){
  localStorage.removeItem(enabled)
  clearPending()
  try{await client().signOut({scope:'local'})}
  finally{
    for(const name of [authKey,authKey+'-code-verifier',authKey+'-user'])localStorage.removeItem(name)
    instance?.stopAutoRefresh()
    instance=undefined
  }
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
type Decision={revision:number;side:'local'|'server'}
export type Result={reload:boolean;conflicts:number;revision:number}
const progress=(body:string)=>JSON.stringify(JSON.parse(body).records.filter((r:unknown[])=>r[1]!=='store:study-time'))
function stillLinked(id:string){
  if(linked()!==id||localStorage.getItem(bound)!==id)throw Error('account')
}
async function sync(decision?:Decision):Promise<Result>{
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
  let reload=false
  if(remote&&base?.revision!==rev){
    const {changed,conflicts}=mergeSync(remote.body,base?.body??null,decision?.side==='server')
    if(changed){
      window.dispatchEvent(new Event('study-clock-reload'))
      reload=progress(collectSync())!==progress(before)
    }
    if(conflicts&&!decision)return {reload,conflicts,revision:rev}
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
  return {reload,conflicts:0,revision}
}
export function synchronize(decision?:Decision){
  const run=()=>sync(decision)
  return navigator.locks?navigator.locks.request('sonhae:study221-sync',run):run()
}
