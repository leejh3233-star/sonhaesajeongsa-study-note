import prompts from './demands.json'
import groups from './demandKinds.json'
import {roundList,recent,type Occurrence} from './scoring'

// 배점 0은 시험지에 따로 나눈 점수가 없다는 뜻이다. 한 행에 여러 조건을 물으면 태그만 겹친다.
type Prompt=[kinds:string, points:number, question:string, count?:number]
type Kinds=Record<string,[name:string,cue:string]>
export const demands=prompts as unknown as Record<string,Prompt[]>
export const demandKinds=groups as unknown as Record<string,Kinds>
export const questionStyles:Kinds={
 x:['틀린 설명 찾기','맞는 문장에는 동그라미를 치고 틀린 부분 한 곳을 찾아 고쳐 말해 보세요. 정답으로 고른 문장 자체는 틀려요.'],
 o:['맞는 설명 찾기','보기마다 누가, 언제, 무엇을 하는지 세 부분으로 끊어요. 조건이 모두 맞는 문장을 골라요.'],
 n:['조건에서 빠지는 것','먼저 포함되는 조건을 짧게 적어요. 그 조건을 벗어나는 항목을 찾고 예외가 있는지 살펴요.'],
 g:['조합과 개수 판단','가·나·다를 각각 판단하고 마지막에 보기를 봐요. 고르라는 것이 맞는 항목인지 틀린 항목인지 다시 읽어요.'],
 v:['값·용어·조건 대입','어떤 값이나 표현을 구하는지 먼저 말해요. 단위와 조건을 넣은 뒤 보기와 대조해요.']
}
export function pointLabel([,points,,n]:Prompt){
 if(!points)return ''
 return n?'각 '+points/n+'점 · '+n+'개':points+'점'
}
export const demandKey=(id:string)=>'book:demand:'+id
// 빈 문자열은 표시가 없는 상태다. 1은 답에 썼을 때, 2는 다시 확인할 항목에만 쓴다.
export function validMarks(id:string,value:unknown):value is string{
 const n=demands[id]?.length
 return !!n&&typeof value==='string'&&(value===''||value.length===n&&/^[012]+$/.test(value)&&/[12]/.test(value))
}
export function markItem(id:string,current:string,index:number,choice:'1'|'2'){
 const n=demands[id]?.length
 if(!n||!Number.isInteger(index)||index<0||index>=n||!validMarks(id,current))return current
 const result=[...(current||'0'.repeat(n))]
 result[index]=result[index]===choice?'0':choice
 return result.some(m=>m!=='0')?result.join(''):''
}
export function promptText([,,label]:Prompt){
 return label.replace(/([①-⑳㉮-㉻])\s*[~∼]\s*(?=[①-⑳㉮-㉻])/g,'$1부터 ')
  .replace(/[①-⑳]/g,c=>' '+(c.charCodeAt(0)-'①'.charCodeAt(0)+1)+'번')
}
export function patternStats<T extends Occurrence>(code:string,items:T[],style:(id:string)=>string|undefined){
 const second=demandKinds[code]
 const kinds=second||questionStyles
 const newest=items.filter(p=>roundList.includes(p.round)).sort((a,b)=>b.round-a.round||a.number-b.number)
 return Object.entries(kinds).map(([key,[name,cue]])=>{
  const questions=newest.filter(q=>second?demands[q.id]?.some(row=>row[0].includes(key)):style(q.id)===key)
  const years=new Set(questions.map(q=>q.round))
  const hits=recent.filter(y=>years.has(y)).length
  return {key,name,cue,years,hits,questions}
 }).filter(r=>r.questions.length>0).sort((a,b)=>b.years.size-a.years.size||b.hits-a.hits||b.questions.length-a.questions.length||a.name.localeCompare(b.name,'ko'))
}
