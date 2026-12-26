import {useLayoutEffect,useRef,useState} from 'react'
import {Choose} from './LabTools'
import {StudyGraphic} from './StudyGraphic'
import {SideCar} from './VehicleGlyph'
import {ReadButton,silence} from './Voice'
import {resumeCondition} from './conditionMarks'
import {useConditions} from './useConditions'
import './conditionRide.css'

type Frame='bus'|'taxi'|'coach'|'van'|'charger'|'battery'|'puddle'|'rain'|'hit'|'police'|'stain'|'wear'
type Card=readonly [Frame,string,string,number,string]
const fares:Card[]=[
 ['bus','시외버스 · 고속형','표에는 고속형이라고만 적혀 있어요. 이 운임은 과세될까요?',2,'운행 방식만 알 수 있어요. 세 종류 중 어느 차를 쓰는지 더 알아야 해요. 일반은 면세, 우등과 고급은 과세예요.'],
 ['bus','시외고속버스 · 일반','고속도로를 다니는 일반 등급 시외버스예요. 운임은요?',0,'고속도로를 달려도 일반 시외고속버스는 과세 목록에 없어요. 운임은 면세예요.'],
 ['bus','시외우등고속버스','시외우등고속버스에 탄 승객이 낸 운임은요?',1,'우등과 고급은 시행령이 과세한다고 정한 두 종류예요. 일반 등급의 답을 그대로 쓰면 틀려요.'],
 ['bus','시외고급고속버스','고급 등급 시외고속버스의 운임은요?',1,'우등뿐 아니라 시외고급고속버스를 쓰는 경우도 과세 목록에 있어요.'],
 ['coach','전세버스','동호회가 전세버스 업체와 계약해 함께 이동해요. 운송료는요?',1,'사업 종류를 보세요. 전세버스운송사업은 과세 대상이에요.'],
 ['coach','농어촌버스','농어촌버스 운송사업자가 받은 요금은요?',0,'농어촌버스 운송은 과세 목록에 없어요. 같은 버스라도 전세버스와 달라요.'],
 ['coach','마을버스','마을버스 승객이 낸 요금은요?',0,'마을버스 운송도 면세예요. 이 차의 수리 서비스까지 면세가 되는 것은 아니에요.'],
 ['taxi','법인택시','일반택시운송사업의 법인택시 운임은요?',1,'일반택시와 개인택시 운송 모두 과세 목록에 있어요. 회사인지 개인인지로 나누지 않아요.'],
 ['van','장의차량','장의차량을 쓰는 특수여객 운송료는요?',0,'특수자동차라는 말만으로 과세할 수 없어요. 시행령의 과세 목록에 이 운송사업은 없어요. 장의업자의 장의용역에도 별도 면세 규정이 있어요.']
]
const cover:Card[]=[
 ['charger','충전설비의 결함','규격에 맞는 충전기로 충전하다 설비 하자 때문에 구동용 배터리가 전기적으로 손상됐어요.',0,'충전 중에 정격 설비의 하자로 생긴 배터리의 전기적 손해는 이 특약의 보상 대상이에요.'],
 ['battery','줄어든 주행거리','오래 써서 배터리 성능이 떨어졌어요. 충전해도 예전만큼 멀리 가지 못해요.',1,'성능 저하는 제외해요. 충전기 결함으로 갑자기 손상된 경우와 달라요.'],
 ['puddle','고인 물','폭우로 물이 차올라 차가 잠기고 손상이 생겼어요.',0,'고인 물이나 넘쳐흐른 물 등에 차가 빠지거나 잠긴 경우는 약관상 침수에 들어가요.'],
 ['rain','열어 둔 창','선루프를 열어 둔 채 비를 맞았어요. 차는 물에 잠기지 않았고 그 틈으로 빗물만 들어왔어요.',1,'이 특약은 그렇게 빗물이 들어온 손해를 침수로 보지 않아요. 물이 들어온 경로가 달라요.'],
 ['hit','다른 차와 접촉','주차 중인 내 차의 타이어만 다른 자동차와 접촉해 찢어졌어요. 상대 차 번호와 운전자가 확인됐어요.',0,'주정차 중 타이어만의 손해는 원칙적으로 제외하지만 다른 자동차가 부딪치거나 닿아 생긴 손해는 보상해요.'],
 ['wear','닳은 타이어','주차했다가 살펴보니 오래 써서 타이어 무늬가 닳아 있었어요.',1,'시간이 지나면서 자연스럽게 닳은 손상은 제외해요. 발견한 때보다 원인이 중요해요.'],
 ['police','가해자 확인','주차 중 낯선 사람이 타이어만 찢었어요. 경찰을 통해 가해자의 신원을 확인했어요.',0,'가해자가 확정된 사고예요. 이 예외에서 기명피보험자와 그 부모·배우자·자녀는 가해자에 포함되지 않아요.'],
 ['stain','진흙만 묻은 경우','주차 중 타이어에 진흙만 묻고 모양은 변하지 않았어요.',1,'물리적 변형 없이 단순히 더러워진 것은 제외해요. 주정차 중 타이어만의 손해라도 화재나 산사태로 손상된 경우 등은 구별해요.']
]
const ink='#182f51',pine='#027564',sun='#ffd370',pale='#c9e7fa',red='#c43516'
function Bus({city=false}:{city?:boolean}){
 return <g stroke={ink} strokeWidth="2.2">
  <path d="M36 69V25Q36 12 50 12H217Q235 12 243 27L253 52V75H36Z" fill={city?pine:'#3857bf'}/>
  <path d="M36 55H253V76H36Z" fill="#fdfaf5"/>
  {[45,81,117,153].map(x=><g key={x}>
   <rect x={x} y="21" width="32" height="26" rx="4" fill={pale}/>
   <path d={'M'+(x+5)+' 38l11-12m-5 16 9-10'} stroke="white"/>
  </g>)}
  <rect x="191" y="21" width="22" height="53" rx="3" fill={pale}/>
  <path d="M221 21H233L245 46H221Z" fill={pale}/>
  <path d="M38 59H187M216 59H251" stroke={city?'#f2a42e':'#e54437'} strokeWidth="4"/>
  <path d="M239 68h12" stroke={sun} strokeWidth="6"/>
  {[73,226].map(x=><g key={x}><circle cx={x} cy="74" r="14" fill={ink}/><circle cx={x} cy="74" r="8" fill="#dde8f3"/><circle cx={x} cy="74" r="3" fill={ink}/></g>)}
 </g>
}
function Wheel({kind}:{kind:Frame}){
 return <g transform="translate(136 51)" stroke={ink} strokeWidth={3}>
  <circle r="41" fill={ink}/>
  <circle r="26" fill={pale}/>
  {Array.from({length:6},(_,i)=><path key={i} d="M-6 -9 0 -20 6 -9Z" fill={ink} transform={'rotate('+i*60+')'}/>)}
  <circle r="7" fill="#fff"/>
  {kind!=='wear'&&Array.from({length:20},(_,i)=><path key={i} d="M-4 -35 4 -39" stroke="#97a8c1" transform={'rotate('+i*18+')'}/>)}
  {kind==='stain'&&<g fill="#936432" stroke="none"><path d="M-45 18Q-21 8-10 17T27 11Q37 39 22 39H-21Z"/><circle cx="-27" cy="1" r="7"/><circle cx="42" cy="9" r="5"/></g>}
  {(kind==='hit'||kind==='police')&&<path d="M22 -34 16 -20 34 -16 30 -4 46 -6" stroke="#ff7258" strokeWidth="7" fill="none"/>}
  {kind==='hit'&&<g transform="translate(178 -7) scale(-1 1)"><SideCar scale={.84} body={pine}/></g>}
  {kind==='police'&&<path d="M62 -27 84 -34 106 -27V-7Q105 12 84 21Q64 12 62 -7Z" fill="#5575d9"/>}
  {kind==='police'&&<path d="m72 -9 8 9 15-18" fill="none" stroke="white" strokeWidth="5"/>}
 </g>
}
function Scene({card}:{card:Card}){
 const [f,title,given]=card
 return <StudyGraphic viewBox="0 0 320 108" role="img" aria-label={title+'. '+given}>
  <rect x="3" y="4" width="314" height="100" rx="14" fill="#eef5ff"/>
  <path d="M18 91H302" stroke="#a3b6d0" strokeWidth="3"/>
  {f==='bus'||f==='coach'?<Bus city={f==='coach'}/>:f==='taxi'||f==='van'?<>
   <SideCar x={57} y={9} scale={1.2} body={f==='taxi'?sun:'#43648b'}/>
   {f==='van'&&<path d="M66 50V20Q66 14 72 14H121V49Z" stroke={ink} strokeWidth={3} fill="#43648b"/>}
   {f==='taxi'&&<rect x="124" y="6" width="30" height="11" rx="3" fill="#fff" stroke={ink} strokeWidth="2"/>}
  </>:f==='charger'||f==='battery'?<>
   <SideCar x={35} y={18} body={pine}/>
   <rect x="212" y="20" width="69" height="68" rx="7" fill="#fff" stroke={ink} strokeWidth="3"/>
   <path d="M215 55Q183 36 174 60" stroke={ink} strokeWidth={5} fill="none"/>
   <path d="m250 27-16 28h12l-5 22 20-30h-12Z" fill={f==='charger'?red:pine}/>
   {f==='charger'&&<path d="M202 26l5-14M193 31l-13-6M211 19l8-11" stroke={red} strokeWidth="4"/>}
   <rect x="92" y="63" width="45" height="16" rx="3" fill="#fff" stroke={ink} strokeWidth="2"/>
   <rect x="95" y="66" width={f==='charger'?37:11} height="10" fill={f==='charger'?pine:red}/>
  </>:f==='rain'||f==='puddle'?<>
   {Array.from({length:13},(_,i)=><path key={i} d={'M'+(45+i*20)+' 11l-6 13'} stroke="#2f70bb" strokeWidth={3}/>)}
   <SideCar x={80} y={21}/>
   {f==='puddle'?<path d="M19 60q16 -10 32 0t32 0t32 0t32 0t32 0t32 0t32 0t32 0v32H19Z" fill="#248dd4" fillOpacity=".7"/>:
    <><path d="M138 26h21" stroke="#eef5ff" strokeWidth="6"/><path d="M149 9v34m-8-9 8 10 8-10" stroke={red} strokeWidth={4} fill="none"/></>}
  </>:<Wheel kind={f}/>}
 </StudyGraphic>
}

const fareSources=[
 ['부가가치세법 제26조','https://www.law.go.kr/법령/부가가치세법/제26조'],
 ['시행령 제35·37조','https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20260401&lsiSeq=283641'],
 ['여객자동차 운수사업법 시행규칙 제8조 제8항','https://www.law.go.kr/LSW/lsInfoR.do?ancYnChk=0&chrClsCd=010202&efYd=20260407&lsiSeq=285433']
]
const sf='https://www.samsungfire.com/publication/pdf/20051_0_20260611_file1.pdf#page='
const autoSources=[['자기차량손해 제21·23조 · PDF 67~68쪽',sf+'67'],['차량단독사고 특약 · PDF 179~180쪽',sf+'179']]
export function ConditionRide({fare=false}:{fare?:boolean}){
 const rows=fare?fares:cover
 const {marks,done,again,note,retryIndex}=useConditions(fare?'V6':'V4')
 const [show,expand]=useState(retryIndex!==null)
 const [i,select]=useState(()=>retryIndex??resumeCondition(marks))
 const [answer,pick]=useState(-1)
 const head=useRef<HTMLDivElement>(null),result=useRef<HTMLDivElement>(null)
 const card=rows[i]
 const [,title,prompt,right,why]=card
 const revealed=answer>=0
 const options=fare?['면세','과세','정보 부족']:['보상 대상','보상 제외']
 const correct=right===answer
 const explanation=(correct?'맞아요. ':'틀렸어요. ')+options[right]+((fare&&right===2)||(!fare&&right===0)?'이에요.':'예요.')
 const intro=fare?'여객운송 요금의 부가세를 판단해요.':'자기차량손해와 차량단독사고 특약에 가입했어요. 다른 면책 사유는 없다고 해요.'
 const given=[intro,title,prompt,fare?'면세, 과세, 정보 부족 중 하나를 골라 보세요.':'보상 대상일까요?'].join(' ')
 function move(to:number){
  silence()
  pick(-1)
  select(to)
  requestAnimationFrame(()=>{
   head.current?.focus({preventScroll:true})
   head.current?.scrollIntoView({block:'start',behavior:'instant'})
  })
 }
 useLayoutEffect(()=>{
  const el=result.current
  if(!revealed||!el)return
  const r=el.getBoundingClientRect()
  if(r.top<126||r.bottom>innerHeight-106)el.scrollIntoView({block:r.height>innerHeight-250?'start':'center',behavior:'instant'})
 },[revealed,answer])
 return <details open={retryIndex===null?undefined:show} className="sn-ride" onToggle={e=>{
  if(e.target!==e.currentTarget)return
  const open=e.currentTarget.open
  expand(open)
  if(!open){silence();pick(-1);select(retryIndex??resumeCondition(marks))}
 }}>
  <summary>{fare?'운송 요금 · 과세와 면세':'내 차 손해 · 보상과 제외'} <small>맞힌 조건 {done} / {rows.length}{again?' · 다시 '+again:''}</small></summary>
  {show&&<div className="sn-ride-panel">
   <div ref={head} tabIndex={-1} className="sn-ride-card">
    <div className="sn-ride-top"><span>{fare?'운송 내역':'사고 기록'}</span><span>{i+1} / {rows.length}</span></div>
    <Scene card={card}/>
    <strong>{title}</strong>
    <p>{prompt}</p>
   </div>
   <div className="sn-small">{fare?'수리비와 구분해요. 승객이 내는 요금을 판단하세요.':intro+' 삼성화재 개인용 2026년 6월판 예시예요.'}</div>
   <Choose list={options} label={fare?'운송 요금의 부가세':'이 손해를 보상할까요?'} at={answer} set={n=>{pick(n);note(i,n===right)}}/>
   <div aria-live="polite" className="sn-ride-reply" ref={result}>
    {revealed&&<div data-correct={correct}>
     <b>{explanation}</b><p>{why}</p>
    </div>}
   </div>
   <ReadButton title={revealed?'기준 듣기':'사례 듣기'} text={revealed?[given,explanation,why].join(' '):given}/>
   {retryIndex===null&&<div className="sn-ride-nav">
    <button type="button" disabled={!i} onClick={()=>move(i-1)}>‹ 이전</button>
    <button type="button" onClick={()=>move((i+1)%rows.length)}>{i===rows.length-1?'처음으로':'다음 ›'}</button>
   </div>}
   {retryIndex===null&&again>0&&<button type="button" className="sn-ride-retry" onClick={()=>move(marks.indexOf('2'))}>틀린 조건 다시 풀기 · {again}개</button>}
   <details className="sn-source">
    <summary>판단 근거 보기</summary>
    {(fare?fareSources:autoSources).map(([label,url])=><a href={url} key={url} target="_blank" rel="noopener noreferrer">{label} ↗</a>)}
   </details>
  </div>}
 </details>
}
