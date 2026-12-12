import {z} from 'zod'
import {prefix} from '../course'

export type AiNote = {
  id:string
  createdAt:string
  kind:'photo'|'text'|'pdf'|'exam'
  subject:string
  title:string
  body:string
}
export const aiHistoryKey='store:ai-history'
const key=prefix+aiHistoryKey

// 풀이를 저장할 때와 백업·동기화를 검사할 때 같은 기준을 적용한다.
export const unsafeStudyText=/(?:data\s*:[^,]{0,90}(?:image|base64)|[a-z0-9+/]{400,}={0,2}|\bsk-(?:ant-|proj-)?[\w-]{15,}|\bAIza[\w-]{28,}|\u0000|<\s*\/?(?:script|iframe|object|svg|img)\b)/i
const fileData=/(?:\b(?:file|blob):|%PDF-|JVBERi0|iVBORw0KGgo|\/9j\/4A|\bdata\s*:[\w+.-]+\/|;\s*base64\s*,|\.(?:pdf|jpe?g|png|gif|webp|bmp|hei[cf]|avif|tiff?|svg|txt|hwpx?|docx?)\b)/i
const privateData=/(?:(?:api[_ -]?(?:key|키)|access[_ -]?token|refresh[_ -]?token|file[_ -]?name|파일명|원본\s*입력)["']?\s*[:=]|\bbearer\s+\S+|(?:sk-|AIza)[\w-]{10,}|-----BEGIN [\w ]*PRIVATE KEY)/i
const contact=/(?:[\w.+-]+@[\w.-]+\.[a-z]{2,}|(?:^|[^\d])(?:\+82[- ]?1|01)[016789][- .]?\d{3,4}[- .]?\d{4}(?!\d)|\b\d{6}[- ][1-8]\d{6}\b)/i
// 긴 원문을 그대로 돌려주거나 개인 식별 정보가 섞인 경우에는 풀이를 기록하지 않는다.
export function unsafeReading(text:string,original=""){
  if(unsafeStudyText.test(text)||fileData.test(text)||privateData.test(text)||contact.test(text))return true
  if(!original)return false
  const compact=(s:string)=>s.normalize("NFKC").replace(/\\[nrt]|\s/g,"").toLowerCase()
  const input=compact(original),output=compact(text)
  if(input.length>=24&&output.includes(input))return true
  for(let i=0;i+64<=input.length;i+=16)if(output.includes(input.slice(i,i+64)))return true
  return false
}
const noteText=(max:number)=>z.string().min(1).max(max).refine(s=>
  !!s.trim()&&!unsafeReading(s))
const content=z.strictObject({
  kind:z.enum(['photo','text','pdf','exam']),
  subject:noteText(80),title:noteText(240),body:noteText(60000)
})
const identity=z.strictObject({id:z.uuid(),createdAt:z.iso.datetime()})
const row=identity.extend(content.shape)
export const aiHistoryRows=z.array(row).refine(rows=>new Set(rows.map(n=>n.id)).size===rows.length)

function load():AiNote[]{
  const raw=localStorage.getItem(key)
  if(raw===null)return []
  try{return aiHistoryRows.parse(JSON.parse(raw))}
  catch{throw Error('기존 AI 풀이 기록을 확인할 수 없어 변경하지 않았어요.')}
}
export function listAiNotes():AiNote[]{
  return load().sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))
}
function write(rows:AiNote[]){
  try{
    const raw=JSON.stringify(rows)
    localStorage.setItem(key,raw)
    if(localStorage.getItem(key)!==raw)throw Error()
  }catch{
    window.dispatchEvent(new Event('study-storage-full'))
    throw Error('AI 풀이를 저장하지 못했어요. 브라우저 저장 권한과 남은 공간을 확인해 주세요.')
  }
  window.dispatchEvent(new Event('study-record-change'))
  window.dispatchEvent(new CustomEvent('study-ai-history'))
}

// 새 풀이만 등록한다. 이전 버전의 기기 기록을 연동 대상으로 옮기지 않는다.
export function saveAiNote(input:Omit<AiNote,'id'|'createdAt'>):AiNote{
  const data=content.safeParse(input)
  if(!data.success)throw Error('풀이의 제목과 길이를 확인하고 파일명, 원본 데이터, 비밀 키를 제외해 주세요.')
  const rows=load()
  const note={id:crypto.randomUUID(),createdAt:new Date().toISOString(),...data.data}
  write([note,...rows])
  return note
}
export function deleteAiNote(id:string):void{
  const rows=load(), next=rows.filter(n=>n.id!==id)
  if(next.length!==rows.length)write(next)
}
