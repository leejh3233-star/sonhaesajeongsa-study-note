import {useState,useRef} from 'react'
import {firstLesson,secondLesson} from '../lib/basicLessons'
import type {PageExam,RegisteredEntry} from '../lib/materialExam'
import {reviewDate,rulesFor,statusFor} from '../lib/verifiedRules'
import {paperDates} from '../lib/answerContext'
import {questionById} from '../learn/paperIndex'
import {worked,units} from '../learn/library'
import {Revision} from '../learn/EssayCoach'
import {wording} from '../learn/wording'
import {ChoiceReview,statementLabel} from '../learn/ChoiceReview'
import {spokenChoice} from '../learn/choiceWords'
import {DemandCheck} from '../learn/DemandCheck'
import {PaperSources} from '../learn/PaperSources'
import {StudyFlow} from '../learn/StudyFlow'
import {ReadButton,silence} from '../learn/Voice'
import {useReader} from '../learn/nav'
import {AnswerText} from './AnswerText'
import {moneyWords} from './moneyWords'
import './pdfAnswers.css'

function GuidedAnswer({entry}:{entry:RegisteredEntry}){
 const {go}=useReader()
 const {id,q,pages,shared,title}=entry
 // 다른 과정의 PDF도 읽는다. 과목별 진행 기록은 해당 과정에 있을 때만 바꾼다.
 const linked=questionById.get(id)
 const row=worked[id]
 const first=q.stage===1
 const lesson=first?firstLesson(id):secondLesson({id,group:''})
 if(!lesson||!row)return <AnswerText text={entry.details}/>
 const unit=units[row[0]]
 const rules=rulesFor(q)
 const dates=paperDates(id)
 const [answer,explanation]=lesson.note
 const speech=[q.number+'번',title,first?statementLabel(id):'',first?'출제 당시 기준입니다.':'학습용 예시 답안입니다.',wording[id]?.note,answer,explanation,row[10]]
 return <div className="sn-pdf-item" data-pdf-question={id}>
  <h4>{q.number}번 · {moneyWords(title)}</h4>
  {pages.length>1&&<p className="sn-pdf-common">이 문항은 {pages.join('·')}쪽에 걸쳐 있어요. 전체 조건을 함께 보세요.</p>}
  {shared.length>0&&<p className="sn-pdf-common">공통 자료는 {shared.join('·')}쪽에 있어요.</p>}
  {!!dates.length&&<p className="sn-small">문제 속 날짜 · {dates.join(' / ')}</p>}
  {!linked&&<p className="sn-small sn-pdf-other">{first?'1차 공통':id.split('-')[0]+' 2차'} 과정에서 이론과 연결해 복습할 수 있어요.</p>}
  {!first&&linked&&<DemandCheck id={id} points={linked.points}/>}
  <StudyFlow id={id}/>
  <ReadButton title="세 칸과 풀이 듣기" text={spokenChoice(first?row[11]:'',[
    '그림의 순서입니다.',...row[5].split('>'),...speech
  ].filter(Boolean).join('\n'))}/>
  {first&&row[11]?<ChoiceReview id={id} idea={answer} application={explanation}/>:<>
    <b>{first?'출제 당시 기준':'학습용 예시 답안'}</b>
    <AnswerText text={answer}/>
    <b>풀이 과정</b>
    <AnswerText text={explanation}/>
  </>}
  {row[10]&&<div className="sn-pdf-common"><b>풀이의 전제와 적용 기준</b><p>{moneyWords(row[10])}</p></div>}
  {!first&&row[6]&&row[7]&&<details className="sn-expand">
    <summary>표현을 어떻게 고칠까요?</summary>
    <Revision rough={row[6]} reason={row[11]} polished={row[7]}/>
  </details>}
  {rules.map(r=><details className="sn-source" key={r.title}>
   <summary>시점 확인 · {r.date} {statusFor(r)} · {r.title}</summary>
   <p>{moneyWords(r.scope)}</p>
   <p>{moneyWords(r.change)}</p>
   <span className="sn-small">{r.checked??reviewDate} 자료 대조</span>
   {r.sources.map(([name,url])=><a key={name+url} href={url} target="_blank" rel="noopener noreferrer">{name} ↗</a>)}
  </details>)}
  {row[9]&&<details className="sn-source">
   <summary>이 문항의 근거와 원문</summary>
   <PaperSources id={id} codes={row[9]}/>
  </details>}
  {linked&&unit&&<button className="sn-entry" type="button" onClick={()=>go('read:'+unit.id)}>
   <span><small>관련 이론</small><b>{unit.title}</b></span><i aria-hidden="true">›</i>
  </button>}
 </div>
}

// 한 쪽에 여러 문항이 있어도 선택한 문항의 해설만 연다. 외부 파일 내용은 그림과 낭독에 넣지 않는다.
export function PdfAnswers({exam}:{exam:PageExam}){
 const [open,toggle]=useState(false)
 const [index,select]=useState(0)
 const head=useRef<HTMLDivElement>(null)
 const sheet=useRef<HTMLDetailsElement>(null)
 const {items}=exam
 function move(i:number){
  if(i<0||i>=items.length)return
  silence()
  select(i)
  requestAnimationFrame(()=>{
   head.current?.focus({preventScroll:true})
   head.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 function close(){
  if(!sheet.current)return
  sheet.current.open=false
  sheet.current.querySelector('summary')?.focus({preventScroll:true})
  sheet.current.scrollIntoView({block:'start',behavior:'instant'})
 }
 return <details className="sn-pdf-answers" ref={sheet} onToggle={e=>{
  if(e.target!==e.currentTarget)return
  toggle(e.currentTarget.open)
 }}>
  <summary>{exam.label} · 기본 해설 보기</summary>
  {open&&<>
   <div className="sn-pdf-lead">{exam.intro}</div>
   <div className="sn-pdf-start" tabIndex={-1} ref={head}>
    {items.length>1&&<div role="group" className="sn-pdf-tabs" aria-label="이 쪽의 문항 선택">
     {items.map(({q,id},i)=><button key={id} type="button" aria-pressed={i===index} onClick={()=>move(i)}>{q.number}번</button>)}
    </div>}
    <GuidedAnswer key={items[index].id} entry={items[index]}/>
   </div>
   <div className="sn-pdf-tabs">
    {index>0&&<button type="button" onClick={()=>move(index-1)}>‹ 이전 문제</button>}
    {index+1<items.length&&<button type="button" onClick={()=>move(index+1)}>다음 문제 ›</button>}
    <button type="button" onClick={close}>해설 접고 시험지 보기</button>
   </div>
  </>}
 </details>
}
