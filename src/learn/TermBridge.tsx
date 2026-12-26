import {useState} from 'react'
import {TRACK} from '../course'
import {wordStep,wordHint} from '../lib/wordSteps'
import {byId,plainMeaning} from '../lib/plain'
import {writeStored} from '../persist'
import {useReader} from './nav'
import {ReadButton,silence} from './Voice'
import {Changes} from './Changes'
import {FlowRow,UnitFigure,UnitSources} from './Flow'
import {units,courseContents} from './library'
import {linked} from './paperIndex'
import {StudySketch} from './StudySketch'
import {TermSources} from './TermSources'
import './factGuide.css'
import './wordSteps.css'

type Answer={id:string;picked?:string|null}
function clue(id:string){
 const term=byId.get(id)
 const row=wordStep(id)
 if(!term||!row)return
 const [unit,near,icons,start,point]=row
 return {id,name:term.term,meaning:plainMeaning(term),unit,near,icons:icons.split(' '),start,point}
}

// 고른 말도 그 뜻 자체가 틀린 것은 아니다. 두 말을 각각 어느 단서에 쓸지 표시한다.
export function WordContrast({id,picked}:Answer){
 const correct=clue(id)
 const miss=picked&&picked!==id&&clue(picked)
 if(!correct)return null
 return <div className="sn-word-reason" data-reason={id}>
   <strong>{miss?'두 답을 가르는 단서':'정답을 찾는 단서'}</strong>
   {miss&&<div className="sn-word-pick"><span>고른 말</span><b>{miss.name}</b><p>{miss.start} → {miss.point}</p></div>}
   <div><span>이 문제</span><b>{correct.name}</b><p>{correct.start} → {correct.point}</p></div>
 </div>
}

function Remember({id,picked}:Answer){
 const current=clue(id)!
 const other=clue(picked&&id!==picked&&byId.has(picked)?picked:current.near)!
 const {go}=useReader()
 const [mode,practice]=useState<null|{swap:boolean;pick?:string}>(null)
 const [step,showStep]=useState(0)
 const target=mode?.swap?other:current
 const unit=units[target.unit]
 const accessible=courseContents[TRACK].includes(unit.id[0])
 const papers=accessible?linked[unit.id]:undefined
 const hidden=mode!==null&&!mode.pick
 const chosen=mode?.pick
 const speech=hidden?wordHint(target.id)+'\n두 말 중 어느 쪽일까요?':
  [target.name,wordHint(target.id),target.meaning,(target===current?other:current).name,
   wordHint(target===current?other.id:current.id)].join('\n')
 const start=(swap:boolean)=>{silence();showStep(0);practice({swap})}
 const rows=[target.start,target.point,hidden?'어떤 용어일까요?':target.name]
 return <div className="sn-fact-flow" data-steps={id} data-word-target={target.id}>
  <StudySketch key={target.id+(hidden?'-quiz':'-read')} id={target.id} covered={hidden}/>
  <FlowRow label="두 단서에서 용어 찾기" rows={rows.map((title,i)=>({title,icon:target.icons[i],caption:''}))}/>
  {hidden?<div className="sn-word-pair">
    {[current,other].map(word=><button type="button" key={word.id} data-word-choice={word.id} onClick={()=>{silence();practice({...mode!,pick:word.id})}}>{word.name}</button>)}
   </div>:<div aria-live="polite">
    {chosen&&<b className="sn-said">{chosen===target.id?'맞혔어요.':'다시 볼게요.'} 이 단서의 답은 ‘{target.name}’입니다.</b>}
    <div className="sn-word-compare">
      <b>함께 구별할 말 · {target===current?other.name:current.name}</b>
      <p>{wordHint(target===current?other.id:current.id)}</p>
    </div>
    <button className="sn-cover" type="button" onClick={()=>start(mode?!mode.swap:Math.random()<.5)}>{mode?'반대쪽도 맞혀 보기':'답 가리고 두 말 중 고르기'}</button>
   </div>}
  <div className="sn-fact-tools">
   <ReadButton title={hidden?'단서만 듣기':'두 말의 차이 듣기'} text={speech}/>
   {mode&&<button type="button" className="sn-cover" onClick={()=>{silence();showStep(0);practice(null)}}>처음 설명 보기</button>}
  </div>
  {!hidden&&<>
    <TermSources key={target.id} id={target.id}/>
    {accessible?<div className="sn-word-links">
     <button type="button" className="sn-fact-deeper" onClick={()=>{silence();go('read:'+unit.id)}}>관련 이론 · {unit.title} ›</button>
     {!!papers?.length&&<button type="button" className="sn-fact-deeper" onClick={()=>{silence();writeStored('book:filter:'+unit.id,'all');go('examples:'+unit.id)}}>
      이 단원의 기출 {papers.length}문제 ›
     </button>}
    </div>:<details key={unit.id} className="sn-inplace">
      <summary>{unit.subject} · {unit.title}</summary>
      <UnitFigure unit={unit} index={step} select={showStep} compact/>
    </details>}
    <Changes id={unit.id}/>
    <UnitSources unit={unit}/>
  </>}
 </div>
}

export function TermBridge({id,picked}:Answer){
 const [show,expand]=useState(false)
 if(!wordStep(id))return null
 return <details className="sn-fact-bridge sn-quick sn-word-bridge" data-word-bridge={id} onToggle={e=>expand(e.currentTarget.open)}>
   <summary>그림으로 구별하고 듣기</summary>
   {show&&<Remember key={id+(picked||'')} id={id} picked={picked}/>}
 </details>
}
