import {z} from 'zod'
import {unsafeStudyText} from '../lib/aiHistory'
import {readStored,writeStored} from '../persist'
import {prefix} from '../course'

// 한 제출은 한 행이다. 두 기기에서 서로 다른 답안을 남겨도 기존의 행별 병합을 그대로 쓴다.
export const eventId=z.string().regex(/^[a-z0-9-]{8,70}$/i)
export const when=z.number().int().min(1).max(8640000000000000)
const seconds=z.number().int().min(0).max(31536000)
const unique=(rows:{id:string}[])=>new Set(rows.map(r=>r.id)).size===rows.length
export const essayMark=z.strictObject({
 id:eventId,at:when,mode:z.enum(['exam','reader']),
 text:z.string().max(100000).refine(s=>!!s.trim()&&!unsafeStudyText.test(s)),
 elapsed:seconds,limit:seconds.min(1),marks:z.string().regex(/^[012-]{3}[012x-][012-][02x]$/),done:z.boolean()
}).refine(r=>(!r.done||!r.marks.includes('-'))&&r.marks[5]===(r.elapsed?r.elapsed<=r.limit?'2':'0':'x'))
export type Submission=z.infer<typeof essayMark>
export const essayRecords=z.array(essayMark).max(2000).refine(unique)
export const firstEntry=z.strictObject({id:eventId,at:when,mode:z.enum(['exam','reader','mock','quiz']),pick:z.number().int().min(1).max(4)})
export const firstRecords=z.array(firstEntry).max(20000).refine(unique)
export type PickRecord=z.infer<typeof firstEntry>
export const dueRecord=z.strictObject({day:z.number().int().min(0).max(100000),at:when})
export type Due=z.infer<typeof dueRecord>
export const essayKey=(id:string)=>'study:essay:'+id
export const firstKey=(id:string)=>'study:first:'+id
export const dueKey=(id:string)=>'study:due:'+id
export function eventStamp(){
 const at=Date.now()
 return {at,id:at.toString(36)+'-'+(globalThis.crypto?.randomUUID?.()??Math.random().toString(36).slice(2))}
}
// 동기화·복원 과정에서 속성 순서가 달라질 수 있다. 검증을 거친 평면 행의 값만 비교한다.
export function sameRecord<T extends Record<string,string|number|boolean>>(a:T,b:T){
 return Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k])
}
export function sortByDate<T extends {at:number;id:string}>(rows:T[]){
 return rows.slice().sort((a,b)=>b.at-a.at||b.id.localeCompare(a.id))
}
export function submitHistory(id:string){
 return sortByDate(readStored<Submission[]>(essayKey(id),[],(v):v is Submission[]=>essayRecords.safeParse(v).success))
}
export function rubricScore(row:Pick<Submission,'marks'>){
 if(row.marks.includes('-'))return null
 const marks=[...row.marks].filter(c=>c!=='x')
 if(!marks.length)return null
 return Math.round(100*marks.reduce((a,n)=>a+Number(n),0)/(2*marks.length))
}
export const durationText=(n:number)=>Math.floor(n/60).toString().padStart(2,'0')+':'+(n%60).toString().padStart(2,'0')
// 초과 용량·손상·이전 창의 수정이 있을 때는 기존 자료를 빈 배열로 덮어쓰지 않는다.
export function updateRows<T extends {id:string}>(key:string,model:z.ZodType<T[]>,change:(rows:T[])=>T[]){
 try{
  const raw=localStorage.getItem(prefix+key)
  const existing=model.parse(raw===null?[]:JSON.parse(raw))
  const next=model.parse(change(existing))
  if(raw!==localStorage.getItem(prefix+key))return
  writeStored(key,next)
  if(localStorage.getItem(prefix+key)===JSON.stringify(next))return next
 }catch{/* 호출 화면에서 저장 실패와 복구 경로를 안내한다. */}
}
export function recordPick(id:string,pick:number,mode:PickRecord['mode']){
 return updateRows(firstKey(id),firstRecords,rows=>[...rows,{...eventStamp(),mode,pick}])
}
