// 0은 아직 안 푼 조건, 1은 마지막에 맞힌 조건, 2는 다시 풀 조건이다.
// 시험 득점과 구분한다. 순서가 바뀌면 해당 묶음의 버전부터 올린다.
export const conditionSizes={B8:3,V4:8,V6:9,A8:2,S37:2,S39:1,F21:4,W5c:2} as const
export type ConditionId=keyof typeof conditionSizes
export function conditionId(v:string):v is ConditionId{
 return Object.hasOwn(conditionSizes,v)
}
// W5c는 놀이시설 기출만 따로 그린 그림으로 W5 단원에 속한다.
export const conditionUnit=(id:ConditionId)=>id==='W5c'?'W5':id
export const conditionKey=(id:ConditionId)=>'book:condition:'+id
export function validConditions(id:ConditionId,s:unknown):s is string{
 return typeof s==='string'&&(s===''||s.length===conditionSizes[id]&&/^[012]+$/.test(s)&&/[12]/.test(s))
}
export function updateCondition(id:ConditionId,prev:string,i:number,right:boolean){
 if(!validConditions(id,prev)||!Number.isInteger(i)||i<0||i>=conditionSizes[id])return prev
 const s=prev||'0'.repeat(conditionSizes[id])
 return s.slice(0,i)+(right?'1':'2')+s.slice(i+1)
}
export function resumeCondition(s:string){
 const next=s.indexOf('0')
 return next>=0?next:Math.max(0,s.indexOf('2'))
}
