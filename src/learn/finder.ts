import {TRACK} from '../course'
import {normalizeWord} from '../lib/plain'
import {EXAM_QUESTIONS} from '../lib/questions'
import {savedCopy,regions} from '../lib/paperReader'
import {searchableLines} from '../lib/readPaper'
import {courseContents,units,unitIds,worked} from './library'
import {unitWords} from './scopedTerms'
import {notes} from './outline'
import {chapterOpening} from './lessonGuide'
import {questionById} from './paperIndex'
import {demands} from './demands'

type Field={kind:string;text:string;key:string}
const field=(kind:string,text:string):Field=>({kind,text,key:normalizeWord(text)})
const section=(kind:string,texts:string[])=>texts.filter(Boolean).map(text=>field(kind,text))
export type Reason={where:string;excerpt:string}
function reason(fields:Field[],query:string):Reason|undefined{
 for(const {key,text,kind} of fields){
  const index=key.indexOf(query)
  if(index<0)continue
  const clean=text.replace(/\s+/g,' ').trim()
  if(clean.length<=88)return {where:kind,excerpt:clean}
  let begin=0,end=0
  for(const m of clean.matchAll(/[^\s·ㆍ]/gu)){
   if(begin++===index){end=m.index||0;break}
  }
  const start=Math.max(0,end-24)
  return {where:kind,excerpt:(start?'…':'')+clean.slice(start,start+88)+(start+88<clean.length?'…':'')}
 }
}
function unitIndex(){
 return courseContents[TRACK].flatMap(unitIds).map(id=>{
  const u=units[id],{chapter,scene,approach}=chapterOpening(id)
  const fields=[field('단원',u.title),field('장 제목',chapter.title),field('과목',u.subject),
   ...section('도입',[u.hook,scene,approach]),...section('본문',u.steps.flatMap(a=>[a.label,a.body])),
   ...section('주제',notes[id].map(s=>s.title)),...section('기억할 한 줄',[u.recall]),
   ...section('예제',[u.question,u.answer,u.why,u.whyBlank])]
  const words=unitWords[id].map(item=>({item,name:normalizeWord(item[0]),meaning:normalizeWord(item[1])}))
  return {id,fields,words}
 })
}
let lessons:ReturnType<typeof unitIndex>|undefined
export function searchUnits(query:string){
 if(!query)return []
 lessons??=unitIndex()
 return lessons.flatMap(({id,fields,words})=>{
  const matches=words.filter(w=>w.name.includes(query)||w.meaning.includes(query))
  const hit=matches.length?undefined:reason(fields,query)
  if(!matches.length&&!hit)return []
  const rank=Math.min(3,...matches.map(({name})=>name===query?0:name.startsWith(query)?1:name.includes(query)?2:3))
  return [{id,rank,items:matches.map(w=>w.item),hit}]
 }).sort((a,b)=>a.rank-b.rank)
}
function papers(){
 const typed=new Map(EXAM_QUESTIONS.map(q=>[q.id,q]))
 return Array.from(questionById.values()).sort((a,b)=>b.round-a.round||a.number-b.number).map(q=>{
  const row=worked[q.id],unit=units[row[0]],recent=typed.get(q.id)
  const list=[...section('회차와 번호',['제'+q.round+'회 '+q.subject+' '+q.number+'번',q.year+'년 '+q.subject,q.round+'회 '+q.number+'번']),
   ...section('기출 주제',[q.topic,row[1],row[8],q.group,q.skill]),
   ...section('문제 본문',recent?[recent.stem,recent.passage,...recent.choices]:[]),
   ...section('물음',(demands[q.id]||[]).map(r=>r[2])),
   ...section('관련 이론',[unit.title]),...section('공부노트 풀이',[row[2],row[3],row[5],row[7],row[10]])]
  return {q,list}
 })
}
let questions:ReturnType<typeof papers>|undefined
const cached=new Map<string,Field>()
const done=new Set<string>()
export function findPapers(query:string,includeSaved:boolean){
 if(!query)return []
 questions??=papers()
 return questions.flatMap(({q,list})=>{
   const article=includeSaved?cached.get(q.id):undefined
   const hit=reason(list,query)||(article&&reason([article],query))
   return hit?[{q,hit}]:[]
 })
}
export type SearchStatus={available:number;found:number;skipped:number;failed:number;total:number;read:number}
export async function scanSaved(signal:AbortSignal,notify:(s:SearchStatus)=>void){
 const grouped=new Map<string,Map<number,string>>()
 const stage=TRACK==='공통'?1:2
 for(const q of questionById.values()){
  const k=[stage,q.subject,q.year].join('-')
  if(!grouped.has(k))grouped.set(k,new Map())
  grouped.get(k)!.set(q.number,q.id)
 }
 const status={available:0,found:0,skipped:0,failed:0,total:grouped.size,read:0}
 const progress=()=>{status.found=cached.size;if(!signal.aborted)notify({...status})}
 progress()
 for(const [name,ids] of grouped){
  if(signal.aborted)return
  let doc
  try{
   if(!done.has(name)){
    const sheet=regions[name]
    doc=await savedCopy(sheet)
    if(!doc){status.skipped++;continue}
    for(const [n,id]of ids){
     if(signal.aborted)return
     if(cached.has(id))continue
     const text=await searchableLines(doc,sheet.items[n-1])
     if(text)cached.set(id,field('저장한 시험지',text))
    }
    done.add(name)
   }
   status.available++
  }catch{status.failed++}
  finally{
   if(doc)await doc.destroy().catch(()=>{})
   status.read++
   progress()
  }
 }
}
