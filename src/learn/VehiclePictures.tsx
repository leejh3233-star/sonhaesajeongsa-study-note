import {ReadButton} from './Voice'
import {StudyGraphic} from './StudyGraphic'
import {useState} from 'react'
import {marketLoss,turnShare} from './vehicleCases'
import {digits,readWon,won} from '../lib/money'
import citations from './citations.json'
import './casePictures.css'

function Links({codes}:{codes:(keyof typeof citations)[]}){
 return <details className="sn-source">
  <summary>그림의 근거 보기</summary>
  {codes.map(k=><a key={k} href={citations[k][1]} target="_blank" rel="noopener noreferrer">{citations[k][0]} ↗</a>)}
 </details>
}
function Car({x,y,kind}:{x:number;y:number;kind:'A'|'B'}){
 const tone=kind==='A'?'#0761ca':'#d64f10'
 return <g transform={'translate('+x+' '+y+')'} strokeLinejoin="round">
  <rect x="-22" y="-37" width="44" height="74" rx="12" fill={tone} stroke="white" strokeWidth="2.5"/>
  <path d="M-22 -13h-5v-4h5M22 -13h5v-4h-5" stroke={tone} strokeWidth="3"/>
  <path d="M-17 -22 Q0 -27 17 -22 L14 -12 Q0 -16 -14 -12Z M-15 17H15L17 24Q0 29 -17 24Z" fill="#102d47"/>
  <path d="M-16 -30h7 M9 -30h7" stroke="#fff8b1" strokeWidth="4" strokeLinecap="round"/>
  <path d="M-15 31h6M9 31h6" stroke="#5d1510" strokeWidth="4" strokeLinecap="round"/>
  <text textAnchor="middle" y="10" fill="white" fontSize="24" fontWeight="900">{kind}</text>
 </g>
}
export function TurnPicture({shared=true}:{shared?:boolean}){
 const [both,toggle]=useState(shared)
 const [extra,change]=useState<0|10|20>(0)
 const {chart,initial,a,b}=turnShare(both,extra)
 const lane=both?'직진·좌회전 겸용':'좌회전 표시'
 return <figure className="sn-vis" aria-label="직진차와 좌회전차의 기본 과실 비교">
  <figcaption>차로 화살표 하나가 달라지면?</figcaption>
  <p className="sn-short">직진·좌회전 동시 신호예요. 흰 화살표와 두 차의 진행선을 비교해 보세요.</p>
  <div role="group" aria-label="A의 노면표시" className="sn-switch">
   {[true,false].map(t=><button key={String(t)} type="button" aria-pressed={both===t} onClick={()=>{toggle(t);change(0)}}>{t?'A 겸용 차로':'A 좌회전 표시'}</button>)}
  </div>
  <StudyGraphic viewBox="0 0 326 301" role="img" aria-label={'왼쪽 '+lane+' 차로의 A는 위로 직진하고, 오른쪽 직진 차로의 B가 왼쪽으로 돌아 A의 길을 가로질러요.'}>
   <rect width="326" height="301" rx="15" fill="#dae7db"/>
   <g fill="#fff5df"><rect x="8" y="8" width="56" height="33" rx="8"/><rect x="263" y="8" width="55" height="33" rx="8"/><rect x="8" y="175" width="57" height="116" rx="9"/><rect x="262" y="175" width="56" height="116" rx="9"/></g>
   <path fill="#475466" stroke="white" strokeWidth="3" d="M78 -5H248V31Q248 54 272 54H332V161H272Q248 161 248 181V308H78V181Q78 161 54 161H-5V54H54Q78 54 78 31Z"/>
   <path d="M163 0V42 M163 177V301 M0 107H71 M263 107H326" stroke="#d3dae0" strokeWidth="2" strokeDasharray="10 8"/>
   <path d="M82 163H244" stroke="white" strokeWidth="4"/>
   <rect x="84" y="169" width="72" height="45" rx="10" stroke="#ffe484" fill="#1d2e45" strokeWidth="2" strokeDasharray="5 3"/>
   <g strokeWidth="5" stroke="white" fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d="M122 207V198Q122 187 110 187H99 M106 180L99 187L106 194 M205 207V177 M196 186L205 177L214 186"/>
    {both&&<path d="M122 205V177M114 185L122 177L130 185"/>}
   </g>
   <Car x={121} y={257} kind="A"/><Car x={205} y={257} kind="B"/>
   <g fill="none" strokeLinejoin="round" strokeLinecap="round">
    <path d="M121 151V16M108 31L121 16L134 31" stroke="#81cdff" strokeWidth="7"/>
    <path d="M205 151Q205 82 140 82H15M31 70L15 82L31 94" stroke="#ff9855" strokeWidth="7"/>
    <path d="M205 151Q205 82 140 82H35" stroke="#612e08" strokeWidth="2" strokeDasharray="5 6"/>
   </g>
   <circle cx="121" cy="82" r="16" fill="#ffefbb" stroke="#fff" strokeWidth="2"/>
   <path d="M114 75L128 89 M114 89L128 75" stroke="#982d0b" strokeWidth="5" strokeLinecap="round"/>
  </StudyGraphic>
  <div className="sn-signal" aria-live="polite">
   <div><b>A 직진</b><span>{both?'표시대로 진행':'좌회전 표시와 달라요'}</span></div>
   <div><b>B 좌회전</b><span>직진 차로에서 A의 길을 가로질러요.</span></div>
   <b>{chart} · 기본 A {initial}%, B {100-initial}%</b>
   <p>{both?'A는 오른쪽 차가 앞을 가로지를 거라고 예상하기 어려워요.':'둘 다 표시와 다르게 갔어요. 안쪽 차로를 가로질러 돈 B 쪽에 더 큰 책임을 둬요.'}</p>
  </div>
  <details className="sn-source">
   <summary>별도 과실이 A에만 더 있다면?</summary>
   <div role="group" className="sn-switch" aria-label="A 과실 가산 예시">
    {([0,10,20] as const).map((n,i)=><button type="button" aria-pressed={extra===n} key={n} onClick={()=>change(n)}>{['기본','현저','중대'][i]}</button>)}
   </div>
   <div aria-live="polite">
    <p>{extra?'A에 '+extra+'%포인트를 더하고 B에서 같은 만큼 빼요.':'기본 과실에서 시작해요.'}</p>
    <div className="sn-share" aria-hidden="true"><span style={{width:a+'%'}}/></div>
    <b>A {a}%　＋　B {b}%　＝　100%</b>
   </div>
   <p>같은 사유를 두 번 더하지 않아요. 현저한 과실과 중대한 과실 중 해당하는 하나만 적용한 연습이에요.</p>
  </details>
  <div className="sn-small">B의 좌회전이 분명한 경우예요. 단순 진로 변경은 제외해요. 차11-3은 신호가 없는 경우를 기본으로 이 동시 신호에도 준용해요. 실제 과실은 구체적 상황과 증거에 따라 달라져요.</div>
  <Links codes={['ck112','ck113']}/>
 </figure>
}

// 과실상계나 별도 민사상 손해액을 계산하기 전의 약관 인정기준액만 비교한다.
export function PricePicture({paper=false}:{paper?:boolean}){
 const value=paper?30000000:20000000
 const typical=paper?7000000:5000000
 const [repair,setCost]=useState(paper?typical:value/5)
 const [age,setAge]=useState<number|null>(paper?null:18)
 // 제42회는 1년 6일로 1년 초과~2년 이하 구간. 슬라이더는 월 단위 가상 사례다.
 const months=age??13
 const ageLabel=age===null?'1년 6일':age+'개월'
 const [early,setEdition]=useState(false)
 const {ageOK,costOK,rate,amount,threshold,limit}=marketLoss(value,repair,months,early)
 const boxX=16+repair/value*290
 const pct=Number((repair/value*100).toFixed(2))
 const alt=readWon(value)+'의 다섯 칸 중 한 칸은 '+readWon(threshold)+'이에요. 수리비 '+readWon(repair)+'의 막대는 '+(costOK?'한 칸을 넘어요.':'한 칸을 넘지 않아요.')
 return <figure className="sn-vis" aria-label="시세하락손해 계산 연습">
  <figcaption>수리비가 차값의 20%를 넘나요?</figcaption>
  <p>사고 직전 차값은 <b>{won(value)}</b>이에요. 다섯 칸으로 똑같이 나누면 한 칸이 20%예요.</p>
  <div className="sn-cost">
   <label>수리비를 움직여 보세요
    <input type="range" min={value/10} max={value*.4} step={100000} value={repair} aria-label="대물 수리비" aria-valuetext={won(repair)} onChange={e=>setCost(Number(e.currentTarget.value))}/>
   </label>
   <div className="sn-switch" role="group" aria-label="수리비 예시">
    {[threshold,typical].map(n=><button type="button" key={n} aria-pressed={n===repair} onClick={()=>setCost(n)}>{readWon(n)}</button>)}
   </div>
   <StudyGraphic viewBox="0 0 322 113" role="img" aria-label={alt}>
    <g fill="#12304e" fontSize="19" fontWeight="760"><text x="17" y="25">20%</text><text x="302" y="25" textAnchor="end">차값 전체</text></g>
    {[0,1,2,3,4].map(i=><rect key={i} x={16+i*58} width={55} y="35" height={24} rx="5" fill={i?'#bbcce3':'#d7a246'}/>)}
    <rect x="16" y="73" width="287" height="19" rx="6" fill="#e1e9f5"/>
    <rect x="16" y="73" width={boxX-16} height="19" rx="6" fill={costOK?'#047258':'#a03713'}/>
    <path d="M74 26V101" stroke="#1d395b" strokeWidth="2.6" strokeDasharray="5 3"/>
    <path d={'M'+boxX+' 94l-8 12h16Z'} fill="#1d395b"/>
    <text x="303" y="90" textAnchor="end" fill="#17324f" fontSize="19" fontWeight="800">수리비 {pct}%</text>
   </StudyGraphic>
   <div aria-live="polite" aria-atomic="true">
    <b>수리비 {won(repair)}</b>
    <p>{repair===threshold?'정확히 20%예요. ‘초과’에는 같은 값이 들어가지 않아요.':(costOK?'한 칸보다 '+won(repair-threshold)+' 더 커요.':'한 칸보다 '+won(threshold-repair)+' 적어요.')}</p>
   </div>
  </div>
  <label>출고 후 경과 기간 <b>{ageLabel}</b>
   <input type="range" min={1} max={61} value={months} aria-valuetext={'출고 후 '+ageLabel} onChange={e=>setAge(Number(e.currentTarget.value))}/>
  </label>
  <div className="sn-switch" role="group" aria-label="차령 예시">
    {paper&&<button type="button" aria-pressed={age===null} onClick={()=>setAge(null)}>1년 6일</button>}
    {[12,18,36,61].map(n=><button type="button" key={n} aria-pressed={n===months} onClick={()=>setAge(n)}>{n}개월</button>)}
  </div>
  <div className="sn-switch" role="group" aria-label="약관 지급기준 선택">
   <button type="button" aria-pressed={!early} onClick={()=>setEdition(false)}>개정 후</button>
   <button type="button" aria-pressed={early} onClick={()=>setEdition(true)}>개정 전</button>
  </div>
  <div className="sn-small">{early?'2019년 5월 개정 전 약관 예시':'2019년 5월 1일부터 가입·갱신한 계약 기준'}</div>
  <div className="sn-signal" aria-live="polite" aria-atomic="true">
   <p><b>{ageOK?'✓':'×'} 차령</b>　{limit}개월 이하 {ageOK?'충족':'미충족'}</p>
   <p><b>{costOK?'✓':'×'} 수리비</b>　{won(threshold)} 초과 {costOK?'충족':'미충족'}</p>
   {amount>0?<><p>수리비 전액에 {rate}%를 곱해요.</p>
    <p>{won(repair)} × {rate} ÷ 100</p></>:<p>{!ageOK?'출고한 지 너무 오래됐어요.':'수리비가 기준을 넘어야 해요.'}</p>}
   <b>약관 기준액 {won(amount)}</b>
  </div>
  <details className="sn-source"><summary>두 번 나온 %를 구분해요</summary>
   <p>첫 번째 20%는 대상인지 따지는 기준이에요. {digits(value)} ÷ 5 = {digits(threshold)}이에요. 이 금액을 수리비에서 빼지 않아요.</p>
   <p>두 번째 비율은 지급액을 정해요. 출고 1년 이하는 수리비의 {early?15:20}%, 1년 초과 2년 이하는 {early?10:15}%예요.{!early&&' 2년 초과 5년 이하는 10%예요.'}</p>
  </details>
  <div className="sn-small">{paper?'제42회 2번과 같은 금액의 연습이에요. 출고일인 2018년 5월 8일부터 사고일인 2019년 5월 14일까지는 1년 6일이에요. ':''}대물배상의 시세하락손해만 계산해요. 과실·한도 적용 전이고 별도로 입증할 민사상 손해와 구분해요.</div>
  <ReadButton title="계산 결과 듣기" text={alt+' 출고 후 '+ageLabel+'. '+(early?'개정 전':'개정 후')+' 약관으로 계산해요. '+(!ageOK?'차령 요건을 벗어났어요.':!costOK?'차값의 20%를 초과해야 해요.':'수리비 전액에 '+rate+'%를 곱해요.')+' 약관 기준액은 '+won(amount)+'입니다.'}/>
  <Links codes={['gap18','aPrice19','aFall','p184813']}/>
 </figure>
}
