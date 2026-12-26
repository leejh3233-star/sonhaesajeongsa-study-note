import {FlowRow} from './Flow'
import {ReadButton} from './Voice'
import {moneyWords} from '../components/moneyWords'
import {timingQuestions,timingFor,referenceNote} from './editionQuestions'
import flow from './timingFlow.json'

const paths:Record<string,string[]>=flow
const marks=['첫 칸','둘째 칸','마지막 칸']

// 가린 칸은 스크린리더와 낭독에도 노출하지 않는다. 그림이 떠올릴 단서로 남는다.
export function JudgmentFlow({id,count=3}:{id:string;count?:number}){
 const steps=paths[id]
 if(!steps)return null
 const rows=steps.map((s,i)=>{
  const cut=s.indexOf(' ')
  return {icon:s.slice(0,cut),caption:'',title:i<count?s.slice(cut+1):marks[i]+'　?'}
 })
 return <div className="sn-path sn-judgment" data-flow={id} data-count={count}>
  <div aria-live="polite" aria-atomic="true">
   <FlowRow label="판단 순서" rows={rows}/>
  </div>
  {count===3&&<ReadButton title="그림 순서 듣기" text={rows.map(({title},i)=>marks[i]+'. '+title).join('\n')}/>}
 </div>
}

// 자료 원문과 연습용 숫자가 섞이지 않도록 이쪽은 문제 조건을 함께 보여 준다.
export function ReferenceExample({source}:{source:string}){
 const note=referenceNote(source)
 const key=note&&timingFor(note)
 const q=key&&timingQuestions.find(v=>v.id===key)
 if(!q)return null
 return <details className="sn-ref-example">
  <summary>그림으로 보는 연습 사례</summary>
  <p>{moneyWords(q.prompt)}</p>
  <JudgmentFlow id={q.id}/>
  <p><b>맞는 표현</b>　{moneyWords(q.right)}</p>
  <p>{moneyWords(q.why)}</p>
 </details>
}
