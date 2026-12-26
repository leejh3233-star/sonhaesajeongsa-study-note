import {createContext,useContext,useSyncExternalStore} from 'react'
import {readStored,writeStored} from '../persist'
import {conditionKey,updateCondition,validConditions,type ConditionId} from './conditionMarks'

function status(id:ConditionId){
 return readStored(conditionKey(id),'',(v):v is string=>validConditions(id,v))
}
function subscribe(change:()=>void){
 window.addEventListener('study-record-change',change)
 window.addEventListener('storage',change)
 return ()=>{
  window.removeEventListener('study-record-change',change)
  window.removeEventListener('storage',change)
 }
}
export const RetryContext=createContext<{index:number;answered:()=>void}|null>(null)
export function useMissed(ids:readonly ConditionId[]){
 const values=useSyncExternalStore(subscribe,()=>ids.map(status).join('|')).split('|')
 return ids.flatMap((id,k)=>[...values[k]].flatMap((mark,i)=>mark==='2'?[{id,i}]:[]))
}
export function useConditions(id:ConditionId){
 const retry=useContext(RetryContext)
 const retryIndex=retry?.index??null
 const marks=useSyncExternalStore(subscribe,()=>status(id))
 function note(i:number,right:boolean){
  writeStored(conditionKey(id),updateCondition(id,status(id),i,right))
  retry?.answered()
 }
 return {marks,note,retryIndex,done:marks.split('1').length-1,again:marks.split('2').length-1}
}
