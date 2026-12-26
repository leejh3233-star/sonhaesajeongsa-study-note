import {useEffect,useMemo,useState} from 'react'
import {TRACK} from '../course'
import {isString,usePersistentState} from '../persist'
import {useReader} from './nav'
import {units,worked} from './library'
import {questionById} from './paperIndex'
import {aggregate,dueLabel,dueList,queue,unitReview} from './reviewQueue'
import {NextReview} from './NextReview'
import {rubricScore} from './attempts'
import {answerMarks} from '../lib/answerKeys'
import {findPapers} from './finder'
import {useShelfFind} from './StudyFinder'
import './notebook.css'

const listSize=(v:unknown):v is number=>typeof v==='number'&&Number.isInteger(v)&&v>0&&v<=3000

const first=TRACK==='공통'
export function NotebookEntry(){
 const {go}=useReader()
 const [count,set]=useState(()=>dueList().filter(r=>r.today).length)
 useEffect(()=>{
  let handle:number|undefined
  function refresh(){
   window.clearTimeout(handle)
   handle=window.setTimeout(()=>set(dueList().filter(r=>r.today).length),130)
  }
  window.addEventListener('study-record-change',refresh)
  window.addEventListener('storage',refresh)
  window.addEventListener('focus',refresh)
  return ()=>{
   window.removeEventListener('study-record-change',refresh)
   window.removeEventListener('storage',refresh)
   window.removeEventListener('focus',refresh)
   window.clearTimeout(handle)
  }
 },[])
 return <button className="nr-link" type="button" onClick={()=>go('notebook')}>
  <span><b>복습 노트</b> · {count?'오늘 풀 기출 '+count+'문제':first?'오답과 약점 분석':'답안 점검과 다시 쓰기'}</span><span aria-hidden="true">›</span>
 </button>
}

type Queue=ReturnType<typeof queue>
type Size='style'|'subject'|'unit'
const grouped={subject:'과목별',unit:'단원별',style:'유형별'}
function Accuracy({data,choose}:{data:Queue;choose:(mode:string)=>void}){
 const [group,pick]=usePersistentState<Size>('notebook:group','subject',(v):v is Size=>typeof v==='string'&&Object.hasOwn(grouped,v))
 const [limit,more]=usePersistentState('notebook:score-size',10,listSize)
 const rows=aggregate(data.stat,group)
 const {go}=useReader()
 return <section className="sn-panel nr-accuracy">
  <h3>어디서 자주 틀렸을까?</h3>
  <div className="nr-buttons" role="group" aria-label="정답률 나누기">
   {(Object.keys(grouped) as Size[]).map(key=><button type="button" key={key} aria-pressed={group===key} onClick={()=>{pick(key);more(10)}}>{grouped[key]}</button>)}
  </div>
  {!rows.length&&<p>아직 채점한 기출이 없어요. 한 문제를 풀고 돌아오면 맞힌 수와 정답률이 보여요.</p>}
  {rows.slice(0,limit).map(r=><div className="nr-row" key={r.id} data-rate={r.id}>
   {group==='unit'&&<small>{units[r.id].subject}</small>}
   <b>{r.label}</b>
   <div className="nr-rate"><span>{r.hits} / {r.all}회 정답</span><b>{Math.round(100*r.hits/r.all)}%</b></div>
   <progress value={r.hits} max={r.all} aria-label={r.label+' 정답률'}/>
   <div className="nr-buttons">
    <button type="button" onClick={()=>choose(group+':'+r.id)}>푼 문제 {r.amount}개</button>
    {r.wrong.length>0&&<button type="button" onClick={()=>choose('wrong-'+group+':'+r.id)}>오답 {r.wrong.length}개</button>}
    {group==='unit'&&<button type="button" onClick={()=>go('read:'+r.id)}>이론 읽기</button>}
   </div>
  </div>)}
  {rows.length>limit&&<button type="button" className="sn-link" onClick={()=>more(limit+20)}>더 보기</button>}
  <details><summary>정답률과 반복 오답을 세는 기준</summary>
   <p>맞힌 횟수를 실제로 답한 횟수로 나눠요. 연습은 보기를 새로 고를 때, 시험은 마친 뒤에 반영해요. 단일 과목 답안을 수정할 때는 바뀐 선택만 추가해요. 미응답과 채점 제외 문항은 빼요.</p>
   <p>마지막에 틀리면 오답에, 두 번 이상 틀렸으면 반복 오답에 들어가요. 이전 버전에 선택만 남은 문제는 새 기록이 쌓일 때까지 한 번으로 표시해요.</p>
  </details>
 </section>
}

function UnitQueue(){
 const {go}=useReader(),info=unitReview()
 const [group,pick]=usePersistentState<keyof typeof info>('notebook:unit','today',(v):v is keyof typeof info=>typeof v==='string'&&Object.hasOwn(info,v))
 const [limit,more]=usePersistentState('notebook:unit-size',8,listSize)
 const groups={today:'오늘까지',tomorrow:'내일',weak:'약한 단원',old:'오래 안 본 단원'}
 return <section className="sn-panel nr-units">
  <h3>이론 복습</h3>
  <div className="nr-buttons" role="group" aria-label="이론 복습 구분">
   {(Object.keys(groups) as Array<keyof typeof groups>).map(name=><button type="button" key={name} aria-pressed={name===group} onClick={()=>{pick(name);more(8)}}>{groups[name]} {info[name].length}</button>)}
  </div>
  {info[group].slice(0,limit).map(({id,mark})=><button key={id} className="sn-entry" type="button" onClick={()=>go('read:'+id)}>
   <span><small>{units[id].subject} · {dueLabel(mark.due)}</small><b>{units[id].title}</b></span><i>›</i>
  </button>)}
  {!info[group].length&&<p>이 구분에 해당하는 단원이 없어요.</p>}
  {info[group].length>limit&&<button type="button" className="sn-link" onClick={()=>more(limit+12)}>단원 더 보기</button>}
  <details><summary>다시 볼 날은 어떻게 정하나요?</summary>
   <p>단원 확인 문제를 모두 맞히면 보통 1일, 3일, 7일, 14일, 30일, 60일 간격으로 복습해요. 미리 풀어도 간격을 늘리지 않아요.</p>
   <p>처음 단계에서 더 연습할 단원은 ‘약한 단원’, 마지막 확인 문제를 푼 지 14일 이상 지난 단원은 ‘오래 안 본 단원’에 모아요. 처음 보는 단원은 목차에 있어요.</p>
  </details>
 </section>
}

export function ReviewNotebook({active}:{active:boolean}){
 const {go}=useReader()
 const [version,refresh]=useState(0)
 const data=useMemo(()=>queue(),[version,active])
 const [filter,setFilter]=usePersistentState('notebook:filter','recommended',isString)
 const [size,more]=usePersistentState('notebook:question-size',10,listSize)
 const {s:{value},input,query}=useShelfFind()
 const matches=useMemo(()=>new Map(findPapers(query,false).map(({q,hit})=>[q.id,hit])),[query])
 const [message,tell]=useState('')
 const {today,schedules,stat,mistakes,repeats,flags,improve,essays}=data
 const next=schedules.filter(r=>r.today).map(r=>r.id)
 const groups:Record<string,[string,string[]]>={
  today:['오늘까지',next],tomorrow:['내일',schedules.filter(r=>r.tomorrow).map(r=>r.id)],
  scheduled:['날짜 지정',schedules.map(r=>r.id)],
  ...(first?{mistakes:['최근 오답',mistakes.map(r=>r.id)] as [string,string[]],repeats:['반복 오답',repeats.map(r=>r.id)] as [string,string[]]}:
    {improve:['다시 쓸 답안',improve] as [string,string[]],submitted:['제출 기록',[...essays.keys()]] as [string,string[]]}),
  flags:['내가 표시',Array.from(flags)]
 }
 const recommended=next.length?'today':first?'mistakes':'improve'
 const [part,name]=filter.split(':')
 const kind=part.replace(/^wrong-/,'') as Size
 const special=name&&Object.hasOwn(grouped,kind)?aggregate(stat,kind).find(x=>x.id===name):null
 const selected=Object.hasOwn(groups,filter)?filter:recommended
 const [title,allItems]=special?[special.label,part.startsWith('wrong-')?special.wrong:special.list]:groups[selected]
 const list=query?allItems.filter(id=>matches.has(id)):allItems
 function choose(value:string){
  setFilter(value);more(10);tell('')
  requestAnimationFrame(()=>document.querySelector('.nr-questions')?.scrollIntoView({block:'start'}))
 }
 return <div className="nr-notebook">
  <section className="sn-panel nr-questions">
   <div className="sn-meta">{first?'공통 1차':TRACK+' 2차'} · 복습 노트</div>
   <h2>다시 풀 기출</h2>
   <div className="nr-buttons" role="group" aria-label="복습 문제 구분">
    {Object.entries(groups).map(([key,[label,ids]])=><button key={key} type="button" aria-pressed={!special&&selected===key} onClick={()=>choose(key)}>{label} {ids.length}</button>)}
   </div>
   <input type="search" value={value} maxLength={120} aria-label="복습 노트에서 찾기" placeholder="이 목록에서 회차·주제·풀이 찾기" onChange={e=>{input(e.currentTarget.value);more(10)}}/>
   {(special||query)&&<p>{title} · {list.length}문제{query&&<button type="button" className="sn-link" onClick={()=>input('')}>검색 지우기</button>}</p>}
   {first&&selected==='repeats'&&<small>두 번 이상 틀린 문제예요. 마지막에 맞혔는지도 함께 볼 수 있어요.</small>}
   {!first&&selected==='improve'&&<small>채점을 마치지 않았거나 보완할 항목이 있는 답안이에요.</small>}
   {message&&<p role="status">{message}</p>}
   {list.slice(0,size).map(id=>{
    const q=questionById.get(id)!
    const r=stat.find(t=>t.id===id)
    const essay=essays.get(id),unit=units[worked[id][0]]
    return <section key={id} className="nr-row" data-queue-item={id}>
     <small>제{q.round}회 · {q.subject} {q.number}번</small>
     <b>{q.topic}</b>
     {query&&<p className="sf-why"><b>{matches.get(id)!.where}</b>　{matches.get(id)!.excerpt}</p>}
     {r&&<p>{r.style} · {r.errors}회 오답<br/>최근 {answerMarks([r.latest.pick])} {r.latest.correct?'정답':'오답'}{r.latest.legacy?' · 이전 선택':''}</p>}
     {essay&&<p>{essay.mode==='exam'?'기출 시험':'이론서'} · {essay.done?'자기점검 '+rubricScore(essay)+'%':'자기채점 중'}</p>}
     <div className="nr-buttons">
      <button type="button" onClick={()=>{
       go((first?'resolve:':'paper:')+id)
      }}>{first?'다시 풀기':'답안 비교·재작성'}</button>
      <button type="button" onClick={()=>go('read:'+unit.id)}>이론 읽기</button>
     </div>
     <NextReview id={id} onDate={()=>{tell('복습 일정을 바꿨어요.');refresh(n=>n+1)}}/>
    </section>
   })}
   {query&&!list.length&&<p>지금 고른 목록에서 찾지 못했어요. 다른 구분을 누르거나 검색어를 줄여 보세요.</p>}
   {!query&&!list.length&&<p>{title}에 해당하는 기출이 없어요. 해설에서 다시 풀 날짜를 정하거나 문제를 표시해 보세요.</p>}
   {list.length>size&&<button className="sn-link" type="button" onClick={()=>more(size+12)}>문제 더 보기</button>}
   {first&&<button type="button" className="sn-link" onClick={()=>go('archives')}>회차별 기출 풀기 ›</button>}
  </section>
  {first&&<Accuracy data={data} choose={choose}/>}
  <UnitQueue/>
 </div>
}
