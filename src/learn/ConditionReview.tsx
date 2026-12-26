import {useEffect,useRef,useState,type ComponentType} from 'react'
import {TRACK} from '../course'
import {conditionId,conditionSizes,conditionUnit,type ConditionId} from './conditionMarks'
import {RetryContext,useMissed} from './useConditions'
import {courseContents,units} from './library'
import {useReader} from './nav'
import {silence} from './Voice'
import './conditionReview.css'

const groups=Object.keys(conditionSizes).filter(conditionId).filter(id=>courseContents[TRACK].includes(id[0]))
const labels:Record<ConditionId,string>={
 B8:'보고서를 받는 곳',V4:'내 차 손해',V6:'운송 요금과 부가세',A8:'도급과 장비 대여',
 S37:'선원의 청구',S39:'법률 비용',F21:'이웃으로 번진 불',W5c:'놀이시설 보험 갱신일'
}

export function ReviewLink(){
 const missed=useMissed(groups)
 const {go}=useReader()
 if(!missed.length)return null
 return <button type="button" className="sn-missed" onClick={()=>go('retry')}>
  <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
   <path d="M4 3v6h6M4 9a8.5 8.5 0 1 1 0 6"/><path d="M9 12l2 2 4-4"/>
  </svg>
  <span>틀린 조건 다시 풀기 <b>{missed.length}개</b><small>{labels[missed[0].id]}부터</small></span>
  <span aria-hidden="true">›</span>
 </button>
}

// 복습 도중 다시 맞혀도 그 자리에서 이유를 읽는다. 다음 질문은 직접 넘어간다.
// 풀이와 답안은 방문 기록에 넣지 않고, 본문을 이어 볼 위치도 그대로 둔다.
export function ConditionReview(){
 const missed=useMissed(groups)
 const {go,back}=useReader()
 const [item,set]=useState(()=>missed[0])
 const [Round,load]=useState<ComponentType<{id:ConditionId}>>()
 const [attempt,retry]=useState(0)
 const [failed,fail]=useState(false)
 const [turn,move]=useState(0)
 const [answered,remember]=useState(false)
 const top=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  let active=true
  import('./Revisit').then(m=>{if(active)load(()=>m.Revisit)},()=>{if(active)fail(true)})
  return ()=>{active=false}
 },[attempt])
 useEffect(()=>{
  if(!turn)return
  top.current?.focus({preventScroll:true})
  top.current?.scrollIntoView({block:'start',behavior:'instant'})
 },[turn])
 if(!item)return <section className="sn-panel"><h2>다시 풀 조건을 모두 맞혔어요.</h2>
   <button type="button" className="sn-primary" onClick={back}>보던 곳으로</button></section>
 const {id,i}=item
 const chapter=conditionUnit(id)
 const index=missed.findIndex(row=>row.id===id&&row.i===i)
 const next=missed[index+1]??missed[0]
 const same=!!next&&next.id===id&&next.i===i
 function advance(){
  silence()
  remember(false)
  set(next)
  move(n=>n+1)
 }
 return <div className="sn-return" tabIndex={-1} ref={top}>
  <div className="sn-meta">{units[chapter].subject} · 조건 복습</div>
  <h2>{labels[id]}</h2>
  <div className="sn-small" role="status">{!missed.length?'헷갈렸던 조건을 모두 맞혔어요.':index<0?'맞혔어요. 남은 조건 '+missed.length+'개':'다시 풀 조건 '+missed.length+'개가 남았어요.'}</div>
  <section className="sn-vis" data-retry={id} data-index={i}>
   {Round?<RetryContext.Provider value={{index:i,answered:()=>remember(true)}}><Round key={turn} id={id}/></RetryContext.Provider>:
    failed?<button type="button" className="sn-link" onClick={()=>{fail(false);retry(n=>n+1)}}>그림을 열지 못했어요. 다시 불러오기</button>:
    <p role="status">그림 연습을 준비하고 있어요.</p>}
  </section>
  {same&&!answered?null:next?<button type="button" className="sn-primary sn-full" onClick={advance}>{same?'가리고 한 번 더':(index<0?'다음 조건':'다른 조건 먼저 풀기')+'　→'}</button>:
   <button type="button" className="sn-primary sn-full" onClick={back}>복습 완료 · 보던 곳으로</button>}
  <button type="button" className="sn-entry" onClick={()=>go('read:'+chapter)}>
   <span><b>이론 다시 보기</b><small>{units[chapter].title}</small></span><i>›</i>
  </button>
 </div>
}
