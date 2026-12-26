import {useState,useSyncExternalStore} from 'react'
import {kday} from '../lib/review'
import {dueFor,dueLabel,isoDay,setDue} from './reviewQueue'
import './notebook.css'

function subscribe(refresh:()=>void){
 window.addEventListener('storage',refresh)
 window.addEventListener('study-record-change',refresh)
 return ()=>{
  window.removeEventListener('storage',refresh)
  window.removeEventListener('study-record-change',refresh)
 }
}
export function NextReview({id,onDate}:{id:string;onDate?:()=>void}){
 const now=kday(),day=useSyncExternalStore(subscribe,()=>dueFor(id)?.day||0)
 const [status,say]=useState('')
 const [custom,pick]=useState('')
 function save(next:number){
  if(next!==0&&(!Number.isInteger(next)||next<now||next>100000)){
   say('오늘 이후의 날짜를 골라 주세요.');return
  }
  if(!setDue(id,next)){say('저장하지 못했어요. 브라우저의 저장 공간을 확인해 주세요.');return}
  pick('');say(next?'복습 날짜를 저장했어요.':'지정한 날짜를 지웠어요. 풀이 기록은 남아 있어요.')
  onDate?.()
 }
 return <details className="nr-when" data-next-review={id}>
  <summary>{day?'복습 예정 · '+dueLabel(day,now):'다시 풀 날짜 정하기'}</summary>
  <div className="nr-buttons">
   {['오늘','내일','3일 뒤','7일 뒤'].map((name,i)=>{
    const target=now+[0,1,3,7][i]
    return <button type="button" key={name} aria-pressed={day===target} onClick={()=>save(target)}>{name}</button>
   })}
  </div>
  <label>다른 날 선택<input type="date" value={custom} min={isoDay(now)} max={isoDay(100000)} onChange={e=>pick(e.currentTarget.value)}/></label>
  <div className="nr-buttons">
   <button type="button" disabled={!custom} onClick={()=>save(Date.parse(custom+'T00:00:00Z')/86400000)}>날짜 저장</button>
   {day>0&&<button type="button" onClick={()=>save(0)}>일정 지우기</button>}
  </div>
  {status&&<p role="status">{status}</p>}
  <small>한국 날짜 기준 · ‘오늘’의 복습 노트에서 다시 열 수 있어요. 복습 후 날짜를 옮기거나 지워 주세요.</small>
 </details>
}
