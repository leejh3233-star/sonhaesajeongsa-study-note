import {amountInstruction,checkAmounts} from './quantityGuard'
import {demands,pointLabel} from '../learn/demands'
import choices from '../learn/optionNotes.json'
import {worked} from '../learn/library'
import {wording} from '../learn/wording'
import {sectionNumber,legacyLabel} from '../learn/lawPeriods'
import {actNames,caseDates,dateText} from '../learn/caseDates'
import {questionRef,type Ref} from '../learn/amendments'
import citations from '../learn/citations.json'
import writing from '../writing.json'
import edits from '../learn/edits.json'
import {firstLesson,secondLesson} from './basicLessons'
import {firstAnswerKey,answerMarks} from './answerKeys'
import {essayRule,hasUnsupportedClaim,holdReason,reviewDate,reviewError,ruleInstruction,rulesFor,statusFor,updatesFor} from './verifiedRules'

// 이 모듈은 수록된 공개 자료와 자체 해설만 읽는다. 학습자의 선택·작성 내용·계정은 참조하지 않는다.
const refs:Record<string,string[]>=citations, alternatives:Record<string,string[]>=choices
const revisions:Record<string,string[]>=edits
const modes:Record<string,string>={
 x:'선택해야 하는 보기에 틀린 내용이 있다. 맞는 나머지 보기가 왜 정답이 아닌지도 설명한다.',
 o:'맞는 내용을 고른다. 틀린 보기는 잘못된 말과 이유, 바른 문장을 구별한다.',
 n:'해당하지 않는 것을 고른다. 분류와 사실의 진위를 혼동하지 않는다.',
 g:'각 항목을 먼저 따져 보고 조합 또는 개수를 선택한다.',
 v:'조건과 단위를 적용해 값 또는 표현을 찾는다.',
 a:'비채점 문항이다. 단일 답을 지정하지 않는다.'
}
export const studyEdition=reviewDate+'-2.6.0'
export function agreedChoice(q:Ref){
 if(q.stage!==1)return ''
 const key=firstAnswerKey(q.year-1977,q.subject,q.number)
 return key.kind==='graded'?answerMarks(key.answers):''
}
export function paperDates(id:string){
 const entry=caseDates[id]
 if(!entry)return []
 return [entry[0],...entry[1].map(([kind,date,reference,version])=>{
  const [k,parts]=reference.split(':')
  return kind+' '+dateText(date)+' · '+actNames[k.slice(0,-8)]+' '+parts.split(',').map(sectionNumber).join('·')+' · '+dateText(version)+' 시행본'
 })].filter(Boolean)
}
function reference(raw:string){
 const [k,parts]=raw.split(':')
 const [title,,date]=refs[k]??[]
 if(!title)return ''
 return [title,parts&&parts.split(',').map(sectionNumber).join('·'),date&&dateText(date)+' 시행본',date&&parts&&legacyLabel(title,parts,false)].filter(Boolean).join(' ')
}
function choiceNotes(id:string,row:string[]){
 const list=alternatives[id]||[]
 const notes=list.slice(1).map((s,i)=>{
  if(!s)return ''
  const [wrong,why,fix]=s.split('^')
  return answerMarks([i+1])+' '+(fix?'틀린 예시 '+wrong+' / 이유 '+why+' / 맞는 표현 '+fix:s)
 })
 return [modes[row[11]],wording[id]?.note,list[0],row[12],row[13],...notes]
}
function joined(values:(string|undefined)[]){
 return [...new Set(values.filter((s):s is string=>!!s))].join('\n')
}

// 이 문제에만 연결한 풀이. 다른 연도·주제의 수치나 임의 업로드 자료를 끌어오지 않는다.
export function paperSupport(q:Ref){
 const id=questionRef(q),row=worked[id],isFirst=q.stage===1
 if(!row)return ''
 const lesson=isFirst?firstLesson(id):secondLesson({id,group:''})
 const examples=row[6].split('\n'),fixed=row[7].split('\n')
 const codes=row[9].split(' ').filter(s=>s&&!/^[+~]/.test(s))
 return joined([
  '[제'+(q.year-1977)+'회 '+q.subject+' '+q.number+'번 · 내장 학습용 풀이]',
  row[1],row[5].replaceAll('>',' → '),
  ...paperDates(id),
  ...(lesson?.note.slice(0,2)??[]),
  ...(isFirst?choiceNotes(id,row):['고쳐야 하는 이유 · '+row[11]]),
  ...examples.map((s,i)=>'틀리거나 부족한 예 · '+s+' / 바로잡은 표현 · '+(fixed[i]||row[7])),
  codes.length?'근거 · '+codes.map(reference).filter(Boolean).join(' / '):''
 ])
}
export function questionInstruction(q:Ref){
 const parts=q.stage===2?demands[questionRef(q)]:undefined
 const outline=parts?.map(part=>[part[2],pointLabel(part)].filter(Boolean).join(' · ')).join('\n')
 return joined([
  ruleInstruction(rulesFor(q)),
  '다음은 앱에서 미리 작성한 학습용 근거다. 문제의 날짜·제시 조건을 우선한다. 사후 비교 자료를 정답으로 쓰지 않는다. 잘못된 예를 정답처럼 옮기지 않는다. 이 자료에서 대조할 수 없는 사건번호와 조문 번호는 생략한다. 조건이나 수치가 충돌하면 정답을 꾸며 내지 말고 불일치라고 쓴다.',
  outline&&'이 문제에서 답할 항목을 시험지 순서대로 확인한다. 아래는 원문의 요구를 줄여 쓴 학습용 목록이다. answer에 각 항목의 결론과 요구된 근거를 빠뜨리지 말고, explanation에는 이유와 풀이 과정을 나눠 쓴다. 원문에 없는 배점은 추정하지 않는다.\n'+outline,
  paperSupport(q),amountInstruction(q)
 ])
}
export function writingSupport(subject:string,topic:string,prompt:string){
 const sample=writing.find(r=>r.subject===subject&&r.title===topic&&r.prompt===prompt)
 const rule=essayRule(subject,topic)
 if(!sample)return ruleInstruction(rule)
 const [unit,path,wrong,why,right]=revisions[subject+'/'+topic]
 const notes=[...new Set([...(rule?[rule]:[]),...updatesFor(unit)])]
 return joined([
  '[약술 연습 · 내장 예시]',path.replaceAll('>',' → '),
  ...sample.parts.map(([heading,,body])=>heading+' · '+body),
  '미흡한 예 · '+wrong,'교정 이유 · '+why,'보완한 표현 · '+right,
  '위 예시는 수험생이 쓴 글이 아니다. 그 문장을 답안에 쓴 것으로 간주하지 않는다. 다른 표현도 뜻이 같으면 인정하고 틀린 이유와 고쳐 쓸 문장을 각각 제시한다.',
  '아래 자료는 이 단원의 시점 확인용이다. 주제와 조건이 같은 경우에만 사용한다. 시점이 불명확하면 전제를 밝히고 시행 예정 사항을 적용하지 않는다. 근거 없는 조문이나 사건번호, 개정에 관한 주장은 쓰지 않는다.',
  ...notes.map(r=>[r.title,r.date,statusFor(r),r.scope,r.change,r.sources[0]?.[0]].join(' · '))
 ])
}

export const choiceConflict='AI가 고른 번호가 확정답안과 다르거나 형식을 확인할 수 없어 풀이를 보류했어요. 기본 풀이에서 정답과 보기별 이유를 확인하세요.'
export const sourceConflict='내장 참고 자료에서 대조할 수 없는 사건번호나 조문 번호가 있어 풀이를 보류했어요. 원문과 적용 시점을 확인해 주세요.'
export const unclear='지문과 맞지 않는 부분이 있어 AI 풀이를 보류했어요. 기본 풀이의 전제와 계산을 확인하세요.'
const lawTitles=[...new Set([...Object.values(refs)
 .filter(([name,,date])=>/^\d{8}$/.test(date)&&/^[가-힣 ]+(?:법|법률|시행령|시행규칙)$/.test(name))
 .map(([name])=>name.replace(/\s+/g,'')),'상법','민법','형법','보험업법','공정거래법','헌법','보험업감독규정','보험업감독업무시행세칙'])].sort((a,b)=>b.length-a.length)
const shortcuts:Record<string,string>={
 자배법:'자동차손해배상보장법',산재보험법:'산업재해보상보험법',금소법:'금융소비자보호에관한법률',자본시장법:'자본시장과금융투자업에관한법률'
}
function statuteBefore(text:string){
 const prefix=text.slice(-100).replace(/[\s「」『』《》]/g,'').replace(/(?:상의|의)$/,'')
 if(!/(?:법|법률|시행령|시행규칙|감독규정|시행세칙)$/.test(prefix))return ''
 const title=lawTitles.find(law=>prefix.endsWith(law))
 if(title)return title
 const alias=prefix.match(/(자배법|산재보험법|금소법|자본시장법)(시행령|시행규칙)?$/)
 if(alias)return shortcuts[alias[1]]+(alias[2]??'')
 return prefix.match(/[가-힣]+$/)?.[0]||''
}
function identifiers(text:string){
 const clean=text.normalize('NFKC').replace(/[\u200b-\u200d\ufeff]/g,'')
 const ids:string[]=[]
 let last=0,law=''
 const pattern=/(?<!\d)(?:(?:19|20)?\d{2})\s*(?:다카|다|나|가합|가단|가소|두|누|도|마|무|추|행|구합|구단|헌바|헌마|헌가)\s*\d{2,}(?!\d)|제\s*\d+\s*조(?:\s*의\s*\d+)?(?:\s*제\s*\d+\s*항)?(?:\s*제\s*\d+\s*호)?/g
 for(const m of clean.matchAll(pattern)){
   const number=m[0].replace(/\s+/g,'')
   const before=clean.slice(last,m.index)
   // '상법 제651조·제655조'의 둘째 조문도 같은 법으로 묶는다.
   if(!/^\s*(?:[·,ㆍ/]|및|와|과)\s*$/.test(before))law=statuteBefore(before)
   ids.push(number)
   if(law&&number.startsWith('제'))ids.push(law+'|'+number)
   last=m.index+m[0].length
 }
 return ids
}
// 허용 목록은 번호와 명시된 법령명을 대조한다. 내용을 검증한 것으로 표시하지 않는다.
export function unsupportedReference(value:unknown,support:string){
 const requested=identifiers(JSON.stringify(value)??'')
 if(!requested.length)return false
 const known=new Set(identifiers(support))
 return requested.some(c=>!known.has(c))
}
export function breakdownIssue(q:Ref,result:{answerWhy:string;choices:{easy:string;verdict:string}[]},generated:unknown){
 if(hasUnsupportedClaim(generated))return reviewError
 const exact=agreedChoice(q)
 if(!exact||result.answerWhy.trim().split(/\r?\n/,1)[0].trim()!==exact||result.choices.length!==4||result.choices.some(c=>!c.easy.trim()||!c.verdict.trim()))return choiceConflict
 if(unsupportedReference(generated,paperSupport(q)))return sourceConflict
}
export function solutionIssue(q:Ref,solution:{answer:string;explanation:string;check:string}){
 const issue=holdReason(q,solution)
 if(issue)return issue
 if(solution.answer.trim().startsWith('불일치'))return unclear
 if(q.stage===1&&(!agreedChoice(q)||solution.answer.trim()!==agreedChoice(q)))return choiceConflict
 if(unsupportedReference(solution,paperSupport(q)))return sourceConflict
 return checkAmounts(q,solution)
}
