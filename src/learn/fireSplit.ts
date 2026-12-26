// 재물 2차 제49회 2번과 제38회 4번. 과실·경감은 지문의 전체 손해에 한 번 적용한다.
// 원 단위로 계산한다. 피해자에게 미보전 손해를 우선 남긴 다음에만 대위할 여지가 있다.
export function priorityShare(year:49|38){
 const modern=year===49
 const total=modern?3_000_000_000:40_000_000+50_000_000+2_000_000
 const paid=modern?1_600_000_000:60_000_000
 const rate=modern?100-40:50
 const due=total*rate/100
 const short=total-paid
 const victim=Math.min(short,due)
 const insurer=Math.min(paid,due-victim)
 const layers=modern?[Math.min(1_000_000_000,victim),Math.min(500_000_000,Math.max(0,victim-1_000_000_000))]:[victim]
 return {total,paid,rate,due,short,victim,insurer,layers}
}

// 제43회 1번. 법정 책임 한도 안의 타인 재물손해만 계산한다.
export function statutory43(){
 const loss=1_000_000_000,cap=1_000_000_000
 return {loss,cap,covered:Math.min(loss,cap)}
}

// 제47회 1번. 주어진 내부 분담비율을 적용하는 연습으로 손해배상채무와 보험금은 구분한다.
export function neighbour47(){
 const total=15_000_000+5_000_000
 const liability=total*50/100
 const company=liability*30/100
 const worker=liability*70/100
 const a=Math.max(0,company-5_000_000)
 const c=Math.max(0,worker-500_000)
 const building=100_000_000-12_000_000
 const cleanup=Math.min(15_000_000,building*10/100)
 const buildingPayment=building+cleanup+2_000_000
 return {total,liability,company,worker,a,c,buildingPayment}
}
