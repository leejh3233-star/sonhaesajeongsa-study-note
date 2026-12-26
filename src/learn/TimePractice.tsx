import {useRef,useState} from 'react'
import {TRACK} from '../course'
import {book,kday,schedule} from '../lib/review'
import {reviewDate,statusFor} from '../lib/verifiedRules'
import {moneyWords} from '../components/moneyWords'
import {useAnswerPanel,useReader} from './nav'
import {ReadButton,silence} from './Voice'
import {JudgmentFlow} from './JudgmentFlow'
import {units,contents,courseContents,worked} from './library'
import {questionById} from './paperIndex'
import {SourceClue} from './SourceClue'
import {planned,spokenDate,timingKey,trackTiming,type Timing} from './editionQuestions'
import './timing.css'

const deck=trackTiming(TRACK)
const byPart=Object.fromEntries(courseContents[TRACK].map(k=>[k,deck.filter(q=>q.chapters.some(c=>c[0]===k))]))
const hasPart=(key:string)=>Object.hasOwn(byPart,key)&&byPart[key].length>0
const forPart=(part:string)=>hasPart(part)?byPart[part]:deck
type Pool='all'|'due'|'plan'
const route=(q:Timing,mode:Pool='all',part='')=>'timing:'+q.id+(mode==='all'&&!part?'':':'+mode+(part?'.'+part:''))
const label:Record<Pool,string>={all:'전체',due:'복습',plan:'다가오는 일정'}
function portfolio(cards=deck){
 const marks=book(),day=kday()
 const mark=(q:Timing)=>marks[timingKey(q.id)]
 const due=cards.filter(q=>mark(q)?.due<=day)
 const unseen=cards.filter(q=>!mark(q))
 const plan=cards.filter(planned)
 function start(pool:Pool){
  const list=pool==='due'?due:pool==='plan'?plan:cards
  return list.find(q=>mark(q)?.due<=day)??list.find(q=>!mark(q))??list[0]
 }
 return {due,plan,unseen,start,mark}
}
function Calendar(){
 return <svg width="38" height="40" viewBox="0 0 42 44" fill="none" aria-hidden="true">
  <path d="M7 6h28q4 0 4 4v26q0 4-4 4H7q-4 0-4-4V10q0-4 4-4" fill="white" stroke="currentColor" strokeWidth="2.4"/>
  <path d="M4 16v-6q0-3 3-3h28q3 0 3 3v6" fill="currentColor"/>
  <path d="M13 3v7m16-7v7" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/>
  <path d="m13 27 5.5 5.5 11-11" stroke="#047251" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round"/>
 </svg>
}
export function PeriodLink({onlyDue=false}:{onlyDue?:boolean}){
 const {go}=useReader()
 const {due,unseen,start}=portfolio()
 const cards=deck
 const first=start('all')
 if(!first||(onlyDue&&!due.length))return null
 return <button type="button" className="sn-time-link sn-entry" onClick={()=>go(route(first,onlyDue?'due':'all'))}>
  <Calendar/>
  <span><b>개정·판례 한 문제</b>
   <small>{due.length?'오늘 복습 '+due.length+'개 · ':''}{unseen.length===cards.length?'어느 기준이 맞을까요? '+cards.length+'문제':unseen.length?'처음 풀 문제 '+unseen.length+'개':'한 바퀴 완료 · 다시 풀기'}</small>
  </span><i aria-hidden="true">›</i>
 </button>
}

function Support({q,part}:{q:Timing;part:string}){
 const {go}=useReader()
 const {note,papers,chapters}=q
 const paper=questionById.get(papers.find(k=>worked[k]?.[0][0]===part)??papers[0])
 const chapter=units[chapters.find(k=>k[0]===part)??chapters[0]]
 return <>
  <details className="sn-source sn-time-source">
   <summary>적용 범위와 근거 보기</summary>
   <h3>{note.title}</h3>
   <p>{moneyWords(note.scope)}</p>
   <p>{moneyWords(note.change)}</p>
   <ReadButton title="근거 듣기" text={[note.title,spokenDate(note.date)+' '+statusFor(note),note.scope,note.change].join('\n')}/>
   {note.sources.map(([name,url])=><a key={name+url} href={url} target="_blank" rel="noopener noreferrer">{name} ↗<SourceClue url={url}/></a>)}
  </details>
  {paper&&<button type="button" data-time-paper={paper.id} className="sn-entry" onClick={()=>go('paper:'+paper.id)}>
   <span><small>기출은 출제 당시 조건으로 풀어요</small><b>제{paper.round}회 {paper.subject} {paper.number}번</b></span><i>›</i>
  </button>}
  {chapter&&<button type="button" className="sn-entry" data-time-chapter={chapter.id} onClick={()=>go('read:'+chapter.id)}>
   <span><small>연결된 이론</small><b>{chapter.title}</b></span><i>›</i>
  </button>}
 </>
}

export function TimePractice({id,mode}:{id:string;mode?:string}){
 const {page,back,step}=useReader()
 const [open,toggle]=useAnswerPanel(page)
 const [kind,subjectKey='']=(mode||'').split('.')
 const part=hasPart(subjectKey)?subjectKey:''
 const cards=forPart(part)
 const {due,plan,mark,start}=portfolio(cards)
 const pool:Pool=kind==='due'?'due':kind==='plan'&&plan.length?'plan':'all'
 const q=(pool==='plan'?plan:cards).find(r=>r.id===id)??start(pool)??cards[0]
 const selected=mark(q)
 const [rightFirst,shuffle]=useState(()=>Math.random()<.5)
 const [picked,choose]=useState<boolean|null>(()=>open&&selected?selected.step>0:null)
 const panel=useRef<HTMLDivElement>(null)
 const answered=picked!==null
 const [count,reveal]=useState(3)
 const recalling=count<3
 const recall=useRef<HTMLDivElement>(null)
 function recallStep(to:number){
  silence()
  reveal(to)
  requestAnimationFrame(()=>{
   const node=to===0?panel.current?.querySelector('.sn-time-task'):recall.current
   if(node?.isConnected)node.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 // 오늘 복습에서 맞힌 문제도 해설을 읽는 동안은 화면에 남겨 둔다.
 const list=pool==='plan'?plan:pool==='due'?cards.filter(item=>item===q||due.includes(item)):cards
 const i=list.indexOf(q)
 const {note,prompt,right,wrong,why}=q
 const subject=part?contents[part][0]:units[q.chapters[0]]?.subject
 const order=rightFirst?[right,wrong]:[wrong,right]
 const day=spokenDate(note.date)
 const context=note.event==='선고'?'대법원 '+day+' 선고':''
 const ending=pool==='due'&&picked===true&&due.length===0
 const say=[context,prompt,'첫 번째 보기. '+order[0],'두 번째 보기. '+order[1]].filter(Boolean).join('\n')
 const result=[picked?'맞혔어요.':'다시 확인해요.','틀린 표현. '+wrong,'맞는 표현. '+right,why,day+' '+statusFor(note)].join('\n')
 function pick(answer:string){
  if(answered)return
  silence()
  const ok=answer===right
  schedule(timingKey(q.id),ok?'know':'unknown')
  choose(ok)
  toggle(true)
 }
 function again(){
  silence()
  toggle(false)
  choose(null)
  reveal(3)
  shuffle(Math.random()<.5)
  panel.current?.scrollIntoView({block:'start',behavior:'instant'})
  panel.current?.focus({preventScroll:true})
 }
 function change(r:Timing,mode:Pool,section=part){
  if(!r)return
  if(r===q&&mode===pool&&part===section)return
  silence()
  step(route(r,mode,section))
 }
 const adjacent=(delta:number)=>list[(i+delta+list.length)%list.length]
 return <div className="sn-time" data-time-id={q.id} ref={panel} tabIndex={-1}>
  <div className="sn-time-head">
   <Calendar/><span><b>개정·판례 연습</b><small>{subject} · {Math.max(0,i)+1} / {list.length}</small></span>
  </div>
  <label className="sn-time-parts">
   <select aria-label="개정·판례 과목 선택" value={part} onChange={e=>{
    const next=e.currentTarget.value
    const target=portfolio(forPart(next))
    const to=target.start(pool)?pool:'all'
    change(target.start(to),to,next)
   }}>
    <option value="">모든 과목</option>
    {courseContents[TRACK].map(k=>byPart[k].length?<option key={k} value={k}>{contents[k][0]} · {byPart[k].length}문제</option>:null)}
   </select>
  </label>
  <div className="sn-time-filters" aria-label="풀 문제 고르기" role="group">
   {(['all','due','plan'] as const).map(k=>{
    const size=k==='all'?cards.length:k==='plan'?plan.length:due.length
    return <button key={k} type="button" data-pool={k} aria-pressed={pool===k} disabled={!size} onClick={()=>change(start(k),k)}>
     {label[k]} {size}
    </button>
   })}
  </div>
  <section className="sn-panel sn-time-task">
   {context&&<div className="sn-meta">{context}</div>}
   <h3>{moneyWords(prompt)}</h3>
   {recalling?<ReadButton title="질문만 듣기" text={[context,prompt].join('\n')}/>:answered?<ReadButton title="문제와 정답 듣기" text={[context,prompt,'맞는 표현. '+right,why].join('\n')}/>:<ReadButton title="문제와 보기 듣기" text={say}/>}
   {!recalling&&<div className="sn-time-options" role="group" aria-label={answered?'맞는 표현과 틀린 표현':'맞는 표현을 골라 보세요'}>
    {order.map((s,j)=>{
     const correct=s===right
     const chosen=answered&&correct===picked
     return <button type="button" key={s} aria-pressed={chosen} aria-disabled={answered} onClick={()=>pick(s)}
      className={answered?correct?'sn-right':'sn-retry':''}>
       <b>{answered?correct?'✓ 맞는 표현':'✕ 틀린 표현':j+1}{chosen?' · 내 선택':''}</b>
       <span>{moneyWords(s)}</span>
     </button>
    })}
   </div>}
   {answered?<div data-time-result={picked?'yes':'no'}>
    {!recalling&&<><div role="status" className="sn-time-why">
     <b>{picked?'맞혔어요':'왜 틀렸을까요?'}</b>
     <p>{moneyWords(why)}</p>
     <span className={planned(q)?'sn-pending':'sn-applied'}>{day} · {statusFor(note)}</span>
    </div>
    <ReadButton title="틀린 이유와 정답 듣기" text={result}/></>}
    <div className="sn-time-recall" ref={recall}>
     <b>{recalling?'그림을 보며 순서대로 말해 보세요':'세 칸으로 기억하기'}</b>
     <JudgmentFlow id={q.id} count={count}/>
     <div>
      <button type="button" data-recall-step onClick={()=>recallStep(recalling?count+1:0)}>
       {['첫 칸 보기','둘째 칸 보기','마지막 칸 보기','가리고 말해 보기'][count]}
      </button>
      {recalling&&<button type="button" onClick={()=>recallStep(3)}>전체 보기</button>}
     </div>
    </div>
    {!recalling&&<>
    {ending&&<p role="status">오늘 복습할 문제를 다 맞혔어요.</p>}
    <div className="sn-actions">
     <button type="button" onClick={again}>가리고 다시</button>
     {ending?<button type="button" className="sn-primary" onClick={back}>보던 곳으로</button>:
      list.length>1?<button type="button" className="sn-primary" data-time-next onClick={()=>change(adjacent(1),pool)}>{i===list.length-1?'처음으로':'다음 문제'}　→</button>:null}
    </div>
    <Support q={q} part={part}/>
    </>}
   </div>:<div className="sn-time-pager">
    {list.length>1&&<><button type="button" onClick={()=>change(adjacent(-1),pool)}>‹ 이전 문제</button>
     <button type="button" onClick={()=>change(adjacent(1),pool)}>건너뛰기 ›</button></>}
   </div>}
  </section>
  <p className="sn-small">{reviewDate} 자료 기준 · 기출 점수에 포함되지 않아요. 틀리면 오늘, 맞히면 간격을 두고 다시 풀어요.</p>
 </div>
}
