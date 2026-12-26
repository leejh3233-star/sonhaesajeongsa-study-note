// 제44회 자동차보험 3번. 2021년 8월 KB 개인용 약관 인쇄 63·65~66쪽.
// 당시 표만 재현한다. 현재 계약이나 장해·부상 책임보험 한도와 섞지 않는다.
export const injuryAwards=[
  2000000,1760000,1520000,1280000,
  750000,500000,400000,300000,
  250000,200000,200000,150000,150000,150000,
] as const
export const lossAwards=[
  [45,4000000],[35,2400000],[27,2000000],[20,1600000],
  [14,1200000],[9,1000000],[5,800000],[0,500000],
] as const
export function lossBand(rate:number){
  if(!Number.isFinite(rate)||rate<=0||rate>=50)return null
  const i=lossAwards.findIndex(([threshold])=>rate>=threshold)
  const [start,amount]=lossAwards[i]
  return {amount,start,end:i===0?50:lossAwards[i-1][0]}
}
