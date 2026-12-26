import assert from 'node:assert/strict'
import {changes,relatedChanges,questionRef,checkedDate} from '../src/learn/amendments'
import {ruleFor,statusFor,reviewDate} from '../src/lib/verifiedRules'
import {deletedSections,legacyLabel,sectionNumber} from '../src/learn/lawPeriods'
import citations from '../src/learn/citations.json'
import notes from '../src/learn/worked.json'
import papers from '../src/papers.json'
import {sayParts} from '../src/learn/say'
import {actNames,caseDates,historicAct} from '../src/learn/caseDates'

const rows:Record<string,string[]>=notes
const refs:Record<string,string[]>=citations
let events=0
for(const [id,[comment,items]] of Object.entries(caseDates)){
 assert(rows[id]&&items.length,id)
 if(comment)assert(sayParts(comment).every(s=>s.length<=120))
 const distinct=new Set<string>()
 for(const [,day,ref,effective,version] of items){
  const code=ref.split(':')[0]
  const [title,,exam]=refs[code]
  assert(rows[id][9].split(' ').includes(ref),id+' '+ref)
  assert.equal(title.replace(/\s/g,''),actNames[code.slice(0,-8)].replace(/\s/g,''))
  assert(/^\d{8}$/.test(day)&&/^\d{8}$/.test(effective)&&/^\d+$/.test(version))
  assert(effective<=day&&day<exam,id)
  const url=new URL(historicAct(effective,version))
  assert.equal(url.hostname,'www.law.go.kr')
  assert.equal(url.searchParams.get('lsiSeq'),version)
  assert(!distinct.has(day+code),id)
  distinct.add(day+code)
  events++
 }
}
assert.deepEqual([Object.keys(caseDates).length,events],[51,86])
assert(caseDates['신체-책임·근재-44-1'][1].every(r=>r[1]==='20210708'&&r[3]==='20210706'))
assert(caseDates['신체-책임·근재-41-2'][1].some(r=>r[4]==='196916'))
console.log('PASS 문제 속 기준일 연결',Object.keys(caseDates).length,'문항',events,'건')
const links=new Set<string>(),topics=new Set<string>(),old=new Set<string>()
let pairs=0,allOld=0,comparisons=0,oldLabels=0,future=0
assert.equal(reviewDate,checkedDate)
for(const change of changes){
 assert(!topics.has(change.title),change.title)
 topics.add(change.title)
 assert.equal(change.questions.length,new Set(change.questions).size,change.title)
 if(change.date>reviewDate){
  future++
  assert.equal(statusFor(change),change.event==='유효기간 말일'?'유효기간 말일':change.event==='적용'?'적용 예정':'시행 예정')
 }
 assert(sayParts([change.title,change.scope,change.change].join('\n')).every(s=>s&&s.length<=120&&!/undefined|NaN/.test(s)))
 for(const key of change.questions){
  assert(rows[key],key)
  assert(relatedChanges(key).includes(change),key)
  links.add(key)
  pairs++
 }
}
const has=(key:string,title:string)=>relatedChanges(key).some(c=>c.title.includes(title))
assert.deepEqual(relatedChanges('39-손해사정이론-34'),[])
assert(!has('47-손해사정이론-32','취업가능연한'))
assert(has('47-손해사정이론-32','보수 기준'))
assert(!has('49-보험계약법-33','수익자'))
assert(has('47-보험업법-22','새 계약'))
assert(has('48-손해사정이론-35','유류분'))
assert(has('신체-책임·근재-45-3','승강기'))
const play=relatedChanges('신체-책임·근재-43-7')
assert.deepEqual(play.map(n=>n.date).sort(),['2025-06-18','2026-12-18','2027-04-14'])
assert(play.some(n=>n.date==='2025-06-18'&&n.scope.includes('가입하거나 갱신')&&n.change.includes('2,500,000원')&&n.sources.some(s=>s[1].includes('146182097'))))
assert(play.some(n=>n.date==='2026-12-18'&&n.change.includes('30일')))
assert.equal(play.filter(n=>n.date>reviewDate).length,1)
const offsetCase=relatedChanges('신체-책임·근재-47-1').find(c=>c.date==='2025-06-26')
assert(offsetCase?.scope.includes('제3자가 끼지 않은')&&offsetCase.sources[0][1].endsWith('607205'))
assert(offsetCase.change.includes('보험급여를 뺀 다음'))
assert(has('신체-책임·근재-49-3','가동일수'))
assert(!has('신체-책임·근재-46-1','사업주에게 산재'))
assert(has('신체-자동차보험-48-2','사업주에게 산재'))
const distribution=relatedChanges('재물-회계원리-44-13').find(c=>c.title.includes('주식배당'))
assert(distribution?.scope.includes('주권상장법인을 전제')&&distribution.scope.includes('시가는 제시되지'))
assert(!has('재물-회계원리-44-9','간접법'))
assert(has('재물-회계원리-49-10','간접법'))
const land=relatedChanges('재물-회계원리-43-7').find(c=>c.title.includes('공시지가'))
assert(land?.date==='2026-12-31'&&land.scope.includes('원가모형')&&land.change.includes('투자부동산'))
const screen=relatedChanges('신체-의학이론-43-10')
assert.equal(screen.length,2)
assert(screen.some(x=>x.date==='2023-01-13'&&x.scope.includes('1월 1일')&&x.change.includes('대장이중조영검사')))
assert(screen.some(x=>x.date==='2027-01-01'&&statusFor(x)==='시행 예정'&&x.sources[0][1].endsWith('2100000290380')))
assert(refs.nationalAct[1].endsWith('2100000270432'))
assert.equal(sectionNumber('95-4'),'제95조의4')
assert.equal(legacyLabel('보험업법','102-2,102-3',false),'')
for(const [key,row] of Object.entries(rows)){
 const matches=relatedChanges(key)
 assert.deepEqual(matches,changes.filter(c=>c.questions.includes(key)))
 for(const src of (row[9]||'').split(' ')){
  const [ref,art]=src.replace(/^[+~]/,'').split(':')
  const [name,,date]=refs[ref]??[]
  if(!date||!art)continue
  const deleted=deletedSections(name,art)
  if(!deleted.length)continue
  const compare=src.startsWith('+')
  const label=legacyLabel(name,art,compare)
  assert(!src.startsWith('~'),key)
  for(const n of deleted)assert(label.includes(n),key)
  if(compare){
   assert(row[10].includes('삭제')&&label.startsWith('삭제된 조문 확인'),key)
   comparisons+=deleted.length
  }else{
   assert(label.includes('출제 당시')&&label.includes('현재 삭제'),key)
   for(const n of deleted)old.add(name.replace(/\s/g,'')+n)
   allOld+=deleted.length
  }
  oldLabels++
 }
}
for(const p of papers){
 const spec={stage:2 as const,year:p.year,subject:p.subject,number:p.number}
 assert.equal(questionRef(spec),p.id)
 if(links.has(p.id))assert(ruleFor(spec),p.id)
}
assert.deepEqual([topics.size,pairs,links.size],[159,479,360])
assert.equal(future,20)
assert.deepEqual(['시행 예정','적용 예정','유효기간 말일'].map(s=>changes.filter(c=>c.date>reviewDate&&statusFor(c)===s).length),[17,2,1])
const coop=relatedChanges('45-보험업법-15').find(c=>c.date==='2027-03-01')
assert(coop&&statusFor(coop)==='유효기간 말일'&&coop.change.includes('제26조'))
assert(land&&statusFor(land)==='적용 예정')
assert.deepEqual([old.size,allOld,comparisons],[26,65,3])
console.log('PASS 개정·판례 등',topics.size,'다가오는 일정',future,'직접 연결',links.size,'문항',pairs,'건 · 삭제 조문',old.size,'당시',allOld,'비교',comparisons,'표지',oldLabels)

import {planned,timingFor,timingQuestions,trackTiming,timingKey} from '../src/learn/editionQuestions'
import {courseContents,units} from '../src/learn/library'
import {readingUpdates,byQuestion} from '../src/lib/verifiedRules'
import primary from '../src/learn/timing.json'
import material from '../src/learn/evidence.json'
import {referenceMaterials} from '../src/learn/authorityIndex'
import {referenceNote} from '../src/learn/editionQuestions'
import rawFlow from '../src/learn/timingFlow.json'
import {moneyText} from '../src/lib/money'

const datedNotes=[...changes,...new Set(Object.values(byQuestion))]
const steps:Record<string,string[]>=rawFlow
assert.deepEqual(Object.keys(steps).sort(),timingQuestions.map(v=>v.id).sort())
const seenDrills=new Set<string>()
assert.equal(datedNotes.length,170)
const timingData=[...primary,...material.map(([id,key,date,,...values])=>[id,key,date,...values])]
assert.equal(timingQuestions.length,datedNotes.length+referenceMaterials.length)
assert.equal(referenceMaterials.length,93)
assert.equal(timingQuestions.filter(planned).length,25)
for(const row of referenceMaterials){
 const n=referenceNote(row.id)
 assert(n&&n.scope&&n.change.includes(row.summary),row.id)
 const id=timingFor(n)
 for(const track of Object.keys(courseContents)){
  assert.equal(trackTiming(track).some(q=>q.id===id),row.track.split('·').includes(track),row.id+' '+track)
 }
 if(row.badge==='2026년 한정')assert(n.event==='유효기간 말일'&&n.date==='2026-12-31',row.id)
}
assert.equal(timingData.length,timingQuestions.length)
assert.equal(new Set(timingData.map(r=>r[0])).size,timingQuestions.length)
assert.equal(new Set(timingData.map(r=>r[3])).size,timingQuestions.length)
assert.equal(timingFor({title:'알 수 없는 기준',date:'',change:'',scope:'',sources:[]}),undefined)
for(const note of [...datedNotes,...Object.values(readingUpdates).flat()])assert(timingFor(note),note.title)
for(const {id,prompt,right,wrong,why,note,chapters,papers} of timingQuestions){
 assert.match(timingKey(id),/^mk-time-(?:d\d{3}|[lc]\d{2})$/)
 assert(prompt.endsWith('?')&&right&&wrong&&right!==wrong&&why.length>=18,id)
 assert(chapters.every(c=>units[c])&&papers.every(k=>rows[k]),id)
 assert(!!(chapters.length+papers.length)&&note.scope&&note.change&&note.sources.length,id)
 assert(note.sources.every(([title,url])=>title&&url.startsWith('https://')),id)
 assert.equal(steps[id].length,3,id)
 for(const step of steps[id]){
  assert.match(step,/^(home|doc|coin|search|box|car|person|flame|people|bank|stamp|chart|clock|shield|med|warn|bill|balance|tools|ship|cart|bell) [^<>]{2,31}$/,id)
 }
 const text=[prompt,right,wrong,why,...steps[id]].join('\n')
 assert(!/undefined|<[^>]*>|이렇게 바꿔 내요|NaN|(?<![\d,])\d{4,}\s*(?:억|만|원|달러|명|시간)/.test(text),id)
 assert(sayParts([text,note.scope,note.change].join('\n')).every(v=>!!v&&v.length<=120&&!/undefined|NaN/.test(v)),id)
 assert.notEqual(moneyText(right),moneyText(wrong),id)
}
const classes=Object.keys(courseContents).map(t=>{
 const a=trackTiming(t)
 for(const q of a){
  seenDrills.add(q.id)
  assert(!q.chapters.some(k=>!units[k]||!courseContents[t].includes(k[0])),q.id)
  assert(q.chapters.length&&q.papers.every(k=>courseContents[t].includes(rows[k][0][0])),q.id)
 }
 return [a.length,a.filter(planned).length]
})
assert.deepEqual(classes,[[115,15],[118,8],[54,3],[48,3]])
assert.equal(seenDrills.size,timingQuestions.length)
assert.equal(trackTiming('차량').find(q=>q.id==='d049')?.papers[0],'차량-대물·차량-48-4')
assert.equal(trackTiming('공통').find(q=>q.id==='d052')?.note.event,'유효기간 말일')
assert(timingQuestions.find(q=>q.id==='d146')?.note.change.includes('4월 2일'))
assert(timingQuestions.find(q=>q.id==='d169')?.right.includes('7주'))
console.log('PASS 개정·판례 연습',seenDrills.size,'문제 · 과목별 연결',classes.flatMap(c=>c[0]).reduce((n,c)=>n+c),'건')
