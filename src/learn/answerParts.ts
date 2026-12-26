import examples from './answerSteps.json'
import {worked} from './library'
import {secondLesson} from '../lib/basicLessons'
import {demands} from './demands'

// 답안에 적은 순서 그대로 문단을 가리킨다. 공통 조건과 계산 과정은 여러 물음에 함께 연결할 수 있다.
// 1..9 다음 문단은 A, B 순서다. 원문이나 작성 중인 답안을 분할하거나 외부로 보내지 않는다.
export const answerSteps=examples as unknown as Record<string,[paragraphs:string,hint:string][]>
export function exampleLines(id:string){
 const lesson=secondLesson({id,group:''})
 return linesFrom(lesson?.note[0])
}
const linesFrom=(s?:string)=>s?.split(/\n+/).map(x=>x.trim()).filter(Boolean)??[]
export function stepFor(id:string,i:number){
 const row=demands[id]?.[i],pick=answerSteps[id]?.[i]
 if(!row||!pick)return
 const [range,hint]=pick
 const lesson=secondLesson({id,group:''})
 const lines=linesFrom(lesson?.note[0])
 const indices=[...range].map(c=>parseInt(c,36)-1)
 if(indices.some(n=>!lines[n]))return
 const text=indices.map(n=>lines[n]).join('\n')
 const shared=answerSteps[id].some(([code],j)=>j!==i&&[...range].some(c=>code.includes(c)))
 return {row,hint,text,shared,condition:worked[id]?.[10]||'',indices,why:lesson?.note[1]||''}
}
export function startItem(id:string,marks:string){
 const pending=marks.indexOf('2')
 if(pending!==-1&&demands[id]?.[pending])return pending
 const next=marks.indexOf('0')
 return next!==-1&&demands[id]?.[next]?next:0
}
