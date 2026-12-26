import {worked} from './library'
import {chapterAt,table} from './outline'
import {recent} from './scoring'
import {studyOnly} from './coverage'
import data from './twins.json'
import cues from './twinCues.json'
import type papers from '../papers.json'

export type Example=[source:string,question:string,answer:string,reason:string]
export type Twin=[title:string,bridge:string,cases:[Example,Example]]
function isTwin(x:unknown):x is Twin{
 const label=(v:unknown)=>typeof v==='string'&&v.trim().length>0
 return Array.isArray(x)&&x.length===3&&label(x[0])&&label(x[1])&&Array.isArray(x[2])&&x[2].length===2&&
  x[2].every((row:unknown)=>Array.isArray(row)&&row.length===4&&row.every(label))
}
export const twins:Record<string,Twin>=Object.create(null)
export const twinCues:Record<string,string[]>=cues
for(const [first,entry] of Object.entries(data))if(isTwin(entry))twins[first]=entry
export const twinKey=(first:string)=>'book:twin:'+first
export const twinMark=(first:string)=>'mk-twin-'+first
// 세 비트는 문제 순서와 두 문제 각각의 보기 순서다. 저장하는 선택은 화면 위치가 아닌 사례 번호.
export type TwinRun={seed:number;turn:number;picks:number[]}
export function startPair():TwinRun{return {seed:Math.floor(Math.random()*8),turn:0,picks:[]}}
export function validPair(data:unknown):data is TwinRun{
 if(!data||typeof data!=='object'||Object.keys(data).length!==3)return false
 const {seed,turn,picks}=data as TwinRun
 return Number.isInteger(seed)&&seed>=0&&seed<=7&&(turn===0||turn===1)&&Array.isArray(picks)&&picks.length<=2&&picks.length>=turn&&picks.every(v=>v===0||v===1)
}
export const correctSide=(seed:number,turn:number)=>(seed&1)^turn
export const orderFor=(run:TwinRun)=>(run.seed&(2<<run.turn))?[1,0]:[0,1]
export const wins=(run:TwinRun)=>run.picks.filter((v,t)=>v===correctSide(run.seed,t)).length
export function chooseSide(run:TwinRun,side:number){
 if(run.picks.length!==run.turn||!(side===0||side===1))return run
 return {...run,picks:[...run.picks,side]}
}

type Item=typeof papers[number]
export type ChapterData={first:string;years:Set<number>;hits:number;questions:Item[];score:number;excluded:number}
// 장별 분모는 회차. 문항마다 대표 단원 한 곳만 집계하며 1차의 채점 제외 표시는 따로 센다.
export function chapterCounts(part:string,source:Iterable<Item>){
 const rows:Record<string,ChapterData>=Object.create(null)
 for(const chapter of table[part]){
  const first=chapter.ids[0]
  rows[first]={first,years:new Set<number>(),hits:0,questions:[],score:0,excluded:0}
 }
 for(const q of source){
  const row=worked[q.id],unit=row?.[0]
  if(!unit||unit[0]!==part)continue
  const item=rows[chapterAt[unit].ids[0]]
  if(studyOnly(q))item.excluded++
  item.questions.push(q)
  item.score+=q.points
  item.years.add(q.round)
 }
 for(const item of Object.values(rows)){
  item.hits=recent.filter(r=>item.years.has(r)).length
  item.questions.sort((a,b)=>b.round-a.round||a.number-b.number)
 }
 return rows
}
export function byFrequency(a:ChapterData,b:ChapterData){
 return b.years.size-a.years.size||b.hits-a.hits||b.questions.length-a.questions.length||chapterAt[a.first].index-chapterAt[b.first].index
}
