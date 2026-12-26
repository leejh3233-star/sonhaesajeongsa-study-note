// 제48회 제3보험 6번 중 7월 1일. 계약 A는 문제 풀이와 같이 표준형으로 가정.
// 제증명수수료는 제외하고 공제금액이 같은 담보끼리만 묶는다.
export function splitBills(group:number){
 const spend=[100_000,200_000,500_000][group]
 const keepA=group===0?Math.max(15_000,spend*.2):Math.max(20_000,spend*.3)
 const keepB=group===0?Math.max(10_000,spend*.2):Math.max(30_000,spend*.3)
 const a=spend-keepA,b=group===1?0:spend-keepB
 const limit=spend-Math.min(keepA,b?keepB:keepA)
 const total=Math.min(a+b,limit)
 return {spend,a,b,total,first:total*a/(a+b),second:total*b/(a+b)}
}

// 제47회 제3보험 6번의 2023년 급여 부분. 상한과 연간 누계는 이 지문에 국한한다.
export function capRefund(){
 const feb=3_000_000,july=2_000_000,ceiling=4_000_000
 const yearly=feb+july
 const refund=Math.max(0,yearly-ceiling)
 const burden=july-refund
 return {feb,july,ceiling,yearly,refund,burden,paid:burden*8/10}
}

// 명시적으로 두 명을 지정한 예. '상속인' 지정 시의 결격 쟁점과 구별한다.
export function splitBenefit(cause:number){
 const total=100_000_000,share=total*6/10
 const a=cause===1?0:share,b=cause===2?0:total-share
 return {a,b,paid:a+b,except:total-a-b}
}

export function ratedBenefit(rate:number){
 return 50_000_000*rate/100
}
