import {courseContents,units,worked} from './library'
import {summarizeIssues} from './scoring'
import oral from './recite.json'
import type {Mark} from '../lib/review'

type Point={
 key:string
 chapter:string
 title:string
 prompt:string
 answer:string
 hint:string
 anchor:string
 ids:string[]
 years:number[]
 recent:number
 top:boolean
 issue:boolean
 local:boolean
}
export const pocketKey=(key:string)=>'mk-say-'+key
export const runKey='book:pocket'
export type PocketPoint=Point
export type Run={keys:string[];marks:Mark[];revealed:boolean}
export type SourceRow=Pick<Point,'anchor'|'ids'|'years'|'recent'|'top'>
export type PracticeScope='star'|'focus'|'frequent'|'due'|'weak'|'chapter'|'new'
type Reviews=Record<string,{due:number;step:number;last:number;lapses:number}>
export function plainAnswer(s:string){return s.replace(/[\[\]]/g,'')}
export function highlights(s:string){return [...s.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1])}
export function isRun(data:unknown,track:string):data is Run{
 return checkRun(data,track,5)
}
export function checkRun(data:unknown,track:string,max:number):data is Run{
 if(!Object.hasOwn(courseContents,track))return false
 const d=data as Run
 if(!d||typeof d!=='object'||Object.keys(d).length!==3||typeof d.revealed!=='boolean')return false
 if(!Array.isArray(d.keys)||!Array.isArray(d.marks)||!d.keys.length||d.keys.length>max||d.keys.length<d.marks.length||new Set(d.keys).size!==d.keys.length)return false
 if(d.revealed&&d.keys.length===d.marks.length)return false
 return d.keys.every(k=>typeof k==='string'&&Object.hasOwn(allPoints,k)&&courseContents[track].includes(allPoints[k].chapter[0]))&&
  d.marks.every(m=>m==='know'||m==='learning'||m==='unknown')
}
// 문제마다 대표 쟁점 한 가지를 센다. 쟁점 통계와 단원 통계는 서로 더하지 않는다.
const allPoints:Record<string,Point>=Object.create(null)
type Item={id:string;round:number;number:number;chapter:string;topic:string;points:number}
const rowsByPart=new Map<string,Item[]>()
for(const [id,row]of Object.entries(worked)){
 const chapter=row[0],part=chapter[0]
 if(!rowsByPart.has(part))rowsByPart.set(part,[])
 const fields=id.split('-')
 const round=Number(fields.length===3?fields[0]:fields.at(-2))
 rowsByPart.get(part)!.push({id,round,number:Number(fields.at(-1)),chapter,topic:row[8],points:0})
}
export const reciteData:Record<string,string[]>=oral
const byTag=new Map(Object.entries(reciteData).map(([key,[title]])=>[key[1]+'|'+title,key]))
export const pointFor=(part:string,tag:string)=>byTag.get(part+'|'+tag)
export const promptFor=(key:string)=>Object.hasOwn(allPoints,key)?allPoints[key]:undefined
export const pointsFor=(track:string)=>Object.values(allPoints).filter(p=>courseContents[track].includes(p.chapter[0]))
for(const [part,items]of rowsByPart){
 for(const issue of [true,false]){
  const grouped=summarizeIssues(items,q=>issue?q.topic:q.chapter,new Set())
  const max=Math.max(2,...grouped.map(s=>s.years.size))
  for(const stat of grouped){
   const {tag,ordered,years,hits,top}=stat
   const ids=ordered.map(r=>r.id)
   const common={ids,years:[...years].sort((a,b)=>a-b),recent:hits,top,issue,local:issue&&years.size===max}
   if(issue){
    const key=pointFor(part,tag)
    if(!key)continue
    const [title,anchor,prompt,answer,hint]=reciteData[key]
    allPoints[key]={...common,key,chapter:worked[anchor][0],title,prompt,answer,hint,anchor}
   }else{
    const chapter=tag,unit=units[tag]
    allPoints[tag]={...common,key:tag,chapter,title:unit.title,prompt:unit.question,answer:unit.answer,hint:unit.recall,anchor:ids[0]}
   }
  }
 }
}
export function paperPoint(id:string){
 const row=worked[id]
 return row&&(pointFor(row[0][0],row[8])||row[0])
}
export function weightedPoints(track:string,reviews:Reviews,today:number,missed:Set<string>){
 const topics=pointsFor(track)
 const wrong=new Map<string,string>()
 for(const paper of missed){
  const key=paperPoint(paper)
  if(key&&!wrong.has(key))wrong.set(key,paper)
 }
 return topics.map(p=>{
   const review=reviews[pocketKey(p.key)]
   const due=!!review&&review.due<=today
   const stuck=!!review&&review.step===0
   const part=p.chapter[0]
   const weak=wrong.get(p.key)
   // 같은 문항이 오늘 이미 해결됐으면 다음 복습일까지 우선순위를 낮춘다.
   const marked=!!weak&&(!review||due)
   const local=p.local
   const fresh=!review
   const priority=due&&stuck?0:marked?1:due?2:fresh?3:4
   const order=p.issue?(p.top?0:local?1:p.years.length>=3?3:4):p.top?2:5
   return {p,part,review,due,stuck,weak,marked,local,fresh,priority,order}
 }).sort((a,b)=>a.priority-b.priority||
   ((a.priority===2||a.priority===4)?(a.review?.due??0)-(b.review?.due??0):0)||
   a.order-b.order||b.p.years.length-a.p.years.length||b.p.recent-a.p.recent||b.p.ids.length-a.p.ids.length||
   a.p.key.localeCompare(b.p.key,'en'))
}
export type RankedPoint=ReturnType<typeof weightedPoints>[number]
export function byScope(items:RankedPoint[],scope:PracticeScope,subject=''){
 return items.filter(x=>(!subject||subject===x.part)&&(
   scope==='focus'?x.p.issue&&x.p.top:scope==='frequent'?x.p.local:scope==='due'?x.due:scope==='weak'?x.stuck||!!x.weak:scope==='chapter'?!x.p.issue:scope==='new'?x.fresh:true
 ))
}
// 우선순위가 같은 쟁점은 과목을 교대로 고른다. 통계상 많이 묶이는 한 과목의 독점을 피한다.
export function plan(items:RankedPoint[],n:number):Run{
 const keys:string[]=[],used=new Set<string>()
 const left=[...items]
 while(keys.length<Math.min(5,n)&&left.length){
  const head=left[0]
  const different=left.findIndex(x=>!used.has(x.part)&&x.priority===head.priority&&(x.order<=head.order+2||head.priority<=2))
  if(different<0)used.clear()
  const [picked]=left.splice(Math.max(0,different),1)
  keys.push(picked.p.key)
  used.add(picked.part)
 }
 return {keys,marks:[],revealed:false}
}
export function estimate(keys:string[]){
 const seconds=keys.map(key=>{
   const p=allPoints[key]
   return Math.ceil((p.prompt.length+plainAnswer(p.answer).length)/5)+21
 })
 return Math.max(1,Math.round(seconds.reduce((s,n)=>s+n,0)/60))
}
