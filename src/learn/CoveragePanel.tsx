import {useState} from 'react'
import {version} from '../../package.json'
import {coverage,roundRange,firstCount} from './contentCounts'
import {courseName,tracks} from '../course'

const num=(n:number)=>n.toLocaleString('ko-KR')
function Details(){
 const result=coverage()
 const {list,totalUnits,totalQuestions,graded,multiple,accepted,practice,unknown,complete,items,secondCount,answerCount}=result
 return <div data-coverage={version}>
  <p>2026. 12. 27. · 앱에 담긴 {roundRange} 기준</p>
  <p><b>{list.length}과목 · {num(totalUnits)}단원 · 기출 {num(totalQuestions)}문항</b></p>
  <p>1차 기본 해설 {num(complete)} / {num(firstCount)}문항. 복수 정답 {multiple}개를 포함해 {num(graded)}문항을 채점해요. 전항 인정 {accepted}개, 개념 연습 {practice}개{unknown?'와 미확인 '+unknown+'개':''}는 점수에서 빼요.</p>
  <p>2차 예시 답안과 풀이 {num(answerCount)} / {num(secondCount)}문항. 세부 물음 {num(items)}개는 한 문제 안의 요구 사항을 나눈 수예요.</p>
  {tracks.map(track=><details key={track}>
   <summary className="py-3 font-bold cursor-pointer">{courseName(track)} · 과목별 현황</summary>
   {list.filter(r=>r.track===track).map(r=><section className="py-3 border-t border-[var(--border)]" key={r.part} data-subject={r.part}>
    <b>{r.subject}</b>
    <p>{r.chapters}장 · {r.count}단원 · 용어 카드 {r.cards}개</p>
    <p>기본 풀이 {r.lessons} / {r.questions}문항 · 출처 연결 {r.sources}문항</p>
    {r.splits?<p>답안 교정 {r.model}문항 · 세부 물음 {r.splits}개</p>:<p>객관식 채점 {r.graded}문항</p>}
    {r.math>0&&<p>계산 연습과 연결한 단원 {r.math}개</p>}
    {r.limited>0&&<p>조건·근거 재확인 표시 {r.limited}문항</p>}
   </section>)}
   {track==='공통'&&result.commonCards>0&&<p>과목 공통 법률 표현 카드 {result.commonCards}개는 따로 세었어요.</p>}
  </details>)}
  <p>수록 수와 출처 연결 수는 앱 데이터로 계산해요. 같은 주제는 그림과 계산 예제를 공유해요. 기출 빈도로 다음 시험을 예측할 수는 없어요.</p>
  <p>1차 정답은 회차별 확정답안과 대조했어요. 2차 공개 기출 묶음에서는 공식 답안과 채점표를 확인하지 못했어요. 예시와 첨삭은 비공식 학습 자료예요.</p>
  <p>법령과 약관은 자료별 확인일이 달라요. 자동으로 갱신되지 않으니 계약일, 사고일, 부칙과 해당 약관을 함께 보세요.</p>
  <a href="https://certi.kidi.or.kr/" target="_blank" rel="noopener noreferrer">시험 공고와 확정답안 확인 ↗</a>
 </div>
}
export function CoveragePanel(){
 const [open,set]=useState(false)
 return <details className="outlineGuide" onToggle={e=>set(e.currentTarget.open)}><summary>자료 검토 범위 · {version}</summary>
  {open&&<Details/>}
 </details>
}
