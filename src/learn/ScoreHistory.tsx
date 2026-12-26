import {useState} from 'react'
import {published,announcement,publishedScore,type Division} from './cutoffs'
import {ReadButton,silence} from './Voice'
import {StudyGraphic} from './StudyGraphic'

// 점수표 계산과 분리한 참고 표. 입력한 연습 점수를 이 목록과 비교해 채점하지 않는다.
export function ScoreHistory({track}:{track:Division}){
 const [at,select]=useState(published.length-1)
 const row=published[at],scores=published.map(year=>year[track][0])
 const [cut,best]=row[track]
 const position=(i:number)=>48+i*22
 const height=(score:number)=>154-(score-4000)*.052
 const initial=published[0].round,last=published.at(-1)!.round
 const info=track+' 2차 제'+row.round+'회. 합격선 '+publishedScore(cut)+'점, 최고득점 '+publishedScore(best)+'점.'
 const minimum=publishedScore(Math.min(...scores)),maximum=publishedScore(Math.max(...scores))
 return <details className="sn-source sn-history" onToggle={e=>{if(!e.currentTarget.open)silence()}}>
  <summary>{track} 2차 합격선 · 제{initial}~{last}회</summary>
  <p className="sn-small">40점은 과목별로 지켜야 할 기준이에요. 아래 선은 각 시험이 끝난 뒤 보험개발원이 발표한 {track} 종목 합격선이에요.</p>
  <div className="sn-history-plot">
   <StudyGraphic viewBox="0 0 338 192" role="img" aria-label={track+' 2차 합격선 추이. 세로축 40점부터 65점. '+scores.map((n,i)=>published[i].round+'회 '+publishedScore(n)+'점').join(', ')}>
    <rect width="338" height="192" rx="14" fill="#f2f7fc"/>
    <g fill="#314766" fontSize="17" fontWeight="700" textAnchor="end">
     {[60,50,40].map(mark=><g key={mark}>
       <text x="34" y={height(mark*100)+6}>{mark}</text>
       <line x1="43" x2="324" y1={height(mark*100)} y2={height(mark*100)}
        stroke={mark===60?'#9b5419':'#bdcddd'} strokeWidth={mark===60?2:1} strokeDasharray={mark===60?'6 4':undefined}/>
     </g>)}
     <text x="313" y="32" fill="#804114">점선 60점</text>
    </g>
    <path d={'M'+scores.map((score,i)=>position(i)+' '+height(score)).join(' L')} stroke="#155b83" strokeWidth="3" strokeLinejoin="round" fill="none"/>
    {scores.map((score,i)=><g key={i}>
     <circle cx={position(i)} cy={height(score)} r={at===i?7:4.3} fill={at===i?'#bf4908':'#155b83'} stroke="white" strokeWidth="1.5"/>
     {at===i&&<circle cx={position(i)} cy={height(score)} r="10.5" fill="none" stroke="#923600" strokeWidth="2"/>}
     {i%4===0&&<text x={position(i)} y="181" textAnchor="middle" fontSize="16" fontWeight="700" fill="#314766">{published[i].round}회</text>}
    </g>)}
   </StudyGraphic>
  </div>
  <label>회차를 골라 점수 확인하기
   <select aria-label="합격선 회차" value={at} onChange={e=>{silence();select(Number(e.target.value))}}>
    {published.map((year,i)=><option value={i} key={year.round}>제{year.round}회 · {year.date.slice(0,4)}년</option>).reverse()}
   </select>
  </label>
  <div className="sn-history-values" aria-live="polite" aria-atomic="true">
   <span>제{row.round}회 합격선<b>{publishedScore(cut)}점</b></span>
   <span>최고득점<b>{publishedScore(best)}점</b></span>
  </div>
  <ReadButton title="선택한 회차 듣기" text={info+' '+scores.length+'회 동안 합격선은 '+minimum+'점에서 '+maximum+'점 사이였어요. 다음 시험의 합격선은 미리 알 수 없어요.'}/>
  <a href={announcement(row)} rel="noopener noreferrer" target="_blank">보험개발원 제{row.round}회 공지 ↗
   <span className="sn-small">{row.date} · {row.round>=48?'첨부 표':'본문 표'}에서 확인</span>
  </a>
  <p>지난 {scores.length}회 합격선은 <b>{minimum}~{maximum}점</b>이었어요. 다음 합격선은 미리 알 수 없어요. 연습할 땐 가장 낮은 과목을 먼저 보완하고 평균 60점을 넘길 여유를 쌓아요.</p>
  <p className="sn-small">선발예정인원 기준으로 뽑을 때 마지막 자리에 동점자가 있어 인원을 초과하면 해당 동점자는 모두 합격해요. 이때 점수는 소수점 아래 둘째 자리까지 계산해요.</p>
  <a href="https://www.law.go.kr/법령/보험업법시행규칙/제53조의2" target="_blank" rel="noopener noreferrer">보험업법 시행규칙 제53조의2 제2·3항 ↗</a>
 </details>
}
