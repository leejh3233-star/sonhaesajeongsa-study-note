import {useReader} from './nav'
import {firstCount,roundRange,rounds} from './contentCounts'
import {mockSubjects} from './mockPaper'
import {archiveFor} from './reviewQueue'
import {studyOnly} from './coverage'
import {usePersistentState} from '../persist'
import {NotebookEntry} from './ReviewNotebook'
import {questionById} from './paperIndex'
import './notebook.css'

export function ArchiveEntry(){
 const {go}=useReader()
 return <section className="nr-archive nr-gateway">
  <b>{roundRange} · {firstCount.toLocaleString('ko-KR')}문항</b>
  <div className="nr-buttons">
   <button className="nr-main" type="button" onClick={()=>go('archives')}>회차별 바로 풀기</button>
   <button type="button" onClick={()=>go('mock')}>실전 모의고사</button>
   <button type="button" onClick={()=>go('notebook')}>오답노트</button>
  </div>
 </section>
}
export function FirstArchive(){
 const {go}=useReader()
 const [round,select]=usePersistentState('archive:round',rounds[0],(v):v is number=>typeof v==='number'&&rounds.includes(v))
 const [subject,choose]=usePersistentState('archive:subject',mockSubjects[0],(v):v is string=>typeof v==='string'&&mockSubjects.includes(v))
 const [last]=usePersistentState('archive:last','',(v):v is string=>typeof v==='string'&&questionById.has(v))
 const list=archiveFor({round,subject})
 const resume=list.find(q=>q.id===last)
 return <section className="sn-panel nr-archive">
  <div className="sn-meta">공통 1차 · {roundRange}</div>
  <h2>회차별 바로 풀기</h2>
  <label>회차<select aria-label="회차" value={round} onChange={e=>select(Number(e.currentTarget.value))}>
   {rounds.map(n=><option key={n} value={n}>제{n}회 · {n+1977}년</option>)}
  </select></label>
  <label>과목<select aria-label="과목" value={subject} onChange={e=>choose(e.currentTarget.value)}>
   {mockSubjects.map(s=><option key={s}>{s}</option>)}
  </select></label>
  <button className="sn-full sn-primary" type="button" onClick={()=>go('archive:'+(resume||list[0]).id)}>{resume?resume.number+'번 이어서 풀기':'1번부터 풀기'}</button>
  <p className="sn-small">번호를 누르면 문제부터 보여요. 푼 뒤 ‘답안·해설 보기’를 눌러 보세요. 시험 답안과 따로 저장해요.</p>
  <div className="nr-index" role="group" aria-label="바로 풀 문제 번호">
   {list.map(q=><button type="button" key={q.id} aria-label={q.number+'번 문제'} aria-current={resume===q?'true':undefined}
    onClick={()=>go('archive:'+q.id)}>{q.number}</button>)}
  </div>
  {list.filter(studyOnly).map(q=><small key={q.id}>{q.number}번 · {studyOnly(q)}</small>)}
  <NotebookEntry/>
 </section>
}
