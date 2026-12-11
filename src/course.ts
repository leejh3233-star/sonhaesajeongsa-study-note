export const COURSES={
  공통:['보험업법','보험계약법','손해사정이론','공통'],
  신체:['의학이론','책임·근재','제3보험','자동차보험'],
  재물:['회계원리','해상보험','책임·화재·기술'],
  차량:['대물·차량','구조·정비']
} as const
export type Track=keyof typeof COURSES
export type CourseSubject=typeof COURSES[Track][number]
export const tracks=Object.keys(COURSES) as Track[]
export const label=(s:string)=>s==='공통'?'법률 표현':s==='자동차보험'?'대인·자기신체':s
export const courseName=(t:Track)=>t==='공통'?'1차 공통':t+' 2차'
const select=():Track=>{
  try {
    const h=decodeURIComponent(location.hash.slice(1)) as Track
    if (tracks.includes(h)) return h
    const s=localStorage.getItem('sonhae:track') as Track
    if (tracks.includes(s))return s
  } catch {}
  return '신체'
}
export const TRACK=select()
export const SUBJECTS:readonly CourseSubject[]=COURSES[TRACK]
export const eligible=(s:string):s is CourseSubject=>SUBJECTS.some(x=>x===s)
export const choices=SUBJECTS.map((id,i)=>({id,label:label(id),color:['#007969','#6642be','#b34c18','#2452ac'][i]}))
export const prefix='sonhae-study:v2:'+TRACK+':'
export function chooseCourse(t:Track){
  if(t===TRACK)return
  try {localStorage.setItem('sonhae:track',t)} catch{}
  location.hash=encodeURIComponent(t)
}
window.addEventListener('hashchange',()=>{if(select()!==TRACK)location.reload()})
document.documentElement.dataset.course=TRACK
document.title=courseName(TRACK)+' · 손해사정사 공부노트'
