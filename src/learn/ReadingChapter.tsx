import {useState} from 'react'
import {moneyWords} from '../components/moneyWords'
import {AnswerText} from '../components/AnswerText'
import {isBoolean,usePersistentState} from '../persist'
import {ReadButton} from './Voice'
import {readingLesson} from './lessonGuide'
import {useReader} from './nav'
import {MathLink} from './MathCoach'
import {PaperSources} from './PaperSources'
import {worked,type Unit} from './library'
import './readingChapter.css'

type Reading=ReturnType<typeof readingLesson>
function WorkedCase({example:e,linked}:Reading){
 const {go}=useReader()
 return <div className="rc-example">
   <h4>기출에서 확인하기</h4>
   <div className="rc-label">제{e.round}회 {e.number}번　·　{e.first?'1차':'2차'} 학습용 풀이</div>
   <strong>{moneyWords(e.title)}</strong>
   <ol className="rc-path">{e.route.map((step,i)=><li key={i}>{moneyWords(step)}</li>)}</ol>
   <p>{e.first?'문제 유형':'첫 물음'}　{moneyWords(e.kind)}</p>
   {e.hint&&<p>{moneyWords(e.hint)}</p>}
   <details className="rc-result">
     <summary>판단 근거와 {e.first?'풀이':'첫 물음의 예시 답안'} 확인</summary>
     {e.condition&&<div className="rc-caution"><b>적용할 조건</b><p>{moneyWords(e.condition)}</p></div>}
     {e.mark&&e.mark.kind!=='graded'&&<p className="rc-caution">확정 점수에 넣지 않는 문항이에요. 개념만 살펴보세요.</p>}
     <b>{e.first?'출제 당시의 판단':'학습용 예시 · 공식 답안 미확인'}</b>
     <AnswerText text={e.finding}/>
     <b>문제 전체를 풀 때 살필 점</b>
     <AnswerText text={e.analysis}/>
     <div className="sn-source"><PaperSources id={e.id} codes={worked[e.id][9]}/></div>
   </details>
   <button type="button" className="sn-link" onClick={()=>go('paper:'+e.id)}>제{e.round}회 {e.number}번 직접 풀기 ›</button>
   {linked.length>1&&<button type="button" className="sn-link" onClick={()=>go('examples:'+worked[e.id][0])}>연결된 기출 {linked.length}문제 보기 ›</button>}
 </div>
}

function Arithmetic({formula:f,math}:Reading){
 if(!f||!math)return null
 const rounding=f.rows.map(r=>r.join(' ')).concat(f.problem,f.check).filter(s=>/반올림|버림|올림|절사|소수점/.test(s))
 return <div className="rc-formula">
   <h4>식이 만들어지는 과정</h4>
   <p>{moneyWords(f.problem)}</p>
   <ol>{f.rows.map(([what,how,why],i)=><li key={i}>
    <b>{i+1}. {what}</b>
    <p>{moneyWords(why)}</p>
    <strong>{moneyWords(how)}</strong>
   </li>)}</ol>
   <p><b>검산</b>　{moneyWords(f.check)}</p>
   <p className="sn-small">답의 단위는 {f.unit}입니다. {rounding.length?'이 예제의 자리 처리 조건을 먼저 확인하세요.':'중간값을 임의로 반올림하지 마세요. 시험에서는 문제에 적힌 자리 처리 조건을 따라요.'}</p>
   <MathLink topic={math}>같은 원리로 숫자를 바꿔 계산하기</MathLink>
 </div>
}

function SelfTest({contrast:c,unit:u,blank}:Reading){
 const [reveal,see]=useState(false)
 const [value,choose]=useState<string>()
 const order=[blank.answer,blank.wrong]
 if((u.id.charCodeAt(0)+Number(u.id.slice(1)))%2)order.reverse()
 return <div className="rc-test">
  <h4>표현이 바뀌면</h4>
  <div className="rc-wrong"><b>틀린 표현</b><p>{moneyWords(c.altered)}</p></div>
  <p><b>이유</b>　{moneyWords(u.why)}</p>
  <div className="rc-right"><b>바른 표현</b><p>{moneyWords(c.solution)}</p></div>
  <ReadButton title="바른 표현과 이유 듣기" text={c.solution+'\n'+u.why}/>
  <h4>책을 덮기 전 한 문제</h4>
  <p>{moneyWords(blank.left)} <b className="rc-blank">{value||'빈칸'}</b> {moneyWords(blank.right)}</p>
  <div role="group" aria-label="본문 확인 문제" className="rc-pick">
   {order.map(word=><button key={word} type="button" aria-pressed={word===value} onClick={()=>{choose(word);see(true)}}>{moneyWords(word)}</button>)}
  </div>
  {reveal&&<div role="status" className={value===blank.answer?'rc-right':'rc-caution'}>
    <strong>{value===blank.answer?'맞아요.':'다시 짚어 볼까요?'} 바른 문장</strong>
    <p>{moneyWords(blank.solution)}</p>
    <p>{moneyWords(u.whyBlank)}</p>
    <button type="button" className="sn-link" onClick={()=>{see(false);choose(undefined)}}>답 가리고 다시 풀기</button>
  </div>}
 </div>
}

function formulaGoal({table,math}:Reading){
 const labels=table.map(row=>row.label).join(' · ')
 return <>{math?'계산에 필요한 조건을 찾고, 결과가 어떤 뜻인지 설명해 보세요.':'세 가지 단서를 연결해 아래 질문에 이유를 붙여 답해 보세요.'}<strong className="rc-label">{labels}</strong></>
}
function Expanded({id,onFinish}:{id:string;onFinish:()=>void}){
 const data=readingLesson(id)
 const {chapter,scene,approach,unit:u,table,terms}=data
 const speech=[u.title,scene,approach,...table.map(t=>t.label+'. '+t.body),u.question,u.answer,u.recall].join('\n')
 return <div className="rc-text" data-book-text={id}>
  <div className="rc-opening">
   <span className="rc-label">{chapter.index}장　·　{chapter.title}</span>
   <h3>{moneyWords(scene)}</h3>
   <p>{moneyWords(approach)}</p>
   <ReadButton title="장면부터 사례 풀이까지 듣기" text={speech}/>
  </div>
  <h4>이 단원의 목표</h4>
  <p>{formulaGoal(data)}</p>
  <p className="rc-situation">{moneyWords(u.question)}</p>
  <h4>먼저 알아둘 말</h4>
  <dl>{terms.map(([word,meaning])=><div key={word}><dt>{word}</dt><dd>{moneyWords(meaning)}</dd></div>)}</dl>
  <h4>판단 기준 나란히 보기</h4>
  <table><caption>{u.title}</caption><thead><tr><th scope="col">구분</th><th scope="col">확인할 점</th></tr></thead>
  <tbody>{table.map(({label,body,short},i)=><tr key={i}><th scope="row">{label}</th><td><b>{moneyWords(short)}</b><p>{moneyWords(body)}</p></td></tr>)}</tbody></table>
  <h4>상황에 대입하면</h4>
  <p>{moneyWords(u.question)}</p><div className="rc-right"><b>판단과 이유</b><p>{moneyWords(u.answer)}</p></div>
  <Arithmetic {...data}/>
  <WorkedCase {...data}/>
  <SelfTest {...data}/>
  <p className="rc-memory">{moneyWords(u.recall)}</p>
  <button type="button" className="sn-primary sn-full" onClick={onFinish}>진도에 남기는 두 문제 풀기 ›</button>
 </div>
}

export function ReadingChapter({unit,onFinish}:{unit:Unit;onFinish:()=>void}){
 const [open,show]=usePersistentState('read:expanded:'+unit.id,false,isBoolean)
 return <details className="rc-page" open={open} onToggle={e=>show(e.currentTarget.open)}>
   <summary>{open?'본문 접기':'본문 읽기'}　<span>사례 · 비교표 · 기출 적용</span></summary>
   {open&&<Expanded id={unit.id} onFinish={onFinish}/>}
 </details>
}
