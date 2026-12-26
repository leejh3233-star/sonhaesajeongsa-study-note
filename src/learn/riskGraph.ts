// 제46회 손해사정이론 19번의 재산 단위. 세로축은 크기 비교만 하며 시험지는 효용의 수치를 주지 않는다.
const before=50, after=10, lossChance=.2, certain=18
const mean=before*(1-lossChance)+after*lossChance
const fair=before-mean, cap=before-certain
export const riskValues={before,after,lossChance,certain,mean,fair,cap,extra:mean-certain}
export function fullCoverage(price:number){
 const left=before-price
 return {price,left,loading:price-fair,relative:Math.sign(left-certain)}
}
// E=0, B=1로 놓고 두 이차곡선을 잇는다. (18, .8)에서 기울기를 맞춘 오목한 학습용 곡선.
// 좌표는 점의 위치를 그리는 데만 쓰고, 보험료 및 선택 기준은 문제에서 읽은 확실성등가 18로 계산한다.
export function utilityHeight(money:number){
 const expected=1-lossChance
 if(money>=certain){
  const t=(money-certain)/(before-certain)
  return expected+lossChance*t*(1.5-.5*t)
 }
 const t=(money-after)/(certain-after)
 const slope=lossChance*1.5*(certain-after)/(before-certain)
 return expected*t+(expected-slope)*t*(1-t)
}
