// 그림에 표시하는 제한된 가상 조건. 실제 청구액 추정에는 사용하지 않는다.
export function leaveExample(days:number){
 const daily=150_000*7/10
 return days<=3?0:daily*days
}
export function liabilityExample(rule:number){
 const paid=rule===2?3_000_000:0,remaining=9_000_000-paid
 const a=rule===0?12_000_000:Math.min(remaining,12_000_000)
 const b=rule===0?6_000_000:Math.min(remaining,6_000_000)
 const first=remaining*a/(a+b)
 return {paid,remaining,a,b,first,second:remaining-first}
}
export function ownerLoss(percent:number){
 const revenue=10_000_000,expenses=4_000_000,other=2_000_000
 const own=revenue-expenses-other
 return {revenue,expenses,other,own,loss:own*percent/100}
}

export function gasLimitExample(variant:number){
 const loss=[120,120,16][variant]*1_000_000
 const cap=variant===0?80_000_000:150_000_000
 return {cap,loss,amount:Math.max(20_000_000,Math.min(loss,cap))}
}
export function averageExample(variant:number){
 // 윤년이 아닌 1~3월 중 법정 제외 기간과 그 임금을 짝으로 뺀다.
 const pay=9_000_000-(variant===1?200_000:0)
 const days=90-(variant===1?10:0)
 const normal=variant===2?120_000:90_000
 const daily=pay/days
 return {pay,days,normal,daily,amount:Math.max(normal,daily)}
}
