import {useRef,useState,useSyncExternalStore} from 'react'
import {readStored,writeStored} from '../persist'
import {moneyWords} from '../components/moneyWords'
import {ReadButton,silence} from './Voice'
import {answerSteps,startItem} from './answerParts'
import {AnswerPractice,MarkButtons} from './AnswerPractice'
import {demands,demandKey,markItem,pointLabel,promptText,validMarks} from './demands'
import './demand.css'

// 기출과 연습장의 답안 원문은 서로 다르다. 같은 문제에서 확인할 항목의 표시만 공유한다.
export function readMarks(id:string){
 return readStored(demandKey(id),'',(v):v is string=>validMarks(id,v))
}
function subscribe(change:()=>void){
 window.addEventListener('study-record-change',change)
 window.addEventListener('storage',change)
 return ()=>{
   window.removeEventListener('study-record-change',change)
   window.removeEventListener('storage',change)
 }
}
export function DemandCheck({id,points}:{id:string;points:number}){
 const [open,expand]=useState(false)
 const [active,setActive]=useState<number|null>(null)
 const entry=useRef<HTMLButtonElement>(null)
 function move(to:number|null){
   silence()
   setActive(to)
   if(to===null)requestAnimationFrame(()=>{
     entry.current?.focus({preventScroll:true})
     entry.current?.scrollIntoView({block:'center',behavior:'instant'})
   })
 }
 const marks=useSyncExternalStore(subscribe,()=>readMarks(id))
 const rows=demands[id]
 if(!rows)return null
 const done=marks.split('1').length-1
 const retry=marks.split('2').length-1
 const total=rows.length
 const part=rows[0][1]>0
 function toggle(i:number,value:'1'|'2'){
   writeStored(demandKey(id),markItem(id,readMarks(id),i,value))
 }
 return <details className="sn-demand" onToggle={e=>{
   if(!e.currentTarget.open)setActive(null)
   expand(e.currentTarget.open)
 }}>
  <summary>답안 점검 <span aria-live="polite">{done} / {total}개{retry?' · 다시 '+retry+'개':''}</span></summary>
  {open&&<div className="sn-demand-body">
   {active!==null?<AnswerPractice key={id+':'+active} id={id} at={active} move={move} mark={marks[active]||'0'} toggle={toggle}/>:<>
   <b>빠뜨린 내용이 있나요?</b>
   <p className="sn-small">총 {points}점 · {part?'시험지에 적힌 배점이에요.':'세부 배점은 제시되지 않았어요.'} 체크로 점수를 매기지 않아요.</p>
   {answerSteps[id]&&<button type="button" ref={entry} className="sn-focus-start" onClick={()=>move(startItem(id,marks))}>한 항목씩 말해 보기</button>}
   <ReadButton title="물음 듣기" text={['답안에서 확인할 내용입니다.',...rows.map((r,i)=>(i+1)+'번. '+promptText(r)+'. '+pointLabel(r))].join('\n')}/>
   <ol>{rows.map((row,i)=><li key={i} data-mark={marks[i]||'0'}>
     <div className="sn-demand-point"><b>{i+1}</b>{part&&<span>{pointLabel(row)}</span>}</div>
     <p>{moneyWords(row[2])}</p>
     <MarkButtons at={i} mark={marks[i]||'0'} toggle={toggle}/>
   </li>)}</ol>
   <p className="sn-small">{retry?'다시 확인할 항목은 핵심 쪽집게에 모여요. ':done===total?'모두 확인했어요. 해설과 근거를 비교해 보세요. ':''}기출과 이론서에 함께 표시돼요. 다시 누르면 해제돼요.</p>
   </>}
  </div>}
 </details>
}
