// 기출에 주어진 달러 한도와 가정만 적용한다. 법정 한도를 톤수에서 환산한 금액이 아니다.
export function limitSplit(year:40|43){
 const direct=year===40
 const crew=direct?200000:100000
 const personCap=direct?80000:600000
 const propertyCap=direct?60000:300000
 const first=Math.min(crew,personCap)
 const unpaid=crew-first
 const spare=personCap-first
 // 같은 사고에서 양 선주가 서로 청구하는 금액만 상계한다. 각 화주와 부두는 별도다.
 const claims:[string,number][]=direct
  ?[['B 화물',60000/2],['부두',20000/2],['B 선박',(120000+40000)/2-(60000+20000+40000)/2]]
  :[['B 선박',150000+50000],['C 선박',240000],['C 화물',40000],['김 양식장',120000]]
 const property=claims.reduce((s,a)=>s+a[1],0)
 if(unpaid)claims.push(['선원 추가',unpaid])
 const pool=property+unpaid
 const share=Math.min(1,propertyCap/pool)
 const paid:[string,number][]=claims.map(([s,v])=>[s,Math.round(v*share*100)/100])
 const more=unpaid*share
 return {crew,personCap,propertyCap,first,unpaid,spare,property,pool,claims,paid,share,more,received:first+more,owed:unpaid-more}
}

// 제49회 1번. 일반비 합의는 쌍방의 과실 비율로 정산하고, 각 공격비 인정액을 상대가 부담하는 풀이 예.
export function fees49(){
 const claimA=250000+100000+150000,claimB=1200000+800000
 const agreed=20000*80/100
 const outgoing=agreed*80/100,incoming=agreed*20/100
 const net=20000+outgoing-incoming
 const a=net*claimA/(claimA+claimB),b=net-a
 const attack=10000*80/100
 const recover=(10000-attack+a)*250000/claimA
 const defence=(20000+attack+b)*3/4
 const hull=250000-250000*20/100
 const liability=Math.min(claimB*80/100,1000000)*3/4
 return {claimA,claimB,agreed,outgoing,incoming,net,a,b,attack,recover,defence,hull,liability,total:hull+liability+recover+defence-30000}
}
