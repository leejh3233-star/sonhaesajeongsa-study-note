// bun scripts/audit-content.ts work/270/audit
// 개인 기록을 읽지 않는다. 교재 파일 안에서 실제 해설을 결정하는 경로와 같은 함수를 쓴다.
import {writeFileSync,mkdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {units,worked,unitIds,courseContents,sources,contents,variations} from '../src/learn/library'
import {notes} from '../src/learn/outline'
import rawWords from '../src/learn/unitWords.json'
const unitWords:Record<string,string[][]>=rawWords
import {checkedDate} from '../src/learn/amendments'
import {firstAnswerKey,firstSources} from '../src/lib/answerKeys'
import {firstLesson,secondLesson} from '../src/lib/basicLessons'
import {relatedMath,lessons} from '../src/learn/maths'
import {reviewInfo,chapterOpening,checkPoints} from '../src/learn/lessonGuide'
import {cutaways,positions} from '../src/learn/vehicleParts'
import {demands,questionStyles} from '../src/learn/demands'
import {stepFor} from '../src/learn/answerParts'
import second from '../src/papers.json'
import first from '../src/firstIndex.json'
import typing from '../src/writing.json'
import refs from '../src/learn/citations.json'
import opts from '../src/learn/optionNotes.json'
import pkg from '../package.json'
// 용어 모듈은 과정별 화면을 초기화한다. 이 프로세스에서는 가상 환경에서 전체 카드를 읽는다.
Object.assign(globalThis,{location:{hash:'#공통',protocol:'file:'},window:{addEventListener(){}},document:{documentElement:{dataset:{}}}})
const {ALL_TERMS:termSet}=await import('../src/lib/catalog')
const {wordReferences}=await import('../src/learn/TermSources')

const path=process.argv[2]||'work/270/audit'
mkdirSync(path,{recursive:true})
const output=(n:string,v:unknown)=>writeFileSync(join(path,n+'.json'),JSON.stringify(v,null,1)+'\n')
const csv=(n:string,rows:Record<string,unknown>[])=>{
 if(!rows.length)return
 const cols=Object.keys(rows[0])
 const quote=(x:unknown)=>'"'+String(x??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"'
 writeFileSync(join(path,n+'.csv'),'\ufeff'+[cols,...rows.map(r=>cols.map(c=>r[c]))].map(r=>r.map(quote).join(',')).join('\r\n')+'\r\n')
}
const grouped=(rows:{id:string;text:string}[])=>{
 const groups=new Map<string,string[]>()
 for(const row of rows){
  const key=row.text.normalize('NFKC').replace(/\s/g,'')
  if(!key)continue
  if(!groups.has(key))groups.set(key,[])
  groups.get(key)!.push(row.id)
 }
 return [...groups.values()].filter(ids=>ids.length>1)
}
const compact=(s:string)=>s.replace(/\s/g,'').length
const missing=(v?:string)=>!v?.trim()
// 선택 인수는 원본 대조에 쓰는 로컬 문항별 추출문이다. 원본 파일은 결과에 넣지 않는다.
const original=new Map<string,string>()
if(process.argv[3]){
 const entries:Record<string,{id:string;sheet:string}>=JSON.parse(readFileSync(process.argv[3],'utf8').replace(/^\uFEFF/,''))
 for(const {id,sheet} of Object.values(entries)){
  if(original.has(id)||!sheet.trim()||!worked[id])throw Error('지문 대조 실패 '+id)
  original.set(id,sheet)
 }
}
const tests=Object.entries(courseContents).flatMap(([track,parts])=>parts.flatMap(part=>unitIds(part).map(id=>{
 const u=units[id],body=u.steps.map(step=>step.body).join('\n')
 const initial=u.hook+'\n'+body
 const threads=notes[id]||[]
 const links=threads.flatMap(t=>t.ids)
 const words=unitWords[id]||[]
 const urls=sources[u.source]??[]
 const review=reviewInfo(id),chapter=chapterOpening(id)
 const {solution,altered}=variations(u.contrast)
 const clue=variations(u.blank)
 const text=[u.title,u.hook,body,u.recall,u.question,u.answer,solution,altered,u.why,clue.solution,u.whyBlank]
 const split=(s:string)=>s.match(/[가-힣A-Za-z0-9]{2,}/g)||[]
 const support=text.slice(1).concat(...words,...links.map(q=>[worked[q][1],worked[q][8]])).join(' ').replace(/\s/g,'')
 const topic=split(u.title).some(s=>support.includes(s.slice(0,2)))
 return {id,track,part,subject:u.subject,title:u.title,body,initial:compact(initial),summary:compact(body),short:compact(body)<120,
   topic,missing:text.some(missing)||u.steps.length!==3,placeholder:text.some(s=>/^(준비 중|추후 제공|TODO|입력 예정)/i.test(s)),
   sources:urls.length,source:urls.map(t=>t[0]).join(' / '),words:words.length,math:relatedMath(id)||'',links:links.length,anchor:threads[0]?.anchor||'',
   opening:chapter.first,scene:chapter.scene,approach:chapter.approach,referenceTypes:review.categories.join(' / '),confirmed:review.checked||'',
   dates:review.editions.map(([name,,date])=>name+' '+date).join(' / '),diagram:positions[id]?.[0]||'',
   intro:u.hook,case:u.question,judgment:u.answer,recall:u.recall,contrast:altered,correct:solution,why:u.why}
})))
const records=[
 ...first.flatMap(p=>Array.from({length:p.count},(_,n)=>({...p,id:[p.round,p.subject,n+1].join('-'),number:n+1,track:'공통',points:0,topic:'',group:'',skill:''}))),
 ...second
].map(p=>{
 const {id,track,year,round,subject,number,points}=p
 const row=worked[id]??[],isFirst=track==='공통'
 const key=isFirst?firstAnswerKey(round,subject,number):null
 const note=(isFirst?firstLesson(id):secondLesson(p))?.note||[]
 const [answer='',why='']=note
 const ids=(row[9]||'').split(' ').filter(Boolean).map(a=>a.replace(/^[+~]/,'').split(':')[0])
 const titles=ids.map(v=>(refs as Record<string,string[]>)[v]?.[0]||'')
 const items=demands[id]||[]
 const expected=key?.kind==='graded'?4-key.answers.length:0
 const alternatives=(opts as Record<string,string[]>)[id]?.slice(1).filter(Boolean)??[]
 const review=reviewInfo(row[0],id)
 const condition=row[10]||''
 const based=titles.filter(t=>t).length
 const expectedParts=items.length&&items.every((r,i)=>!missing(r[2])&&!missing(stepFor(id,i)?.text))
 return {id,track,year,round,subject,number,points,topic:p.topic||row[1]||'',skill:p.skill||questionStyles[row[11]]?.[0],unit:row[0],
  type:key?.kind??'example',answerNo:key?.kind==='graded'?key.answers.join('·'):'',multi:key?.kind==='graded'&&key.answers.length>1,
  title:row[8],order:row[5],check:items.map(r=>r[2]+(r[1]?' ('+r[1]+'점)':'')).join(' / '),parts:items.length,answer,why,
  whyCount:compact(why),total:compact(answer+why+alternatives.join('')),condition,rough:row[6],revision:row[7],reason:isFirst?'':row[11],
  bad:missing(why)||missing(answer)||!units[row[0]]||!isFirst&&(!expectedParts||[row[6],row[7],row[11]].some(missing)),
  optionMissing:expected!==alternatives.length?expected-alternatives.length:0,
  rawLength:compact(original.get(id)||''),guesses:alternatives.join('\n'),optionCount:alternatives.length,
  limited:review.limited,flag:review.note||'',referenceTypes:review.categories.join(' / '),
  dates:review.editions.map(([name,,date])=>name+' '+date).join(' / '),changes:review.changes.length,
  unlinked:!based||based!==ids.length||isFirst&&!firstSources(round),references:titles.join(' / '),addresses:review.docs.map(d=>d?.[1]||'').join('\n'),based,extra:review.extra.map(([t,url])=>t+' '+url).join('\n'),
  url:isFirst?firstSources(round)?.notice:p.url}
})
const table=Object.entries(courseContents).flatMap(([track,parts])=>parts.map(part=>{
 const subject=contents[part][0],u=tests.filter(t=>t.part===part),q=records.filter(r=>r.subject===subject)
 return {track,part,subject,units:u.length,empty:u.filter(t=>t.missing).length,short:u.filter(t=>t.short).length,unmatched:u.filter(t=>!t.topic).length,
  cards:termSet.filter(t=>t.subject===subject).length,words:u.reduce((n,t)=>n+t.words,0),math:u.filter(t=>t.math).length,writing:typing.filter(t=>t.subject===subject).length,
  chapters:new Set(u.map(t=>t.opening)).size,partsMap:u.filter(t=>t.diagram).length,limited:q.filter(r=>r.limited).length,
  exams:q.length,missing:q.filter(x=>x.bad).length,under100:q.filter(x=>x.total<100).length,minimum:Math.min(...q.map(t=>t.total)),median:q.map(t=>t.total).sort((a,b)=>a-b)[Math.floor(q.length/2)],
  unlinked:u.filter(t=>!t.sources).length+q.filter(t=>t.unlinked).length,parts:q.reduce((n,t)=>n+t.parts,0)}
}))

for(const k of Object.keys(checkPoints))if(!worked[k]||!worked[k][10])throw Error('추가 확인 표시의 기출 근거를 확인하세요. '+k)
if(process.argv[3]&&original.size!==records.length)throw Error('지문 수 대조 실패')
const summary={version:pkg.version,referenceDate:checkedDate,table,counts:{units:tests.length,questions:records.length,
 cards:termSet.length,common:termSet.filter(t=>t.subject==='공통').length,math:Object.keys(lessons).length,
 linkedMath:tests.filter(t=>t.math).length,chapters:new Set(tests.map(t=>t.opening)).size,diagrams:Object.keys(cutaways).length,
 components:Object.values(cutaways).flatMap(s=>s.parts).length,diagramUnits:tests.filter(t=>t.diagram).length,raw:original.size,
 reviewedOptions:records.reduce((n,r)=>n+r.optionCount,0),parts:records.reduce((n,r)=>n+r.parts,0),
 unitsWithDatedRefs:tests.filter(r=>r.dates).length,questionsWithDatedRefs:records.filter(r=>r.dates).length,questionsWithFurtherReading:records.filter(r=>r.extra).length},
 applicationNotes:records.filter(t=>t.limited).map(r=>[r.id,r.flag||r.condition]),
 missingUnits:tests.filter(t=>t.missing||t.placeholder||!t.links||!t.words||!t.sources).map(t=>t.id),
 short:tests.filter(t=>t.short).map(t=>t.id),
 checkTitles:tests.filter(t=>!t.topic).map(t=>[t.id,t.title]),
 missingQuestions:records.filter(t=>t.bad||t.optionMissing||t.unlinked||t.type==='unknown').map(t=>t.id),
 multi:records.filter(t=>t.multi).map(t=>[t.id,t.answerNo]),
 excluded:records.filter(t=>!['example','graded'].includes(t.type)).map(t=>[t.id,t.type]),
 duplicates:{title:grouped(tests.map(r=>({id:r.id,text:r.title}))),body:grouped(tests.map(r=>({id:r.id,text:r.body}))),
 question:original.size?grouped([...original].map(([id,s])=>({id,text:s.replace(/^\s*(?:(?:문제|문)\s*)?\d+\s*[.)．]?/,'')}))):[],
 chapter:grouped([...new Map(tests.map(t=>[t.opening,{id:t.opening,text:t.scene}])).values()]),
 id:grouped(records.map(r=>({id:r.id,text:r.id}))),lesson:grouped(records.map(r=>({id:r.id,text:r.answer+r.why}))),
 why:grouped(records.map(r=>({id:r.id,text:r.why}))),case:grouped(tests.map(r=>({id:r.id,text:r.case})))},
 scope:'본문 3단계 공백 제외 120자 미만은 검토 후보. 제목의 두 글자 이상 단어 앞 두 글자가 본문·용어·연결 쟁점 어디에도 없을 때 수동 확인. 중복은 공백·전각 표기 정리 후 같은 문자열. 지문은 선택 입력 제공 시 앞 번호를 빼고 추출문끼리 대조. 수식·그림·유사 문항·전문가 감수와 구별. 시행본은 원문에 날짜가 지정되었거나 단원의 법령 이름과 조회한 시행본이 일치한 경우만 집계. 약관·판결 날짜와 구분.'}
output('audit',summary)
csv('subjects',table)
csv('cards',termSet.map(t=>{
 const links=wordReferences(t.key)
 return {과목:t.subject,용어ID:t.key,용어:t.term,쉬운말:t.easy,예시:t.example,참고자료:links.map(d=>d[0]).join('\n'),원문주소:links.map(d=>d[1]).join('\n')}
}))
const unitList=tests.map(t=>({과정:t.track,과목:t.subject,단원ID:t.id,제목:t.title,본문글자:t.summary,짧음:t.short,제목검토:!t.topic,출처:t.source,원문주소:sources[units[t.id].source]?.map(r=>r[1]).join('\n'),교재기준일:checkedDate,연결기출:t.links,대표ID:t.anchor,용어:t.words,계산:t.math,출처종류:t.referenceTypes,시행일표기:t.dates,조문추가확인:t.confirmed,차량도해:t.diagram,장기준:t.opening,생활사례:t.scene,읽을순서:t.approach,도입:t.intro,본문:t.body,사례:t.case,판단:t.judgment,회상:t.recall,오류표현:t.contrast,바른표현:t.correct,설명:t.why}))
csv('units',unitList)
for(const stage of [1,2])csv('stage'+stage,records.filter(t=>(t.track==='공통')===(stage===1)).map(t=>({
 과정:t.track,과목:t.subject,연도:t.year,회차:t.round,번호:t.number,문항ID:t.id,단원:t.unit,주제:t.topic,유형:t.skill,배점:stage===2?t.points:'',핵심쟁점:t.title,목차:t.order,점검사항:t.check,판정:t.type,확정답:t.answerNo,해설구분:stage===2?'비공식 학습 예시':'학습 해설',
 답안과근거:t.answer,풀이:t.why,풀이글자:t.whyCount,답안과보기포함글자:t.total,적용조건:t.condition,부족한문장:t.rough,교정이유:t.reason,고친문장:t.revision,보기수:t.optionCount,보기별판단:t.guesses,검수필요:t.limited,재확인할부분:t.flag,출처종류:t.referenceTypes,시행일표기:t.dates,관련변경:t.changes,추출글자:t.rawLength,출처:t.references,원문주소:t.addresses,추가읽기:t.extra,교재기준일:checkedDate,자료:t.url})))
console.log(JSON.stringify({counts:summary.counts,missing:summary.missingQuestions.length,missingUnits:summary.missingUnits.length,short:summary.short.length,checkTitles:summary.checkTitles.length,dupes:Object.entries(summary.duplicates).map(([k,a])=>[k,a.length])}))
if(summary.missingQuestions.length||summary.missingUnits.length||summary.duplicates.id.length)process.exitCode=1
