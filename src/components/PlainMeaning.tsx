import {TermBridge} from '../learn/TermBridge'
import {ReadButton} from '../learn/Voice'
import {Trace} from './Trace'
import {useState, useSyncExternalStore} from 'react'
import {details} from '../lib/catalog'
import {byId,first,plainMeaning,scene,type Word} from '../lib/plain'
import {readStored,writeStored,isOneOf} from '../persist'

const modes=['함께 보기','쉬운 말 가리기','시험 표현 가리기'] as const
type Mask=typeof modes[number]
const key='pair:mask'
const read=()=>readStored<Mask>(key,modes[0],isOneOf(...modes))
// 탭을 바꾸어도 가림 방향만 기억하고, 답 공개 여부는 카드 단위로 관리한다.
let mask=read()
const listeners=new Set<()=>void>()
function subscribe(fn:()=>void){ listeners.add(fn); return ()=>{listeners.delete(fn)} }
function choose(value:Mask){
 mask=value
 writeStored(key,value)
 listeners.forEach(f=>f())
}
const translations: [string,string][]=[
 ['지체 없이','일부러 미루지 말고 바로'],['지체없이','일부러 미루지 말고 바로'],
 ['하여야 한다','꼭 해야 해요'],['할 수 있다','조건이 맞으면 할 수 있어요'],['그러하지 아니하다','이때는 앞의 규칙이 적용되지 않아요'],
 ['추정한다','일단 맞다고 보되, 반대 증거로 바뀔 수 있어요'],['준용','다른 규칙을 상황에 맞게 바꿔 써요'],
 ['통지','상대에게 알려요'],['체결','계약을 맺어요'],['부담한다','책임이나 비용을 맡아요'],
 ['대항하지 못한다','그 사람에게는 내세울 수 없어요'],['고의','일부러'],['중대한 과실','기본적인 주의도 크게 놓친 경우'],
 ['이행','약속한 일을 실제로 하는 것'],['소급','과거로 거슬러 올라가 적용해요'],['효력','법이나 약속이 실제로 작용하는 힘'],
 ['취득','얻는 것'],['제3자','지금 이야기하는 당사자를 뺀 다른 사람'],['영위','일을 꾸려 나가는 것'],
 ['원상회복','예전 상태로 되돌리는 것'],['도달','상대에게 닿는 것'],['초과','기준보다 커야 해요. 10 초과라면 10은 빠져요.'],
 ['미만','기준보다 작아야 해요. 10 미만이라면 10은 빠져요.'],['기산','기간을 세기 시작하는 것'],['소멸','없어짐'],['배상','손해를 물어 주는 것']
]
function Pair({entry,mode,picked}:{entry:Word;mode:Mask;picked?:string|null}){
 const [tracing,toggle]=useState(false)
 const [shown,reveal]=useState(false)
 const [hint,showHint]=useState(false)
 const exam=first[entry.key][2]
 const simple=plainMeaning(entry)
 const hiding=mode!==modes[0]&&!shown
 const cues=translations.filter(([part])=>part==="고의"?/(^|[^가-힣])고의/.test(exam):part==="이행"?/(^|[^불])이행/.test(exam):exam.includes(part)).slice(0,2)
 function panel(legal:boolean){
   const covered=hiding && mode===modes[legal?2:1]
   const title=legal?'시험 표현':'쉬운 말'
   return <div className={'pairPanel '+(legal?'legal':'simple')}>
     <b>{title}</b>
     {covered?<button type="button" className="revealPair" onClick={()=>reveal(true)}>
       {legal?'쉬운 말을 보고 시험 문장을 떠올려요':'시험 문장을 내 말로 설명해 봐요'}<strong>{title} 확인</strong>
     </button>:<p>{legal?exam:simple}</p>}
   </div>
 }
 const extra=details.get(entry.key)
 return <div className="plainMeaning" data-pair={entry.key}>
   <div role="group" className="maskBar" aria-label="두 표현 연습 방식">
     {modes.map(m=><button key={m} type="button" onClick={()=>{reveal(false);showHint(false);choose(m)}} aria-pressed={m===mode}>{m}</button>)}
   </div>
   <div className="pairStack" aria-live="polite">
     {panel(false)}{panel(true)}
   </div>
   {hiding&&!hint?<button type="button" className="hintPair" onClick={()=>showHint(true)}>생활 예시로 힌트 보기</button>:<div className="plainScene"><b>생활 예시</b> {scene(entry)}</div>}
   {!hiding&&<>
     {first[entry.key]&&<ReadButton title="두 표현 듣기" text={[entry.term,'쉬운 말. '+simple,'시험 표현. '+exam,'생활 예시. '+scene(entry)].join('\n')}/>}
     {!!cues.length&&<div className="pairCues">{cues.map(([w,d])=><div key={w}><b>{w}</b> → {d}</div>)}</div>}
     <TermBridge id={entry.key} picked={picked}/>
     {shown&&<button type="button" className="hintPair" onClick={()=>{reveal(false);showHint(false)}}>다시 가리기</button>}
     <details className="deeper" onToggle={e=>toggle(e.currentTarget.open)}><summary>시험 문장 따라 쓰기</summary>{tracing&&<Trace id={"word:"+entry.key} target={exam} term/>}</details>
     <details className="deeper">
       <summary>한 줄 암기와 보충 설명</summary>
       <div className="plainMemory"><strong>외울 말</strong> · {entry.memory}</div>
       <p><strong>뜻</strong> · {entry.easy}</p>
       {entry.example&&<p><strong>예를 들어</strong> · {entry.example}</p>}
       {extra?.trap&&<p><strong>헷갈릴 때 확인하세요</strong><br/>{extra.trap}</p>}
     </details>
   </>}
 </div>
}
export function PlainMeaning({term,picked}:{term:Word;picked?:string|null}){
 const mode=useSyncExternalStore(subscribe,()=>mask)
 const entry=byId.get(term.key)
 if(!entry||!first[term.key])return <div className="plainMeaning">
   <p>{term.easy}</p>{term.example&&<div className="plainScene"><b>예시</b> {term.example}</div>}
   {term.memory&&<div className="plainMemory"><strong>외울 말</strong> · {term.memory}</div>}
 </div>
 return <Pair key={entry.key+mode} entry={entry} mode={mode} picked={picked}/>
}
