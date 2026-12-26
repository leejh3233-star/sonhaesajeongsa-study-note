// 단위는 원, 확률은 100분율이다. 원표의 합이 100이 아니어도 정규화하거나 임의로 고치지 않는다.
export const outcomes={
 '40-20':{loss:[0,100000000,300000000,500000000],pc:[60,20,10,10],part:1,whole:2,limit:200000000},
 '46-12':{loss:[0,2000,5000,10000],pc:[85,10,4,1],part:1,whole:2,limit:4000},
 '42-9':{loss:[0,5000000,7000000,9000000],pc:[60,20,15,5],deductible:3000000,part:1,whole:1},
 '48-37':{loss:[0,1000000,5000000,8000000],pc:[50,30,20,10],deductible:4000000,part:1,whole:1},
 '41-17':{loss:[0,1000000,5000000,10000000],pc:[70,10,10,10],part:7,whole:10,limit:7000000},
 '49-22':{loss:[0,12000000,50000000,60000000,80000000],pc:[78,10,6,5,1],part:5,whole:8,limit:50000000}
}
export type Problem=keyof typeof outcomes
export function lossLines(k:Problem){
 const d=outcomes[k]
 const sum=(items:number[])=>items.reduce((a,b)=>a+b,0)
 const rows=d.loss.map((loss,i)=>{
  const net='deductible' in d?Math.max(0,loss-d.deductible):loss
  const pay=Math.min('limit' in d?d.limit:Infinity,net*d.part/d.whole),chance=d.pc[i]
  return {loss,chance,pay,piece:pay*chance/100}
 })
 const mass=sum(d.pc),total=sum(rows.map(r=>r.piece))
 return {rows,mass,total,expected:mass===100?total:null}
}
