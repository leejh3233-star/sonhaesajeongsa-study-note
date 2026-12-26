import {useState} from 'react'
import {factText,blankId} from '../lib/factBlanks'
import {cautionFor} from '../lib/examCautions'
import {ReadButton,silence} from './Voice'
import {FlowRow} from './Flow'
import {Changes} from './Changes'
import {units} from './library'
import {useReader} from './nav'
import {cardRows,sourceRows,whyPicked,type MemoryCard} from './factGuide'
import './factGuide.css'

type Attempt={itemKey:string;answer:string;picked?:string|null}
export function WhyChoice({itemKey,answer,picked}:Attempt){
 const why=picked&&whyPicked(itemKey,answer,picked)
 const asset=itemKey==='mk-asset1t'
 if(!why&&!asset)return null
 return <div className="sn-why-choice" data-fact-why={itemKey}>
  <strong>{asset?'왜 1조 원일까요?':'이 보기가 맞지 않는 이유'}</strong>
  {why&&<p>{factText(why)}</p>}
  {asset&&<p>{picked!=='1,000억원'?'1조 원은 10,000억 원이에요. ':''}‘이상’에는 딱 1조 원인 회사도 들어가요. 자산이 더 적을 때는 정해진 보험종목을 취급하는지 확인해요.</p>}
 </div>
}

type BridgeProps={fact:MemoryCard;answer?:string;picked?:string|null;onExpand?:()=>void}
type Row=ReturnType<typeof cardRows>[number]
function MemoryFlow({row,fact,picked}:{row:Row;fact:MemoryCard;picked?:string|null}){
 const {go}=useReader()
 const [hidden,hide]=useState(false)
 const {blank:{answer,sentence},labels,symbols,id}=row
 const reason=picked&&whyPicked(fact.key,answer,picked)
 const right=cautionFor(fact.key,answer)?.right
 const statement=factText(sentence.replace('(___)',answer))
 const spoken=[...labels,reason?'고른 보기를 다시 볼게요. '+reason:'',right&&right!==statement?right:statement].filter(Boolean).join('\n')
 const theory=units[id]
 return <div className="sn-fact-flow" data-flow-key={id}>
   <FlowRow label="세 칸으로 기억하기" rows={labels.map((title,i)=>({title:hidden&&i===2?'마지막은?':factText(title),icon:symbols[i],caption:''}))}/>
   <div className="sn-fact-tools">
     <button type="button" className="sn-cover" aria-pressed={hidden} onClick={()=>{silence();hide(!hidden)}}>{hidden?'말한 뒤 확인하기':'마지막 칸 가리고 말하기'}</button>
     <ReadButton title={hidden?'단서만 듣기':'흐름과 설명 듣기'} text={factText(hidden?labels.slice(0,2).join('\n')+'\n마지막에 들어갈 내용을 말해 보세요.':spoken)}/>
   </div>
   {hidden?<p className="sn-small">앞의 두 칸을 보고 마지막 내용을 소리 내어 말해 보세요. 조용한 곳에서는 속으로 떠올려도 좋아요.</p>:
   <button type="button" className="sn-fact-deeper" onClick={()=>{silence();go(theory?'read:'+id:'focus')}}>
     {theory?'관련 이론 · '+theory.title:'과목별 학습 전략'} <span aria-hidden="true">›</span>
   </button>}
   {theory&&!hidden&&<Changes id={id}/>}
 </div>
}

// 접기 전까지 그림과 음성 제어를 만들지 않는다. 자동 넘김은 펼친 카드에서 일시정지한다.
export function FactBridge({fact,answer,picked,onExpand}:BridgeProps){
 const [show,setShow]=useState(false)
 const rows=cardRows(fact.key,answer)
 if(!rows.length)return null
 return <details className="sn-fact-bridge sn-quick" data-fact={fact.key}
  onToggle={e=>{const isOpen=e.currentTarget.open;setShow(isOpen);if(isOpen)onExpand?.()}}>
  <summary>그림으로 짚고 듣기</summary>
  {show&&<>
   {rows.map(row=><MemoryFlow key={blankId(row.blank)} row={row} fact={fact} picked={picked}/>)}
   <details className="sn-source">
    <summary>근거 자료 열기</summary>
    <p className="sn-small">{fact.source}</p>
    {sourceRows(fact,answer).map(([title,url])=><a key={url} href={url} target="_blank" rel="noopener noreferrer">{title} ↗</a>)}
   </details>
  </>}
 </details>
}

// 짧은 화면에서는 정답과 이유가 아래로 밀리기 쉽다. 직접 고른 순간에만 안내 문단으로 옮긴다.
export function revealReview(button:HTMLButtonElement){
 const section=button.closest('section')
 requestAnimationFrame(()=>{
  const area=section?.querySelector<HTMLElement>('.answerReview')
  if(!area?.getClientRects().length)return
  const t=area.getBoundingClientRect().top
  if(t>window.innerHeight*.49||t<44)area.scrollIntoView({block:'start',behavior:'instant'})
 })
}
