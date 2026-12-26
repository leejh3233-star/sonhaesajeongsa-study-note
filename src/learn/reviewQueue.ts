import firstIndex from '../firstIndex.json'
import {TRACK,prefix} from '../course'
import {isBoolean,isStringArray,readStored,writeStored} from '../persist'
import {book,kday} from '../lib/review'
import {firstAnswerKey} from '../lib/answerKeys'
import {courseContents,unitIds,markKey,units,worked} from './library'
import {questionById} from './paperIndex'
import {questionStyles,demandKey,validMarks} from './demands'
import {dueKey,dueRecord,essayKey,firstKey,firstRecords,sortByDate,submitHistory,type Due,type PickRecord,type Submission} from './attempts'
import {entryAt,mockRows,phase} from './mockPaper'

export function dueFor(id:string){
 return readStored<Due|undefined>(dueKey(id),undefined,(v):v is Due=>dueRecord.safeParse(v).success)
}
export function setDue(id:string,day:number){
 if(!questionById.has(id))return false
 const record={at:Date.now(),day}
 if(!dueRecord.safeParse(record).success)return false
 writeStored(dueKey(id),record)
 const current=dueFor(id)
 return current?.at===record.at&&current.day===day
}
export const isoDay=(day:number)=>new Date(day*86400000).toISOString().slice(0,10)
export function dueLabel(day:number,now=kday()){
 const text=isoDay(day).slice(5).replace('-','.')
 if(day<now)return text+' · '+(now-day)+'일 지남'
 if(day===now)return '오늘'
 if(day===now+1)return '내일'
 return isoDay(day).replaceAll('-','.')+' · '+(day-now)+'일 뒤'
}
function storedKeys(){
 try{return Object.keys(window.localStorage).filter(k=>k.startsWith(prefix)).map(k=>k.slice(prefix.length))}
 catch{return []}
}
export function dueList(now=kday(),keys=storedKeys()){
 const start=dueKey('')
 return keys.filter(k=>k.startsWith(start)).flatMap(k=>{
  const id=k.slice(start.length)
  const day=dueFor(id)?.day
  return day&&questionById.has(id)?[{id,day,today:day<=now,tomorrow:day===now+1}]:[]
 }).sort((a,b)=>a.day-b.day||a.id.localeCompare(b.id))
}
type Chosen=PickRecord&{correct:boolean;legacy?:boolean}
type Stat={id:string;unit:string;subject:string;style:string;total:number;correct:number;errors:number;latest:Chosen}
type Paper=NonNullable<ReturnType<typeof questionById.get>>
function styleFor(id:string){
 const row=worked[id]
 return questionStyles[row?.[11]]?.[0]||'기타'
}
function latestPicks(keys:string[],now:number){
 const rows=new Map<string,Chosen[]>()
 const add=(id:string,pick:number,mode:PickRecord['mode'],at=0,event='old',legacy=false)=>{
  const q=questionById.get(id)
  if(!q||!Number.isInteger(pick)||pick<1||pick>4)return
  const result=firstAnswerKey(q.round,q.subject,q.number)
  if(result.kind!=='graded'||legacy&&rows.has(id))return
  const group=rows.get(id)??[]
  group.push({id:event,at,mode,pick,correct:result.answers.includes(pick),legacy})
  rows.set(id,group)
 }
 const start=firstKey('')
 for(const key of keys){
  if(!key.startsWith(start))continue
  const id=key.slice(start.length)
  const list=readStored<PickRecord[]>(key,[],(v):v is PickRecord[]=>firstRecords.safeParse(v).success)
  for(const r of list)add(id,r.pick,r.mode,r.at,r.id)
 }
 for(const r of mockRows()){
  const {step,end}=phase(r,now)
  if(step!=='result')continue
  for(let i=0;i<r.answers.length;i++){
   if(+r.answers[i])add(entryAt(r.round,i).id,+r.answers[i],'mock',end,r.id)
  }
 }
 // 예전 데이터는 누적 이력과 날짜를 알 수 없다. 새 기록이 없는 문제에 한해 저장된 선택을 1개만 센다.
 for(const key of keys){
  if(key.startsWith('book:pick:'))add(key.slice('book:pick:'.length),readStored(key,0),'reader',0,'reader',true)
 }
 for(const p of firstIndex){
  if(!readStored('first:result:'+p.year+':'+p.subject,false,isBoolean))continue
  const answers=readStored<{questionId:string;picked:number}[]>('first:answers:'+p.year+':'+p.subject,[],Array.isArray)
  for(const row of answers)if(row)add([p.round,p.subject,row.questionId].join('-'),row.picked,'exam',0,'exam',true)
 }
 const old=readStored<{questionId:string;picked:number}[]>('store:exam-attempts',[],Array.isArray)
 for(const row of old)if(row)add(row.questionId,row.picked,'quiz',0,'quiz',true)
 const result:Stat[]=[]
 for(const [id,list] of rows){
  const latest=sortByDate(list)[0]
  const q=questionById.get(id)!
  const right=list.filter(r=>r.correct).length
  result.push({id,unit:worked[id][0],subject:q.subject,style:styleFor(id),total:list.length,correct:right,errors:list.length-right,latest})
 }
 return result.sort((a,b)=>b.errors-a.errors||b.latest.at-a.latest.at)
}
export function aggregate(stats:Stat[],by:'unit'|'subject'|'style'){
 const counts=new Map<string,{label:string;id:string;all:number;hits:number;amount:number;wrong:string[];list:string[]}>()
 for(const r of stats){
  const id=r[by]
  const row=counts.get(id)||{label:by==='unit'?units[id].title:id,id,all:0,hits:0,amount:0,wrong:[],list:[]}
  row.all+=r.total;row.hits+=r.correct;row.amount++
  row.list.push(r.id)
  if(!r.latest.correct)row.wrong.push(r.id)
  counts.set(id,row)
 }
 return [...counts.values()].sort((a,b)=>a.hits/a.all-b.hits/b.all||b.all-a.all||a.label.localeCompare(b.label,'ko'))
}
export function queue(now=Date.now()){
 const keys=storedKeys(),today=kday(now)
 const schedules=dueList(today,keys)
 const stat=TRACK==='공통'?latestPicks(keys,now):[]
 const flags=new Set([
  ...readStored('papers:'+TRACK+':review',[],isStringArray),
  ...readStored('book:again',[],isStringArray)
 ].filter(id=>questionById.has(id)))
 const essays=new Map<string,Submission>()
 if(TRACK!=='공통')for(const key of keys){
  if(key.startsWith(demandKey(''))){
   const id=key.slice(demandKey('').length)
   if(questionById.has(id)&&readStored(key,'',(v):v is string=>validMarks(id,v)).includes('2'))flags.add(id)
  }
  if(key.startsWith(essayKey(''))){
   const id=key.slice(essayKey('').length)
   if(!questionById.has(id))continue
   const row=submitHistory(id)[0]
   if(row)essays.set(id,row)
  }
 }
 const mistakes=stat.filter(r=>!r.latest.correct)
 const repeats=stat.filter(r=>r.errors>=2)
 const improve=[...essays].filter(([,r])=>!r.done||/[01]/.test(r.marks)).map(([id])=>id)
 const weak=new Set([...flags,...mistakes.map(r=>r.id),...improve,...schedules.map(r=>r.id)])
 return {today,schedules,stat,mistakes,repeats,improve,flags,essays,weak}
}
export function unitReview(now=kday()){
 const records=book()
 const all=courseContents[TRACK].flatMap(unitIds).map(id=>({id,mark:records[markKey(id)]})).filter(r=>r.mark)
 const byDay=all.sort((a,b)=>a.mark.due-b.mark.due)
 const today=byDay.filter(r=>r.mark.due<=now),tomorrow=byDay.filter(r=>r.mark.due===now+1)
 const weak=all.filter(r=>r.mark.step===0).sort((a,b)=>b.mark.lapses-a.mark.lapses)
 const old=all.filter(r=>now-r.mark.last>=14).sort((a,b)=>a.mark.last-b.mark.last)
 return {today,tomorrow,weak,old}
}
export function archiveFor(q:Pick<Paper,'round'|'subject'>){
 return [...questionById.values()].filter(r=>r.round===q.round&&r.subject===q.subject).sort((a,b)=>a.number-b.number)
}
