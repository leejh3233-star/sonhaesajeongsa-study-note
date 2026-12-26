import {Fragment,useLayoutEffect,useRef,useState,type ReactNode} from 'react'
import {Choose,Explain} from './LabTools'
import {ReadButton,silence} from './Voice'
import {conditionSizes,resumeCondition,type ConditionId} from './conditionMarks'
import {useConditions} from './useConditions'
import './casePictures.css'

export type MarkCase=(correct:boolean)=>void

/** 같은 단원의 기출 조건들을 비교한다. 번호만 저장하고 다시 열면 정답과 힌트를 가린다. */
export function CaseRound({unit,title,kind,label,list,children,initial=0}:{
 unit:ConditionId;title:string;kind:string;label?:string;list?:string[];initial?:number
 children:(i:number,mark:MarkCase)=>ReactNode
}){
 const {done,again,marks,note,retryIndex}=useConditions(unit)
 const size=conditionSizes[unit]
 const [open,show]=useState(retryIndex!==null)
 const [i,choose]=useState(retryIndex??initial)
 const [attempt,retry]=useState(0)
 const top=useRef<HTMLDivElement>(null)
 function move(n:number){
  silence()
  choose(n)
  retry(v=>v+1)
  requestAnimationFrame(()=>{
   top.current?.focus({preventScroll:true})
   top.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 return <details open={retryIndex===null?undefined:open} className={'sn-allowance sn-case-round '+kind} onToggle={e=>{
  // React의 toggle 이벤트는 안쪽 근거 목록에서 이곳까지 전달된다.
  if(e.target!==e.currentTarget)return
  const expanded=e.currentTarget.open
  if(expanded&&!open)choose(retryIndex??(marks&&done<size?resumeCondition(marks):initial))
  if(!expanded)silence()
  show(expanded)
 }}>
  <summary>{title}<small>맞힌 조건 {done} / {size}{again?' · 다시 '+again:''}</small></summary>
  {open&&<div ref={top} tabIndex={-1} className="sn-case-top">
   {retryIndex===null&&list&&<Choose label={label||title} list={list} at={i} set={move}/>}
   <Fragment key={i+'-'+attempt}>{children(i,right=>note(i,right))}</Fragment>
   {retryIndex===null&&marks[i]&&marks[i]!=='0'&&<div className="sn-casesteps">
    <button type="button" onClick={()=>move(i)}>가리고 다시 풀기</button>
    {size>1&&<button type="button" onClick={()=>move((i+1)%size)}>{i===size-1?'첫 사례로':'다음 사례 ›'}</button>}
    {!!again&&size>1&&<button type="button" onClick={()=>move(marks.indexOf('2'))}>틀린 조건 다시 풀기 · {again}개</button>}
   </div>}
  </div>}
 </details>
}

export function Pick({prompt,given,choices,right,reasons,children,mark,label,listen='문제 듣기'}:{
 prompt:string;given:string;choices:string[];right:number;reasons:string[];children:ReactNode;mark:MarkCase;label?:string;listen?:string
}){
 const [answer,pick]=useState(-1)
 const top=useRef<HTMLDivElement>(null)
 useLayoutEffect(()=>{if(answer>=0)top.current?.scrollIntoView({block:'start',behavior:'instant'})},[answer])
 return <>
  <ReadButton title={listen} text={[given,prompt,...choices].join(' ')}/>
  <div className="sn-machine-test" ref={top} data-result={answer<0?undefined:answer===right?'right':'wrong'}>
   <p>{prompt}</p>
   <Choose label={label||prompt} at={answer} set={n=>{pick(n);mark(n===right)}} list={choices}/>
   {answer>=0&&<Explain title={(right===answer?'맞아요. ':'틀렸어요. ')+'정답 '+choices[right]} result={reasons[answer]}/>}
  </div>
  {answer>=0&&children}
 </>
}
