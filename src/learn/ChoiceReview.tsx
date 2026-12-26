import {ReadButton,silence} from './Voice'
import {choiceWords,spokenChoice} from './choiceWords'
import {useState} from 'react'
import notes from './optionNotes.json'
import {answerMarks,firstAnswerKey} from '../lib/answerKeys'
import {moneyWords} from '../components/moneyWords'
import {worked} from './library'
import {wording,reviewWording} from './wording'

const messages:Record<string,string>={
 x:'틀린 설명을 고르는 문제예요.',
 o:'이 보기의 내용이 맞아요.',
 n:'해당하지 않는 보기를 골라요. 분류 기준을 확인하세요.',
 g:'각 항목을 따로 판단한 뒤 조합이나 개수를 맞춰요.',
 v:'문제의 조건에 맞는 값이나 표현을 골라요.',
 a:'이 문제는 점수에 넣지 않아요.'
}
export function markedLabel(id:string,fallback:string){
 if(wording[id]?.qualified)return '시험 정답 · 문구 주의'
 const mode=worked[id]?.[11]
 switch(mode){
  case 'x':return '시험 정답 · 내용은 틀림'
  case 'o':return '시험 정답 · 맞는 설명'
  case 'n':return '시험 정답 · 조건 확인'
  case 'g':return '시험 정답 · 항목별 판단'
  case 'v':return '시험 정답'
  default:return fallback
 }
}
function labelItems(mode:string,text:string){
 return moneyWords(choiceWords(mode,text))
}
export function pickLabel(id:string,picked?:number|null){
 if(reviewWording(id,picked))return '확정답안과 달라요 · 문구 주의'
 switch(worked[id]?.[11]){
  case 'x':return worked[id][10]?'선택은 오답 · 출제 당시 맞는 설명':'선택은 오답 · 내용은 맞아요'
  case 'o':return '선택은 오답 · 맞는 설명을 찾아요'
  case 'g':return '선택은 오답 · 항목별로 확인해요'
  case 'n':return '선택은 오답 · 질문의 조건을 다시 봐요'
  default:return '선택은 오답'
 }
}
export function statementLabel(id:string){
 if(wording[id]?.qualified)return ' · 문구 주의'
 switch(worked[id]?.[11]){
   case 'x':return ' · 내용은 틀림'
   case 'o':return ' · 맞는 설명'
   default:return ''
 }
}
export function choiceResult(id:string,picked:number,answers:readonly number[]){
 const right=answers.includes(picked)
 const number=answerMarks([picked])
 if(reviewWording(id,picked))return (right?'확정답안과 같아요. ':'확정답안은 '+answerMarks(answers)+'입니다. ')+'보기의 표현도 함께 살펴보세요.'
 if(worked[id]?.[11]==='x'){
   if(right)return '맞혔어요. '+number+'의 틀린 부분을 잘 찾았어요.'
   return number+(worked[id][10]?'번은 출제 당시 기준에 맞아 오답이에요. ':'번은 맞는 내용이라 오답이에요. ')+'틀린 설명은 '+answerMarks(answers)+'입니다.'
 }
 if(worked[id]?.[11]==='o'&&!right)return number+'번은 이 문제에 맞지 않아요. 정답은 '+answerMarks(answers)+'입니다.'
 return right?'맞혔어요. 근거도 떠올려 보세요.':'정답은 '+answerMarks(answers)+'입니다. 아래에서 이유를 확인해 보세요.'
}
const optionNotes:Record<string,string[]>=notes
const numbers=[1,2,3,4]
const markOf=(i:number)=>answerMarks([i])
type Selection={id:string;picked?:number}
function Fix({mode,label,wrong,reason,fix,past}:{mode:string;label:string;wrong:string;reason:string;fix:string;past:boolean}){
 return <div className="sn-correction">
   <div className="sn-retry"><b>✕　{label}</b><p>{labelItems(mode,wrong)}</p></div>
   <div className="sn-why"><b>{label==='오해하기 쉬운 표현'?'무엇을 주의할까요?':'왜 틀렸을까요?'}</b><p>{labelItems(mode,reason)}</p></div>
   <div className="sn-right"><b>✓　맞는 표현{past?' · 출제 당시':''}</b><p>{labelItems(mode,fix)}</p></div>
 </div>
}
// 고를 번호와 문장의 진위는 별개다. 정답을 묻는 문제는 사용자가 고른 오답부터 교정한다.
function OptionFixes({id,picked}:{id:string;picked?:number}){
 const [selected,set]=useState(0)
 const options=optionNotes[id]
 const list=numbers.filter(i=>options[i])
 const active=list.find(i=>selected===i)||list.find(i=>picked===i)||list[0]
 const [wrong,reason,fix]=options[active].split('^')
 return <>
   <div className="sn-select-fix" role="group" aria-label="오답별 해설">
    <b>오답 고쳐 보기</b>
    {list.map(i=><button type="button" key={i} aria-pressed={i===active} aria-label={i+'번 오답 해설'+(i===picked?' · 내 선택':'')} onClick={()=>set(i)}>{markOf(i)}</button>)}
   </div>
   <div aria-live="polite" aria-atomic="true">
     <ReadButton title="오답 교정 듣기" text={'출제 당시 틀린 표현. '+wrong+'. 왜 틀릴까요? '+reason+' 바르게 말하면. '+fix}/>
     <Fix mode="o" label={markOf(active)+' '+(picked===active?'내가 고른 보기':'보기')+'에서 틀린 부분'} wrong={wrong} reason={reason} fix={fix} past={!!worked[id][10]}/>
   </div>
 </>
}
function MyChoice({id,picked}:Selection){
 const mode=worked[id]?.[11],note=picked&&optionNotes[id]?.[picked]
 if(!picked||!note||mode==='o'||mode==='a')return null
 const what=reviewWording(id,picked)?'표현을 확인하세요':mode==='x'?(worked[id][10]?'당시 맞는 설명':'내용은 맞아요'):'질문의 답이 아닌 이유'
 return <div className="sn-other" aria-live="polite">
   <b>내가 고른 {markOf(picked)} · {what}</b>
   <p>{labelItems(mode,note)}</p>
   <ReadButton title="내 선택 해설 듣기" text={spokenChoice(mode,'내가 고른 '+markOf(picked)+'. '+what+'. '+note)}/>
 </div>
}
function OtherOptions({id,picked}:Selection){
 const notes=optionNotes[id],mode=worked[id]?.[11]
 const headline=wording[id]?'다른 보기의 근거와 주의점':mode==='x'?'다른 보기에서 맞는 부분':mode==='n'?'나머지 보기와의 차이':'다른 보기는 왜 빠질까요?'
 if(!notes||notes.length<2||mode==='o'||mode==='a')return null
 const others=numbers.filter(i=>i!==picked&&notes[i])
 return <>
  {!!others.length&&<details className="sn-expand" onToggle={e=>{if(!e.currentTarget.open)silence()}}><summary>{headline}</summary>
    <ReadButton title="다른 보기 해설 듣기" text={others.map(i=>markOf(i)+' '+spokenChoice(mode,notes[i])).join('\n')}/>
    {others.map(i=><p key={i}><b>{markOf(i)} </b>{labelItems(mode,notes[i])}</p>)}
  </details>}
 </>
}
export function ChoiceReview({id,idea,application,picked}:Selection&{idea:string;application:string}){
 const row=worked[id]
 const mode=row[11]
 const [round,subject,number]=id.split('-')
 const answer=firstAnswerKey(Number(round),subject,Number(number))
 const graded=answer.kind==='graded'
 const mark=graded?answerMarks(answer.answers):answer.kind==='accepted'?'전항 인정':'개념 연습'
 const mistakes=row[6].split('\n'),fixes=row[7].split('\n')
 const reasons=row[13]?.split('\n')
 const useDetail=mode==='x'||mode==='n'||mode==='g'
 const pickedWrong=!!picked&&graded&&!answer.answers.includes(picked)
 const detailed=mode==='o'&&optionNotes[id]?.length===5
 const concise=optionNotes[id]?.[0]
 const full=!!(reasons||concise)
 return <section className="sn-compare" data-verdict={mode} aria-label="정답과 문장의 뜻">
   <div className="sn-decision">
    <b>{graded?'고를 번호 ':''}{mark}{graded&&answer.answers.length>1?' 중 하나':''}{statementLabel(id)}</b>
    <p>{labelItems(mode,wording[id]?.note||row[12]||(detailed?idea:messages[mode]))}</p>
    {pickedWrong&&mode==='x'&&!optionNotes[id]?.[picked!]&&<p>내가 고른 {markOf(picked!)}은 틀린 설명으로 채택된 보기가 아니에요.</p>}
   </div>
   <MyChoice id={id} picked={picked}/>
   {detailed?<OptionFixes id={id} picked={picked} key={id+'-'+picked}/>:<>
    {mistakes.map((t,i)=><Fix key={i} mode={mode} label={wording[id]?.qualified?'오해하기 쉬운 표현':mode==='x'?'보기에서 틀린 부분':'헷갈리기 쉬운 오답 예시'}
      wrong={t} fix={fixes[i]} reason={reasons?.[i]||concise||(useDetail?application:idea)} past={!!row[10]}/>)}
    <ReadButton title="맞는 표현 듣기" text={spokenChoice(mode,[wording[id]?.note,graded?'출제 당시, 맞는 표현으로 읽어요.':'점수에 넣지 않는 문항이에요. 바르게 말하면,',...fixes,row[10]].filter(Boolean).join('\n'))}/>
    <OtherOptions id={id} picked={picked}/>
   </>}
   <details className="sn-expand">
     <summary>{detailed?'정답을 고르는 근거 더 보기':full?'풀이 전체 더 보기':useDetail?'정답의 근거 더 보기':'문제에 적용하기 더 보기'}</summary>
     {(full||useDetail||detailed&&row[12])&&<p>{labelItems(mode,idea)}</p>}
     {(full||!useDetail)&&<p>{labelItems(mode,application)}</p>}

   </details>
 </section>
}
