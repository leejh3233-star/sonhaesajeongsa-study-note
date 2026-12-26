import {useRef,useState} from 'react'
import {TRACK} from '../course'
import {readStored,usePersistentState} from '../persist'
import {book,kday,schedule} from '../lib/review'
import {moneyWords} from '../components/moneyWords'
import {roundList} from './scoring'
import {studyOnly} from './coverage'
import {contents,courseContents,units,worked} from './library'
import {chapterAt,table} from './outline'
import {chapterCounts,byFrequency,twins,twinCues,twinKey,twinMark,correctSide,orderFor,wins,validPair,startPair,chooseSide,type ChapterData} from './twins'
import {questionById,weakItems} from './practice'
import {useReader} from './nav'
import {ReadButton,silence} from './Voice'
import {SymbolArt} from './Picture'
import {Changes} from './Changes'
import {PaperSources} from './PaperSources'
import './chapters.css'

const firstExam=TRACK==='공통'
const byFirst=Object.assign(Object.create(null),...courseContents[TRACK].map(part=>chapterCounts(part,questionById.values()))) as Record<string,ChapterData>
const order=(part:string)=>table[part].map(ch=>byFirst[ch.ids[0]])
const ranks=(part:string)=>order(part).sort(byFrequency)
function pending(first:string,records:ReturnType<typeof book>,day:number){
 const run=readStored(twinKey(first),null,validPair),mark=records[twinMark(first)]
 if(run?.picks.length===1)return 'continue'
 if(mark?.due<=day)return 'due'
 return null
}
function whenDue(days:number){
 return days<=0?'오늘 복습':days===1?'내일 복습':days+'일 뒤 복습'
}
function progress(first:string,records=book()){
 const mark=records[twinMark(first)]
 const run=readStored(twinKey(first),null,validPair)
 if(run?.picks.length===1)return '이어서 풀기'
 if(mark?.due<=kday())return '오늘 복습'
 if(run?.picks.length===2)return (wins(run)===2?'두 문제 정답':'다시 확인')+(mark?' · '+whenDue(mark.due-kday()):'')
 return '두 문제 비교'
}
export function pairReviews(records=book(),day=kday()){
 return Object.keys(byFirst).filter(first=>twins[first]&&pending(first,records,day)).sort((a,b)=>{
  const partial=(id:string)=>Number(pending(id,records,day)==='continue')
  return partial(b)-partial(a)||(records[twinMark(a)]?.due??day)-(records[twinMark(b)]?.due??day)||byFrequency(byFirst[a],byFirst[b])
 })
}
function countLabel(item:ChapterData){
 return '13회 중 '+item.years.size+'회 · '+item.questions.length+'문제'+(item.excluded?' (채점 제외 '+item.excluded+'개 포함)':'')
}
function caseLabel(id:string){
 const p=questionById.get(id)!
 return '제'+p.round+'회 '+p.number+'번'
}
export function ChapterFrequency({first}:{first:string}){
 const item=byFirst[first]
 return item?<small className="sn-ch-count">기출 {countLabel(item)}</small>:null
}
export function TwinLink({first,withChapter=false}:{first:string;withChapter?:boolean}){
 const {go}=useReader()
 const row=twins[first]
 if(!row)return null
 return <button type="button" className="sn-twin-link" data-twin={first} onClick={()=>go('twin:'+first)}>
   <span><small>{withChapter?units[first].subject+' '+chapterAt[first].index+'장':'기출 구별 연습'} · {progress(first)}</small><b>{row[0]}</b></span><i>›</i>
 </button>
}
export function ChapterMapLink({part,small=false}:{part:string;small?:boolean}){
 const {go}=useReader()
 const most=ranks(part)[0],c=chapterAt[most.first]
 return <button type="button" className="sn-map-link" onClick={()=>go('chapters:'+part)}>
   <SymbolArt name="chart"/>
   <span><b>장별 출제표와 구별 연습</b>
    {!small&&<small>제{c.index}장 {c.title} · {countLabel(most)}</small>}
   </span><i>›</i>
 </button>
}

function ChapterItems({item,weak}:{item:ChapterData;weak:Set<string>}){
 const [open,show]=usePersistentState('book:list-chapter:'+item.first,false,(x):x is boolean=>typeof x==='boolean')
 const {go}=useReader()
 const amount=4
 const [n,more]=usePersistentState('book:size-chapter:'+item.first,amount,(x):x is number=>Number.isInteger(x)&&Number(x)>0)
 const list=[...item.questions].sort((a,b)=>Number(weak.has(b.id))-Number(weak.has(a.id)))
 return <div className="sn-ch-more">
  <button type="button" aria-expanded={open} className="sn-link" onClick={()=>show(!open)}>{open?'기출 목록 접기':'기출 '+list.length+'문제 보기'}</button>
  {open&&<>
   <p className="sn-small">출제 회차 · {roundList.filter(y=>item.years.has(y)).join(', ')}회</p>
   {!!item.score&&<p className="sn-small">13회 합계 {item.score.toLocaleString('ko-KR')}점 · 각 대문항 전체 배점을 더했어요.</p>}
   {list.slice(0,n).map(q=><button className="sn-entry" type="button" key={q.id} onClick={()=>go('paper:'+q.id)}>
    <span><small>{caseLabel(q.id)}{firstExam?'':' · '+q.points+'점'}{studyOnly(q)&&' · '+studyOnly(q)}{weak.has(q.id)?' · 다시 볼 문제':''}</small><b>{q.topic}</b></span><i>›</i>
   </button>)}
   {list.length>n&&<button type="button" className="sn-link" onClick={()=>more(n+amount)}>더 보기 · {n} / {list.length}</button>}
  </>}
 </div>
}

const tabs=['출제 회차순','목차순','내 복습'] as const
export function ChapterMap({part}:{part:string}){
 const {go}=useReader()
 const [tab,pick]=usePersistentState('book:rank-mode:'+part,0,(v):v is number=>v===0||v===1||v===2)
 const [details,explain]=useState(false)
 const history=book(),weak=weakItems(),day=kday()
 const all=order(part),excluded=all.reduce((n,r)=>n+r.excluded,0)
 const flags=(item:ChapterData)=>item.questions.filter(q=>weak.has(q.id)).length
 const due=(item:ChapterData)=>history[twinMark(item.first)]?.due<=kday()
 const continuePair=(item:ChapterData)=>pending(item.first,history,day)==='continue'
 const needs=(item:ChapterData)=>flags(item)||due(item)||continuePair(item)
 const list=tab===2?all.filter(needs).sort((a,b)=>Number(continuePair(b))-Number(continuePair(a))||Number(due(b))-Number(due(a))||flags(b)-flags(a)||byFrequency(a,b)):tab===1?all:ranks(part)
 const subject=contents[part][0]
 return <section className="sn-ch-map" data-part={part} aria-label="장별 출제표">
  <header className="sn-panel">
   <div className="sn-meta">{subject} · 제37~49회</div>
   <h2>어느 장부터 볼까요?</h2>
   <div className="sn-small">총 {all.length}장 · 기출 {all.reduce((s,r)=>s+r.questions.length,0).toLocaleString('ko-KR')}문제{!!excluded&&' 중 '+excluded+'문제는 채점 제외'}</div>
   <div className="sn-filters" role="group" aria-label="장별 정렬">{tabs.map((name,index)=>
    <button type="button" key={name} aria-pressed={tab===index} onClick={()=>pick(index)}>{name}</button>)}</div>
   {tab===2?<div className="sn-small">풀던 연습, 복습할 때가 된 연습과 다시 볼 기출을 모았어요.</div>:
    <div className="sn-small">긴 막대가 출제된 회차예요. 다음 시험의 출제 확률은 알 수 없어요.</div>}
   <button type="button" className="sn-link" aria-expanded={details} onClick={()=>explain(!details)}>세는 기준 {details?'접기':'보기'}</button>
   {details&&<p className="sn-small">각 문제를 대표 단원에 한 번씩 넣었어요. 범위가 넓은 장은 문제 수가 많아질 수 있어요. 한 회에 여러 문제가 나와도 출제 회차는 한 번만 세요. 출제 회차순에서 동률이면 최근 5회의 출제 회차, 전체 문제 수, 목차 순서로 비교해요. 장은 여러 쟁점을 포함하므로 같은 세부 쟁점이 반복됐다는 뜻은 아니에요. 구별 연습은 기출에서 뽑은 두 사례로 새로 만든 문제예요.</p>}
  </header>
  {!list.length&&<div className="sn-panel">아직 모아 볼 복습이 없어요.<button type="button" className="sn-full sn-primary" onClick={()=>pick(0)}>출제 회차순으로 보기</button></div>}
  {list.map((item,i)=>{
   const c=chapterAt[item.first],marked=flags(item)
   return <article className="sn-panel" key={item.first} data-map={item.first}>
    <div className="sn-meta">{tab===0&&<strong className="sn-rank">{i+1}</strong>} 제{c.index}장　{countLabel(item)}</div>
    <h3>{c.title}</h3>
    <div className="sn-freq" role="img" aria-label={'출제 회차 '+roundList.filter(y=>item.years.has(y)).join(', ')+'회'}>
     {roundList.map(y=><i key={y} data-in={item.years.has(y)}/>)}
    </div>
    <div className="sn-ch-key"><span>37회</span><span>최근 5회 중 {item.hits}회</span><span>49회</span></div>
    {marked>0&&<b className="sn-meta">다시 볼 기출 {marked}문제</b>}
    <TwinLink first={item.first}/>
    <div className="sn-ch-nav">
     <button type="button" className="sn-link" onClick={()=>go('read:'+item.first)}>본문 읽기</button>
     <button type="button" className="sn-link" onClick={()=>go('recap:'+item.first)}>한 장 말하기</button>
    </div>
    <ChapterItems item={item} weak={weak}/>
   </article>
  })}
 </section>
}

function focusHere(target:HTMLElement|null){
 if(!target)return
 target.focus({preventScroll:true})
 target.scrollIntoView({block:'start',behavior:'instant'})
}
function CaseGrounds({id}:{id:string}){
 const [open,setOpen]=useState(false)
 const q=questionById.get(id)!,row=worked[id]
 return <details className="sn-source sn-twin-source" onToggle={e=>setOpen(e.currentTarget.open)}>
  <summary>{q.year}년 기출 근거와 조건</summary>
  {open&&<>
   <b>{caseLabel(id)} · {row[1]}</b>
   <p className="sn-small">원래 기출의 전체 조건과 자료예요. 위의 연습에서는 일부 조건과 숫자를 바꿨어요.</p>
   {row[10]&&<div className="sn-change"><b>기출 풀이에서 주의할 점</b>
    <p>{moneyWords(row[10])}</p>
    <ReadButton title="주의할 점 듣기" text={row[10]}/>
   </div>}
   <Changes question={id}/>
   <PaperSources id={id} codes={row[9]}/>
  </>}
 </details>
}
export function CompareTwo({first}:{first:string}){
 const {go}=useReader()
 const review=book()[twinMark(first)]
 // 복습일에는 지난 정답을 가리고 다시 묻는다. 중간에 멈춘 풀이는 그대로 잇는다.
 const [run,set]=usePersistentState(twinKey(first),startPair(),(v):v is ReturnType<typeof startPair>=>
   validPair(v)&&!(v.picks.length===2&&review?.due<=kday()))
 const top=useRef<HTMLHeadingElement>(null),feedback=useRef<HTMLDivElement>(null)
 const [title,tip,pair]=twins[first]
 const cues=twinCues[first]
 const c=chapterAt[first],next=table[first[0]][c.index]?.ids[0]
 const side=correctSide(run.seed,run.turn),other=1-side
 const [id,question,answer,reason]=pair[side]
 const picked=run.picks[run.turn],revealed=picked!=null
 const right=picked===side
 const contrast=['다른 경우를 살펴봐요.',cues[other],pair[other][2]+'.',pair[other][3]].join('\n')
 const finished=run.picks.length===2&&run.turn===1
 const status=review?review.due-kday():0
 function move(turn:number){
  silence()
  set({...run,turn})
  requestAnimationFrame(()=>focusHere(top.current))
 }
 function choose(n:number){
  if(revealed)return
  silence()
  const updated=chooseSide(run,n)
  set(updated)
  if(updated.picks.length===2)schedule(twinMark(first),wins(updated)===2?'know':'learning')
  else if(n!==side)schedule(twinMark(first),'unknown')
  requestAnimationFrame(()=>focusHere(feedback.current))
 }
 function again(){
  silence()
  set(startPair())
  requestAnimationFrame(()=>focusHere(top.current))
 }
 return <section className="sn-panel sn-twin" aria-label="기출 구별 연습" data-ch={first}>
  <div className="sn-meta">{units[first].subject} · {c.index}장</div>
  <h2>{title}</h2>
  <div className="sn-small">기출 두 문제를 바꾼 연습이에요. 모의시험 점수에는 들어가지 않아요.</div>
  <h3 tabIndex={-1} ref={top} className="sn-twin-at">{run.turn+1} / 2 · {caseLabel(id)} 응용</h3>
  <div className="sn-twin-prompt">{moneyWords(question)}</div>
  {!revealed?<div className="sn-twin-choices">
   <ReadButton title="질문과 보기 듣기" text={[question,...orderFor(run).map((n,i)=>(i+1)+'번. '+pair[n][2])].join('\n')}/>
   {orderFor(run).map((n,i)=><button type="button" key={run.turn+'-'+n} data-side={n} onClick={()=>choose(n)}><i>{i+1}</i><b>{moneyWords(pair[n][2])}</b></button>)}
  </div>:<div className="sn-twin-answer" ref={feedback} role="status" tabIndex={-1}>
   {!right&&<p className="sn-twin-no"><b>내가 고른 답 · 이 경우엔 틀려요</b><del>{moneyWords(pair[picked][2])}</del></p>}
   <div className="sn-twin-ok">
    <small>{right?'맞았어요':'이 경우의 정답'} · {moneyWords(cues[side])}</small>
    <strong>{moneyWords(answer)}</strong><p>{moneyWords(reason)}</p>
   </div>
   {!finished&&<>
    <ReadButton title="이유 듣기" text={[question,right?'맞았어요.':'고른 보기는 여기에 맞지 않아요.',cues[side],'이 경우의 정답은 '+answer+'.',reason].join('\n')}/>
    {!right&&<details className="sn-source sn-wrong-cue">
     <summary>고른 보기가 맞는 경우는?</summary>
     <b>{moneyWords(cues[other])} → {moneyWords(pair[other][2])}</b>
     <p>{moneyWords(pair[other][3])}</p>
     <ReadButton title="다른 경우 듣기" text={contrast}/>
    </details>}
    <CaseGrounds key={id} id={id}/>
   </>}
  </div>}
  {finished&&<>
   <div className="sn-twin-review">
    <div className="sn-meta">두 경우를 가르는 기준</div>
    <p>{moneyWords(tip)}</p>
    <div className="sn-twin-grid">
     {pair.map(([pid,,a],i)=><div key={pid} className="sn-twin-line">
      <span>{moneyWords(cues[i])}</span><strong>→ {moneyWords(a)}</strong>
     </div>)}
    </div>
    <ReadButton title="두 경우 비교해서 듣기" text={[tip,...pair.flatMap(([,,a,w],i)=>[cues[i],'정답은 '+a+'.',w])].join('\n')}/>
    {pair.map(([pid,q,a,w])=><div key={pid}>
      <details className="sn-source"><summary>{caseLabel(pid)} 응용 다시 보기</summary>
       <p>{moneyWords(q)}</p><b>{moneyWords(a)}</b><p>{moneyWords(w)}</p>
       <ReadButton title="사례와 풀이 듣기" text={[q,a+'.',w].join('\n')}/>
      </details>
      <CaseGrounds id={pid}/>
      <div className="sn-twin-links">
       <button type="button" className="sn-link" onClick={()=>go('paper:'+pid)}>이 기출 풀기</button>
       <button type="button" className="sn-link" onClick={()=>go('read:'+worked[pid][0])}>관련 이론</button>
      </div>
    </div>)}
   </div>
   <div className="sn-right">{wins(run)} / 2개 정답{review&&' · '+whenDue(status)}</div>
   <div className="sn-actions">
    <button type="button" onClick={again}>다시 풀기</button>
    {next&&twins[next]&&<button type="button" className="sn-primary" onClick={()=>go('twin:'+next)}>다음 장 비교 ›</button>}
   </div>
  </>}
  {!!run.turn&&<button type="button" className="sn-link" onClick={()=>move(0)}>‹ 첫 사례 다시 보기</button>}
  {!run.turn&&revealed&&<button type="button" className="sn-primary sn-full" onClick={()=>move(1)}>두 번째 사례 ›</button>}
  {revealed&&!finished&&<button type="button" className="sn-link" onClick={()=>go('paper:'+id)}>{caseLabel(id)} 기출로 확인</button>}
  <button type="button" className="sn-link sn-full" onClick={()=>go('chapters:'+first[0])}>이 과목의 장별 출제표 ›</button>
 </section>
}
