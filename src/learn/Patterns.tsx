import {useMemo} from 'react'
import type papers from '../papers.json'
import {usePersistentState,isString,isBoolean} from '../persist'
import {demands,patternStats} from './demands'
import {contents,courseContents,worked} from './library'
import {moneyText} from '../lib/money'
import {roundList} from './scoring'
import {useReader} from './nav'
import {readMarks} from './DemandCheck'
import {ReadButton} from './Voice'
import {TRACK} from '../course'

type Question=typeof papers[number]
const style=(id:string)=>worked[id]?.[11]
const first=TRACK==='공통'
export function findPattern(p:Question,mode:string,source:Iterable<Question>){
 const code=courseContents[TRACK].find(k=>contents[k][0]===p.subject)
 if(!code||!/^[a-z]$/.test(mode))return
 const same=[...source].filter(q=>q.subject===p.subject)
 return patternStats(code,same,style).find(group=>group.key===mode&&group.questions.includes(p))
}

export function PatternShelf({code,data,marked}:{code:string;data:Question[];marked:Set<string>}){
 const {go}=useReader()
 const [active,show]=usePersistentState('book:pattern:'+code,'',isString)
 const [long,expand]=usePersistentState('book:patterns:'+code,false,isBoolean)
 const [limit,more]=usePersistentState('book:show-pattern:'+code,4,(v):v is number=>Number.isInteger(v)&&Number(v)>0)
 const groups=useMemo(()=>patternStats(code,data,style),[code,data])
 const rows=long?groups:groups.slice(0,3)
 const pending=first?[]:data.flatMap(q=>{
  if(!marked.has(q.id))return []
  const marks=readMarks(q.id)
  const labels=demands[q.id]?.filter((_,i)=>marks[i]==='2').map(row=>row[2])
  return labels?.length?[{q,labels}]:[]
 }).sort((a,b)=>b.q.round-a.q.round||a.q.number-b.q.number)
 function toggle(key:string){show(key===active?'':key);more(4)}
 return <div className="sn-pattern" role="region" aria-label={first?'객관식 유형':'답안 유형'}>
  <h4>{first?'어떤 보기를 고르라고 했나요?':'어떤 답을 자주 요구했나요?'}</h4>
  <p className="sn-small">제37~49회 · 유형을 눌러 공부법과 기출을 보세요.</p>
  {!!pending.length&&<div className="sn-pattern-retry">
   <button type="button" className="sn-secondary sn-full" aria-expanded={active==='again'} onClick={()=>toggle('again')}>다시 확인할 답안 · {pending.length}문제 {active==='again'?'⌃':'⌄'}</button>
   {active==='again'&&pending.map(({q,labels})=><button key={q.id} className="sn-entry" type="button" onClick={()=>go('paper:'+q.id)}>
     <span><small>제{q.round}회 {q.number}번 · {q.topic}</small>{labels.map(s=><b key={s}>{moneyText(s)}</b>)}</span><i>›</i>
   </button>)}
  </div>}
  {rows.map(({name,cue,key,questions,years,hits})=>{
   const to=(p:Question)=>go('pattern:'+p.id+':'+key)
   const focus=questions.filter(p=>marked.has(p.id))
   const target=focus[0]||questions[0]
   return <div className="sn-pattern-row" key={key} data-type={key}>
    <button type="button" className="sn-pattern-link" aria-expanded={key===active} onClick={()=>toggle(key)}>
     <strong>{name} <small>{questions.length}문제</small></strong>
     <span aria-hidden="true">{roundList.map(y=><i key={y} className={years.has(y)?'on':''}/>)}</span>
     <b>{years.size} / 13회 {key===active?'⌃':'⌄'}</b>
    </button>
    {active===key&&<div className="sn-pattern-sample">
     <p className="sn-meta">최근 5회 중 {hits}회 · 전체 {questions.length}문제{focus.length?' · 복습 '+focus.length+'문제':''}</p>
     <p>{cue}</p>
     <ReadButton title="공부법 듣기" text={name+'. '+cue}/>
     <button type="button" className="sn-full sn-primary" onClick={()=>to(target)}>{focus.length?'복습할 문제':'이 유형 풀기'} · {target.round}회 {target.number}번 ›</button>
     <p className="sn-small">출제 회차 · {roundList.filter(y=>years.has(y)).join(', ')}회</p>
     {questions.slice(0,limit).map(q=><button className="sn-entry" key={q.id} type="button" onClick={()=>to(q)}>
       <span><small>제{q.round}회 {q.number}번{marked.has(q.id)?' · 복습':''}</small><b>{q.topic}</b>
        {!first&&demands[q.id].filter(row=>row[0].includes(key)).map(row=><small key={row[2]}>{moneyText(row[2])}</small>)}
       </span><i>›</i>
     </button>)}
     {limit<questions.length&&<button type="button" className="sn-link" onClick={()=>more(limit+8)}>기출 더 보기 · {limit} / {questions.length}</button>}
    </div>}
   </div>
  })}
  {groups.length>3&&<button type="button" className="sn-pattern-more" aria-expanded={long} onClick={()=>{
   if(long&&!groups.slice(0,3).some(g=>g.key===active)&&active!=='again')show('')
   expand(!long)
  }}>{long?'상위 세 유형만 보기':groups.length+'개 유형 모두 보기'}</button>}
  <p className="sn-small">{first?'채점 가능한 문제만 셌어요.':'한 문항에서 여러 유형을 물으면 유형마다 한 번씩 셌어요.'} 출제 횟수는 다음 시험의 확률을 뜻하지 않아요.</p>
 </div>
}
