// 수험자 자료나 외부 AI 없이 모든 고정 문항의 전달 근거와 응답 보류 조건을 확인한다.
import {amountPlan,checkAmounts,quantityConflict} from '../src/lib/quantityGuard'
import assert from 'node:assert/strict'
import {demands,pointLabel} from '../src/learn/demands'
import {worked} from '../src/learn/library'
import {caseDates,dateText} from '../src/learn/caseDates'
import {questionRef,relatedChanges,type Ref} from '../src/learn/amendments'
import {paperSupport,questionInstruction,writingSupport,solutionIssue,breakdownIssue,choiceConflict,sourceConflict,unsupportedReference,agreedChoice} from '../src/lib/answerContext'
import {checkVisits,visitAnswer,reviewError} from '../src/lib/verifiedRules'
import {answerMarks,firstAnswerKey} from '../src/lib/answerKeys'
import {firstLesson,secondLesson} from '../src/lib/basicLessons'
import papers from '../src/papers.json'
import writing from '../src/writing.json'

const exam=new Map(papers.map(p=>[p.id,p]))
let amounts=0,required=0,goals=0,cautions=0,fields=0,matched=0
let first=0,second=0,longest=0,dates=0,multi=0
for(const [id,row] of Object.entries(worked)){
 const p=exam.get(id),[r,subject,n]=id.split('-')
 const q:Ref=p?{stage:2,subject:p.subject,year:p.year,number:p.number}:{stage:1,subject,year:Number(r)+1977,number:Number(n)}
 assert.equal(questionRef(q),id)
 const text=questionInstruction(q),support=paperSupport(q)
 const lesson=p?secondLesson(p):firstLesson(id)
 assert(text.includes(support)&&support.includes(row[1]),id)
 assert(lesson?.individual&&lesson.note.slice(0,2).every(t=>support.includes(t)),id)
 assert.doesNotMatch(text,/undefined|NaN|https?:\/\//,id)
 for(const r of relatedChanges(id))assert(text.includes(r.title)&&text.includes(r.change),id+' '+r.title)
 if(relatedChanges(id).length>1)multi++
 for(const [,moment,,effective] of caseDates[id]?.[1]??[]){
  assert(support.includes(dateText(moment))&&support.includes(dateText(effective)),id)
  dates++
 }
 longest=Math.max(longest,text.length)
 if(row[10]){
   assert(text.includes(row[10]),id+' 전제와 적용 범위')
   cautions++
 }
 if(p){
   second++
   for(const part of demands[id]){
     assert(text.includes([part[2],pointLabel(part)].filter(Boolean).join(' · ')),id+' 원문 요구')
     goals++
   }
 }
 else{
  const key=firstAnswerKey(Number(r),subject,Number(n))
  if(key.kind!=='graded'){
   assert.equal(agreedChoice(q),'')
   continue
  }
  first++
  const symbols=answerMarks(key.answers)
  assert.equal(agreedChoice(q),symbols)
  const valid={answerWhy:symbols+'\n근거',choices:[1,2,3,4].map(i=>({easy:'보기 '+i,verdict:'근거 '+i}))}
  assert(!breakdownIssue(q,valid,valid),id)
  assert.equal(breakdownIssue(q,{...valid,choices:valid.choices.slice(1)},valid),choiceConflict,id)
  const wrong=symbols.length>1?symbols[0]:symbols==='①'?'②':'①'
  assert.equal(breakdownIssue(q,{...valid,answerWhy:wrong},valid),choiceConflict,id)
  assert.equal(solutionIssue(q,{answer:wrong,explanation:'모의 응답',check:'학습용'}),choiceConflict,id)
 }
 const plan=amountPlan(q)
 if(plan){
   amounts++
   const sample={answer:lesson.note[0],explanation:lesson.note[1],check:'단위'}
   assert(!checkAmounts(q,sample),id+' 내장 수치')
   if(plan.links.length){
     matched++
     for(const [i,[label]]of plan.links.entries()){
       fields++
       assert(text.includes(label),id+' 필수 조건 문구')
       // 수치는 전부 맞게 남겨 두되 대상·단위에 관한 단서 하나를 없앤다.
       const answer=plan.links.filter((_,j)=>i!==j).map(([s])=>s).concat(plan.required).join(' / ')
       assert.equal(checkAmounts(q,{...sample,answer}),quantityConflict,id+' 대상 누락 '+label)
     }
   }
   for(const extra of ['999,999,999,997원','21,3,000원','3,000,099달러','999,999.99%']){
    assert.equal(checkAmounts(q,{...sample,check:extra}),quantityConflict,id+' '+extra)
   }
   if(plan.required.length){
    required++
    assert.equal(checkAmounts(q,{...sample,answer:'설명'}),quantityConflict,id+' 수치 누락')
    assert(text.includes('answer 본문'),id)
   }
 }
 const good={answer:p?checkVisits(q)?visitAnswer:plan?.required.length?[...plan.required.map(s=>plan.losses.some(a=>s===a.display)?'−'+s:s),...plan.links.map(([t])=>t)].join(' / '):'학습용 예시':agreedChoice(q),explanation:'풀이',check:'단위'}
 assert(!solutionIssue(q,good),id)
 assert.equal(solutionIssue(q,{...good,explanation:'최신 개정의 공식 정답'}),reviewError,id)
 assert.equal(solutionIssue(q,{...good,check:'대법원 2000다99999999999'}),sourceConflict,id)
 assert.equal(solutionIssue(q,{...good,check:'제999999조의7'}),sourceConflict,id)
}
assert.deepEqual([first,second,dates,writing.length],[1552,954,86,108])
assert(multi>0)
assert.equal(goals,1886)
assert(cautions>=549)
assert.equal(amounts,424)
assert.equal(required,414)
assert.equal(matched,16)
console.log('항목과 수치 연결',matched,'문항',fields,'개')
for(const [id,original,replacement] of [
 ['재물-해상보험-49-10','19 SDR','26 SDR'],
 ['재물-해상보험-49-10','15 SDR','19 SDR'],
 ['재물-해상보험-45-8','666.67 SDR','2 SDR'],
 ['차량-대물·차량-49-4','10일','30일'],
 ['차량-대물·차량-48-6','30일','10일'],
 ['차량-대물·차량-44-2','㉮','㉯'],
 ['차량-대물·차량-43-7','25%','20%'],
 ['차량-대물·차량-48-1','20%를 초과','20% 이상'],
 ['차량-대물·차량-48-1','15%','10%'],
 ['차량-대물·차량-43-1','120%','130%'],
 ['신체-책임·근재-49-5','240','241'],
 ['신체-자동차보험-48-6','240으로','2400으로'],
 ['재물-책임·화재·기술-49-2','C 의무보험이','B에서'],
 ['재물-책임·화재·기술-43-1','40%를 또 적용하지 않는다','40%를 또 적용한다'],
 ['재물-책임·화재·기술-47-1','근로자 몫','회사 몫'],
 ['재물-책임·화재·기술-38-4','32,000,000원','46,000,000원'],
 ['재물-책임·화재·기술-48-3','16.5톤','15톤']
]){
 const p=exam.get(id)!
 const q={stage:2 as const,year:p.year,subject:p.subject,number:p.number}
 const source=secondLesson(p)!.note[0]
 assert(source.includes(original))
 const answer=source.replaceAll(original,'@@').replaceAll(replacement,original).replaceAll('@@',replacement)
 assert.equal(checkAmounts(q,{answer,explanation:'',check:''}),quantityConflict,id+' 잘못된 짝 '+original+' '+replacement)
}
for(const [key,items] of Object.entries({
 '재물-회계원리-49-12':['1,450,000원','1,200,000원','250,000원'],
 '재물-회계원리-43-12':['120일','72일'],
 '재물-해상보험-49-2':['50,000달러','85,000달러','90,000달러','60,000달러','100,000달러'],
 '신체-책임·근재-41-4':['223,000달러','297,000달러','100,000달러','197,000달러','0달러']
})){
 const p=exam.get(key)!
 const q={stage:2 as const,year:p.year,subject:p.subject,number:p.number}
 const plan=amountPlan(q)!
 const answer=plan.required.join(' / ')
 const trial={answer,explanation:'',check:''}
 assert(!checkAmounts(q,trial),key)
 for(const value of items){
  assert(plan.required.includes(value),key+' '+value)
  const rest=plan.required.filter(v=>v!==value).join(' / ')
  assert.equal(checkAmounts(q,{...trial,answer:rest}),quantityConflict,key+' '+value+' 누락')
  if(value!=='0달러'){
   assert.equal(checkAmounts(q,{...trial,answer:rest+' / −'+value}),quantityConflict,key+' 부호 변경')
   assert.equal(checkAmounts(q,{...trial,explanation:'결과는 -'+value}),quantityConflict,key+' 추가 수치 부호')
  }
 }
}
for(const [round,n,loss] of [[41,8,'15,000'],[41,12,'150,000'],[42,5,'6,000'],[44,10,'20,000'],[44,11,'520,000'],[45,6,'7,849']] as const){
 const q={stage:2 as const,year:round+1977,subject:'회계원리',number:n}
 const plan=amountPlan(q)!
 assert(plan.losses.some(v=>v.display===loss+'원'),round+'회 '+n+'번 부호')
 const rest=plan.required.filter(s=>s!==loss+'원').map(s=>plan.losses.some(v=>v.display===s)?'−'+s:s)
 for(const sign of ['(−)','(-)','（－）','−','-', '( - ) ','','(+)','+']){
  const trial={answer:[...rest,sign+loss+'원'].join(' / '),explanation:'',check:''}
  assert.equal(checkAmounts(q,trial),/[−－-]/.test(sign)?undefined:quantityConflict,trial.answer)
 }
}
const testLoss={stage:2 as const,year:2026,subject:'회계원리',number:1}
const lost={answer:'당기손익 −300원',explanation:'숫자를 다시 확인합니다.',check:'단위'}
for(const n of ['300달러','300원','−300만 원','−3,000원','−300%']){
  assert.equal(solutionIssue(testLoss,{...lost,answer:n}),quantityConflict,n)
}
assert(!solutionIssue(testLoss,lost))
assert(!solutionIssue(testLoss,{...lost,explanation:'1,700원 − 2,000원 = −300원'}))
assert.equal(solutionIssue(testLoss,{...lost,explanation:'장부상 결과는 −2,000원'}),quantityConflict)
assert(!solutionIssue(testLoss,{...lost,explanation:'현행원가로 계산합니다.'}))
assert.equal(solutionIssue(testLoss,{...lost,explanation:'현행 규정입니다.'}),reviewError)
console.log('수치 대조',amounts,'금액·비율 기재 필수',required,'통원 별도 검사 1')
assert(!unsupportedReference('구 상법 제341조의4','상법 제341조의4'))
assert(unsupportedReference('상법 제341조의4','상법 제341조'))
assert(unsupportedReference('제 7 조 제 2 항', '제7조 제1항'))
assert(unsupportedReference('제7조의 2', '제7조'))
assert(unsupportedReference('민법 제651조','상법 제651조'))
assert(unsupportedReference('보험업법 시행령 제 5 조','보험업법 제5조'))
assert(unsupportedReference('상법 제651조·제655조','상법 제651조·민법 제655조'))
assert(!unsupportedReference('「상법」 제655조','상법 제651조·제655조'))
assert(!unsupportedReference('산재보험법 제1조','산업재해보상보험법 제1조'))
assert(!unsupportedReference('제3조제1항', '보험업법 제3조 제1항'))
assert(unsupportedReference('대법원 87다카1794','87다카1793'))
assert(unsupportedReference('2020다\u200b12345',''))
assert(!unsupportedReference('약술 제1문 · 2020년 3월',''))
for(const row of writing){
 const text=writingSupport(row.subject,row.title,row.prompt)
 assert.doesNotMatch(text,/undefined|NaN|https?:\/\//,row.title)
 assert(row.parts.every(([, ,part])=>text.includes(part)))
 assert(!writingSupport(row.subject,row.title,'다른 조건').includes(row.parts[0][2]))
}
console.log('PASS 기출 근거',first,second,'약술',writing.length,'기준일',dates,'답할 항목',goals,'전제 안내',cautions,'복수 안내',multi,'최장',longest,'자 · 번호·시점·인용 보류')
