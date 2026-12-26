// 어린이놀이시설 안전관리법 시행령 별표 7. 등급은 1~14급 순서, 원표 단위는 만 원.
// 제43회 당시와 2025.6.18 이후 가입·갱신 기준 두 시점만 비교한다.
const playRates=[
 [[1500,800,800,700,700,400,400,180,180,120,120,60,60,60],[2000,1000,1000,900,900,500,500,240,240,160,160,80,80,80]],
 [[8000,7200,6400,5600,4800,4000,3200,2400,1800,1500,1200,1000,800,500],[10000,9000,8000,7000,6000,5000,4000,3000,2250,1880,1500,1250,1000,630]],
 [[8000],[10000]],
 [[200],[250]],
] as const
export const losses=['부상','장해','사망','재산']
export function playLimits(kind:number,grade:number){
 const rates=playRates[kind]
 if(!rates||!Number.isInteger(grade)||grade<1||grade>14)return
 const i=kind<2?grade-1:0
 return {label:losses[kind]+(kind<2?' '+grade+'급':''),prior:rates[0][i]*10000,after:rates[1][i]*10000}
}
