// Bun으로 실행한다. 사용자 데이터나 외부 서비스에 연결하지 않는다.
import {archivedSource,firstAnswerKey,firstSources} from "../src/lib/answerKeys"
import {createHash} from "node:crypto"
import {paperSolutions,writingSteps} from "../src/lib/paperExamples"
import {referenceLinks} from "../src/lib/secondReferences"
import references from "../src/secondReferences.json"
import {ruleFor,hasUnsupportedClaim,statusFor,reviewDate,ruleInstruction,visitAnswer,holdReason,calculationError} from "../src/lib/verifiedRules"
import assert from "node:assert/strict"
import {spawnSync} from "node:child_process"
import paired from "../src/firstLook.json"
import writing from "../src/writing.json"
import papers from "../src/papers.json"
import first from "../src/firstIndex.json"
import laws from "../src/laws.json"
import regions from "../src/examRegions.json"
import {paperArchives,paperSources} from "../src/paperSources"
import cases from "../src/cases.json"
import extra from "../src/extraFacts.json"
import {EXAM_QUESTIONS, isConceptPractice, isAllAccepted} from "../src/lib/questions"
const counts: Record<string, number[]>={공통:[248,42,0,0,48],신체:[200,16,372,48,17],재물:[120,18,400,36,18],차량:[112,12,182,24,12]}
const which=process.argv[2]
if(!which){
 await import("./check-lessons")
 await import("./check-numbers")
 await import("./check-benefits")
 await import("./check-strategy")
 await import("./check-learn")
 await import("./check-law")
 await import("./check-answer-context")
 await import("./check-math")
 await import("./check-study-reader")
 const training=spawnSync(process.execPath,["scripts/check-training.ts"],{stdio:"inherit"})
 assert.equal(training.status,0,'풀이와 기록 보호')
 await import("./check-pocket")
 await import("./check-course")
 await import("./check-demands")
 await import("./check-answer-parts")
 await import("./check-twins")
 await import("./check-risk")
 await import("./check-figures")
 await import("./check-labs")
 const unique=(a:string[])=>assert.equal(new Set(a).size,a.length)
 assert.equal(papers.length,954);unique(papers.map(p=>p.id));unique(first.map(p=>p.url))
 assert.equal(first.length,39);assert.equal(cases.length,31);assert.equal(laws.length,62)
 unique(cases.map(c=>c.case));unique(laws.map(l=>l.title+'|'+l.article))
 for(const item of [...papers,...first,...cases,...laws,...extra])assert(['https:','http:'].includes(new URL(item.url).protocol))
 assert.equal(new Set(papers.map(p=>p.url)).size,117)
 // 보험개발원 자료실의 제37~49회 원본에서 별도로 추출한 1,560개 답의 해시.
 const digest=createHash("sha256")
 const totals={single:0,multiple:0,accepted:0,practice:0}
 for(let round=37;round<=49;round++)for(const subject of ["보험업법","보험계약법","손해사정이론"]){
  const p=first.find(p=>p.round===round&&p.subject===subject)
  assert(p&&p.count===40&&p.year===round+1977)
  assert(decodeURIComponent(p.url).endsWith(`/${p.year}년_${round}회_1차_${subject}.pdf`))
  const row=[]
  for(let n=1;n<=p.count;n++){
   const id=`${round}-${subject}-${n}`
   const key=firstAnswerKey(round,subject,n)
   if(key.kind==="graded"){
    assert(key.answers.length>=1&&key.answers.length<=3&&key.answers.every(v=>[1,2,3,4].includes(v)),id)
    assert.deepEqual(key.answers,[...new Set(key.answers)].sort(),id)
    totals[key.answers.length===1?"single":"multiple"]++
    row.push(key.answers.join(","))
   }else if(key.kind==="accepted"){
    totals.accepted++
    row.push("1,2,3,4")
   }else{
    assert.equal(key.kind,"practice",id)
    assert.equal(id,"48-손해사정이론-37")
    totals.practice++
    row.push("1") // 확정표의 번호를 해시에만 포함한다. 앱에서는 개념 연습으로 유지한다.
   }
  }
  if(round<=47)assert.equal(new URL(archivedSource(round)!).protocol,"https:")
  const official=firstSources(round)
  assert(official)
  for(const link of Object.values(official))assert.equal(new URL(link).origin,"https://certi.kidi.or.kr:10443")
  digest.update(row.join("|")+"\n")
 }
 assert.equal(digest.digest("hex"),"5cc87bc9c9b2428c366a00f9329aa42b8d492a5910d126b9b21c2c0a4eb414e2")
 assert.deepEqual(totals,{single:1545,multiple:7,accepted:7,practice:1})
 assert.deepEqual(firstAnswerKey(41,"손해사정이론",27),{kind:"graded",answers:[2,3,4]})
 assert.deepEqual(firstAnswerKey(45,"보험업법",19),{kind:"graded",answers:[2,4]})
 assert.equal(firstAnswerKey(45,"손해사정이론",29).kind,"accepted")
 assert.equal(firstAnswerKey(50,"손해사정이론",1).kind,"unknown")
 assert.equal(firstAnswerKey(37,"보험계약법",41).kind,"unknown")
 console.log("1차 1,552문항 채점 · 복수 정답 7개 포함 · 전항 인정 7개와 개념 연습 1개 제외")
 for(const [id,example] of Object.entries(paperSolutions)){
  assert(papers.some(p=>p.id===id),id)
  assert(example.answer.trim()&&example.explanation.trim()&&example.source.trim()&&new URL(example.url).protocol==="https:",id)
 }
 for(const p of papers)assert(writingSteps(p).length>0,p.id)
 assert.deepEqual(Object.keys(references).sort(),papers.map(p=>p.id).sort())
 const urls:string[]=[]
 let reviewed=0
 for(const p of papers){
  const links=referenceLinks(p.id)
  assert(links.length>0,p.id)
  for(const [i,link] of links.entries()){
   const slug=({신체:"sinche",재물:"jaemul",차량:"chayang"} as Record<string,string>)[p.track]
   assert(Number.isInteger(link.number)&&link.number>0&&link.number===links[0].number+i,p.id)
   assert.equal(link.url,"https://gichulkok.com/sonhae-sajeongsa-2cha-"+slug+"/"+p.round+"/"+link.number)
   urls.push(link.url)
  }
  const rule=ruleFor({...p,stage:2})
  if(rule){
   reviewed++
   assert(ruleInstruction(rule).includes(reviewDate))
   assert(rule.sources.every(([,url])=>url.startsWith("https://")))
  }
 }
 unique(urls)
 assert.equal(urls.length,1292)
 assert.equal(createHash("sha256").update(JSON.stringify(references)).digest("hex"),"a9605c213cf496c330c2b7285d04447e0442dfc46a63a943f3509278e7c863ef")
 assert(reviewed>=311, "2차 대조 자료 누락")
 const reviewedFirst=EXAM_QUESTIONS.filter(q=>ruleFor({stage:1,year:q.year,subject:q.subject,number:q.no}))
 assert(reviewedFirst.length>=20, "앱 수록 1차 대조 자료 누락")
 const visit={stage:2,year:2026,subject:'제3보험',number:6} as const
 assert(!holdReason(visit,{answer:visitAnswer}))
 assert.equal(holdReason(visit,{answer:visitAnswer,explanation:"총 157,000원"}),calculationError)
 assert.equal(holdReason(visit,{answer:visitAnswer.replace('64,000원','60,000원')}),calculationError)
 assert.equal(statusFor(ruleFor({stage:1,subject:"보험업법",year:2025,number:14})!),"시행 예정")
 assert(ruleFor({stage:2,subject:"제3보험",year:2026,number:5})?.change.includes("2024다289680"))
 assert(!ruleFor({stage:2,subject:"제3보험",year:2027,number:99}))
 assert(hasUnsupportedClaim({answer:"최신 개정에 대한 검증 완료"}))
 assert(!hasUnsupportedClaim({answer:"기출 지문의 조건에 따라 계산합니다."}))
 assert.deepEqual(referenceLinks("재물-해상보험-40-3").map(l=>l.number),[26,27,28,29,30])
 const pay4=80000-Math.max(80000*.2,10000)+2*(50000-Math.max(50000*.3,30000))
 const pay5=80000-Math.max(80000*.2,80000*.4,10000)+50000-Math.max(50000*.5,50000)
 for(const amount of [pay4,pay5,pay4+pay5])assert(paperSolutions["신체-제3보험-49-6"].answer.includes(amount.toLocaleString("en-US")+"원"))
 console.log("2차 대문항",papers.length,"· 해설 링크",urls.length,"· 기존 보충 예시",Object.keys(paperSolutions).length,"· 종전 시점 대조 규칙 적용",reviewed)
 const byKey = new Map(Object.entries(regions))
 const layout = [...first.map(p=>({ ...p, stage:1 })),...papers.filter(p=>p.number===1).map(p=>({
   ...p,stage:2,count:papers.filter(q=>q.url===p.url).length
 }))]
 const archives:Record<string,string>={
   "2-대물·차량-2016":"2543/66cf77135b35d60385ff05be2f4e122522d05ebcb989920bf414ad42a15eca05",
   "2-구조·정비-2018":"2612/07daf929f53e97f579cf5db8df0c139b85415a7dd31c3a6fd2f84c7388bba3ec",
 }
 assert.equal(byKey.size,156);assert.equal(Object.keys(paperSources).length,154)
 assert.equal(Object.keys(paperArchives).length,Object.keys(archives).length)
 unique([...Object.keys(paperSources),...Object.keys(paperArchives)])
 unique([...byKey.values()].map(p=>p.sha))
 unique(layout.map(p=>p.url))
 assert.equal(layout.reduce((sum,p)=>sum+p.count,0),2514)
 for(const p of layout){
   const id=[p.stage,p.subject,p.year].join('-')
   const sheet=byKey.get(id)
   assert(sheet && /^[0-9a-f]{64}$/.test(sheet.sha),id)
   if(archives[id]){
     assert.equal(p.url+"/"+sheet.sha,"https://certi.kidi.or.kr:10443/exam/library/past-list/view/"+archives[id])
     const zip=paperArchives[sheet.sha]
     assert(zip&&zip.url.startsWith("https://certi.kidi.or.kr:10443/file/static/download/"),id)
     assert(/^[a-f0-9]{64}$/.test(zip.sha))
     assert(0<zip.start&&zip.start<zip.end&&zip.end<=zip.size&&zip.size<2*1024*1024)
     assert(zip.pdfSize>0&&zip.pdfSize<=1024*1024)
   }else{
     assert.equal(paperSources[sheet.sha],p.url)
     assert.equal(new URL(p.url).origin,'https://pub-20e795e7fcc647eda231de8418f164b2.r2.dev')
   }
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
 console.log('시험지 156개 · 1차 1,560문항 · 2차 954문항 좌표 및 출처 확인')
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
 await import('./check-word-steps')
 const {MUST_KNOW_ITEMS}=await import('../src/MustKnow')
 const {NUMBER_BLANKS}=await import('../src/BlankQuiz')
 const {allBlanks,factText,blankId,findBlank}=await import('../src/lib/factBlanks')
 const {cardRows,sourceRows,whyPicked}=await import('../src/learn/factGuide')
 const {units,courseContents}=await import('../src/learn/library')
 const {validFactRound,newFactRound,pickBlank,nextBlank,wrongBlanks,orderedBlank}=await import('../src/lib/factRound')
 assert.equal(allBlanks.length,95)
 assert.equal(new Set(allBlanks.map(blankId)).size,95)
 assert.equal(allBlanks.flatMap(b=>Object.keys(cardRows(b.itemKey,b.answer)[0].why)).length,285)
 assert.deepEqual(['1억5천만원','7만2천원','5천억 원','10000000원','1조원','8,000만원','1,000억원'].map(factText),
  ['1억 5,000만 원','72,000원','5,000억 원','10,000,000원','1조 원','8,000만 원','1,000억 원'])
 const {cautionFor,cautions}=await import('../src/lib/examCautions')
 const {choiceGuide}=await import('../src/components/ChoiceGuide')
 assert.equal(Object.keys(cautions).length,88)
 assert.equal(choiceGuide("설명으로 옳지 않은 것은?")?.label,"틀린 설명")
 assert.equal(choiceGuide("설명으로 옳은 것은?")?.label,"맞는 설명")
 assert.equal(choiceGuide("모두 얼마인가?"),undefined)
 assert.equal(choiceGuide("손해율 상승 요인으로 보기 어려운 것은?")?.label,"조건에 맞지 않는 보기")
 assert.equal(choiceGuide("괄호 안의 숫자를 모두 합한 것으로 옳은 것은?")?.label,"숫자의 합")
 assert.equal(choiceGuide("틀린 것은 모두 몇 개인가?")?.label,"틀린 설명의 개수")
 assert.equal(choiceGuide("아닌 것은? 옳은 것은?"),undefined)
 for (const f of MUST_KNOW_ITEMS){
   assert(NUMBER_BLANKS.some(b=>b.itemKey===f.key),f.key+' 빈칸 누락')
   const c=cautionFor(f.key)
   assert(c&&c.wrong.trim()&&c.why.trim()&&c.right.trim(),f.key)
   assert.notEqual(c.wrong,c.right)
   assert(!c.wrong.includes("실제 기출"),f.key)
   assert(f.easy&&f.trap&&f.source,f.key)
 }
 const normalizeAnswer=(s:string)=>s.normalize("NFKC").replace(/[\s,·]/g,"")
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
  const c=cautionFor(b.itemKey,b.answer)
  const f=MUST_KNOW_ITEMS.find(f=>f.key===b.itemKey)!
  assert.equal(findBlank(b.itemKey,b.answer),b)
  const [g,...others]=cardRows(b.itemKey,b.answer)
  assert.equal(others.length,0)
  assert(g.id==='test'?b.itemKey==='mk-s2-exam':units[g.id]&&courseContents[TRACK].includes(g.id[0]),blankId(b))
  assert.equal(g.labels.length,3)
  assert.equal(g.symbols.length,3)
  for(const sym of g.symbols)assert(/^(bank|doc|coin|home|flame|clock|bill|shield|warn|people|person|search|cart|chart|balance|med|tools|box|stamp|car|ship|bell)$/.test(sym))
  assert(g.labels.every(l=>l.trim()&&l.length<=36))
  assert.deepEqual(Object.keys(g.why).sort(),b.options.filter(o=>o!==b.answer).sort(),blankId(b))
  assert.equal(new Set(Object.values(g.why)).size,3)
  assert(sourceRows(f,b.answer).length>0)
  for(const [title,url] of sourceRows(f,b.answer))assert(title&&new URL(url).protocol==='https:')
  assert.equal(new Set(b.options.map(factText)).size,4)
  for(const opt of b.options){
   const why=whyPicked(b.itemKey,b.answer,opt)
   if(opt===b.answer)assert.equal(why,'')
   else {assert(why.length>=15);assert.doesNotMatch(why,/공식 정답|초등학생|이렇게 바꿔 내요|확인용|NaN|undefined|[0-9]{4,}원/)}
  }
  const ok=new Set([b.itemKey])
  const round=newFactRound([b],a=>[...a].reverse())
  assert(validFactRound(round,ok))
  assert(!validFactRound({...round,items:[{...round.items[0],order:"0001"}]},ok))
  assert(!validFactRound({...round,picks:[4]},ok))
  assert(!validFactRound({...round,at:1},ok))
  assert(!validFactRound({...round,items:[...round.items,...round.items]},ok))
  for(let i=0;i<4;i++){
    const selected=pickBlank(round,i)
    assert(validFactRound(selected,ok))
    assert.equal(pickBlank(selected,(i+1)%4),selected)
    const done=nextBlank(selected)
    assert(validFactRound(done,ok))
    assert.equal(orderedBlank(done.items[0]).options[i],b.options[3-i])
    assert.equal(wrongBlanks(done).length,b.answer===b.options[3-i]?0:1)
    assert.equal(nextBlank(done),done)
  }
  assert(c&&c.wrong!==c.right&&c.why.trim(),b.itemKey)
  assert(normalizeAnswer(c.right).includes(normalizeAnswer(b.answer)),b.itemKey+" 정정 문장에 빈칸 답이 없어요 · "+b.answer)
  assert.equal(b.sentence.split("___").length,2,b.itemKey)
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
  assert.equal(ALL_TERMS.length,680)
  assert.deepEqual(Object.keys(paired).sort(),ALL_TERMS.map(t=>t.key).sort())
  for(const row of Object.values(paired))assert(row.length===3&&row.every(s=>s.trim().length>0)&&new Set(row).size===3)
  assert.equal(writing.length,108)
  assert.equal(new Set(writing.map(l=>l.subject+'|'+l.title)).size,108)
  assert.equal(new Set(writing.map(l=>l.subject)).size,9)
  assert.equal(writing.flatMap(l=>l.parts).length,424)
  for(const item of writing)assert(item.prompt&&item.parts.length>=2&&item.parts.every(p=>p.length===4&&p.every(s=>s.trim())))
  for(const [id,answer] of Object.entries({"49-보험업법-14":1,"49-보험업법-27":3,"49-보험업법-32":2,"49-보험계약법-40":3,"49-손해사정이론-35":3,"49-손해사정이론-37":3}))assert.deepEqual(EXAM_QUESTIONS.find(q=>q.id===id)?.answers,[answer],id)
  assert.deepEqual(EXAM_QUESTIONS.find(q=>isAllAccepted(q.id))?.answers,[1,2,3,4])
  const {readPassage}=await import('../src/lib/plain')
  const has=(s:string,term:string)=>[...readPassage(s).keys()].some(t=>t.term.startsWith(term))
  for(const [phrase,term]of [
    ['진단서 발급일과 사고의 경위','다만'],['사고의 경위','고의'],['통증이 심해지는 때','해지'],
    ['볼트로 부품을 체결해요','체결'],['엔진의 최고 연소온도','최고'],['자산의 금액을 조정해요','조정'],
    ['개인보험에서 보험료가 얼마인가요?','인가'],['매출채권의 손실을 추정해요','추정'],
    ['자기부담금을 공제한 뒤의 금액','공제']
  ])assert(!has(phrase,term),phrase+' → '+term)
  for(const [phrase,term]of [
    ['제655조 단서의 예외','다만'],['보험계약을 해지할 때','해지'],['보험계약 체결','체결'],
    ['보험료 납입 최고 기간','최고'],['보험 과실과 분쟁 조정','분쟁조정'],['법원의 조정 절차','조정'],['공제조합과 보험회사','공제']
  ])assert(has(phrase,term),phrase+' → '+term)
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
