import {useEffect,useRef,useState} from 'react'
import {TRACK,courseName} from '../course'
import {readStored,writeStored,usePersistentState,isString,isBoolean} from '../persist'
import {book,kday} from '../lib/review'
import {StudyFinder,useShelfFind} from './StudyFinder'
import {ConditionReview,ReviewLink} from './ConditionReview'
import {BookSketch} from './BookSketch'
import {UnitWords} from './UnitWords'
import {units,markKey,courseContents,contents,unitIds,type Unit} from './library'
import {ChapterRecap,PocketEntry,Pocket,PocketShelf,PointLink} from './Pocket'
import {useReader} from './nav'
import {CompareTwo,ChapterMap,pairReviews,TwinLink} from './ChapterPractice'
import {twins} from './twins'
import {Changes} from './Changes'
import {TimePractice,PeriodLink} from './TimePractice'
import {findPattern} from './Patterns'
import {Strategy,seriesFor,seriesName} from './Strategy'
import {CourseDrill,drillKey} from './Drill'
import {NotebookEntry,ReviewNotebook} from './ReviewNotebook'
import {MockExam} from './MockExam'
import {FirstArchive} from './FirstArchive'
import {archiveFor} from './reviewQueue'
import {ReviewPanel} from './ReviewPanel'
import {ReadingChapter} from './ReadingChapter'
import {UnitFigure,UnitSources} from './Flow'
import {SymbolArt} from './Picture'
import {MathCoach,MathLink,MathReview} from './MathCoach'
import {PricePicture,TurnPicture} from './VehiclePictures'
import {CarBench} from './CarBench'
import {Atlas} from './atlas/Atlas'
import {Exercise} from './Exercise'
import {LawLab} from './LawLab'
import {SharePicture,EqualPicture,ComparePicture} from './SharePicture'
import {halfExample,splitExample} from './shares'
import {RiskPractice} from './RiskPractice'
import {relatedMath} from './maths'
import {Examples,TextbookPaper,linked,questionById,weakItems} from './practice'
import art from './courses.webp?url'
import {moneyWords} from '../components/moneyWords'
import {notes,chapterAt,position,checkpointKey,resumeFor,topicReview} from './outline'
import {Road,ChapterTrail,routeFor,TopicIndex,Lesson} from './CourseGuide'
import './reader.css'

const byShare:Record<string,string>={
 C7:halfExample,C112:'48-보험계약법-15',C113:splitExample,C114:'43-보험계약법-18',C115:halfExample,
 R7:splitExample,R173:'49-손해사정이론-34',R174:'41-손해사정이론-12',V8:'차량-대물·차량-39-2',V31:'차량-대물·차량-39-2',
 F5:'재물-책임·화재·기술-41-1',F7:'재물-책임·화재·기술-44-1',F20:'재물-책임·화재·기술-44-1'
}
const titles=courseContents[TRACK]
const all=titles.flatMap(unitIds)
const lastUnit=()=>{
 const id=readStored('book:last','',isString)
 return all.includes(id)?id:undefined
}
export function CourseArt(){
 return <span className="sn-cover" aria-hidden="true" style={{backgroundImage:'url("'+art+'")'}}/>
}
function progress(){
 const record=book(),today=kday()
 const finished=all.filter(id=>record[markKey(id)]?.step>0)
 const due=all.filter(id=>record[markKey(id)]?.due<=today).sort((a,b)=>record[markKey(a)].due-record[markKey(b)].due)
 return {record,today,finished,due}
}
function progressText(ids:string[],passed:string[]){
 const done=ids.filter(id=>passed.includes(id)).length
 return <div className="sn-progress"><progress aria-label="두 문제 모두 맞힌 단원" value={done} max={ids.length}/><span>{done} / {ids.length}단원</span></div>
}
export function BookEntry(){
 const {go}=useReader()
 const id=lastUnit(),{finished,due,record,today}=progress()
 const count=due.length+pairReviews(record,today).length
 const place=resumeFor((id||all[0])[0],TRACK,routeFor((id||all[0])[0],id),finished)
 const unit=units[place.id],chapter=chapterAt[place.id]
 const resume=place.page
 return <section className="sn-front" aria-label="이론서 바로가기">
  <div className="sn-frontbody"><CourseArt/>
   <div className="sn-meta">{courseName(TRACK)} · 핵심 이론서</div>
   <h2>{id?unit.title:unit.hook}</h2>
   <div className="sn-small">{unit.subject} · {chapter.index}장{id?' · '+place.label:''}</div>
   {progressText(chapter.ids,finished)}
  </div>
  <div className="sn-actions">
   <button type="button" className="sn-primary" onClick={()=>go(resume)}>{id?'이어서 공부':'첫 단원 시작'}　→</button>
   <button type="button" onClick={()=>go('shelf')}>전체 목차</button>
  </div>
  <div className="sn-frontlinks">
    <button type="button" onClick={()=>go('focus')}><SymbolArt name={count?'clock':'chart'}/>{count?'오늘 복습 '+count+'개':'쪽집게·점수 전략'}</button>
    <MathLink>계산 연습</MathLink>
  </div>
  <NotebookEntry/>
  <ReviewLink/>
  <PeriodLink onlyDue/>
 </section>
}
function Shelf({active}:{active:boolean}){
 const {go}=useReader(),last=lastUnit()
 const [subject,choose]=usePersistentState('book:subject',last?.[0]||titles[0],isString)
 const find=useShelfFind()
 const {s:{value},query,input}=find
 const current=titles.includes(subject)?subject:titles[0]
 const {finished,due,record,today}=progress()
 const count=due.length+pairReviews(record,today).length
 function entry(id:string){
    const u=units[id],read=record[markKey(id)],number=unitIds(id[0]).indexOf(id)+1
    const dueNotes=notes[id].filter(s=>record[topicReview(s)]?.due<=today).length
    return <button key={id} type="button" className="sn-entry" data-id={id} onClick={()=>go('read:'+id)}>
     <em className={finished.includes(id)?'pass':''}>{finished.includes(id)?'✓':String(number).padStart(2,'0')}</em>
     <span>{query&&<small>{u.subject} · {chapterAt[id].index}장</small>}<b>{u.title}</b>
      <small>{finished.includes(id)?number+'단원 · ':''}{due.includes(id)?'복습할 날':finished.includes(id)?'확인 완료':read?'다시 도전':last===id?'읽던 곳':'기출 '+(linked[id]?.length||0)+'문제'} · 주제 {notes[id].length}개{dueNotes?' · 복습 '+dueNotes+'개':''}</small></span><i>›</i>
    </button>
 }
 return <>
  <div className="sn-booktop"><CourseArt/><div className="sn-meta">{courseName(TRACK)} · {titles.length}과목</div><h2>핵심 이론서</h2>{progressText(all,finished)}</div>
  <div className="sn-panel">
   <h3>과목별 목차</h3>
   <div className="sn-subjects" role="group" aria-label="이론서 과목">
    {titles.map(key=><button type="button" key={key} aria-pressed={!query&&key===current} onClick={()=>{input('');choose(key)}}>
       <b>{contents[key][0]}</b><span>{unitIds(key).filter(id=>finished.includes(id)).length} / {unitIds(key).length}</span></button>)}
   </div>
   <input type="search" value={value} aria-label="이론서 단원 찾기" placeholder="이론·용어·기출·복습 찾기" maxLength={120} onChange={e=>input(e.currentTarget.value)}/>
   {query?<StudyFinder {...find} entry={entry} active={active}/>:<Road key={current} part={current} last={last} finished={finished} due={due} entry={entry}/>}
   <div className="sn-small">빈칸과 표현 바꾸기를 모두 맞히면 한 단원 완료예요.</div>
  </div>
  <div className="sn-actions">
   <button type="button" className="sn-minilink" onClick={()=>go('focus')}><SymbolArt name="chart"/>{count?'오늘 복습 '+count+'개':'핵심 쪽집게'}</button>
   <MathLink>계산 연습</MathLink>
  </div>
  <PocketEntry compact/>
  <PeriodLink/>
  <Changes/>
  <details className="sn-panel sn-source"><summary>짧게 읽고 오래 기억하는 법</summary>
   <p>그림을 보고 한 문장으로 설명해 보세요. 예제를 한 번 읽었다면 숫자나 표현을 바꾼 문제를 가리고 풀어 보세요.</p>
   <p>둘 다 맞히면 1일, 3일, 7일, 14일, 30일, 60일 간격으로 다시 만나고, 헷갈렸던 단원은 더 일찍 돌아와요. 이 일정은 연습용으로 정한 값이에요.</p>
   <a href="https://ies.ed.gov/ncee/wwc/PracticeGuide/1" target="_blank" rel="noopener noreferrer">미국 교육과학연구소 · 예제와 연습, 그림과 글 ↗</a>
   <a href="https://doi.org/10.1177/1529100612453266" target="_blank" rel="noopener noreferrer">학습법 검토 · 회상과 간격 연습 ↗<span className="sn-small">Dunlosky 외 · 2013 · DOI 10.1177/1529100612453266</span></a>
   <a href="https://pubmed.ncbi.nlm.nih.gov/31556629/" target="_blank" rel="noopener noreferrer">비슷한 개념을 섞어 구별하는 연습 ↗<span className="sn-small">PubMed 31556629</span></a>
  </details>
 </>
}
function Batch({list,name,entry}:{list:string[];name:string;entry:(id:string)=>React.ReactNode}){
 const [n,more]=usePersistentState('book:list-focus:'+name,4,(v):v is number=>Number.isInteger(v)&&Number(v)>=4)
 return <>{list.slice(0,n).map(entry)}
  {list.length>n&&<button className="sn-link" type="button" onClick={()=>more(n+8)}>더 보기 · {n} / {list.length}</button>}
  {n>4&&list.length>4&&<button className="sn-full" type="button" onClick={()=>more(4)}>네 개만 보기</button>}
 </>
}
function Focus(){
 const {go}=useReader(),{due,record,today}=progress(),weak=weakItems()
 const pairs=pairReviews(record,today)
 const [chapter,choose]=usePersistentState('book:focus',lastUnit()?.[0]||titles[0],isString)
 const key=titles.includes(chapter)?chapter:titles[0]
 const ids=unitIds(key),total=ids.reduce((n,id)=>n+(linked[id]?.length||0),0)
 const ranked=ids.map(id=>{
  const related=linked[id]||[],rounds=new Set(related.map(p=>p.round))
  return {id,amount:related.length,rounds:rounds.size,marked:related.filter(q=>weak.has(q.id))}
 }).sort((a,b)=>b.amount-a.amount||b.rounds-a.rounds)
 const notable=all.filter(id=>linked[id]?.some(q=>weak.has(q.id)))
 function review(id:string){
   writeStored(drillKey(id)+':second',false)
   writeStored(drillKey(id),null)
   go('drill:'+id)
 }
 return <>
  <h2>핵심 쪽집게</h2>
  {!!pairs.length&&<section className="sn-panel sn-pair-due">
   <h3>이어 풀고 복습할 구별 연습 · {pairs.length}개</h3>
   <Batch list={pairs} name="pair" entry={first=><TwinLink key={first} first={first} withChapter/>}/>
  </section>}
  <PocketEntry compact/>
  <PeriodLink/>
  {!!due.length&&<section className="sn-panel"><h3>다시 떠올릴 시간 · {due.length}단원</h3>
    <Batch list={due} name="drill" entry={id=><button key={id} type="button" className="sn-entry" onClick={()=>review(id)}><span><small>{units[id].subject}</small><b>{units[id].title}</b></span><i>›</i></button>}/>
  </section>}
  <MathReview/>
  <NotebookEntry/>
  <Strategy chapter={key} select={choose} weak={weak}/>
  <section className="sn-panel"><h3>{TRACK==='공통'?'기출 오답과 다시 볼 문제':'직접 표시한 기출'} · {weak.size}문제</h3>
   {!notable.length&&<div className="sn-small">이론서에서 다시 볼 문제에 담으면 여기에 모여요.</div>}
   <Batch list={notable} name="weak" entry={id=><button key={id} type="button" className="sn-entry" onClick={()=>{writeStored('book:filter:'+id,'weak');go('examples:'+id)}}><span>{units[id].title}</span><i>{linked[id].filter(q=>weak.has(q.id)).length} ›</i></button>}/>
  </section>
  <section className="sn-panel"><h3>기출에 자주 나온 단원</h3>
    <select aria-label="기출 단원별 분포 과목" value={key} onChange={e=>choose(e.currentTarget.value)}>{titles.map(k=><option value={k} key={k}>{contents[k][0]}</option>)}</select>
    <p className="sn-small">제37~49회 {total.toLocaleString()}문항을 대표 주제 한 곳씩 묶었어요. 앞으로의 출제 확률은 알 수 없어요.</p>
    {ranked.map(({id,amount,rounds})=><button type="button" key={id} className="sn-entry" onClick={()=>go('read:'+id)}>
       <span><b>{units[id].title}</b><progress value={amount} max={total||1}/><small>{amount}문제 · 13회 중 {rounds}회</small></span><i>›</i></button>)}
  </section>
 </>
}
function Read({unit,prev,next}:{unit:Unit;prev?:Unit;next?:Unit}){
 const {go}=useReader()
 const [part,select]=usePersistentState('book:step:'+unit.id,0,(x):x is number=>x===0||x===1||x===2)
 const [example,show]=usePersistentState('book:show:'+unit.id,false,isBoolean)
 const math=relatedMath(unit.id),questions=linked[unit.id]||[]
 const lesson=unitIds(unit.id[0])
 const start=()=>{
  const key=drillKey(unit.id)
  if(readStored<{choices?:number[]}|null>(key,null)?.choices?.length===2){
   writeStored(key,null);writeStored(key+':second',false)
  }
  go('drill:'+unit.id)
 }
 return <>
  <article className="sn-panel sn-chapter">
   <div className="sn-meta">{unit.subject} · {lesson.indexOf(unit.id)+1} / {lesson.length}단원</div>
   <ChapterTrail id={unit.id}/>
   <h2>{unit.title}</h2>
   <div className="sn-hook">{unit.hook}</div>
   <ReadingChapter unit={unit} onFinish={start}/>
   <UnitFigure unit={unit} index={part} select={select} onFinish={start}/>
   <div className="sn-memory"><b>기억할 한 줄</b><p>{moneyWords(unit.recall)}</p></div>
   <UnitWords unit={unit} book/>
   <BookSketch unit={unit.id}/>
   {unit.id[0]==='E'&&<CarBench key={'car'+unit.id} unit={unit.id}/>}
   <Atlas key={'atlas'+unit.id} unit={unit.id}/>
   <Exercise unit={unit.id}/>
   <LawLab key={unit.id} unit={unit.id}/>
   {byShare[unit.id]&&<details className="sn-source"><summary>그림 계산 · 여러 보험사가 한 번의 손해를 나눌 때</summary><SharePicture key={unit.id} id={byShare[unit.id]}/></details>}
   {['R7','R175','R177'].includes(unit.id)&&<details className="sn-source"><summary>비교 연습 · 남은 회사끼리 똑같이 나눌 때</summary>{unit.id!=='R177'&&<EqualPicture/>}{unit.id!=='R175'&&<ComparePicture/>}</details>}
   <button type="button" onClick={()=>go('notes:'+unit.id)} className="sn-entry">
     <span><b>기출로 개념 다지기</b><small>세부 목차 · {notes[unit.id].length}개 주제</small></span><i>›</i>
   </button>
   <PointLink code={unit.id}>이 단원 듣고 말하기</PointLink>
   {['R10','R269','R270','R271'].includes(unit.id)&&<details className="sn-source"><summary>그래프를 움직여 보는 기대효용 · 46회 19번</summary><RiskPractice/></details>}
   {unit.id==='V3'&&<TurnPicture/>}
   {['V1','R9','R262'].includes(unit.id)&&<details className="sn-source"><summary>그림 계산 · 차값과 수리비 비교하기</summary><PricePicture/></details>}
   <Changes id={unit.id}/>
   <UnitSources unit={unit}/>
   <ReviewPanel unit={unit.id}/>
  </article>
  <section className="sn-panel">
   <div className="sn-meta">조건을 바꿔 보면</div>
   <h3>{moneyWords(unit.question)}</h3>
   <button type="button" aria-expanded={example} className="sn-link" onClick={()=>show(!example)}>{example?'풀이 접기':'풀이 보기'} {example?'⌃':'⌄'}</button>
   {example&&<div className="sn-answer"><p>{moneyWords(unit.answer)}</p></div>}
   {math&&<MathLink topic={math}/>}
   <button type="button" className="sn-primary sn-full" onClick={start}>빈칸과 표현 바꾸기　→</button>
   {!!questions.length&&<div className="sn-actions"><button type="button" onClick={()=>go('paper:'+questions[0].id)}>기출 한 문제</button>
   <button type="button" onClick={()=>{writeStored('book:filter:'+unit.id,'all');go('examples:'+unit.id)}}>기출 {questions.length}문제 ›</button></div>}
  </section>
  <div className="sn-actions">
   {prev&&<button type="button" onClick={()=>go('read:'+prev.id)}>‹ 이전 단원</button>}
   {next&&<button type="button" onClick={()=>go('read:'+next.id)}>다음 단원 ›</button>}
  </div>
  {next&&<button type="button" className="sn-peek sn-full" onClick={()=>go('read:'+next.id)}><b>다음 질문</b>　{next.hook}</button>}
 </>
}
export function StudyBook({active}:{active:boolean}){
 const {page,go,back}=useReader()
 const [view,id,mode]=page.split(':')
 const index=all.indexOf(id)
 const unit=index>=0?units[id]:undefined
 const prev=units[all[index-1]],next=units[all[index+1]]
 const q=questionById.get(id)
 const pattern=view==='pattern'&&q?findPattern(q,mode||'',questionById.values()):undefined
 const pageTitle=useRef<HTMLDivElement>(null)
 useEffect(()=>{
  if(active)pageTitle.current?.focus({preventScroll:true})
 },[page,active])
 const here=position(page,TRACK)
 useEffect(()=>{
   if(active&&here){
    writeStored('book:last',here)
    writeStored('book:subject',here[0])
    writeStored(checkpointKey(here[0]),page)
   }
 },[active,here,page])
 useEffect(()=>{
   if(active&&view==='archive'&&q)writeStored('archive:last',q.id)
 },[active,view,q])
 const owner=here||(q&&['paper','series','pattern','archive','resolve'].includes(view)?unitFromPaper(q.id):unit?.id)
 return <div className="sn-reader" ref={pageTitle} tabIndex={-1}>
  <div className="sn-back"><button type="button" onClick={back}>‹ {view==='shelf'?'돌아가기':'보던 곳으로'}</button>
   {view!=='read'&&owner&&<button type="button" onClick={()=>go('read:'+owner)}>본문</button>}
   {view!=='shelf'&&<button type="button" onClick={()=>go('shelf')}>목차</button>}
  </div>
  {view==='mock'&&TRACK==='공통'?<MockExam active={active}/>:view==='notebook'?<ReviewNotebook active={active}/>:view==='archives'&&TRACK==='공통'?<FirstArchive/>:
   view==='archive'&&q&&TRACK==='공통'?<TextbookPaper p={q} key={page} series={archiveFor(q)} archive/>:
   view==='resolve'&&q&&TRACK==='공통'?<TextbookPaper p={q} key={page} retry/>:
   view==='twin'&&here&&twins[here]?<CompareTwo first={here} key={here}/>:view==='chapters'&&titles.includes(id)?<ChapterMap key={id} part={id}/>:view==='recap'&&here?<ChapterRecap key={here} first={here}/>:view==='notes'&&unit?<TopicIndex key={id} chapter={id}/>:view==='lesson'&&here?<Lesson key={id} anchor={id}/>:view==='pocket'?<Pocket/>:view==='say'?<Pocket key={id} single={id}/>:view==='picks'?<PocketShelf/>:view==='math'?<MathCoach key={id} mode={id}/>:view==='paper'&&q?<TextbookPaper p={q} key={q.id}/>:
   view==='pattern'&&q&&pattern?<TextbookPaper p={q} key={page} series={pattern.questions} name={pattern.name} pattern={pattern.key}/>:
   view==='series'&&q?<TextbookPaper p={q} key={'series'+q.id} series={seriesFor(q)} name={seriesName(q)}/>:
   view==='timing'?<TimePractice key={page} id={id} mode={mode}/>:view==='retry'?<ConditionReview/>:view==='focus'?<Focus/>:view==='examples'&&unit?<Examples key={id} unit={unit}/>:
   view==='drill'&&unit?<CourseDrill key={id} unit={unit} next={next}/>:
   view==='read'&&unit?<Read key={id} unit={unit} prev={prev} next={next}/>:<Shelf active={active}/>}
 </div>
}
function unitFromPaper(id:string){return all.find(k=>linked[k]?.some(p=>p.id===id))}
