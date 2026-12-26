// 단순화한 금액 그림의 입력은 모두 1원 단위로 나누어 떨어진다.
// 상계 전 각 차의 책임, 공제 가능한 세액, 필요한 항목만 더한 견적을 따로 본다.
export function crashLoss(ownFault:number,own=1_000_000,other=600_000){
 const otherFault=100-ownFault
 return {own,other,ownFault,otherFault,get:own*otherFault/100,give:other*ownFault/100}
}
export function payTax(gross:number,deductiblePercent:number){
 const tax=gross/11,refund=tax*deductiblePercent/100
 return {tax,net:gross-tax,refund,loss:gross-refund}
}
export function garageEstimate(replace:boolean,overlap:boolean){
 const parts=replace?150000:0,work=60000,paint=40000
 const extra=overlap?0:20000
 return {parts,work,paint,extra,total:parts+work+paint+extra}
}
export function wreck(keep:boolean,expenses:boolean){
 const original=8_000_000,scrap=1_500_000
 const deduct=keep?scrap:0,extra=expenses?300000:0
 return {original,scrap,deduct,extra,total:original-deduct+extra}
}
export function goods(count:number,resale:boolean){
 const value=count*30000,sale=resale?count*5000:0
 return {value,sale,total:value-sale}
}
