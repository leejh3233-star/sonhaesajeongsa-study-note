import {useState} from 'react'
import {usePersistentState,writeStored} from '../persist'
import {schedule,book,kday} from '../lib/review'
import {type Unit,variations,markKey} from './library'
import {useReader} from './nav'
import {Changes} from './Changes'
import {ReadButton} from './Voice'
import {RecapLink} from './Pocket'
import {chapterAt} from './outline'
import {QuickLook} from './Flow'

type State={round:number;order:boolean;flip:boolean;choices:number[]}
const fresh=(round=1):State=>({round,order:Math.random()>.5,flip:Math.random()>.5,choices:[]})
function valid(s:unknown):s is State{
 const row=s as State
 return !!row&&typeof row.order==='boolean'&&typeof row.flip==='boolean'&&Number.isSafeInteger(row.round)&&row.round>0&&Array.isArray(row.choices)&&row.choices.length<=2&&row.choices.every(i=>i===0||i===1)
}
export const drillKey=(id:string)=>'book:recall:'+id
export function CourseDrill({unit,next}:{unit:Unit;next?:Unit}){
 const {go}=useReader()
 const [session,change]=usePersistentState(drillKey(unit.id),fresh(),valid)
 const [showSecond,move]=usePersistentState(drillKey(unit.id)+':second',session.choices.length>0,(x):x is boolean=>typeof x==='boolean')
 const [hint,toggle]=useState(false)
 const {choices,order,flip,round}=session
 const index=showSecond&&choices.length?1:0
 const row=variations(index?unit.contrast:unit.blank)
 const options=index?['맞아요 ○','틀려요 ×']:order?[row.wrong,row.answer]:[row.answer,row.wrong]
 const right=Number(index?flip:order)
 const selected=choices[index]
 const correct=selected===right
 const why=index?unit.why:unit.whyBlank
 const finished=choices.length===2
 const wins=Number(choices[0]===Number(order))+Number(choices[1]===Number(flip))
 const done=finished&&wins===2
 const save=(i:number)=>{
  if(selected!==undefined)return
  const updated={...session,choices:[...choices,i]}
  change(updated)
  if(i!==right)schedule(markKey(unit.id),'unknown')
  if(index===1){
   if(i===right&&choices[0]===Number(order))schedule(markKey(unit.id),'know')
   else schedule(markKey(unit.id),'learning')
  }
 }
 function retry(){
   move(false);toggle(false)
   change({...fresh(round+1),flip:!flip,order:!order})
 }
 const all=book(),review=all[markKey(unit.id)]
 const chapter=chapterAt[unit.id],passed=chapter.ids.filter(id=>all[markKey(id)]?.step>0)
 const delay=review?review.due-kday():0
 function nextPage(){
   if(!next){go('shelf');return}
   writeStored('book:last',next.id);go('read:'+next.id)
 }
 return <section aria-label="단원 확인" className="sn-panel sn-drill">
  <div className="sn-meta">{unit.subject} · {unit.title}</div>
  <div className="sn-quizcount"><span>{index?'2 / 2　표현 바꾸기':'1 / 2　괄호 채우기'}</span><span>연습 {round}회째</span></div>
  {selected===undefined?<h3>{index?(flip?row.altered:row.solution):<>{row.left}<mark>(　　)</mark>{row.right}</>}</h3>:
   <div className="sn-drill-result" data-correct={correct}>
    <span>{index?'내 판단':'내가 고른 답'} · {options[selected]}</span>
   </div>}
  {selected===undefined&&<div className="sn-actions sn-picks">
   {options.map((o,i)=><button type="button" onClick={()=>save(i)} key={index+':'+o}>{o}</button>)}
  </div>}
  {selected===undefined?<><button type="button" className="sn-link" aria-expanded={hint} onClick={()=>toggle(!hint)}>{hint?'힌트 접기':'힌트 한 줄'}</button>{hint&&<div className="sn-answer">{unit.recall}</div>}</>:<>
    <div role="status" className={correct?'sn-right':'sn-retry'}>{correct?'정답이에요. ': '다시 확인해 봐요. '}{index?(flip?'방금 본 문장은 틀렸어요.':'방금 본 문장은 맞아요.'):'빈칸의 답은 ‘'+row.answer+'’입니다.'}</div>
    <div className="sn-diff">
     <div><b>× 이렇게 바꾸면 틀려요</b><p>{row.left}<del>{row.wrong}</del>{row.right}</p></div>
     <section className="sn-why"><b>왜 틀릴까요?</b><p>{why}</p></section>
     <div><b>✓ 맞는 문장</b><p>{row.left}<ins>{row.answer}</ins>{row.right}</p></div>
     <ReadButton text={'맞는 문장을 들어 보세요. '+row.solution+' 이유를 확인해요. '+why} title="맞는 표현 듣기"/>
    </div>
    {index===0?<button type="button" className="sn-primary sn-full" onClick={()=>{move(true);toggle(false)}}>표현을 바꿔 볼까요?　→</button>:<>
     <div className="sn-finish"><b>{wins} / 2　{done?'두 가지 모두 확인했어요':'한 번 더 비교해 봐요'}</b>
      {review&&<span>{delay>0?delay+'일 뒤':'오늘'} 복습 목록에 나와요.</span>}
     </div>
     {done&&<div className="sn-finished-progress">
      <b>{chapter.index}장　{passed.length===chapter.ids.length?'모든 단원을 확인했어요':passed.length+' / '+chapter.ids.length+'단원 완료'}</b>
      <progress aria-label="이 장의 확인을 마친 단원" value={passed.length} max={chapter.ids.length}/>
      {(passed.length===chapter.ids.length||unit.id===chapter.ids.at(-1))&&<RecapLink id={unit.id}/>}
     </div>}
     <div className="sn-actions"><button type="button" className={done?'':'sn-primary'} onClick={retry}>다시 도전</button>
      <button type="button" className={done?'sn-primary':''} onClick={nextPage}>{next?'다음 단원으로':'목차로'} →</button></div>
     {next&&<div className="sn-peek"><b>다음 질문</b> {next.hook}</div>}
     <button className="sn-link" type="button" onClick={()=>go('notes:'+unit.id)}>기출로 개념 다지기 ›</button>
     <button className="sn-link" type="button" onClick={()=>go('examples:'+unit.id)}>이 단원의 기출 문제 ›</button>
    </>}
    {!correct&&<QuickLook id={unit.id}/>}
    <Changes id={unit.id}/>
  </>}
 </section>
}
