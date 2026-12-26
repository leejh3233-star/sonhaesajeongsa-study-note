// 제38회 1번과 제41회 1번의 사례 조건만 계산한다. 상해와 후유장애는 각각 한도를 적용한다.
export function machineBenefits(example:0|1|2){
 const hired=example===0,liability=example!==1
 const injury=hired?40_000_000:60_000_000
 const disability=hired?460_000_000:340_000_000
 const percent=hired?80:50
 const dueInjury=injury*percent/100
 const dueDisability=disability*percent/100
 const due=dueInjury+dueDisability
 const firstInjury=liability?Math.min(dueInjury,hired?20_000_000:30_000_000):0
 const firstDisability=liability?Math.min(dueDisability,hired?100_000_000:150_000_000):0
 const first=firstInjury+firstDisability
 const extra=liability?due-first:0
 const other=liability?0:Math.min(due,200_000_000)
 // 제41회 두 가정에서 상해와 장애에 각각 받을 대인 또는 무보험차상해 금액이 같다.
 const selfInjury=hired?0:Math.min(injury-dueInjury,30_000_000)
 const selfDisability=hired?0:Math.min(disability-dueDisability,100_000_000)
 const self=selfInjury+selfDisability
 return {injury,disability,percent,dueInjury,dueDisability,due,firstInjury,firstDisability,first,extra,other,selfInjury,selfDisability,self}
}
