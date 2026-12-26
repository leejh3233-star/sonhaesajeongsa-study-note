import {useMemo} from 'react'
import {ReadButton,silence} from './Voice'

export type PinAttempt={turn:number;order:number[];picks:number[]}
export function newPins(length:number):PinAttempt{
 const order=Array.from({length},(_,i)=>i)
 for(let i=length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  const t=order[i]
  order[i]=order[j]
  order[j]=t
 }
 return {turn:0,order,picks:[]}
}
export function IdentifyPin({labels,round,change}:{labels:string[];round:PinAttempt;change:(r:PinAttempt|null)=>void}){
 const {turn,order,picks}=round
 const target=order[turn],pick=picks[turn]
 const choices=useMemo(()=>newPins(labels.length).order,[labels,turn,order])
 const answered=pick!=null,correct=pick===target
 const end=turn===order.length-1
 const again=picks.map((position,i)=>position===order[i]?'':(order[i]+1)+'번 '+labels[order[i]]).filter(Boolean)
 const prompt=(target+1)+'번이 가리키는 것은 무엇일까요?'
 const clue=(correct?'맞혔어요. ':answered?'고른 ‘'+labels[pick]+'’은 '+(pick+1)+'번에 있어요. ':'')+
   (target+1)+'번은 ‘'+labels[target]+'’입니다.'
 const next=()=>{silence();change({...round,turn:turn+1})}
 return <figcaption className="sn-pin-quiz" aria-live="polite">
  <strong>{turn+1} / {labels.length}　{prompt}</strong>
  {!answered?<div className="sn-pin-options">
   {choices.map(at=>{
    return <button type="button" key={at} data-at={at+1} onClick={()=>{silence();change({...round,picks:[...picks,at]})}}>{labels[at]}</button>
   })}
  </div>:<>
   <p>{clue}</p>
   {end&&<p>{again.length?'한 번 더 짚기 · '+again.join(', '):'모든 위치를 맞혔어요. 그림을 보며 한 문장으로 정리해 보세요.'}</p>}
  </>}
  <ReadButton title={answered?'정답 듣기':'질문 듣기'} key={answered?'explain':'question'} text={answered?clue:prompt}/>
  <div className="sn-sketch-tools">
   {answered&&<button type="button" className="sn-again" onClick={end?()=>{silence();change(newPins(labels.length))}:next}>{end?'한 번 더':'다음 번호 ›'}</button>}
   <button type="button" onClick={()=>{silence();change(null)}}>그림 설명으로</button>
  </div>
 </figcaption>
}
