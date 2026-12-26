import {useRef,useState,type ReactNode} from 'react'
import {SelfReview} from './SelfReview'
import {queue} from './reviewQueue'
import {recordPick} from './attempts'
import papers from '../papers.json'
import {firstAnswerKey,answerMarks} from '../lib/answerKeys'
import {FirstAnswer} from '../components/FirstAnswer'
import {SecondAnswer} from '../components/SecondAnswer'
import {QuestionView} from '../components/QuestionView'
import {usePersistentState,isString,isStringArray} from '../persist'
import {TRACK} from '../course'
import {choiceResult} from './ChoiceReview'
import {type Unit,unitFor} from './library'
import {useReader,useAttemptVisibility} from './nav'

type Paper=typeof papers[number]
export {linked,questionById} from './paperIndex'
import {linked,questionById} from './paperIndex'
export function practiceLabel(p:Paper){return '제'+p.round+'회 '+p.subject+' '+p.number+'번'}
export function weakItems(){return queue().weak}
function QuickChoice({p,nav,retry}:{p:Paper;nav?:ReactNode;retry?:boolean}){
 const {page}=useReader()
 const [visible,mark]=useAttemptVisibility(page)
 const [saved,pick]=usePersistentState((retry?'retry:choice:':'book:pick:')+p.id,0,(n):n is number=>Number.isInteger(n)&&Number(n)>=0&&Number(n)<=4)
 const picked=visible?saved:0
 const [original,extract]=useState<{key:string;paragraphs:string[]}>()
 const {year,subject,number:no,round,url}=p
 const answer=firstAnswerKey(round,subject,no)
 const [failed,warn]=useState(false)
 function choose(i:number){
  if(i&&i!==picked&&answer.kind==='graded')warn(!recordPick(p.id,i,'reader'))
  mark(i>0)
  pick(i)
 }
 const correct=answer.kind==='graded'&&answer.answers.includes(picked)
 return <>
   <QuestionView stage={1} year={year} subject={subject} number={no} url={url} onRead={round<48?extract:undefined}/>
   <div className="sn-actions" role="group" aria-label="연습 보기">
   {[1,2,3,4].map(i=><button key={i} type="button" onClick={()=>choose(i)} aria-pressed={picked===i}>{answerMarks([i])}</button>)}
   </div>
   {failed&&<p role="alert">반복 횟수를 기록하지 못했어요. 저장 공간을 확인해 주세요.</p>}
   {picked>0&&<div className={answer.kind!=='graded'?'sn-change':correct?'sn-right':'sn-retry'} role="status">
    {answer.kind==='graded'?choiceResult(p.id,picked,answer.answers):answer.kind==='accepted'?'전항 인정 · 채점 제외':'개념 연습 · 비채점'}
    <button type="button" className="sn-link" onClick={()=>choose(0)}>선택 지우기</button>
   </div>}
   {nav}
   {!visible&&saved>0&&<button type="button" className="sn-link" onClick={()=>mark(true)}>지난 선택 보기</button>}
   <FirstAnswer readerPage={page} url={url} key={p.id} year={year} subject={subject} no={no} round={round} answer={answer} seen={false} reviewing picked={picked||undefined} onReveal={()=>{}} paragraphs={original?.paragraphs}/>
 </>
}
function QuickEssay({p}:{p:Paper}){
 const {page}=useReader()
 const key='writing:body:reader-'+p.id+':draft'
 const [draft,edit]=usePersistentState(key,'',isString)
 const field=useRef<HTMLTextAreaElement>(null)
 return <>
  <QuestionView stage={2} subject={p.subject} year={p.year} number={p.number} url={p.url}/>
  <label className="sn-draft">내 답안 · 이론서 연습장
    <textarea ref={field} rows={5} maxLength={12000} value={draft} placeholder="떠오르는 말부터 적어 보세요." onChange={e=>edit(e.currentTarget.value)}/>
  </label>
  <div className="sn-small">{draft.length.toLocaleString()}자 · 기출 시험의 답안과 따로 저장해요.</div>
  <SelfReview id={p.id} points={p.points} mode="reader" field={field} draft={draft} clear={()=>edit('')} draftKey={key}/>
  <SecondAnswer paper={p} readerPage={page}/>
 </>
}
export function TextbookPaper({p,series,name,pattern,archive,retry}:{p:Paper;series?:Paper[];name?:string;pattern?:string;archive?:boolean;retry?:boolean}){
 const {go,step,back}=useReader()
 const id=unitFor(p.id,p.group)!
 const peers=series||linked[id]
 const index=peers.indexOf(p)
 const next=peers[index+1],prev=peers[index-1]
 const path=archive?'archive:':series?(pattern?'pattern:':'series:'):'paper:'
 const peer=(id:string)=>path+id+(pattern?':'+pattern:'')
 const [again,save]=usePersistentState<string[]>('book:again',[],isStringArray)
 const flagged=again.includes(p.id)
 const navigate=archive?step:go
 const nav=retry?null:<div className="sn-actions">
    {prev&&<button type="button" onClick={()=>navigate(peer(prev.id))}>‹ 이전 기출</button>}
    {next&&<button type="button" onClick={()=>navigate(peer(next.id))}>다음 기출 ›</button>}
    {archive&&!next&&<button type="button" onClick={back}>회차 목록</button>}
  </div>
 return <div className="sn-panel">
  {!archive&&!retry&&<div className="sn-meta">{p.year}년 · 이론서 연습용</div>}
  {series&&!archive&&<div className="sn-memory"><b>{name}</b> · {index+1} / {series.length}문제</div>}
  <h2>{practiceLabel(p)}</h2>
  {!archive&&!retry&&<div className="sn-small">{TRACK==='공통'?'기출 시험의 점수와 선택을 바꾸지 않아요.':p.points+'점 · '+p.skill}</div>}
  {TRACK==='공통'?<QuickChoice p={p} nav={nav} retry={retry}/>:<QuickEssay p={p}/>}
  <div className="sn-actions"><button type="button" aria-pressed={flagged} onClick={()=>save(flagged?again.filter(x=>x!==p.id):[...again,p.id])}>{flagged?'✓ 다시 볼 문제':'다시 볼 문제에 담기'}</button>
  </div>
  {TRACK!=='공통'&&nav}
  {series&&!archive&&<button type="button" className="sn-link" onClick={()=>go('focus')}>{pattern?'출제 유형 목록으로':'쪽집게 목록으로'}</button>}
  <button type="button" className="sn-full sn-primary" onClick={back}>‹ 보던 곳으로</button>
 </div>
}
export function Examples({unit}:{unit:Unit}){
 const {go}=useReader(),items=linked[unit.id]||[]
 const [r,filter]=usePersistentState('book:filter:'+unit.id,'all',isString)
 const weak=weakItems()
 const rounds=[...new Set(items.map(p=>p.round))]
 const selected=r==='weak'?items.filter(p=>weak.has(p.id)):rounds.some(x=>String(x)===r)?items.filter(p=>p.round===+r):items
 return <section className="sn-panel">
   <div className="sn-meta">{unit.subject} · 연관 기출 {items.length}문제</div>
   <h2>{unit.title}</h2>
   <select aria-label="연관 기출 회차" value={r} onChange={e=>filter(e.currentTarget.value)}>
    <option value="all">전체 회차</option>
    <option value="weak">다시 볼 문제</option>
    {rounds.map(round=><option key={round} value={round}>제{round}회 · {round+1977}년</option>)}
   </select>
   {selected.length===0&&<div className="sn-answer">여기에 해당하는 문제가 없어요. <button type="button" className="sn-link" onClick={()=>filter('all')}>전체 보기</button></div>}
   {selected.map(p=><button type="button" key={p.id} className="sn-entry" onClick={()=>go('paper:'+p.id)}>
     <span><small>{p.year}년 · 제{p.round}회 {p.number}번 {weak.has(p.id)?' · 다시 볼 문제':''}</small><b>{p.topic}</b></span><i>›</i></button>)}
 </section>
}
