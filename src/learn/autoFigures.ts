// 산식의 한 단계만 보이기 위한 한정된 가정. 책임 제한이나 과실 등을 따로 명시한 예만 계산한다.
export function annuityCap(n:number){
 const whole=n===0?230:260
 const pause=n===2?30:0
 const factor=whole-pause
 const capped=Math.min(factor,240)
 return {whole,pause,factor,capped,amount:capped*1_000_000}
}
export function wageDrop(day:number){
 const count=10
 const drop=count*day
 return {drop,amount:drop*85/100}
}
export function workerPortion(fault:number){
 const percent=100-fault
 const worker=(10_000_000-6_000_000)*percent/100
 const fund=6_000_000*percent/100
 return {percent,worker,fund,both:worker+fund}
}
export function phaseIncome(n:number){
 const wages=[0,1_200_000,1_200_000][n]
 const later=[1_800_000,1_800_000,2_400_000][n]
 const first=wages*11,second=later*(31-11)
 return {wages,later,first,second,total:first+second}
}

export function inCare(grade:number){
 const limit=grade<=2?60:grade<=4?30:15
 const actual=45,days=Math.min(actual,limit)
 return {limit,actual,days,amount:days*130_000}
}
// 45회 자동차보험 2번의 대인배상 사고부담금. 개정 전·후 약관의 조건을 비교한다.
export function returnShare(index:number){
 const before=index===1
 const compulsory=index===0||!before?360_000_000:10_000_000
 const extra=index===0?770_000_000:100_000_000
 return {compulsory,extra,sum:compulsory+extra}
}
