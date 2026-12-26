import {prefix} from '../course'
import {readStored,writeStored} from '../persist'
export type Mark='know'|'learning'|'unknown'
type Review={due:number; step:number; last:number; lapses:number}
type Book=Record<string,Review>
const DAY=86400000
export const kday=(now=Date.now())=>Math.floor((now+32400000)/DAY)
const intervals=[1,3,7,14,30,60]
export const book=()=>readStored<Book>('review',{},(v):v is Book=>!!v&&typeof v==='object'&&!Array.isArray(v))
export function update(previous:Review|undefined,mark:Mark,now:number):Review{
 const day=kday(now),lapses=previous?.lapses??0
 if(mark==='unknown')return {step:0,due:day,last:day,lapses:lapses+1}
 if(mark==='learning')return {step:0,due:day+1,last:day,lapses}
 // 당일 반복·미리 풀기로 간격이 부풀지 않도록 유지한다.
 if(previous&&previous.step>0&&previous.due>day)return {...previous,last:day}
 const step=Math.min(intervals.length,(previous?.step??0)+1)
 return {step,last:day,due:day+intervals[step-1]!,lapses}
}
export function schedule(key:string,mark:Mark|'unstudied'){
 const all=book()
 if(mark==='unstudied')delete all[key]
 else all[key]=update(all[key],mark,Date.now())
 writeStored('review',all)
}
export function resetBook(){
 writeStored('review',{});writeStored('recall:run',null);writeStored('book:pocket',null)
 writeStored('game:slow-round',null);writeStored('game:review-round',null)
 try{
   for(const k of Object.keys(window.localStorage)){
     if(k.startsWith(prefix+'book:recap:')||k.startsWith(prefix+'book:twin:')||k.startsWith(prefix+'game:variant:'))writeStored(k.slice(prefix.length),null)
   }
 }catch{}
}
