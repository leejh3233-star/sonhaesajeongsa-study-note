import first from '../firstIndex.json'
import second from '../papers.json'
import {contents,units,courseContents,unitIds,worked} from './library'
import {firstAnswerKey} from '../lib/answerKeys'
import {firstLesson,secondLesson} from '../lib/basicLessons'
import {demands} from './demands'
import {answerSteps} from './answerParts'
import {table} from './outline'
import {reviewInfo} from './lessonGuide'
import {ALL_TERMS} from '../lib/catalog'
import {relatedMath} from './maths'

export const firstCount=first.reduce((n,row)=>n+row.count,0)
export const rounds=[...new Set(first.map(p=>p.round))].sort((a,b)=>b-a)
export const roundRange='제'+rounds.at(-1)+'~'+rounds[0]+'회'
function measure(){
 const labels=new Map(Object.keys(contents).map(code=>[contents[code][0],code]))
 const list=Object.entries(courseContents).flatMap(([track,parts])=>parts.map(part=>{
  const ids=unitIds(part).filter(id=>units[id]?.steps.every(s=>s.body))
  const subject=contents[part][0]
  return {track,subject,part,count:ids.length,chapters:table[part].length,cards:ALL_TERMS.filter(t=>t.subject===subject).length,
   math:ids.filter(id=>relatedMath(id)).length,questions:0,lessons:0,graded:0,splits:0,model:0,sources:0,limited:0}
 }))
 const classified=Object.fromEntries(list.map(r=>[r.part,r]))
 let graded=0,multiple=0,accepted=0,practice=0,unknown=0,complete=0,answerCount=0,items=0
 for(const p of first){
  const r=classified[labels.get(p.subject)!]
  for(let n=1;n<=p.count;n++){
   const id=[p.round,p.subject,n].join('-')
   r.questions++
   const key=firstAnswerKey(p.round,p.subject,n)
   if(key.kind==='graded'){
    r.graded++;graded++
    if(key.answers.length>1)multiple++
   }else if(key.kind==='accepted')accepted++
   else if(key.kind==='practice')practice++
   else unknown++
   const note=firstLesson(id)?.note
   if(note?.[0]?.trim()&&note[1]?.trim()){r.lessons++;complete++}
   if(worked[id]){
    const info=reviewInfo(worked[id][0],id)
    if(!info.missing)r.sources++
    if(info.limited)r.limited++
   }
  }
 }
 for(const p of second){
  const r=classified[labels.get(p.subject)!]
  const id=p.id,data=worked[id],note=secondLesson(p)?.note
  r.questions++
  if(note?.[0]?.trim()&&note[1]?.trim()){r.lessons++;answerCount++}
  if(!data)continue
  const subs=demands[id]?.length||0
  r.splits+=subs;items+=subs
  if(subs&&answerSteps[id]?.length===subs&&data[6]&&data[7]&&data[11])r.model++
  const info=reviewInfo(data[0],id)
  if(!info.missing)r.sources++
  if(info.limited)r.limited++
 }
 return {list,graded,multiple,accepted,practice,unknown,complete,answerCount,items,secondCount:second.length,
  totalUnits:list.reduce((n,r)=>n+r.count,0),totalQuestions:firstCount+second.length,
  commonCards:ALL_TERMS.filter(t=>t.subject==='공통').length}
}
let memo:ReturnType<typeof measure>|undefined
export function coverage(){return memo??=measure()}
