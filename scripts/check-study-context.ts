// bun scripts/check-study-context.ts
// 검색과 기기용 미리보기만 검사한다. 브라우저나 외부 AI, 계정, 개인 기록은 사용하지 않는다.
import assert from 'node:assert/strict'
import cases from '../src/cases.json'
import papers from '../src/papers.json'

Object.assign(globalThis,{
  location:{hash:'#공통'},window:{addEventListener(){}},document:{documentElement:{dataset:{}}},
  localStorage:{getItem(){throw Error('학습 자료 검색 중 개인 저장소 접근')}},
  fetch(){throw Error('학습 자료 검색 중 외부 요청')},
})
const {studyContext,materialTerms}=await import('../src/lib/studyContext')
const {ALL_TERMS}=await import('../src/lib/catalog')
const {COURSES}=await import('../src/course')
const {reviewDate}=await import('../src/lib/verifiedRules')

const fixtures=[
  ['보험업법','보험대리점과 보험중개사의 등록','보험중개사'],
  ['보험계약법','보험 계약의 고지 의무와 통지 의무','고지의무'],
  ['손해사정이론','역선택과 도덕적 해이의 차이','역선택'],
  ['의학이론','골절과 구획증후군의 관계','구획증후군'],
  ['책임·근재','산재급여 공제 후 과실상계','산재급여'],
  ['제3보험','상해의 급격성과 우연성, 외래성','외래성'],
  ['자동차보험','무보험자동차에 의한 상해와 자기신체사고','자기신체사고'],
  ['회계원리','기말 재고자산의 선입선출법','선입선출법'],
  ['해상보험','구조료와 공동해손의 차이','공동해손'],
  ['책임·화재·기술','소방손해와 건설공사보험','소방손해'],
  ['대물·차량','대물배상과 자기차량손해','자기차량손해'],
  ['구조·정비','전기차의 OBC와 히트펌프','충전기'],
]
const subjects=Object.values(COURSES).flat().filter(s=>s!=='공통')
assert.deepEqual(new Set(fixtures.map(([s])=>s)),new Set(subjects))
const marker='FAKE_PRIVATE_SOURCE_XYZ'
function checked(text:string,subject=''){
  const result=studyContext(text,subject)
  assert(result.length<=2600,'참고 자료 길이 초과')
  assert(!result.includes(marker),'질문 원문이 자료에 섞임')
  assert.doesNotMatch(result,/[①-⑳ⓐ-ⓩ]|제\d+회|\d+\s*번\s*(?:문제|정답)|\d[\d,]*\s*[억만천]?\s*원|https?:\/\//)
  if(result){
    const lines=result.split('\n')
    assert.equal(new Set(lines).size,lines.length,'같은 근거를 반복함')
    assert.match(lines[0],/확인/)
  }
  return result
}
for(const [subject,question,target] of fixtures){
  const sample=question+' '+marker+' ① 13,907원'
  const result=checked(sample,subject)
  assert(result.split('\n').some(line=>line.startsWith('['+subject+' ·')&&line.includes(target)),subject+'의 '+target)
  assert(checked(sample).includes(target),'자동 과목 구분 누락 '+target)
}
for(const query of ['', '① 239,640원', '이 문제 해설 알려줘', '지구과학과 소행성',marker]){
  assert.equal(checked(query,'구조·정비'),'','과목만으로 무관한 자료를 추천함')
}
assert.match(checked('회생제동과 선입선출법','구조·정비'),/회계원리/)
assert.match(checked('회생제동과 선입선출법','회계원리'),/구조·정비/)
assert.match(checked('대인배상과 대물배상'),/대인배상Ⅰ/)
assert.doesNotMatch(checked('자동차보험 대차료','자동차보험'),/자기신체|무보험차/)
assert.doesNotMatch(checked('산재급여 공제 후 과실상계'),/공제조합|같은 단체|보험업법 · 용어\] 공제/)
for(const query of ['화재보험의 피보험자','산재보험과 근재보험']){
  assert.doesNotMatch(checked(query),/\] 재보험 —/)
  const words=materialTerms(query,'').map(t=>t.term)
  assert(!words.includes('재보험')&&!words.includes('보험자'))
  assert.equal(words.length,2)
}
assert(materialTerms('화재보험을 재보험에 붙이는 경우','').some(t=>t.term==='재보험'))
assert(!materialTerms('FOOBCTEST','구조·정비').some(t=>t.term.includes('OBC')))
for(const subject of ['대물·차량','책임·화재·기술']){
  assert.equal(materialTerms('일부보험',subject)[0].subject,subject)
  assert(checked('일부보험',subject).split('\n')[1].startsWith('['+subject+' ·'))
}
for(const term of ALL_TERMS){
  const found=materialTerms(term.term,term.subject)
  assert(found.includes(term),'미리보기 용어 누락 '+term.key)
  assert.equal(new Set(found.map(t=>t.key)).size,found.length,'용어 중복 '+term.key)
  checked(term.term,term.subject)
}
const all=ALL_TERMS.map(t=>t.term).join('\n')
assert(checked(all).length>0)
assert.equal(checked(all),checked(all),'동일 입력의 검색 결과 변경')

// 날짜가 있는 지문과 세대 비교 문제에는 시점을 특정한 단일 기준을 자동 삽입하지 않는다.
assert.match(checked('5세대 실손의료보험 자기부담금'),/금융위원회/)
for(const question of ['4세대와 5세대 실손보험','제48회 5세대 실손의료보험','２０２４년 5세대 실손보험']){
  assert.doesNotMatch(checked(question),/금융위원회|5세대 실손의료보험 출시/)
}
assert.match(checked('통상임금 판단 기준'),/2020다247190/)
assert.doesNotMatch(checked('2022년 통상임금 판단 기준'),/2020다247190/)
assert.doesNotMatch(checked('보험설계사 등록 결격사유의 범위 확대'),/시행 예정|2027-03-09/)
for(const row of cases){
  if(row.date>reviewDate)continue
  const prefix=row.case.match(/^\d{4}다/)?.[0]??''
  for(const item of row.case.split('·')){
    const number=/^\d+$/.test(item)?prefix+item:item
    const result=checked('대법원 '+number.replace('다',' 다 ')+' 판결')
    assert(result.includes(row.case)&&result.includes(row.date)&&result.includes(row.caveat),number+'의 사실과 한계')
    assert(!checked(number+'9').includes(row.case),'다른 사건번호의 일부만 일치 '+number)
  }
}
// 검색 범위 변화 관찰용 수치다. 과목 표시를 찾은 횟수로 정답률을 평가하지 않는다.
const missingNames=ALL_TERMS.filter(t=>!checked(t.term,t.subject).includes('['+t.subject+' ·'))
assert.deepEqual(missingNames.map(t=>[t.subject,t.term,t.key]),[],'과목별로 검색되지 않는 표제어')
const names=ALL_TERMS.length-missingNames.length
assert.equal(names,ALL_TERMS.length,'과목·표제어가 같은 단독 질문은 독립적인 정의를 제공해야 함')
assert.equal(checked('요건','의학이론'),'')
assert(!checked('단체보험의 요건 확인','보험계약법').includes('어떤 효과가 생기려면'))
assert(!checked('장해 확정 180일 규칙','제3보험').includes('180일'))
const matches=papers.map(p=>checked(p.topic,p.subject).split('\n').filter(line=>line.startsWith('['+p.subject+' ·')))
const topics=matches.filter(lines=>lines.length>0).length
const withContent=matches.filter(lines=>lines.some(line=>!line.includes('분류만 일치'))).length
console.log("2차 주제 중 과목별 설명 후보가 있는 경우",withContent,"단원 분류만 확인",topics-withContent)
console.log('PASS',subjects.length+'과목',ALL_TERMS.length+'개 용어 미리보기',cases.length+'개 판례 번호·예외 대조, 혼동·시점·원문 유출 검사')
console.log('같은 과목 자료 검색 건수', '표제어 '+names+'/'+ALL_TERMS.length, '2차 주제 '+topics+'/'+papers.length)

// 등록본의 모든 대문항이 실제 본문 쪽에서만 한 번씩 제공되는지 대조한다.
const {pageExam}=await import('../src/lib/materialExam')
const {default:regions}=await import('../src/examRegions.json')
const ids=new Set<string>()
const multiPage=new Set<string>(),commonHere=new Set<string>(),commonElsewhere=new Set<string>()
let pages=0
for(const [id,sheet] of Object.entries(regions)){
  assert(!pageExam(id,0)&&!pageExam(id,sheet.pages+1))
  const counts=new Map<string,number>()
  for(const areas of sheet.items)for(const rect of new Set(areas.map(r=>r.join()))){
    counts.set(rect,(counts.get(rect)??0)+1)
  }
  for(let n=1;n<=sheet.pages;n++){
    pages++
    const expected=sheet.items.flatMap((areas,i)=>areas.some(r=>r[0]===n&&counts.get(r.join())===1)?[i+1]:[])
    const match=pageExam(id,n)
    const actual=Array.from((match?.context??'').matchAll(/^(\d+)번 \/ /gm),m=>Number(m[1]))
    assert.deepEqual(actual,expected,id+' '+n+'쪽')
    for(const number of actual)ids.add(id+'-'+number)
    if(!match)continue
    assert(match.intro.includes(id.startsWith('1-')?'확정답안':'학습용'))
    assert.deepEqual(match.items.map(entry=>entry.q.number),expected,id+' '+n+'쪽 번호')
    for(const {q,id:paperId,pages:home,shared,details} of match.items){
      assert(home.includes(n),paperId)
      const areas=sheet.items[q.number-1]
      const sharedPages=areas.filter(a=>(counts.get(a.join())??0)>1).map(a=>a[0])
      assert.deepEqual(shared,[...new Set(sharedPages)],paperId)
      if(home.length>1)multiPage.add(paperId)
      if(shared.some(k=>home.includes(k)))commonHere.add(paperId)
      if(shared.some(k=>!home.includes(k)))commonElsewhere.add(paperId)
      assert(match.body.includes(details)&&details.startsWith(q.number+'번 · '),paperId)
      const round=q.year-1977
      assert.equal(paperId,q.stage===1?[round,q.subject,q.number].join('-'):papers.find(p=>
        p.subject===q.subject&&p.year===q.year&&p.number===q.number)?.id)
    }
    assert(match.context.length<2600)
  }
}
assert(!pageExam('constructor',1)&&!pageExam(undefined,1))
assert.equal(ids.size,2514)
assert.deepEqual([multiPage.size,commonHere.size,commonElsewhere.size],[147,20,173])
console.log('PASS 등록 PDF',Object.keys(regions).length,'개',pages,'쪽',ids.size,'문항 및 공통 조건 분리')
