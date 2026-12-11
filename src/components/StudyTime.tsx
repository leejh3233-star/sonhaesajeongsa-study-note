import {useEffect,useRef,useState} from 'react'
import {TRACK,courseName,tracks,type Track} from '../course'
import {startClock,DAY,dateOf,type Snapshot,type RecordWithTrack} from '../lib/studyTime'
import './studyTime.css'

function format(ms:number){
  const s=Math.floor(ms/1000)
  return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':')
}
const total=(rows:RecordWithTrack[])=>rows.reduce((s,r)=>s+r.ms,0)

export function StudyTime({excluded}:{excluded:boolean}){
  const clock=useRef<ReturnType<typeof startClock>|null>(null)
  const [state,set]=useState<Snapshot>(()=>({now:Date.now(),rows:[],paused:false,active:false,failed:false}))
  const [open,expand]=useState(false)
  const [date,pickDate]=useState<string|null>(null)
  const [track,select]=useState<Track>(TRACK)
  const [minutes,enter]=useState('')
  const [message,notify]=useState('')
  useEffect(()=>{
    const current=startClock(set,excluded)
    clock.current=current
    return ()=>current.stop()
  },[excluded])
  const {rows,now,paused,active,failed}=state
  const today=dateOf(now),chosen=date??today
  const dayRows=rows.filter(r=>r.day===today)
  const week=Array.from({length:7},(_,i)=>{
    const day=dateOf(now+(i-6)*DAY)
    return {day,ms:total(rows.filter(r=>r.day===day))}
  })
  const max=Math.max(1,...week.map(d=>d.ms))
  const history=rows.filter(r=>r.manual).reverse().sort((a,b)=>b.day.localeCompare(a.day))
  return <section className="study-time" aria-label="학습 시간">
    <div className="time-bar">
      <button type="button" aria-label="학습 시간 기록 보기" aria-expanded={open} onClick={()=>expand(!open)}>
        <i data-running={active&&!failed} aria-hidden="true"/>오늘 학습 <b className="time-today" role="timer">{format(total(dayRows))}</b>
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{transform:open?'rotate(180deg)':''}}><path d="m3 6 5 5 5-5" stroke="currentColor" strokeLinecap="round" strokeWidth="2"/></svg>
      </button>
      <button type="button" onClick={()=>clock.current?.toggle()}>{paused?'기록 재개':'기록 멈춤'}</button>
    </div>
    {failed&&<p role="alert">학습 시간을 저장할 수 없어요. 브라우저 저장 공간과 권한을 확인해 주세요.</p>}
    {!failed&&!paused&&!active&&!excluded&&<small>자동 일시정지 · 공부를 계속하면 다시 기록돼요.</small>}
    {open&&<div className="time-panel">
      <div className="time-numbers">
        <span>최근 7일<b className="time-week">{format(week.reduce((n,d)=>n+d.ms,0))}</b></span>
        <span>전체 누적<b className="time-total">{format(total(rows))}</b></span>
      </div>
      <div className="time-chart" role="group" aria-label="최근 7일의 날짜별 학습 시간">
        {week.map(({day,ms})=><button key={day} type="button" onClick={()=>{pickDate(day);notify('')}} aria-pressed={chosen===day} aria-label={day+' 학습 시간 '+format(ms)}>
          <span>{ms>0&&ms<60000?'<1':Math.floor(ms/60000)}</span>
          <i><em style={{height:ms?Math.max(4,100*ms/max)+'%':'0%'}}/></i>
          <b>{day===today?'오늘':Number(day.slice(5,7))+'/'+Number(day.slice(-2))}</b>
        </button>)}
      </div>
      <small>단위는 분이에요. 날짜를 눌러 과정별 시간을 확인하세요.</small>
      <div className="time-day-title"><b>{chosen===today?'오늘':chosen} · 과정별</b><b>{format(total(rows.filter(r=>r.day===chosen)))}</b></div>
      <div className="time-tracks">{tracks.map(t=><div key={t}>{courseName(t)} <b>{format(total(rows.filter(r=>r.track===t&&r.day===chosen)))}</b></div>)}</div>
      <form onSubmit={e=>{
        e.preventDefault()
        const error=clock.current?.add(track,chosen,Number(minutes))
        if(error){notify(error);return}
        notify(chosen+' '+courseName(track)+'에 '+minutes+'분을 추가했어요.');enter('')
      }}>
        <strong>강의·책으로 공부한 시간 추가</strong>
        <label>날짜<input id="time-day" type="date" value={chosen} max={today} required onChange={e=>{pickDate(e.target.value);notify('')}}/></label>
        <label>과정<select id="time-track" value={track} onChange={e=>select(e.target.value as Track)}>{tracks.map(t=><option key={t} value={t}>{courseName(t)}</option>)}</select></label>
        <label>시간(분)<input type="number" id="time-minutes" required inputMode="numeric" min="1" max="1440" placeholder="예) 30" value={minutes} onChange={e=>enter(e.target.value)}/></label>
        <button type="submit">시간 추가</button>
      </form>
      {message&&<small role="status">{message}</small>}
      {history.length>0&&<div className="time-records"><strong>직접 추가한 기록</strong>
        {history.map(r=><div key={r.id}><span>{r.day} · {courseName(r.track)} · {r.ms/60000}분</span><button type="button" onClick={()=>{
          if(confirm(r.day+' '+courseName(r.track)+' '+r.ms/60000+'분 기록을 삭제할까요?')){clock.current?.remove(r);notify('')}
        }}>삭제</button></div>)}
      </div>}
      <small>한국 시간 기준이에요. 다른 탭으로 이동하거나 설정·기기 연동·더보기를 열면 멈춰요. 5분간 조작이 없어도 멈추고 다시 공부하면 이어져요. 기록 멈춤을 누른 경우에는 직접 재개해 주세요.</small>
      <small>기록은 이 브라우저에 저장돼요. 웹 앱에서 기기를 연동하면 다른 기기와 합쳐져요. 더보기에서 백업할 수 있어요.</small>
      <button type="button" className="time-close" onClick={()=>expand(false)}>학습 시간 접기</button>
    </div>}
  </section>
}
