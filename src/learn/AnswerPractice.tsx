import {useState,useRef,useLayoutEffect} from 'react'
import {AnswerText} from '../components/AnswerText'
import {moneyWords} from '../components/moneyWords'
import {demands,pointLabel,promptText} from './demands'
import {stepFor} from './answerParts'
import {ReadButton,silence} from './Voice'
import './answerPractice.css'

type Props={
 id:string
 at:number
 mark:string
 move:(index:number|null)=>void
 toggle:(n:number,value:'1'|'2')=>void
}
export function MarkButtons({at,mark,toggle}:Pick<Props,'at'|'mark'|'toggle'>){
 return <div className="sn-demand-pick" role="group" aria-label={(at+1)+'번 항목 표시'}>
   <button type="button" aria-pressed={mark==='1'} onClick={()=>toggle(at,'1')}>{mark==='1'?'✓ ':''}확인 완료</button>
   <button type="button" aria-pressed={mark==='2'} onClick={()=>toggle(at,'2')}>{mark==='2'?'✓ ':''}다시 확인</button>
 </div>
}

export function AnswerPractice({id,at,move,mark,toggle}:Props){
 const [hint,show]=useState(false)
 const [open,reveal]=useState(false)
 const [explain,expand]=useState(false)
 const title=useRef<HTMLHeadingElement>(null)
 const example=useRef<HTMLDivElement>(null)
 const clue=useRef<HTMLElement>(null)
 const explanation=useRef<HTMLButtonElement>(null)
 const item=stepFor(id,at)
 const total=demands[id].length
 function focus(node:HTMLElement|null){
  if(!node?.isConnected)return
  node.focus({preventScroll:true})
  node.scrollIntoView({block:'start',behavior:'instant'})
 }
 useLayoutEffect(()=>{
  focus(title.current)
 },[at])
 function help(){
  silence()
  show(!hint)
  requestAnimationFrame(()=>focus(hint?title.current:clue.current))
 }
 function view(answer:boolean){
  silence()
  reveal(answer)
  if(!answer){show(false);expand(false)}
  requestAnimationFrame(()=>focus(answer?example.current:title.current))
 }
 if(!item)return <button className="sn-focus-start" type="button" onClick={()=>move(null)}>모든 물음 보기</button>
 const {row,text,condition,shared}=item
 const points=pointLabel(row)
 return <div className="sn-answer-part" data-item={at}>
   <h4 ref={title} tabIndex={-1}>
    <small>말로 답하기 · {at+1} / {total}{points?' · '+points:''}</small>
    {moneyWords(row[2])}
   </h4>
   <ReadButton title="이 물음 듣기" text={[promptText(row),points].filter(Boolean).join('. ')}/>
   {!open&&<>
    <p className="sn-small">소리 내어 답해 보세요. 녹음은 하지 않아요.</p>
    {hint&&<aside className="sn-part-clue" ref={clue} tabIndex={-1}>
      <strong>생각할 단서</strong>
      <p>{moneyWords(item.hint)}</p>
      <ReadButton title="단서 듣기" text={item.hint}/>
    </aside>}
    <div className="sn-part-row sn-part-actions">
     <button type="button" aria-expanded={hint} onClick={help}>{hint?'닫기':'힌트'}</button>
     <button type="button" className="solid" onClick={()=>view(true)}>예시 답안 보기</button>
    </div>
   </>}
   {open&&<div className="sn-part-answer" ref={example} tabIndex={-1}>
     <strong>학습용 예시 답안</strong>
     <p className="sn-small">{moneyWords(row[2])}</p>
     {shared&&<p className="sn-small">다른 물음과 함께 설명한 부분도 있어요.</p>}
     <ReadButton title="이 부분 듣기" text={['학습용 예시입니다.',promptText(row),text,condition?'풀이의 전제와 적용 기준입니다. '+condition:''].filter(Boolean).join('\n')}/>
     <AnswerText text={text}/>
     {condition&&<div className="sn-part-clue"><b>풀이의 전제와 적용 기준</b><p>{moneyWords(condition)}</p></div>}
     {item.why&&<>
      <button type="button" ref={explanation} className="sn-part-explain" aria-expanded={explain} onClick={()=>{
       silence()
       expand(!explain)
       requestAnimationFrame(()=>focus(explanation.current))
      }}>{explain?'풀이 접기':total>1?'모든 물음의 풀이 보기':'풀이 과정 보기'}</button>
      {explain&&<div className="sn-part-why">
       <ReadButton title="전체 풀이 듣기" text={['이 문제의 전체 풀이입니다.',item.why,condition].filter(Boolean).join('\n')}/>
       <AnswerText text={item.why}/>
      </div>}
     </>}
     <p className="sn-small">그림과 출처는 이 문제의 답안·해설에서 확인하세요.</p>
     <button type="button" className="sn-focus-start" onClick={()=>view(false)}>가리고 다시 말하기</button>
     <MarkButtons at={at} mark={mark} toggle={toggle}/>
   </div>}
   <div className="sn-part-row">
     {at>0&&<button type="button" onClick={()=>move(at-1)}>‹ 이전 물음</button>}
     {at+1<total&&<button type="button" onClick={()=>move(at+1)}>다음 물음 ›</button>}
   </div>
   <button type="button" className="sn-part-end" onClick={()=>move(null)}>점검 목록으로</button>
 </div>
}
