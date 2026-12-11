// Bun으로 실행한다. 사용자 데이터나 외부 서비스에 연결하지 않는다.
import {archivedAnswer,archivedSource} from "../src/lib/answerKeys"
import {paperSolutions,writingSteps} from "../src/lib/paperExamples"
import assert from "node:assert/strict"
import {spawnSync} from "node:child_process"
import paired from "../src/firstLook.json"
import writing from "../src/writing.json"
import papers from "../src/papers.json"
import first from "../src/firstIndex.json"
import laws from "../src/laws.json"
import regions from "../src/examRegions.json"
import {paperSources} from "../src/paperSources"
import cases from "../src/cases.json"
import extra from "../src/extraFacts.json"
import {EXAM_QUESTIONS, isConceptPractice, isAllAccepted} from "../src/lib/questions"
const counts: Record<string, number[]>={공통:[248,42,0,0,39],신체:[176,16,372,48,15],재물:[30,18,400,36,18],차량:[20,12,168,24,12]}
const which=process.argv[2]
if(!which){
 const unique=(a:string[])=>assert.equal(new Set(a).size,a.length)
 assert.equal(papers.length,940);unique(papers.map(p=>p.id));unique(first.map(p=>p.url))
 assert.equal(first.length,39);assert.equal(cases.length,31);assert.equal(laws.length,62)
 unique(cases.map(c=>c.case));unique(laws.map(l=>l.title+'|'+l.article))
 for(const item of [...papers,...first,...cases,...laws,...extra])assert(['https:','http:'].includes(new URL(item.url).protocol))
 assert.equal(new Set(papers.map(p=>p.url)).size,115)
 for(const p of first.filter(p=>archivedSource(p.round))){
  assert.equal(p.count,40)
  for(let n=1;n<=p.count;n++)assert([1,2,3,4].includes(archivedAnswer(p.round,p.subject,n)??0))
 }
 assert.equal(first.filter(p=>archivedSource(p.round)).length,6)
 for(const [id,example] of Object.entries(paperSolutions)){
  assert(papers.some(p=>p.id===id),id)
  assert(example.answer.trim()&&example.explanation.trim()&&example.source.trim()&&new URL(example.url).protocol==="https:",id)
 }
 for(const p of papers)assert(writingSteps(p).length>0,p.id)
 const byKey = new Map(Object.entries(regions))
 const layout = [...first.map(p=>({ ...p, stage:1 })),...papers.filter(p=>p.number===1).map(p=>({
   ...p,stage:2,count:papers.filter(q=>q.url===p.url).length
 }))]
 assert.equal(byKey.size,154);assert.equal(Object.keys(paperSources).length,154)
 unique(layout.map(p=>p.url))
 assert.equal(layout.reduce((sum,p)=>sum+p.count,0),2500)
 for(const p of layout){
   const id=[p.stage,p.subject,p.year].join('-')
   const sheet=byKey.get(id)
   assert(sheet && /^[0-9a-f]{64}$/.test(sheet.sha),id)
   assert.equal(paperSources[sheet.sha],p.url)
   assert.equal(new URL(p.url).origin,'https://pub-20e795e7fcc647eda231de8418f164b2.r2.dev')
   assert.equal(sheet.items.length,p.count)
   for(const item of sheet.items){
     assert(item.length)
     if(p.subject==='회계원리')assert(item.length>1&&item[0][0]===1)
     for(const rect of item){
       const [page,x,y,r,b]=rect
       assert(rect.length===5&&rect.every(Number.isFinite)&&page>=1&&page<=sheet.pages&&x>=0&&y>=0&&x<r&&y<b,id)
     }
   }
 }
 console.log('시험지 154개 · 1차 1,560문항 · 2차 940문항 좌표 및 출처 확인')
 const sums=new Map<string,number>()
 for(const p of papers){
  assert(p.group&&p.topic&&p.points>0&&p.year===p.round+1977)
  sums.set(p.url,(sums.get(p.url)??0)+p.points)
 }
 for(const sum of sums.values())assert.equal(sum,100)
 assert.equal(papers.filter(p=>p.year>=2022).length,382)
 assert.equal(papers.filter(p=>p.year>=2022).reduce((n,p)=>n+p.points,0),4500)
 assert.equal(EXAM_QUESTIONS.length,240);unique(EXAM_QUESTIONS.map(q=>q.id))
 assert.equal(EXAM_QUESTIONS.filter(q=>isConceptPractice(q.id)).length,1)
 assert.equal(EXAM_QUESTIONS.filter(q=>isAllAccepted(q.id)).length,1)
 for(const q of EXAM_QUESTIONS){
  assert.equal(q.choices.length,4)
  assert(isConceptPractice(q.id)?q.answers.length===0:q.answers.length>0&&q.answers.every(n=>n>=1&&n<=4))
 }
 for(const track of Object.keys(counts)){
  const r=spawnSync(process.execPath,["scripts/check.ts",track],{stdio:"inherit"})
  assert.equal(r.status,0,track)
 }
 console.log("OK · 자료 구조, 과목 구분, 복습 간격, 배점, 정답 선택지")
}else{
 const store=new Map<string,string>()
 Object.assign(globalThis,{location:{hash:'#'+which,protocol:'file:'},window:{addEventListener(){}},document:{documentElement:{dataset:{}}},localStorage:{getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>store.set(k,v)}})
 const {TRACK,eligible,SUBJECTS}=await import('../src/course')
 const {ALL_TERMS,TERMS,NEW_CARDS}=await import('../src/lib/catalog')
 const {MUST_KNOW_ITEMS}=await import('../src/MustKnow')
 const {NUMBER_BLANKS}=await import('../src/BlankQuiz')
 const {TOPICS}=await import('../src/Second')
 const {lessons,practiceTopics}=await import('../src/Practical')
 const {update,kday}=await import('../src/lib/review')
 const {dictionary}=await import('../src/lib/glossary')
 const q=papers.filter(p=>p.track===TRACK)
 assert.equal(TRACK,which);assert(q.every(p=>eligible(p.subject)))
 assert(TERMS.every(t=>eligible(t.subject)&&t.term&&t.memory&&t.easy&&t.example))
 assert.equal(TERMS.length,new Set(TERMS.map(t=>t.key)).size)
 for(const c of NEW_CARDS){assert(c.trap&&c.exam&&c.url);if(c.item)assert(q.some(p=>p.subject===c.subject&&p.round+'-'+p.number===c.item), c.key)}
 for(const f of MUST_KNOW_ITEMS)assert(eligible(f.subject)||f.subject==='2차 공통'&&TRACK==='신체')
 for(const b of NUMBER_BLANKS){
  assert.equal(new Set(b.options).size,4);assert(b.options.includes(b.answer));assert(MUST_KNOW_ITEMS.some(f=>f.key===b.itemKey))
 }
 if(TRACK!=='공통')for(const subject of SUBJECTS){
  const topics=TRACK==='신체'?TOPICS.filter(t=>t.subject===subject):practiceTopics(subject)
  const expected=writing.filter(t=>t.subject===subject)
  assert.equal(topics.length,12,subject)
  assert.equal(new Set(topics.map(t=>t.id)).size,12,subject)
  assert.deepEqual(topics.map(({title,prompt,points})=>({title,prompt,points})),
   expected.map(({title,prompt,parts})=>({title,prompt,points:parts.map(([heading,,sentence])=>({heading,sentence}))})),subject)
 }
 const n=TOPICS.filter(t=>eligible(t.subject)).length+SUBJECTS.reduce((s,subject)=>s+(lessons[subject]?.length||0),0)
 const got=[TERMS.length,MUST_KNOW_ITEMS.length,q.length,n,NUMBER_BLANKS.length]
 console.log(TRACK,...got);assert.deepEqual(got,counts[TRACK])
 if(TRACK==='공통'){
  assert.equal(ALL_TERMS.length,474)
  assert.deepEqual(Object.keys(paired).sort(),ALL_TERMS.map(t=>t.key).sort())
  for(const row of Object.values(paired))assert(row.length===3&&row.every(s=>s.trim().length>0)&&new Set(row).size===3)
  assert.equal(writing.length,108)
  assert.equal(new Set(writing.map(l=>l.subject+'|'+l.title)).size,108)
  assert.equal(new Set(writing.map(l=>l.subject)).size,9)
  assert.equal(writing.flatMap(l=>l.parts).length,424)
  for(const item of writing)assert(item.prompt&&item.parts.length>=2&&item.parts.every(p=>p.length===4&&p.every(s=>s.trim())))
  for(const [id,answer] of Object.entries({"49-보험업법-14":1,"49-보험업법-27":3,"49-보험업법-32":2,"49-보험계약법-40":3,"49-손해사정이론-35":3,"49-손해사정이론-37":3}))assert.deepEqual(EXAM_QUESTIONS.find(q=>q.id===id)?.answers,[answer],id)
  assert.deepEqual(EXAM_QUESTIONS.find(q=>isAllAccepted(q.id))?.answers,[1,2,3,4])
  const found=Array.from(dictionary(TERMS)('화재보험의 피보험자').keys(),t=>t.term)
  assert(found.includes('피보험자')&&found.includes('화재보험')&&!found.includes('보험자')&&!found.includes('재보험'))
 }
 const now=Date.UTC(2026,11,11,15,0,0)
 assert.equal(kday(now-1)+1,kday(now))
 let t=now,rec=undefined
 for(const d of [1,3,7,14,30,60,60]){
   rec=update(rec,'know',t)
   assert.equal(rec.due,kday(t)+d);assert.equal(update(rec,'know',t).step,rec.step)
   t+=d*86400000
 }
 assert.equal(update(rec,'unknown',t).due,kday(t))
 assert.equal(update(rec,'learning',t).due,kday(t)+1)
}
