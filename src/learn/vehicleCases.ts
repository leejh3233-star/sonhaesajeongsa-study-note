// 대물배상 시세하락손해 지급기준의 비교 예시. 사고일의 차령은 출고일 기준.
// 시간 경계를 눈으로 확인하기 위해 차령을 월 단위로 고르고 금액은 원으로 계산한다.
export function marketLoss(value:number,repair:number,months:number,early=false){
 const limit=early?24:60
 const ageOK=months<=limit
 const costOK=repair*5>value
 const rate=!ageOK?0:months<=12?(early?15:20):months<=24?(early?10:15):10
 const amount=costOK?repair*rate/100:0
 return {ageOK,costOK,rate,amount,threshold:value/5,limit}
}
export function turnShare(sharedLane:boolean,extra:0|10|20=0){
 // 이 연습의 수정 요소는 A의 현저한 과실 또는 중대한 과실 하나만 가정한다.
 const initial=sharedLane?0:40
 const a=initial+extra
 return {chart:sharedLane?'차11-2':'차11-3',initial,a,b:100-a}
}
// 쌍방 과실, 자차 선처리, 수리비 전액 인정. 이 연습은 전손·일부보험 등을 가정하지 않는다.
// 별도 정산 예에서는 보험사가 상대 책임액 전부를 구상할 수 있는 범위의 숫자만 제공한다.
export const repairAmounts=[1000000,2000000,3000000]
export const otherFault=[20,40,60,75]
export const carDeduction=(n:number)=>Math.min(500000,Math.max(200000,n/5))
export function prepay(cost:number,percent:number,byCase:boolean){
 const front=carDeduction(cost),paid=cost-front
 const liability=cost*percent/100
 // 판결 예는 보험사 지급분의 상대 책임액을 대위. 확정 부담 예는 구상금 수령 후 약관상 재산정.
 const recovery=byCase?paid*percent/100:liability
 const separately=byCase?front*percent/100:0
 const refund=byCase?0:front-carDeduction(cost-recovery)
 const personal=front-separately-refund
 return {front,paid,liability,recovery,separately,refund,personal,insurer:paid-recovery+refund}
}
export const hourly=(minutes:number,rate:number)=>minutes*rate/60
export const enginePrice=10_000_000
// 제48회 예시. 15년, 마지막 10%를 남기는 정액법. 완성된 달만 입력받는다.
export const engineWear=(months:number)=>enginePrice*9*Math.min(180,months)/1800
export const idleLoss=(daily:number,cost:number,days:number)=>Math.max(0,daily-cost)*days

export const priceQuestions=['41-손해사정이론-8','47-손해사정이론-29','차량-대물·차량-42-2','차량-대물·차량-48-1']
