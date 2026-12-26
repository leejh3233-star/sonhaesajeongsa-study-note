import {allBlanks,blankId,findBlank,type FactBlank} from './factBlanks'
import {readStored,writeStored,isString} from '../persist'

export type RoundEntry={key:string;answer:string;order:string}
export type FactRound={items:RoundEntry[];at:number;picks:number[]}

export function newFactRound(blanks:FactBlank[],shuffle:<T>(a:T[])=>T[]):FactRound{
 return {items:blanks.map(b=>({key:b.itemKey,answer:b.answer,order:shuffle([0,1,2,3]).join('')})),at:0,picks:[]}
}

// 보기와 채점 기준은 앱에서 다시 읽는다. 기기에 저장하는 것은 문제 구분, 순서, 고른 위치뿐이다.
export function validFactRound(data:unknown,allowed:Set<string>):data is FactRound{
 if(!data||typeof data!=='object')return false
 const {items,at,picks}=data as FactRound
 if(!Array.isArray(items)||!items.length||items.length>allBlanks.length||!Number.isInteger(at)||at<0||at>items.length)return false
 if(!Array.isArray(picks)||picks.length>items.length||picks.length<at||picks.length>at+1||
     !picks.every(n=>Number.isInteger(n)&&n>=0&&n<=3))return false
 const used=new Set<string>()
 return items.every(row=>{
  if(!row||typeof row.key!=='string'||!allowed.has(row.key)||typeof row.answer!=='string'||
    typeof row.order!=='string'||row.order.split('').sort().join('')!=='0123')return false
  const blank=findBlank(row.key,row.answer)
  if(!blank||used.has(blankId(blank)))return false
  used.add(blankId(blank))
  return true
 })
}
export function orderedBlank(row:RoundEntry):FactBlank{
 const b=findBlank(row.key,row.answer)!
 return {...b,options:row.order.split('').map(n=>b.options[Number(n)])}
}
export function wrongBlanks({items,picks}:FactRound){
 return items.slice(0,picks.length).map(orderedBlank).filter((b,i)=>b.options[picks[i]]!==b.answer)
}
export function pickBlank(run:FactRound,n:number):FactRound{
 if(run.at>=run.items.length||run.picks.length!==run.at||!Number.isInteger(n)||n<0||n>3)return run
 return {...run,picks:[...run.picks,n]}
}
export function nextBlank(run:FactRound):FactRound{
 return run.picks.length===run.at+1?{...run,at:run.at+1}:run
}
const variants=(key:string)=>allBlanks.filter(b=>b.itemKey===key)
export function rememberVariant(key:string,answer:string){
 if(variants(key).length>1&&findBlank(key,answer))writeStored('game:variant:'+key,answer)
}
export function selectVariant(key:string,missed=false){
 const stored=missed&&findBlank(key,readStored('game:variant:'+key,'',isString))
 const choices=variants(key)
 return stored||choices[Math.floor(Math.random()*choices.length)]!
}
