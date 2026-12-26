import {useState} from 'react'
import {ReadButton,silence} from './Voice'

const won=(n:number)=>n.toLocaleString('ko-KR')+'원'
const choices=[3,4,5,7] as const
const bases=[100000,120000] as const
// 학습용 고정 조건만 지원한다. 저소득·연령별 특례가 섞이는 임의의 입력은 받지 않는다.
export function absenceExample(auto:boolean,days:typeof choices[number],base:typeof bases[number]){
 const line=82560*80/100
 const rate=auto?85:70
 const daily=base*rate/100
 const payable=auto||days>3
 const total=payable?days*daily:0
 const subject=auto?'자동차보험 휴업손해':'산재보험 휴업급여'
 const question=auto?'약관에서 하루 '+won(base)+'씩 '+days+'일 동안 실제 수입이 줄었다고 인정했어요.':
   '하루 평균임금이 '+won(base)+'인 근로자가 요양 때문에 총 '+days+'일 동안 전혀 일하지 못했어요.'
 const steps=auto?[
   '인정된 감소액은 '+won(base)+' × '+days+'일 = '+won(base*days)+'이에요.',
   '이 중 85%를 계산해요. '+won(base*days)+' ÷ 100 × 85 = '+won(total),
   '과실상계 등 다른 조정은 빼고 계산한 예예요.'
 ]:payable?[
   '3일을 넘었어요. 처음 3일을 빼지 않고 '+days+'일을 모두 세요.',
   '하루분은 '+won(base)+' ÷ 100 × 70 = '+won(daily),
   '2026년 최저 보상기준 금액의 80%는 82,560원 × 0.8 = '+won(line)+'이에요. 하루분이 이보다 커서 저소득 특례는 적용되지 않아요.',
   won(daily)+' × '+days+'일 = '+won(total)
 ]:[
   '일을 못 한 전체 기간이 3일 이내예요. 산재보험법 제52조 단서에 따라 휴업급여가 나오지 않아요.',
   '4일로 바꿔서 처음 3일도 계산에 들어가는지 살펴보세요.'
 ]
 return {subject,question,steps,rate,daily,total,payable,line}
}
export function DayPay({auto}:{auto:boolean}){
 const [days,setDays]=useState<typeof choices[number]>(5)
 const [base,setBase]=useState<typeof bases[number]>(100000)
 const {subject,question,steps,total,payable}=absenceExample(auto,days,base)
 return <details className="sn-day-pay">
  <summary>일수와 하루 금액 바꿔 보기</summary>
  <b>{subject}</b>
  <p>{auto?'일을 쉬어서 줄어든 수입을 증명한 경우예요.':'2026년을 가정해요. 고령·부분취업·재요양 등 별도 기준은 제외해요.'}</p>
  <div className="sn-sketch-tabs" role="group" aria-label="일하지 못한 기간">{choices.map(n=>
   <button type="button" key={n} aria-pressed={days===n} onClick={()=>{silence();setDays(n)}}>{n}일</button>
  )}</div>
  <span>{auto?'하루 수입 감소액':'하루 평균임금'}</span>
  <div className="sn-sketch-tabs" role="group" aria-label="하루 기준 금액">{bases.map(n=>
   <button type="button" key={n} aria-pressed={base===n} onClick={()=>{silence();setBase(n)}}>{won(n)}</button>
  )}</div>
  <div aria-live="polite">
   <div aria-hidden="true" data-paid={payable} className="sn-day-strip">{Array.from({length:days},(_,i)=><span key={i}>{i+1}</span>)}</div>
   <b className="sn-day-total">계산 결과 · {won(total)}</b>
   <p>{question}</p>
   <ol>{steps.map(s=><li key={s}>{s}</li>)}</ol>
   <ReadButton title="계산 과정 듣기" text={[subject,question,...steps].join('\n')}/>
  </div>
 </details>
}
