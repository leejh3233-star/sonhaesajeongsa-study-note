import {factText} from "../lib/factBlanks"
import {cautionFor} from "../lib/examCautions"
import "./examCaution.css"

type Props = {
  itemKey:string
  tip?:string
  answer?:string
  collapsible?:boolean
  onExpand?:()=>void
}

// ‘틀린 예시’는 연습용으로 만든 문장이다. 잘못된 표현만 떼어 외우지 않도록 항상 고친 문장과 짝지어 표시한다.
export function ExamCaution({itemKey,tip,answer,collapsible,onExpand}:Props){
  const contrast=cautionFor(itemKey,answer)
  const note=tip?.trim()&&tip.trim()!==contrast?.right ?
    <p className="rememberTip"><strong>기억할 점</strong> {factText(tip!)}</p>:null
  if(!contrast)return note
  const steps=<>
    <div className="exampleWrong"><b>✕ 틀린 예시</b><p>“{factText(contrast.wrong)}”</p></div>
    <div className="exampleWhy"><b>왜 틀렸을까요?</b><p>{factText(contrast.why)}</p></div>
    <div className="exampleRight"><b>✓ 맞는 설명</b><p>{factText(contrast.right)}</p></div>
  </>
  const heading="시험에서는 이렇게 바꿔 물을 수 있어요. 주의하세요!"
  return <div className="examCaution" data-caution={itemKey}>
    {note}
    {collapsible?<details onToggle={event=>{if(event.currentTarget.open)onExpand?.()}}>
      <summary>틀린 예시와 맞는 설명 비교하기</summary>
      <p className="cautionLead">{heading}</p>{steps}
    </details>:<><p className="cautionLead">{heading}</p>{steps}</>}
  </div>
}
