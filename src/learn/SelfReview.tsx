import {useEffect,useRef,useState,type RefObject} from 'react'
import {readStored,writeStored} from '../persist'
import {prefix} from '../course'
import {unsafeStudyText} from '../lib/aiHistory'
import {answerOutline,reviewInfo} from './lessonGuide'
import {stepFor} from './answerParts'
import {durationText,essayKey,essayRecords,eventStamp,rubricScore,sameRecord,sortByDate,submitHistory,updateRows,type Submission} from './attempts'
import './selfReview.css'

type Props={
 id:string;points:number;mode:Submission['mode'];draft:string
 field:RefObject<HTMLTextAreaElement|null>;clear:()=>void;draftKey:string
}
const criteria=[
 ['쟁점','물음마다 답할 대상을 잡았나요?'],
 ['근거','필요한 조문, 약관 또는 원리를 정확히 썼나요?'],
 ['사실관계','주어진 조건을 근거에 맞춰 설명했나요?'],
 ['계산과 단위','중간식과 최종 값에 단위를 맞게 붙였나요?'],
 ['결론','각 물음에 대한 답을 분명히 적었나요?'],
 ['작성 시간','입력 시간을 권장 시간과 비교했어요.']
]
const grade=(mark:string)=>({'-':'미선택','0':'빠뜨림','1':'일부 충족','2':'충족',x:'해당 없음'}[mark])
const timeLabel=(r:Submission)=>r.elapsed?durationText(r.elapsed)+(r.elapsed<=r.limit?' · 이내':' · 초과'):'측정 없음'
const paperLabel=(r:Submission)=>r.mode==='exam'?'기출 시험':'이론서'
const scoreLabel=(r:Submission)=>r.done?rubricScore(r)+'%':'채점 중'
const length=(s:string)=>s.length.toLocaleString('ko-KR')+'자'
const when=(t:number)=>new Date(t).toLocaleString('ko-KR',{dateStyle:'short',timeStyle:'short'})
const delta=(d:number)=>(d>0?'+':'')+d+'%p'
const getMeter=(key:string)=>readStored(key,0,(x):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=31536000000)

// 입력 칸이 보이고 포커스가 있는 시간만 합산한다. 시험 전체 타이머 및 기존 답안 저장과 독립적이다.
function useEditorTime(field:Props['field'],key:string){
 const [ms,display]=useState(()=>getMeter(key))
 const total=useRef(ms)
 const since=useRef<number|null>(null)
 function sample(){
  return total.current+(since.current===null?0:Math.max(0,performance.now()-since.current))
 }
 useEffect(()=>{
  const el=field.current
  if(!el)return
  let tick:number|undefined
  const store=()=>{
   total.current=Math.round(sample())
   since.current=null
   if(total.current>0)writeStored(key,total.current)
   display(total.current)
   window.clearInterval(tick)
  }
  const activate=()=>{
   if(document.hidden||document.activeElement!==el||!document.hasFocus()){store();return}
   if(since.current!==null)return
   since.current=performance.now()
   let seconds=0
   tick=window.setInterval(()=>{
    const elapsed=sample()
    display(elapsed)
    if(++seconds%5===0)writeStored(key,Math.round(elapsed))
   },1000)
  }
  el.addEventListener('focus',activate)
  el.addEventListener('blur',store)
  window.addEventListener('blur',store)
  window.addEventListener('focus',activate)
  window.addEventListener('pagehide',store)
  document.addEventListener('visibilitychange',activate)
  activate()
  return ()=>{
   el.removeEventListener('focus',activate);el.removeEventListener('blur',store)
   window.removeEventListener('blur',store);window.removeEventListener('focus',activate)
   window.removeEventListener('pagehide',store);document.removeEventListener('visibilitychange',activate)
   store()
  }
 },[field,key])
 return {elapsed:Math.floor(ms/1000),finish:()=>Math.ceil(sample()/1000),reset:()=>{
  total.current=0
  if(since.current!==null)since.current=performance.now()
  display(0)
  writeStored(key,0)
 }}
}

function CriteriaHints({id}:{id:string}){
 const {rows,unit}=answerOutline(id)
 const info=reviewInfo(unit,id)
 return <details className="sr-hints"><summary>이 문항에서 확인할 내용 · {rows.length}가지</summary>
  <ol>{rows.map((r,i)=><li key={i}><b>{i+1}. {r[2]}</b><p>{stepFor(id,i)?.hint}</p></li>)}</ol>
  <b>대조할 근거</b>
  <ul>{info.docs.map((d,i)=><li key={i}>{d?.[0]||'자료 확인 필요'}</li>)}</ul>
  {info.caution&&<p>{info.caution}</p>}
  <p>아래 ‘답안·해설 보기’에서 예시 답안과 근거 원문을 확인할 수 있어요.</p>
 </details>
}
function RecordText({r}:{r:Submission}){
 return <div className="sr-record">
  <small>{when(r.at)} · {paperLabel(r)} · {length(r.text)} · {timeLabel(r)}</small>
  <p>{r.text}</p>
  <dl>{criteria.map(([title],i)=><div key={i}><dt>{title}</dt>
   <dd>{i===5?timeLabel(r):grade(r.marks[i])}</dd></div>)}</dl>
 </div>
}
function Comparison({rows}:{rows:Submission[]}){
 const [left,setLeft]=useState(''),[right,setRight]=useState('')
 const a=rows.find(r=>r.id===left)||rows[0]
 const options=rows.filter(r=>r.id!==a.id)
 const b=options.find(r=>r.id===right)||options[0]
 const order=(r:Submission)=>rows.length-rows.indexOf(r)
 const choice=(title:string,list:Submission[],row:Submission,pick:(v:string)=>void)=>
  <label>{title}<select value={row.id} onChange={e=>pick(e.currentTarget.value)}>
   {list.map(r=><option key={r.id} value={r.id}>{order(r)}회 · {scoreLabel(r)} · {paperLabel(r)}</option>)}
  </select></label>
 return <details className="sr-history">
  <summary>제출 기록 {rows.length}개{b?' · 두 답안 비교':''}</summary>
  <small>내 답안 · 사용자 작성</small>
  {b&&a.done&&b.done&&<b className="sr-trend">자기점검 {order(b)}회 {scoreLabel(b)} → {order(a)}회 {scoreLabel(a)} ({delta(rubricScore(a)!-rubricScore(b)!)})</b>}
  {b&&<p>비교할 때는 계산과 시간 항목의 포함 여부도 살펴보세요.</p>}
  <div className="sr-pair">
   <div>{choice('기준 답안',rows,a,setLeft)}<RecordText r={a}/></div>
   {b&&<div>{choice('비교할 답안',options,b,setRight)}<RecordText r={b}/></div>}
  </div>
 </details>
}

export function SelfReview({id,points,mode,draft,field,clear,draftKey}:Props){
 const key=essayKey(id),limit=points*54
 const [rows,save]=useState(()=>submitHistory(id))
 const [error,notify]=useState('')
 const [selected,select]=useState('')
 const freshKey='meter:fresh:'+mode+':'+id
 const [fresh,flag]=useState(()=>readStored(freshKey,false,(v):v is boolean=>typeof v==='boolean'))
 const [message,tell]=useState('')
 const meter=useEditorTime(field,'meter:'+mode+':'+id)
 const row=rows.find(r=>r.id===selected)||rows.find(r=>!r.done)||rows[0]
 const latest=rows.find(r=>r.mode===mode)
 const identical=!fresh&&!!latest&&draft===latest.text
 const hasDraft=!!draft.trim()
 useEffect(()=>{
  const load=()=>save(submitHistory(id))
  const change=(e:StorageEvent)=>{if(!e.key||e.key===prefix+key)load()}
  window.addEventListener('storage',change)
  window.addEventListener('focus',load)
  window.addEventListener('study-attempt-change',load)
  return ()=>{
   window.removeEventListener('storage',change)
   window.removeEventListener('focus',load)
   window.removeEventListener('study-attempt-change',load)
  }
 },[id,key])
 function commit(entry:Submission,before?:Submission){
  const saved=updateRows(key,essayRecords,list=>{
   if(!before)return [...list,entry]
   const found=list.find(r=>r.id===before.id)
   if(!found||!sameRecord(found,before))throw new Error()
   return list.map(r=>r.id===entry.id?entry:r)
  })
  if(!saved){
   notify('기록을 저장하지 못했어요. 답안을 먼저 복사한 뒤 저장 공간과 다른 창에서 바뀐 기록을 확인해 주세요.')
   return false
  }
  save(sortByDate(saved))
  select(entry.id)
  notify('')
  window.dispatchEvent(new Event('study-attempt-change'))
  return true
 }
 function submit(){
  if(!hasDraft)return
  if(unsafeStudyText.test(draft)){
   notify('민감한 정보처럼 보이는 내용이 있어요. 키나 인증 정보를 지운 뒤 다시 제출해 주세요.')
   return
  }
  const elapsed=meter.finish()
  const marks='-----'+(elapsed?elapsed<=limit?'2':'0':'x')
  if(commit({...eventStamp(),text:draft,mode,limit,elapsed,marks,done:false})){
   flag(false);writeStored(freshKey,false)
   tell('제출 기록을 남겼어요. 항목별로 내 답안을 점검해 보세요.')
   meter.reset()
  }
 }
 function rewrite(){
  if(!identical||!submitHistory(id).some(r=>r.id===latest.id&&r.text===draft)||readStored(draftKey,'',v=>typeof v==='string')!==draft){
   notify('이 창과 저장된 답안이 달라요. 지금 글을 복사한 뒤 저장된 기록을 확인해 주세요.')
   return
  }
  clear()
  flag(true);writeStored(freshKey,true)
  meter.reset()
  tell('이전 답안은 제출 기록에 남아 있어요. 다시 써 보세요.')
  notify('')
  field.current?.focus()
 }
 const older=row&&rows.find(r=>r.done&&r.at<=row.at&&r.id!==row.id)
 return <section className="sr-check" data-review={id} aria-label="답안 제출과 자기채점">
  <div className="sr-time"><b>입력 {durationText(meter.elapsed)}</b><span>권장 {durationText(limit)} · {points}점</span></div>
  <small>답안 칸에 머문 시간만 재요. 90분을 배점에 따라 나눈 연습 기준이에요.</small>
  {identical?<button className="sr-primary" type="button" onClick={rewrite}>제출본을 남기고 새로 쓰기</button>:
   <button className="sr-primary" type="button" disabled={!hasDraft} onClick={submit}>이 답안 제출하고 자기채점</button>}
  <small>공부노트에 기록해요. AI 호출이나 시험기관 제출은 없어요.</small>
  {error&&<p role="alert" className="sr-flag">{error}</p>}
  {message&&<p role="status">{message}</p>}
  {row&&<>
   {rows.filter(r=>!r.done).some(r=>r!==row)&&<label>채점할 답안<select value={row.id} onChange={e=>select(e.currentTarget.value)}>
    {rows.map((r,i)=>!r.done||r===row?<option key={r.id} value={r.id}>{rows.length-i}회 · {paperLabel(r)} · {scoreLabel(r)}</option>:null)}
   </select></label>}
   {!row.done?<div className="sr-mark">
    <h4>내 답안 점검 · {rows.length-rows.indexOf(row)}회</h4>
    <small>{paperLabel(row)} · {length(row.text)} · {when(row.at)}</small>
    <details><summary>제출한 내 답안 읽기</summary><p className="sr-writing">{row.text}</p></details>
    <CriteriaHints id={id}/>
    <p>각 항목은 0~2점이에요. 계산이 없는 문제는 ‘해당 없음’을 골라 주세요. 연습용 자기평가라 실제 시험 점수와 달라요.</p>
    {criteria.slice(0,5).map(([title,hint],i)=><label key={i}>
     <strong>{i+1}. {title}</strong><span>{hint}</span>
     <select value={row.marks[i]} aria-label={title+' 자기채점'} onChange={e=>{
      const marks=row.marks.slice(0,i)+e.currentTarget.value+row.marks.slice(i+1)
      if(e.currentTarget.value!=='-')tell('')
      commit({...row,marks},row)
     }}>
      <option value="-">선택해 주세요</option><option value="2">2 · 충족</option><option value="1">1 · 일부 충족</option><option value="0">0 · 빠뜨림</option>
      {i===3&&<option value="x">해당 없음</option>}
     </select></label>)}
    <p><strong>6. 작성 시간</strong><br/>{timeLabel(row)} · 권장 {durationText(row.limit)} · {row.elapsed?row.marks[5]+'점':'점수에서 제외'}</p>
    <button type="button" className="sr-primary" disabled={row.marks.includes('-')} onClick={()=>{
     if(commit({...row,done:true},row))tell('자기채점을 마쳤어요.')
    }}>자기채점 마치기</button>
   </div>:<div className="sr-result">
    <strong>자기점검 충족률 {scoreLabel(row)}</strong>
    {older&&<b>이전 {scoreLabel(older)} · {delta(rubricScore(row)!-rubricScore(older)!)}</b>}
    <p>{row.marks.match(/[01]/)?'다시 볼 항목 · '+criteria.flatMap(([t],i)=>/[01]/.test(row.marks[i])?[t]:[]).join(', '):'점검한 항목을 모두 충족했어요.'}</p>
    <small>{[...row.marks].reduce((s,n)=>s+(Number(n)||0),0)}점 ÷ {row.marks.replaceAll('x','').length*2}점 · 미해당과 미측정은 제외해요. 실제 시험 점수는 아니에요.</small>
   </div>}
   <Comparison rows={rows}/>
  </>}
 </section>
}
