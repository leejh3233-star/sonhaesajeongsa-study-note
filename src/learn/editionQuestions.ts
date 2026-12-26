import {changes,questionRef,type Note} from './amendments'
import {byQuestion,readingUpdates,reviewDate} from '../lib/verifiedRules'
import {courseContents,worked} from './library'
import data from './timing.json'
import cards from './evidence.json'
import {referenceMaterials} from './authorityIndex'

type Context={note:Note;chapters:string[];papers:string[]}
export type Timing=Context&{
 id:string; prompt:string; right:string; wrong:string; why:string
}
export const timingKey=(id:string)=>'mk-time-'+id

// 기출별로 이미 대조해 둔 주의 사항은 같은 자료를 가리키는 여러 문제를 한 묶음으로 둔다.
// 강의와 기출이 서로 다른 종목이면 각 과정에서 자기 종목의 단원이나 기출만 열 수 있게 한다.
const references:Context[]=changes.map(note=>({note,chapters:note.units,papers:note.questions}))
for(const note of new Set(Object.values(byQuestion))){
 const papers=Object.keys(byQuestion).filter(k=>byQuestion[k]===note).map(k=>{
  const [stage,subject,year,number]=k.split('-')
  return questionRef({stage:stage==='1'?1:2,subject,year:Number(year),number:Number(number)})
 })
 const chapters=Object.keys(readingUpdates).filter(k=>readingUpdates[k].includes(note))
 references.push({note,chapters,papers})
}
const drills=new Map(data.map(row=>[row[1],row]))
export const timingQuestions:Timing[]=references.map(context=>{
 const [id,,date,prompt,right,wrong,why]=drills.get(context.note.title)??[]
 // 자료가 바뀌면 종전 기준으로 만든 문제를 그대로 내지 않는다. 누락은 빌드에서도 검사한다.
 if(date!==context.note.date)return undefined
 return {...context,id,prompt,right,wrong,why}
}).filter((v):v is Timing=>!!v)
// 자료실의 판례·법령 93건은 같은 사건의 결론과 조건을 가려보는 별도 문항이다.
// 자료를 재배열해도 사건번호·조문과 날짜가 둘 다 맞을 때만 연습과 연결된다.
const referenceNotes=new Map<string,Note>()
export const referenceNote=(id:string)=>referenceNotes.get(id)
for(const [id,key,date,parts,prompt,right,wrong,why] of cards){
 const row=referenceMaterials.find(r=>r.id===key&&r.on===date)
 if(!row)continue
 const ends=row.badge==='2026년 한정'
 const note:Note={
  title:row.title,date:ends?'2026-12-31':date||reviewDate,event:ends?'유효기간 말일':row.event,
  scope:row.note,change:[row.summary,row.caution].filter(Boolean).join(' '),
  sources:[[row.kind==='판례'?'대법원 '+row.citation:row.citation,row.url]]
 }
 referenceNotes.set(key,note)
 timingQuestions.push({note,id,prompt,right,wrong,why,chapters:parts.split(' '),papers:[]})
}
const lookup=new Map(timingQuestions.map(q=>[q.note,q.id]))
export const timingFor=(note:Note)=>lookup.get(note)

export function trackTiming(track:string){
 const owns=(key:string)=>!!key&&courseContents[track]?.includes(key[0])
 return timingQuestions.flatMap(q=>{
  const papers=q.papers.filter(k=>owns(worked[k]?.[0]))
  const chapters=q.chapters.filter(owns)
  // 같은 쟁점의 기출만 연결되어 있는 과정은 그 문제의 원래 단원으로 돌아간다.
  if(!chapters.length)for(const key of papers)if(!chapters.includes(worked[key][0]))chapters.push(worked[key][0])
  return chapters.length?[{...q,chapters,papers}]:[]
 })
}

export const planned=(q:Timing)=>q.note.date>reviewDate
export const spokenDate=(date:string)=>date.replace(/^(\d+)-(\d+)-(\d+)$/,(_,y,m,d)=>y+'년 '+Number(m)+'월 '+Number(d)+'일')
