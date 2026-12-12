import {serverURL} from './cloudConfig'

export type MailKind='otp'|'signup'|'recovery'
type MailType='recovery'|'signup'|'email'|'magiclink'
type ReturnLink={code:string;flowId?:string;type?:MailType}|{hash:string;type:MailType}
const secrets=['code','sb_flow_id','token_hash','token','access_token','refresh_token',
  'provider_token','provider_refresh_token','error','error_code','error_description','error_uri']

// 인증에 필요한 값만 메모리에서 읽고, 주소 표시줄과 방문 기록에서는 먼저 제거한다.
export function readReturnLink(){
  const url=new URL(location.href),fragment=new URLSearchParams(url.hash.slice(1))
  const fragmentHasAuth=secrets.some(name=>fragment.has(name))
  if(!fragmentHasAuth&&!secrets.some(name=>url.searchParams.has(name)))return null
  const clean=new URL(url)
  for(const key of [...secrets,'type','expires_at','expires_in','token_type'])clean.searchParams.delete(key)
  if(fragmentHasAuth)clean.hash=''
  history.replaceState(history.state,'',clean)
  return parseLink(url)
}

// 붙여 넣은 주소로 이동하지 않는다. 메일 원본은 이 프로젝트의 인증 경로만 허용한다.
export function parseLink(url:URL):ReturnLink{
  if(url.username||url.password)throw Error('link')
  const original=url.origin===serverURL
  const localPreview=['localhost','127.0.0.1'].includes(location.hostname)
  const fallback=localPreview&&url.origin==='https://sonhaesajeongsa-study-note.vercel.app'
  if(original){
    if(url.pathname!=='/auth/v1/verify')throw Error('link')
  }else if((url.origin!==location.origin&&url.origin!=='http://localhost:3000'&&!fallback)||
    (url.pathname!=='/'&&url.pathname!=='/auth/confirm'))throw Error('link')
  const query=url.searchParams,fragment=new URLSearchParams(url.hash.slice(1))
  for(const params of [query,fragment]){
    if(params.has('error')||params.has('error_code')){
      throw Error(params.get('error_code')==='otp_expired'?'expired':'redirect_failed')
    }
  }
  if(secrets.some(name=>fragment.has(name))||
    ['access_token','refresh_token','provider_token','provider_refresh_token'].some(key=>query.has(key)))throw Error('link')
  const type=query.get('type')??undefined
  if(query.getAll('type').length>1||
    (type!==undefined&&type!=='recovery'&&type!=='signup'&&type!=='email'&&type!=='magiclink'))throw Error('link')
  if(query.has('token_hash')||query.has('token')){
    // 템플릿에서 직접 제공한 token_hash 또는 Supabase의 기본 확인 링크.
    const values=[...query.getAll('token_hash'),...query.getAll('token')]
    if(!type||(!original&&query.has('token'))||values.length!==1||!/^[A-Za-z0-9_-]{24,256}$/.test(values[0])||
      query.has('code')||query.has('sb_flow_id'))throw Error('link')
    return {hash:values[0],type}
  }
  const code=query.get('code'),flowId=query.get('sb_flow_id')??undefined
  if(original||url.pathname!=='/'||!code||!/^[a-zA-Z0-9_-]{22,256}$/.test(code)||query.getAll('code').length!==1||
    (flowId!==undefined&&(!/^[a-zA-Z0-9_-]{8,64}$/.test(flowId)||query.getAll('sb_flow_id').length!==1)))throw Error('link')
  return {code,flowId,type}
}

export function forwardAddress(auth:ReturnLink){
  const url=new URL('/',location.origin)
  if('code' in auth){
    url.searchParams.set('code',auth.code)
    if(auth.flowId)url.searchParams.set('sb_flow_id',auth.flowId)
  }else url.searchParams.set('token_hash',auth.hash)
  if(auth.type)url.searchParams.set('type',auth.type)
  return url.href
}
