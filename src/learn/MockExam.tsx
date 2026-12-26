import {useEffect,useMemo,useRef,useState} from 'react'
import {usePersistentState,isString} from '../persist'
import {QuestionView} from '../components/QuestionView'
import {answerMarks} from '../lib/answerKeys'
import {durationText,sortByDate} from './attempts'
import {mockRows,startMock,saveMock,mockChoice,phase,finishPart,mockResult,mockSubjects,allRounds,entryAt,type Mock} from './mockPaper'
import {questionById} from './paperIndex'
import {useReader} from './nav'
import './notebook.css'

const value=(n:number|null)=>n===null?'산출 불가':Number(n.toFixed(2))+'점'
const stamp=(time:number)=>new Date(time).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'})
const firstPlan='https://www.jj.ac.kr/insurance/community/notice.do?articleNo=501105&attachNo=202121&mode=download#page=5'
const rule='https://www.law.go.kr/법령/보험업법시행규칙/제53조의2'

function Notice(){
 return <details className="nr-standard">
  <summary>시간표와 채점 기준</summary>
  <p>제49회 공고 기준으로 1교시는 보험업법과 보험계약법을 합쳐 80분, 30분 휴식 후 2교시는 손해사정이론 40분이에요. 다른 회차도 같은 시간표로 연습해요.</p>
  <p>각 과목에서 맞힌 수를 채점 대상 수로 나누고 100을 곱해요. 답을 비우면 틀린 것으로 보고, 전항 인정과 개념 연습은 분모에서도 빼요. 이 때문에 시험기관이 계산한 점수와 다를 수 있어요.</p>
  <p>과목마다 40점 이상, 세 과목의 평균 60점 이상을 함께 확인해요. 표시할 때만 소수 셋째 자리에서 반올림해요. 재물 응시자의 영어 성적 제출 요건은 별도로 확인하세요.</p>
  <a href={firstPlan} target="_blank" rel="noopener noreferrer">금융감독원 제49회 시험계획 5쪽 · 대학 보관본 ↗</a>
  <a href={rule} target="_blank" rel="noopener noreferrer">보험업법 시행규칙 제53조의2 ↗</a>
 </details>
}
function Results({row,close}:{row:Mock;close:()=>void}){
 const {go}=useReader()
 const {totals,answers,mean,below,meets}=useMemo(()=>mockResult(row),[row])
 const [filter,choose]=usePersistentState('mock:filter:'+row.id,'wrong',isString)
 const types={wrong:'오답',blank:'미응답',right:'정답',excluded:'제외'}
 const list=answers.filter(r=>r.state===filter)
 return <section className="sn-panel nr-mock" data-mock-result={row.id}>
  <div className="sn-meta">제{row.round}회 · {stamp(row.at)} 시작</div>
  <h2>모의고사 평균 {value(mean)}</h2>
  <p role="status">{below.length?'과락 · '+below.map(t=>t.subject).join(', '):meets?'과목별 40점, 평균 60점 두 기준을 충족했어요.':'과락 없음 · 평균 60점 미만'}</p>
  {totals.map(r=><div className="nr-row" key={r.subject}>
   <div className="nr-rate"><b>{r.subject}</b><strong>{value(r.points)}{r.below?' · 과락':''}</strong></div>
   <progress max={r.n||1} value={r.correct} aria-label={r.subject+' 모의 점수'}/>
   <small>{r.n}문항 중 {r.correct}개 정답 · 미응답 {r.missing}개 · 제외 {r.excluded}개</small>
  </div>)}
  <p>연습 환산점수예요. 채점 제외 문항 때문에 공식 점수와 다를 수 있어요.</p>
  <button type="button" className="sn-full nr-main" onClick={close}>회차별 기록 보기</button>
  <Notice/>
  <h3>다시 확인할 문항</h3>
  <div className="nr-buttons">
   {Object.entries(types).map(([key,title])=><button key={key} type="button" aria-pressed={filter===key} onClick={()=>choose(key)}>{title} {answers.filter(r=>r.state===key).length}</button>)}
  </div>
  {!list.length&&<p>이 구분에 해당하는 문항이 없어요.</p>}
  {list.map(q=><button type="button" className="sn-entry" key={q.id} onClick={()=>go('paper:'+q.id)}>
   <span><small>{q.subject} {q.number}번 · 내 답 {q.pick?answerMarks([q.pick]):'없음'} · {q.key.kind==='graded'?'정답 '+answerMarks(q.key.answers):'채점 제외'}</small>
   <b>{questionById.get(q.id)?.topic}</b></span><i>›</i>
  </button>)}
 </section>
}
function History({rows,pick}:{rows:Mock[];pick:(id:string)=>void}){
 const [limit,more]=useState(8)
 const data=useMemo(()=>rows.map(row=>{
  const {mean,meets,below,totals}=mockResult(row)
  return {row,mean,meets,below,totals}
 }),[rows])
 if(!rows.length)return null
 return <section className="sn-panel nr-mock nr-trend">
  <h3>회차별 점수 추이</h3>
  <small>최근에 시작한 순서로 표시해요. 기록을 누르면 그 시험의 오답과 미응답을 볼 수 있어요.</small>
  {data.slice(0,limit).map(({row,mean,meets,below,totals},i)=>{
   const last=data[i+1]?.mean
   const change=mean!=null&&last!=null?Number((mean-last).toFixed(2)):null
   return <button key={row.id} type="button" className="nr-run" onClick={()=>pick(row.id)}>
    <small>제{row.round}회 · {stamp(row.at)}</small>
    <div className="nr-rate"><b>평균 {value(mean)}</b>
    <span>{below.length?'과락 '+below.length+'과목':meets?'기준 충족':'평균 미달'}</span></div>
    <progress max={100} value={mean??0} aria-label={'제'+row.round+'회 평균'}/>
    {change!==null&&<small>직전 응시 대비 {change>0?'+':''}{change}점</small>}
    {totals.map(t=><small key={t.subject}>{t.subject} {value(t.points)}</small>)}
   </button>
  })}
  {limit<rows.length&&<button type="button" className="sn-link" onClick={()=>more(limit+10)}>이전 기록 더 보기</button>}
 </section>
}
type Save=(row:Mock,prior?:Mock)=>boolean
function Run({row,save,active,close}:{row:Mock;save:Save;active:boolean;close:()=>void}){
 const [time,update]=useState(Date.now)
 const [asked,ask]=useState('')
 const [grid,toggle]=useState(false)
 const {left,step}=phase(row,time)
 const top=useRef<HTMLDivElement>(null)
 const [cursor,move]=usePersistentState('mock:cursor:'+row.id,0,(v):v is number=>Number.isInteger(v)&&Number(v)>=0&&Number(v)<120)
 const start=step==='second'?80:0,stop=step==='second'?120:80
 const i=cursor>=start&&cursor<stop?cursor:start
 const [first,second]=[step==='first',step==='second']
 const n=+row.answers[i]
 const missing=row.answers.slice(start,stop).split('0').length-1
 function scroll(){
  requestAnimationFrame(()=>top.current?.scrollIntoView({block:'start'}))
 }
 function jump(at:number){
  ask('');toggle(false);move(at);scroll()
 }
 useEffect(()=>{
  if(!active||step==='result')return
  const tick=()=>update(Date.now())
  tick()
  const handle=window.setInterval(tick,500)
  document.addEventListener('visibilitychange',tick)
  return ()=>{window.clearInterval(handle);document.removeEventListener('visibilitychange',tick)}
 },[active,step])
 useEffect(()=>{ask('');toggle(false);if(active)scroll()},[step])
 function finish(){
  if(step==='result')return
  const now=Date.now(),next=finishPart(row,now,step)
  if(next!==row)save(next,row)
  update(now)
 }
 function choose(pick:number){
  const now=Date.now(),next=mockChoice(row,now,i,pick)
  if(next!==row)save(next,row)
  update(now)
  ask('')
 }
 if(step==='result')return <Results row={row} close={close}/>
 const q=questionById.get(entryAt(row.round,i).id)!
 return <div className="sn-panel nr-mock" ref={top} data-mock-step={step}>
  <div className="nr-clock">
   <span>제{row.round}회 · {first?'1교시':second?'2교시':'휴식'}</span>
   <b role="timer" aria-label="교시 남은 시간">{durationText(left)}</b>
  </div>
  {step==='break'?<>
   <h2>잠깐 쉬어 가세요.</h2>
   <p>1교시 답안은 제출됐어요. 휴식이 끝나면 손해사정이론 40분이 자동으로 시작돼요.</p>
   <button type="button" className="sn-full nr-main" onClick={finish}>휴식 끝내고 2교시 시작</button>
  </>:<>
   <h2>{q.subject} {q.number}번</h2>
   <QuestionView key={q.id} stage={1} year={q.year} subject={q.subject} number={q.number} url={q.url}/>
   <div className="nr-buttons nr-picks" role="group" aria-label="모의고사 보기">
    {[1,2,3,4].map(pick=><button key={pick} type="button" aria-pressed={pick===n} onClick={()=>choose(pick)}>{answerMarks([pick])}</button>)}
   </div>
   <div className="nr-buttons">
    <button type="button" disabled={i===start} onClick={()=>jump(i-1)}>‹ 이전</button>
    <button type="button" disabled={!n} onClick={()=>choose(0)}>선택 지우기</button>
    <button type="button" className="nr-main" onClick={()=>i===stop-1?toggle(true):jump(i+1)}>{i===stop-1?'답안표':'다음 ›'}</button>
   </div>
   <div className="nr-buttons">
    <button type="button" aria-expanded={grid} onClick={()=>toggle(!grid)}>답안표 · 미응답 {missing}</button>
    <button type="button" onClick={()=>ask(step)}>{first?'1교시 제출':'시험 마치기'}</button>
   </div>
   {asked===step&&<div role="group" aria-label="답안 제출 확인">
    <p>미응답 {missing}문제예요. 지금 제출하면 이번 교시의 답을 고칠 수 없어요.</p>
    <div className="nr-buttons">
     <button type="button" onClick={()=>ask('')}>계속 풀기</button>
     <button type="button" className="nr-main" onClick={finish}>확인하고 제출</button>
    </div>
   </div>}
   {grid&&(first?[0,1]:[2]).map(index=><section key={index} className="nr-sheet">
    <b>{mockSubjects[index]}</b>
    <div className="nr-index">
    {Array.from({length:40},(_,pos)=>{
     const at=index*40+pos,mark=+row.answers[at]
     return <button key={at} type="button" aria-current={at===i?'true':undefined} aria-label={mockSubjects[index]+' '+(pos+1)+'번 '+(mark?mark+'번 선택':'미응답')} onClick={()=>jump(at)}>
      {pos+1}<br/>{mark?answerMarks([mark]):'–'}
     </button>
    })}
    </div>
   </section>)}
  </>}
  <button type="button" className="sn-link" onClick={close}>목록으로 · 시간은 계속 흘러요</button>
 </div>
}

export function MockExam({active}:{active:boolean}){
 const [records,set]=useState(mockRows)
 const [round,select]=usePersistentState('mock:round',allRounds[0],(v):v is number=>typeof v==='number'&&allRounds.includes(v))
 const [opened,show]=usePersistentState('mock:open','',isString)
 const [error,warn]=useState('')
 const [now,tick]=useState(Date.now)
 const run=records.find(r=>r.id===opened)
 const pending=records.filter(r=>phase(r,now).step!=='result')
 const {go}=useReader()
 useEffect(()=>{
  function load(){set(mockRows());tick(Date.now())}
  function other(e:StorageEvent){if(!e.key||e.key.endsWith(':study:mocks'))load()}
  if(active)load()
  window.addEventListener('storage',other)
  window.addEventListener('focus',load)
  return ()=>{window.removeEventListener('storage',other);window.removeEventListener('focus',load)}
 },[active])
 useEffect(()=>{
  if(!active||run||!pending.length)return
  const handle=window.setInterval(()=>tick(Date.now()),1000)
  return ()=>window.clearInterval(handle)
 },[active,run,!!pending.length])
 function pick(id:string){
  show(id)
  tick(Date.now())
  requestAnimationFrame(()=>document.querySelector('.nr-mock')?.scrollIntoView({block:'start'}))
 }
 function save(row:Mock,previous?:Mock){
  const results=saveMock(row,previous)
  if(!results){
   warn('답을 저장하지 못했어요. 기존 기록을 지우지 않았어요. 다른 창의 변경이나 저장 공간을 확인하세요.')
   set(mockRows())
   return false
  }
  warn('');set(sortByDate(results))
  if(!previous)pick(row.id)
  return true
 }
 return <>
  {error&&<p role="alert" className="sn-panel">{error}</p>}
  {run?<Run key={run.id} active={active} row={run} save={save} close={()=>pick('')}/>:<>
   <section className="sn-panel nr-mock">
    <div className="sn-meta">1차 공통 · 실전 연습</div>
    <h2>세 과목 모의고사</h2>
    <ol className="nr-order">
     <li><b>1교시 · 80분</b><span>보험업법과 보험계약법</span></li>
     <li><b>휴식 · 30분</b><span>원하면 건너뛸 수 있어요.</span></li>
     <li><b>2교시 · 40분</b><span>손해사정이론</span></li>
    </ol>
    <p>앱을 닫아도 시간이 흘러요. 시간이 끝난 교시는 자동으로 제출하고, 정답과 해설은 마지막에 열어요.</p>
    {pending.length?pending.map(r=><button className="sn-full nr-main" type="button" key={r.id} onClick={()=>pick(r.id)}>제{r.round}회 이어 풀기 · {durationText(phase(r,now).left)}</button>):<>
     <label>모의고사 회차<select aria-label="모의고사 회차" value={round} onChange={e=>select(Number(e.currentTarget.value))}>
      {allRounds.map(n=><option key={n} value={n}>제{n}회 · {1977+n}년</option>)}
     </select></label>
     <button type="button" className="sn-full nr-main" onClick={()=>save(startMock(round))}>제{round}회 모의고사 시작</button>
    </>}
    <button type="button" className="sn-link" onClick={()=>go('archives')}>시간 제한 없이 한 문제씩 풀기 ›</button>
    <Notice/>
   </section>
   <History rows={records.filter(r=>!pending.includes(r))} pick={pick}/>
  </>}
 </>
}
