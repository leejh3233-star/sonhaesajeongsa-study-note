// 출제 당시 시행본에서 근거로 사용했고, 2026.12.26 대조 시 삭제로 표시된 조문.
// 조문 밑의 개정일은 시행일과 다를 수 있다. 삭제일 추정에는 사용하지 않는다.
const noLongerInForce:Record<string,string[]>={
 보험업법:['13','14','15','16','17','19','95-3','95-4','102','102-4','102-5'],
 보험업법시행령:['6','19','20','21-3','23','24','42-3','42-4'],
 산업재해보상보험법:['125'],
 산업재해보상보험법시행령:['125'],
 자동차손해배상보장법:['16'],
 자동차손해배상보장법시행령:['18'],
 자동차손해배상보장법시행규칙:['11'],
 정보통신망이용촉진및정보보호등에관한법률:['32-3'],
 정보통신망이용촉진및정보보호등에관한법률시행령:['18-2']
}
export function sectionNumber(n:string){
 return '제'+(n.includes('-')?n.replace('-','조의'):n+'조')
}
export function deletedSections(title:string,numbers:string){
 const old=noLongerInForce[title.replace(/\s/g,'')]
 return old&&numbers?numbers.split(',').filter(n=>old.includes(n)).map(sectionNumber):[]
}
export function legacyLabel(title:string,numbers:string,comparison:boolean){
 const sections=deletedSections(title,numbers)
 if(!sections.length)return ''
 return (comparison?'삭제된 조문 확인 · ':'출제 당시 조문 · ')+sections.join('·')+(comparison?'':' (현재 삭제)')
}
