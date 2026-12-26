// 입력은 0.01점 단위의 정수로 계산한다. 평균 표시를 반올림해 판정하지 않는다.
export function hundredths(raw:string) {
 const s=raw.trim()
 if(!s)return null
 if(!/^(?:[0-9]{1,3})(?:\.[0-9]{1,2})?$/.test(s))return NaN
 const [whole,frac='']=s.split('.')
 const value=Number(whole)*100+Number(frac.padEnd(2,'0'))
 return value<=10000?value:NaN
}
export function analyze(scores:string[]){
 const values=scores.map(hundredths)
 const missing=values.filter(x=>x===null).length
 const invalid=values.some(x=>Number.isNaN(x))
 const known=values.flatMap((x,i)=>x!==null&&Number.isFinite(x)?[{i,score:x,toFloor:Math.max(0,4000-x)}]:[]).sort((a,b)=>a.score-b.score||a.i-b.i)
 const floorGap=known.reduce((n,k)=>n+k.toFloor,0)
 const total=known.reduce((n,k)=>n+k.score,0)
 const complete=!!scores.length&&known.length===scores.length
 const meanGap=complete?Math.max(0,6000*scores.length-total):null
 const extra=meanGap===null?null:Math.max(0,meanGap-floorGap)
 const needed=extra===null?null:floorGap+extra
 return {values,known,missing,invalid,complete,floorGap,total:complete?total:null,meanGap,extra,needed}
}

export const displayed=(n:number)=>Number((n/100).toFixed(2)).toLocaleString('ko-KR',{maximumFractionDigits:2})
export const scoreMean=(total:number,n:number)=>Number((total/n/100).toFixed(4)).toLocaleString('ko-KR',{maximumFractionDigits:4})

// 추가 학습량을 생각해 보는 한 가지 배분 예시. 모든 연산은 0.01점 단위로 한다.
// ① 과목별 40점 ② 사용자가 정한 과목 ③ 여전히 부족하면 낮은 순서대로 60점까지.
export function practiceTarget(scores:string[],first:boolean,preferred=-1){
 const {complete,total,known,values,needed,extra,floorGap}=analyze(scores)
 if(!complete||total===null||extra===null||needed===null)return null
 const base=values as number[]
 const byQuestion=first&&base.every(n=>n%250===0)
 const goal=base.map(s=>Math.max(4000,s))
 let left=extra
 function raise(i:number,limit:number){
  const add=Math.min(Math.max(limit-goal[i],0),left)
  goal[i]+=add
  left-=add
 }
 if(Number.isInteger(preferred)&&preferred>=0&&preferred<goal.length)raise(preferred,10000)
 for(const {i} of known)raise(i,6000)
 const required=6000*base.length
 const rows=base.map((score,i)=>{
  const toFloor=Math.max(0,4000-score)
  const gain=goal[i]-score
  const allowed=Math.max(0,Math.min(score-4000,total-required))
  return {score,goal:goal[i],gain,toFloor,toMean:gain-toFloor,allowed}
 })
 return {rows,byQuestion,total,target:total+needed,required,floorGap,extra,needed}
}
export const roundList=Array.from({length:13},(_,i)=>i+37)
export const recent=roundList.slice(-5)
// 각 문항을 한 쟁점에만 넣는다. 같은 회차에 여러 문항이 나와도 회차 수는 한 번으로 센다.
export type Occurrence={id:string;round:number;number:number;points:number;topic:string}
export function summarizeIssues<T extends Occurrence>(items:T[],topic:(q:T)=>string,marked:Set<string>,periods=roundList) {
 const groups=new Map<string,T[]>(),last5=periods.slice(-5)
 for(const q of items)if(periods.includes(q.round)){
   const tag=topic(q)
   if(!tag)continue
   if(!groups.has(tag))groups.set(tag,[])
   groups.get(tag)!.push(q)
 }
 return [...groups].map(([tag,examples])=>{
   const years=new Set(examples.map(p=>p.round))
   const hits=last5.filter(year=>years.has(year)).length
   const top=years.size*2>=periods.length||hits>=3
   const ordered=[...examples].sort((a,b)=>b.round-a.round||a.number-b.number)
   const flagged=ordered.filter(q=>marked.has(q.id))
   const points=ordered.reduce((s,q)=>s+q.points,0)
   return {tag,ordered,years,hits,flagged,points,top}
 }).sort((a,b)=>Number(b.top)-Number(a.top)||b.years.size-a.years.size||b.hits-a.hits||b.ordered.length-a.ordered.length||a.tag.localeCompare(b.tag,'ko'))
}

// 제45~49회를 한 회씩 가리고 그 이전 자료로만 같은 연습 규칙을 적용한다.
export function retrospective<T extends Occurrence>(items:T[],topic:(q:T)=>string){
 return recent.map(round=>{
   const before=roundList.filter(x=>x<round)
   const chosen=new Set(summarizeIssues(items,topic,new Set(),before).filter(x=>x.top).map(x=>x.tag))
   const seen=items.filter(q=>q.round===round),hit=seen.filter(q=>chosen.has(topic(q)))
   return {round,topics:chosen.size,total:seen.length,matched:hit.length}
 })
}
