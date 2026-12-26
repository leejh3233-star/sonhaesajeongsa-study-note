import {useState} from 'react'
import {AnswerText} from '../components/AnswerText'
import {moneyWords} from '../components/moneyWords'
import {answerOutline,reviewInfo} from './lessonGuide'
import {stepFor,exampleLines} from './answerParts'
import {pointLabel} from './demands'
import {PaperSources} from './PaperSources'
import {worked} from './library'
import {secondLesson} from '../lib/basicLessons'
import './selfReview.css'

const calc=/[×÷=]|산출|산식/
export function AnswerPlan({id}:{id:string}){
 const [open,show]=useState(false)
 return <details className="sr-plan" onToggle={e=>show(e.currentTarget.open)}>
  <summary>답안 구성과 물음별 작성 기준</summary>
  {open&&<PlanText id={id}/>}
 </details>
}
function PlanText({id}:{id:string}){
 const data=answerOutline(id),info=reviewInfo(data.unit,id)
 const {path,rows}=data
 const explanation=secondLesson({id,group:''})?.note[1]||''
 const calculation=exampleLines(id).filter(s=>calc.test(s))
 return <div className="sr-sample" data-plan={id}>
  <p className="sn-small">공부노트에서 재구성한 연습용 목차예요. 공식 답안이나 채점표는 확인되지 않았어요. 짧은 물음은 바로 답하고, 사례형은 근거와 판단 과정을 덧붙여 보세요.</p>
  <h5>도입과 쟁점</h5>
  <strong>{moneyWords(data.title)}</strong>
  <ol className="rc-path">{path.map((s,i)=><li key={i}>{moneyWords(s)}</li>)}</ol>
  <h5>빠뜨리면 안 되는 물음</h5>
  <ol className="sr-prompts">{rows.map((r,i)=><li key={i}>
   <b>{i+1}. {moneyWords(r[2])}</b>{pointLabel(r)&&<span>　{pointLabel(r)}</span>}
   <p>{moneyWords(stepFor(id,i)!.hint)}</p>
  </li>)}</ol>
  <h5>근거와 전제</h5>
  {info.limited&&<b className="sr-flag">검수 필요 · {info.note||'조건에 따라 결론이 달라져요.'}</b>}
  {info.caution&&<p>{moneyWords(info.caution)}</p>}
  <div className="sn-source"><PaperSources id={id} codes={worked[id][9]}/></div>
  <h5>사실관계에 적용</h5>
  <AnswerText text={explanation}/>
  {!!calculation.length&&<><h5>계산과 단위</h5>
   <AnswerText text={calculation.join('\n')}/>
   <p className="sn-small">문제의 통화, 기간, 한도와 자리 처리 조건을 식 옆에 적어 보세요. 위 식은 아래 예시에서 가져온 부분이에요.</p></>}
  <h5>물음별 결론 대조</h5>
  {rows.map((r,i)=><details key={i}><summary>{i+1}. {moneyWords(r[2])}</summary>
   <AnswerText text={stepFor(id,i)!.text}/>
   {stepFor(id,i)?.shared&&<p className="sn-small">다른 물음과 함께 쓰는 전제나 풀이가 포함돼요.</p>}
  </details>)}
 </div>
}
