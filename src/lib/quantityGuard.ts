import entries from '../learn/checkedValues.json'
import {questionRef,type Ref} from '../learn/amendments'
import {secondLesson} from './basicLessons'
import {checkVisits} from './verifiedRules'
import {amountLinks,coversLinks} from './amountFacts'

// 산술을 별도 검사한 문항만 사용한다. 공식 답안이나 질문에 없는 금액을 추정하지 않는다.
// 49회 제3보험 6번은 날짜·급여 구분·총액을 따로 대조하므로 기존 검사를 그대로 쓴다.
const checked:Record<string,number[]>=entries
const fields=/([−-]?)[ \t]*([₩$]?)[ \t]*(\d+(?:,\d+)*(?:\.\d+)?)[ \t]*((?:[십백천]?[조억만]|천|백)?[ \t]*원(?!칙|본|가[가-힣]|료|래|고|소|단|문)|%p?|퍼센트|(?:미국[ \t]*)?달러|불(?![가-힣])|USD|SDR|유로|엔|파운드|위안|일(?!정|반|부|시|자|단|지|러|괄))?/gi
function measurements(text:string,days=false){
 const data:{value:number;unit:string;negative:boolean;display:string}[]=[]
 const normalized=text.replace(/[①-⑳]/g,' ').normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'')
   // '(−)15,000원'은 음수다. 금액 묶음이나 식의 괄호는 지우지 않는다.
   .replace(/\(\s*[−-]\s*\)(?=\s*[₩$]?\s*\d)/g,'−')
 for(const match of normalized.matchAll(fields)){
   const [,sign,symbol,n,raw]=match
   if(raw==='일'&&!days&&!symbol)continue
   const suffix=(raw||'').replace(/\s/g,'').toUpperCase().replace(/^(미국달러|USD|불)$/,'달러').replace('퍼센트','%')
   const prefix=symbol==='$'?'달러':symbol==='₩'?'원':''
   if(!prefix&&!suffix)continue
   const unit=prefix&&suffix&&prefix!==suffix?prefix+suffix:prefix||suffix
   // 쉼표가 숫자 셋을 잘못 나누면 같은 금액으로 처리하지 않는다.
   const value=n.includes(',')&&!/^\d{1,3}(?:,\d{3})+(?:\.\d+)?$/.test(n)?NaN:Number(n.replaceAll(',',''))
   // 식의 뺄셈 기호와 결과의 음수 부호를 구분한다.
   const before=sign?normalized.slice(Math.max(0,match.index!-25),match.index):''
   const binary=/(?:\d(?:[ \t]*(?:[십백천]?[조억만]|천|백)?[ \t]*(?:원|달러|%p?|USD|SDR|일|유로|엔|파운드|위안)?)?|[)\]])[ \t]*$/i.test(before)
   data.push({value,unit,negative:!!sign&&!binary,display:n+unit})
 }
 return data
}
const key=(n:{value:number;unit:string})=>n.value+'|'+n.unit
export function amountPlan(q:Ref){
 if(q.stage!==2||checkVisits(q))return
 const id=questionRef(q),results=checked[id]
 if(!results)return
 const note=secondLesson({id,group:''})?.note
 if(!note)return
 const links=amountLinks(id)
 const days=id==='재물-회계원리-43-12'||links.some(([s])=>s.includes('일'))
 const first=measurements(note[0],days),all=[...first,...measurements(note[1],days)]
 const values=new Set(results.map(Math.abs))
 // 풀이에만 등장한 별도 예제 수치를 시험 답안에 강제하지 않는다.
 const fixed=new Set(links.flatMap(([s])=>measurements(s,days).map(key)))
 const required=[...new Set(first.filter(v=>values.has(v.value)||fixed.has(key(v))).map(v=>v.display))]
 const losses=first.filter(n=>n.negative&&n.value>0&&results.includes(-n.value))
 const allowed=new Set(all.map(key))
 const signed=new Set(all.filter(n=>n.negative).map(key))
 return {required,losses,allowed,first,signed,days,links}
}
export const quantityConflict='AI 풀이의 금액·통화·비율이 기본 해설과 다르거나 필요한 수치가 빠져서 보류했어요. 문제의 단위와 기본 풀이에서 계산 과정을 확인하세요.'
export function amountInstruction(q:Ref){
 const plan=amountPlan(q)
 if(!plan)return ''
 return [
   '이 문제에는 앱에서 산술을 확인한 예제가 있다. 내장 답안에 제시된 금액, 부호와 단위를 그대로 사용하고 임의로 만 원, 억 원, 달러 등 단위를 바꾸지 않는다. 추가 금액·비율·가정 예시를 만들지 않는다. 풀이의 연습 조건은 실제 지문과 구별한다.',
   plan.required.length?'answer 본문에 아래 수치를 각각 해당하는 항목과 함께 포함한다. 각 결과 바로 뒤에 단위를 붙인다. 동일한 값 한 번은 충분하다.\n'+plan.required.map(s=>plan.losses.some(n=>n.display===s)?'−'+s:s).join(' / '):'',
   plan.links.length?'answer에 다음 기준 문구를 그대로 활용한다. 숫자를 나열만 하거나 다른 대상 또는 시점에 붙이지 않는다. 각 기호와 수치, 단위를 원래 뜻에 맞춰 유지한다.\n'+plan.links.map(([s])=>s).join('\n'):''
 ].filter(Boolean).join('\n')
}
export function checkAmounts(q:Ref,result:{answer:string;explanation:string;check:string}){
 const plan=amountPlan(q)
 if(!plan)return
 if(!coversLinks(plan.links,result.answer))return quantityConflict
 const values=measurements(result.answer,plan.days)
 const allowedAnswer=new Set(plan.first.map(key))
 const negativeAnswer=new Set(plan.first.filter(n=>n.negative).map(key))
 if(values.some(n=>!Number.isFinite(n.value)||!allowedAnswer.has(key(n))||n.negative&&!negativeAnswer.has(key(n))))return quantityConflict
 const listed=new Set(values.map(key))
 if(plan.first.some(n=>plan.required.includes(n.display)&&!listed.has(key(n))))return quantityConflict
 if(plan.losses.some(n=>!values.some(v=>key(v)===key(n)&&v.negative)))return quantityConflict
 const added=measurements(result.explanation+'\n'+result.check,plan.days)
 if(added.some(n=>!Number.isFinite(n.value)||!plan.allowed.has(key(n))||n.negative&&!plan.signed.has(key(n))))return quantityConflict
}
