// 금액은 모두 원. 그림 아래 밝힌 가정에서만 적용하며 법령·약관의 실제 지급액과 구분한다.
export function yearly(loss:number,limit:number,used:number){
 const left=Math.max(0,limit-used),deduct=Math.min(loss,left)
 return {left,deduct,paid:loss-deduct}
}
export function disappearing(loss:number){
 const base=Math.max(loss-100000,0)
 const paid=Math.min(loss,Math.round(base*105/100))
 return {base,paid,retained:loss-paid}
}
export function contribution(limit:number,first:boolean,loss=50000000,deductible=10000000,needed=80000000){
 const ratio=Math.min(limit/needed,1)
 const left=first?Math.max(0,loss-deductible):Math.round(loss*ratio)
 const payable=first?Math.round(left*ratio):Math.max(0,left-deductible)
 return {ratio,left,paid:Math.min(limit,payable)}
}
export function recovery(liability:number,loss=1000000,paid=800000){
 const missing=Math.max(0,loss-paid)
 const claim=Math.min(missing,liability)
 return {missing,claim,recover:Math.min(paid,liability-claim)}
}
export function surplus(limit:number,loss:number,hold=500000){
 const insured=Math.min(loss,limit)
 const ceded=Math.max(0,limit-hold)
 const recover=limit?Math.round(insured*ceded/limit):0
 return {insured,ceded,recover,net:insured-recover}
}
export function layer(loss:number,lower=400000,cover=500000){
 const before=Math.min(loss,lower),recover=Math.min(cover,loss-before)
 return {before,recover,after:loss-before-recover,net:loss-recover}
}
export function collision(aLoss:number,bLoss:number,aPct:number){
 const toB=Math.round(bLoss*aPct/100),toA=Math.round(aLoss*(100-aPct)/100)
 return {toB,toA,net:toB-toA}
}
export function careBand(score:number,dementia:boolean){
 if(score>=95)return '1등급'
 if(score>=75)return '2등급'
 if(score>=60)return '3등급'
 if(score>=51)return '4등급'
 if(!dementia)return '법정 치매 요건 미충족'
 return score>=45?'5등급':'인지지원등급'
}
