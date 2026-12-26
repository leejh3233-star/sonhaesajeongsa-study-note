import {useEffect,useRef,useState} from 'react'
import data from './writing.json'
import {EssayCoach} from './learn/EssayCoach'
import {SUBJECTS,TRACK,eligible} from './course'
import {isFiniteNumber,isOneOf,isString,usePersistentState} from './persist'
import {Trace} from './components/Trace'
import {PlainMeaning} from './components/PlainMeaning'
import {readPassage,normalizeWord} from './lib/plain'

type Lesson=typeof data[number]
const stages=['따라 쓰기','첫 단어만','백지 쓰기'] as const
type Stage=typeof stages[number]
const pad=(n:number)=>String(n).padStart(2,'0')
const field='writeSelect'
const prefix='writing:body:'
function Clock({active}:{active:boolean}){
 const [minutes,change]=useState(9)
 const [time,setTime]=useState(540)
 const [running,run]=useState(false)
 useEffect(()=>{
  if(!active||!running)return
  const end=Date.now()+time*1000
  const timer=window.setInterval(()=>{
   const left=Math.max(0,Math.ceil((end-Date.now())/1000))
   setTime(left)
   if(left===0) run(false)
  },250)
  return ()=>window.clearInterval(timer)
 },[active,running])
 return <div className="labLine traceTools">
    <select aria-label="백지 연습 시간" value={minutes} disabled={running} onChange={e=>{change(+e.target.value);setTime(+e.target.value*60)}}>
     {[5,9,18,27,45,90].map(n=><option key={n} value={n}>{n}분</option>)}
    </select>
    <strong role="timer">{time?pad(Math.floor(time/60))+':'+pad(time%60):'시간 종료'}</strong>
    <button type="button" onClick={()=>{if(!time)setTime(minutes*60);run(!running)}}>{running?'일시정지':time===0?'다시 시작':time===minutes*60?'시작':'계속'}</button>
    <button type="button" onClick={()=>{setTime(minutes*60);run(false)}}>시간 초기화</button>
 </div>
}
function FreeWrite({id,item,active}:{id:string;item:Lesson;active:boolean}){
 const [outline,plan]=usePersistentState(prefix+id+':plan','',isString)
 const [draft,edit]=usePersistentState(prefix+id+':draft','',isString)
 const [old,archive]=usePersistentState(prefix+id+':previous','',isString)
 const [show,set]=useState(false)
 const [confirmed,tick]=useState<number[]>([])
 const matches=item.parts.map(r=>r[3].split('|').find(w=>normalizeWord(draft).includes(normalizeWord(w))))
 function retry(){
   if(old&&!window.confirm('직전 답안 칸을 지금 쓴 답안으로 바꾸고 다시 쓸까요?'))return
   archive(draft);edit('');plan('');set(false);tick([])
 }
 return <div className="freeWrite">
  <Clock active={active}/>
  <label>내 목차<textarea aria-label="내 목차" value={outline} onChange={e=>plan(e.currentTarget.value)} rows={3} maxLength={2000} placeholder="문제가 묻는 순서대로 소제목을 적으세요."/></label>
  <label>내 답안<textarea aria-label="내 논문형 답안" value={draft} onChange={e=>{edit(e.currentTarget.value);tick([])}} rows={9} maxLength={12000} placeholder="정의와 판단 기준을 쓰고, 문제에 나온 사실이나 계산 근거를 연결해 결론을 적어 보세요."/></label>
  <div className="labLine traceTools">
    <span>{draft.length}자</span>
    {draft.trim()&&<button type="button" onClick={retry}>직전 답안 보관 후 다시 쓰기</button>}
  </div>
  <button className="inkBtn wideButton" type="button" aria-expanded={show} onClick={()=>set(!show)}>{show?'예시 가리기':'예시 답안과 비교하기'}</button>
  {show&&<div className="writeCompare">
    <h3>핵심어가 보이는 문단 {matches.filter(Boolean).length} / {item.parts.length}</h3>
    <p>입력한 본문에서 단어만 찾았어요. 뜻이 같아도 표현이 다르면 놓칠 수 있어요. 내용을 직접 대조하고 확인한 문단을 표시하세요.</p>
    {item.parts.map(([title,cue,answer,words],i)=><div key={title} className="judgeRow">
     <label><input type="checkbox" checked={confirmed.includes(i)} onChange={e=>tick(e.target.checked?[...confirmed,i]:confirmed.filter(j=>i!==j))}/> {i+1}. {title}</label>
     <span>{matches[i]?'본문에 있음 · '+matches[i]:'다시 확인 · '+words.split('|')[0]}</span>
     <p className="judgeCue">{cue}</p><p>{answer}</p>
    </div>)}
    <EssayCoach subject={item.subject} title={item.title} short/>
    <strong>직접 확인한 문단 {confirmed.length} / {item.parts.length}</strong>
  </div>}
  {old&&<details className="deeper"><summary>직전 답안 보기</summary><p className="whitespace-pre-wrap">{old}</p>
   {!draft&&<button type="button" className="hintPair" onClick={()=>edit(old)}>본문으로 복사</button>}
  </details>}
 </div>
}
function Workshop({item,active}:{item:Lesson;active:boolean}){
 const id=item.subject+':'+item.title
 const [mode,choose]=usePersistentState<Stage>('writing:mode:'+id,stages[0],isOneOf(...stages))
 const [idx,select]=usePersistentState('writing:index:'+id,0,isFiniteNumber)
 const at=item.parts[idx]?idx:0
 const [title,cue,answer]=item.parts[at]
 const root=useRef<HTMLDivElement>(null)
 const terms=[...readPassage(answer).keys()].filter(t=>t.term!=='최고').slice(0,4)
 const jump=()=>requestAnimationFrame(()=>root.current?.scrollIntoView({block:'start'}))
 function go(i:number){select(i);jump()}
 function stage(s:Stage){choose(s);jump()}
 return <section ref={root} className="labWork">
   <p className="labProblem">{item.prompt}</p>
   <div className="labModes" role="group" aria-label="답안 연습 단계">
    {stages.map(m=><button type="button" key={m} onClick={()=>stage(m)} aria-pressed={m===mode}>{m}</button>)}
   </div>
   {mode==='백지 쓰기'?<FreeWrite id={id} item={item} active={active}/>:<>
     <div className="stepsRow" role="group" aria-label="문단 선택">{item.parts.map((part,i)=>
       <button key={part[0]} type="button" aria-pressed={i===at} onClick={()=>go(i)}>{i+1}</button>)}
       <span>{at+1} / {item.parts.length}문단</span>
     </div>
     <h3 className="labHeading">{at+1}. {title}</h3>
     <p className="labCue"><b>쉬운 말</b> {cue}</p>
     <Trace key={mode+at} id={id+':'+at} target={answer} lead={mode==='첫 단어만'}/>
     <div className="labLine runNext">
       <button type="button" disabled={!at} onClick={()=>go(at-1)}>‹ 이전 문단</button>
       {at+1<item.parts.length?<button type="button" className="inkBtn" onClick={()=>go(at+1)}>다음 문단 ›</button>:
         <button type="button" className="inkBtn" onClick={()=>{select(0);stage(mode==='따라 쓰기'?'첫 단어만':'백지 쓰기')}}>{mode==='따라 쓰기'?'첫 단어만 보고 쓰기':'백지 쓰기'} ›</button>}
     </div>
     <details className="deeper" key={'full'+mode+at}><summary>예시 답안 전체 읽기</summary>
      {item.parts.map(([heading,plain,body],i)=><div key={heading} className="judgeRow"><strong>{i+1}. {heading}</strong><p className="judgeCue">{plain}</p><p>{body}</p></div>)}
     </details>
     <EssayCoach key={mode} subject={item.subject} title={item.title} short/>
     {!!terms.length&&<details className="deeper" key={'words'+mode+at}><summary>이 문단의 용어 함께 보기</summary>
       {terms.map(t=><details className="deeper" key={t.key}><summary>{t.term} · {t.subject}</summary><PlainMeaning term={t}/></details>)}
     </details>}
   </>}
 </section>
}
function SelectLesson({subject,active}:{subject:string;active:boolean}){
 const list=data.filter(l=>l.subject===subject)
 const [title,select]=usePersistentState('writing:title:'+subject,list[0].title,isString)
 const selected=list.find(l=>l.title===title)||list[0]
 return <>
  <select aria-label="따라 쓰기 주제" className={field} value={selected.title} onChange={e=>select(e.target.value)}>
   {list.map((l,i)=><option key={l.title} value={l.title}>{i+1}. {l.title}</option>)}
  </select>
  <Workshop key={selected.title} item={selected} active={active}/>
 </>
}
export function WritingLab({active,back}:{active:boolean;back:()=>void}){
 const [name,select]=usePersistentState<string>('writing:subject',SUBJECTS[0],isString)
 const subject=eligible(name)?name:SUBJECTS[0]
 return <section className="writingLab" aria-label="논문형 답안 연습">
  <div className="labLine"><h2>약술 따라 쓰기</h2><button type="button" onClick={back}>실전 메뉴 ›</button></div>
  <p className="guideSub">{TRACK} 2차 · 연습용 예시 답안입니다. 공식 채점 기준과 다를 수 있어요.</p>
  <div className="writeSubjects">
   {SUBJECTS.map(s=><button key={s} type="button" onClick={()=>select(s)} aria-pressed={s===subject}>{s}</button>)}
  </div>
  <SelectLesson key={subject} subject={subject} active={active}/>
  <p className="guideSub">연습한 글은 이 브라우저에 주제와 단계별로 저장돼요. 개인 정보는 입력하지 마세요.</p>
 </section>
}
