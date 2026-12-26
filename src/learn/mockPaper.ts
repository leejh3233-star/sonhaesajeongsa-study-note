import {z} from 'zod'
import first from '../firstIndex.json'
import {firstAnswerKey} from '../lib/answerKeys'
import {readStored} from '../persist'
import {eventId,eventStamp,sameRecord,sortByDate,updateRows,when} from './attempts'

export const mockKey='study:mocks'
export const mockSubjects=['보험업법','보험계약법','손해사정이론']
export const allRounds=[...new Set(first.map(p=>p.round))].sort((a,b)=>b-a)
export const minute=60000
const firstMs=80*minute,secondMs=40*minute,restMs=30*minute
const stamp=when.or(z.literal(0))
const schema=z.strictObject({
 id:eventId,at:when,round:z.number().int().refine(n=>allRounds.includes(n)),
 answers:z.string().regex(/^[01234]{120}$/),firstEnd:when,secondStart:when,end:stamp
}).refine(r=>r.at<=r.firstEnd&&r.firstEnd<=r.at+firstMs
 &&r.firstEnd<=r.secondStart&&r.secondStart<=r.firstEnd+restMs
 &&(!r.end||(r.secondStart<=r.end&&r.end<=r.secondStart+secondMs)))
export type Mock=z.infer<typeof schema>
export const mockRecords=z.array(schema).max(2000).refine(rows=>new Set(rows.map(r=>r.id)).size===rows.length)
export const mockRows=()=>sortByDate(readStored<Mock[]>(mockKey,[],(v):v is Mock[]=>mockRecords.safeParse(v).success))
export function startMock(round:number,stamp=eventStamp()):Mock{
 return {...stamp,round,answers:'0'.repeat(120),firstEnd:stamp.at+firstMs,secondStart:stamp.at+firstMs+restMs,end:0}
}
export function phase(r:Mock,now:number){
 const end=r.end||r.secondStart+secondMs
 const step=r.end||now>=end?'result':now<r.firstEnd?'first':now<r.secondStart?'break':'second'
 const until=step==='first'?r.firstEnd:step==='break'?r.secondStart:end
 const left=Math.max(0,Math.ceil((until-now)/1000))
 return {step,until,left,end} as const
}
export function finishPart(r:Mock,now:number,expected:'first'|'break'|'second'){
 if(now<r.at||phase(r,now).step!==expected)return r
 if(expected==='first')return {...r,firstEnd:now,secondStart:now+restMs}
 if(expected==='break')return {...r,secondStart:now}
 return {...r,end:now}
}
export function mockChoice(r:Mock,now:number,at:number,pick:number){
 const step=phase(r,now).step
 if(step!=='first'&&step!=='second'||now<r.at||!Number.isInteger(at)||at<0||at>=120||!Number.isInteger(pick)||pick<0||pick>4)return r
 if((step==='first')!==(at<80))return r
 return {...r,answers:r.answers.slice(0,at)+pick+r.answers.slice(at+1)}
}
export function saveMock(row:Mock,previous?:Mock){
 return updateRows(mockKey,mockRecords,list=>{
  if(!previous){
   if(list.some(r=>phase(r,row.at).step!=='result'))throw Error()
   return [...list,row]
  }
  const old=list.find(r=>r.id===row.id)
  if(!old||!sameRecord(old,previous))throw Error()
  return list.map(r=>r.id===row.id?row:r)
 })
}
export function entryAt(round:number,i:number){
 const number=i%40+1,subject=mockSubjects[Math.floor(i/40)]
 return {subject,round,number,id:[round,subject,number].join('-'),key:firstAnswerKey(round,subject,number)}
}
export function mockResult(row:Mock){
 const answers=Array.from(row.answers,(v,i)=>{
  const q=entryAt(row.round,i)
  return {...q,at:i,pick:Number(v),state:q.key.kind!=='graded'?'excluded':v==='0'?'blank':q.key.answers.includes(+v)?'right':'wrong'}
 })
 const totals=mockSubjects.map((subject,i)=>{
  const list=answers.slice(i*40,i*40+40)
  const graded=list.filter(r=>r.state!=='excluded')
  const n=graded.length,correct=graded.filter(r=>r.state==='right').length
  return {subject,correct,n,excluded:40-n,missing:graded.filter(r=>r.state==='blank').length,
   points:n?100*correct/n:null,below:n>0&&100*correct<40*n}
 })
 // 과목마다 제외 문항 수가 다르므로 통합 정답률 대신 과목별 환산점수의 평균을 쓴다.
 // 40·60 경계는 반올림 전 정수의 비로 비교한다.
 const multiple=totals.reduce((n,x)=>n*x.n,1)
 const sum=multiple?totals.reduce((s,x)=>s+100*x.correct*(multiple/x.n),0):0
 const mean=multiple?sum/(multiple*totals.length):null
 const below=totals.filter(t=>t.below)
 const meets=mean!==null&&!below.length&&sum>=60*multiple*totals.length
 return {totals,answers,mean,below,meets}
}
