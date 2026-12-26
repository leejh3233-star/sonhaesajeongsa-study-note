import {StudyGraphic} from './StudyGraphic'
import {useState} from 'react'
import {riskValues as v,utilityHeight,fullCoverage} from './riskGraph'

const x=(wealth:number)=>60+(wealth-v.after)*6
const y=(height:number)=>208-height*172
const dot=(w:number)=>[x(w),y(utilityHeight(w))].join(',')
const path='M'+Array.from({length:161},(_,i)=>dot(v.after+i*.25)).join(' L')
const lineColor='#087455', focusColor='#9b3e00', blue='#2047a7'
const D=y(1-v.lossChance)
export function RiskPractice(){
 const [price,move]=useState(v.cap)
 const {left,relative,loading}=fullCoverage(price)
 const heading=relative>0?'가입 쪽 만족이 더 커요':relative<0?'미가입 쪽 만족이 더 커요':'가입해도 만족은 같아요'
 const cx=x(left),cy=y(utilityHeight(left))
 return <figure className="sn-risk" aria-label="제46회 기대효용 그래프 연습">
  <figcaption>보험료를 얼마까지 낼까요?</figcaption>
  <p>재산 50 → 사고 후 10<br/>사고 확률 20% · 손실 전액 보장</p>
  <div className="sn-risk-key"><b>가로 재산 · 세로 만족</b><br/><span>○ 전액 보장 때의 만족</span></div>
  <StudyGraphic viewBox="0 0 330 262" role="img" aria-label={'미가입 평균 재산 42의 기대효용 D와 확실한 재산 18의 만족은 같아요. 보험료 '+price+'일 때 남는 재산은 '+left+'이고 '+heading}>
   <path d="M36 19V221H318 M31 26l5 -8 5 8 M310 216l8 5 -8 5" stroke="#627089" fill="none" strokeWidth="2"/>
   <path d={'M60 221V208 L300 36 V221 M252 221V'+y(utilityHeight(v.mean))+' M108 221V'+D} stroke="#697894" strokeDasharray="4 5" strokeWidth="1.8" fill="none"/>
   <path d="M60 208L300 36" stroke={blue} strokeWidth="2.5"/>
   <path d={path} stroke={lineColor} strokeLinecap="round" fill="none" strokeWidth="4.5"/>
   <path d={'M252 '+D+'H108V221'} stroke={focusColor} strokeWidth="2.5" strokeDasharray="6 4" fill="none"/>
   <path d={'M119 '+(D-6)+'l-10 6 10 6 M102 211l6 9 6-9'} fill="none" stroke={focusColor} strokeWidth="2.5"/>
   <g stroke="#fff" strokeWidth="2">
    {[10,42,50].map(w=><circle key={w} cx={x(w)} cy={y(utilityHeight(w))} r="5" fill={lineColor}/>)}
    <circle cx={252} cy={D} r="6.5" fill={blue}/>
    <circle cx={108} cy={D} r="6.5" fill={focusColor}/>
   </g>
   <g fontSize={20} fontWeight={800} textAnchor="middle" fill="#20334d" stroke="#fff" strokeWidth="4" paintOrder="stroke">
    <text x={45} y={196}>E</text><text x={305} y={25}>B</text>
    <text x={239} y={28} fill={lineColor}>C</text>
    <text x={268} y={D+10} fill={blue}>D</text>
    <text x={250} y={209} fill={blue}>A</text>
    {[10,18,42,50].map(w=><text key={w} x={x(w)} y={247} fill={w===18?focusColor:w===42?blue:'#233751'}>{w}</text>)}
   </g>
   <path d={'M'+cx+' '+(cy+10)+'V221'} stroke="#5521aa" strokeOpacity=".75" strokeWidth="3" fill="none"/>
   <circle cx={cx} cy={cy} r="10" stroke="white" strokeWidth="6" fill="none"/>
   <circle cx={cx} cy={cy} r="10" stroke="#5521aa" strokeWidth="3.5" fill="none"/>
  </StudyGraphic>
  <div className="sn-small">미가입 만족 D에서 왼쪽 곡선까지 가서 아래로 읽으면 18이에요.</div>
  <div className="sn-risk-controls">
   <label>보험료 <strong>{price}</strong> · 직접 조절
    <input type="range" min={v.fair} max={40} step={1} value={price} aria-label="전액 보장 보험료" aria-valuetext={'보험료 '+price+', 남는 재산 '+left} onChange={e=>move(Number(e.currentTarget.value))}/>
   </label>
   <div role="group" aria-label="보험료 비교" className="sn-risk-presets">
    {[v.fair,28,v.cap].map(val=><button key={val} type="button" aria-pressed={price===val} onClick={()=>move(val)}>{val}</button>)}
   </div>
   <div className="sn-risk-take" aria-live="polite" aria-atomic="true">
    <b>{heading}</b>
    <p>남는 재산　50 − {price} = {left}</p>
    <p>{price===v.fair?'평균손실만 낸 경우예요. 곡선 위 C가 미가입 D보다 높아요.':price===28?'평균손실 8에 2.5배인 20을 더 내도 22가 남아요. 기준 18보다 커요.':relative===0?'추가로 낼 수 있는 돈은 32 − 8 = 24예요. 이것이 리스크 프리미엄이에요.':'추가 부담은 '+price+' − 8 = '+loading+'이에요. '+(relative>0?'한도 24보다 작아요.':'한도 24를 넘었어요.')}</p>
   </div>
  </div>
  <details className="sn-source">
    <summary>42, 8, 24, 32는 어떻게 나왔나요?</summary>
    <ol className="sn-risk-steps">
     <li><b>평균 재산 A는 42</b>열 번 중 여덟 번은 50, 두 번은 10이 남는다고 생각해요. (50 × 8 + 10 × 2) ÷ 10 = 42예요.</li>
     <li><b>평균손실은 8</b>처음 50에서 평균 42를 빼요. 이것이 손해만 반영한 공정 보험료예요.</li>
     <li><b>추가로 낼 의향은 24</b>위험을 없애 준다면 평균 42 대신 확실한 18까지 괜찮아요. 42 − 18 = 24예요.</li>
     <li><b>최대 총보험료는 32</b>평균손실 8과 추가 24를 더해요. 처음 50에서 18을 빼도 같아요.</li>
    </ol>
    <div className="sn-small">이 곡선은 제46회 손해사정이론 19번에서 준 재산과 만족의 관계를 다시 그린 개념도예요. 보라색 원은 가입했을 때의 만족이에요.</div>
  </details>
 </figure>
}
