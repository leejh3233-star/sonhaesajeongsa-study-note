import {useState} from 'react'
import {StudyGraphic} from './StudyGraphic'
import {Bars,Choose,Explain,type LabSet} from './LabTools'
import {Tag,Tip,Card,LessonDiagram,ink,blue,aqua,hot,grey,paper,ice,peach,steel,lime} from './LessonDiagram'
import {digits as n} from '../lib/money'

const key=(s:string)=>s.split(' ').map(id=>'재물-해상보험-'+id)
const usd=(x:number)=>n(x)+'달러'
function Ship({x,y,color=blue,flip=false}:{x:number;y:number;color?:string;flip?:boolean}){
 return <g transform={'translate('+x+' '+y+') scale('+(flip?-1:1)+' 1)'} stroke={ink} strokeWidth={2}>
  <path d="M-39 0v-25h20v25M-28 -25v-12h10" fill={paper}/>
  <path d="M-36 -16h15" stroke={blue} strokeWidth={5}/>
  {[-16,5,26].map((x,i)=><rect key={x} x={x} y="-15" width={18} height={16} rx="2" fill={i===1?peach:lime}/>)}
  <path d="M-50 -2H23L30 -9H56L40 16H-43Z" fill={color}/>
  <path d="M-60 16h120" stroke={blue} strokeWidth={3}/>
 </g>
}
function Crane(){
 return <g stroke={ink} fill="none" strokeWidth={3} strokeLinejoin="round">
  <path d="M163 126V35L203 17H287L160 49L189 126M173 126L167 69L178 65M276 22V47" fill={ice}/>
  <rect x="150" y="45" width="29" height="22" fill={peach}/>
  <path d="M275 46l-18 13h36z"/><rect x="254" y="59" width="42" height="23" rx="2" fill={peach}/>
 </g>
}
function Transit(){
 return <LessonDiagram caption="보관 중이던 상자를 차에 싣기 위해 움직였어요. 1982년판과 2009년판을 차례로 살펴보세요." height={216} rows={[
   ['자리만 바꿈','단순한 보관 중 이동','짐은 창고 안에서 자리를 바꿨어요.','약정 운송을 시작하려는 움직임이 아니므로 이 사유만으로는 두 판본 모두 개시하지 않아요.'],
   ['바로 싣기','2009년판은 개시','출발 창고 안에서 운송차량에 바로 실으려고 처음 움직여요.','차에 바로 싣기 위한 최초 이동이에요. 1982년판의 창고를 떠나는 시점은 아직이에요.'],
   ['창고 출발','두 판본 모두 개시','상자가 출발 창고를 떠나요.','이때 1982년판도 운송을 위해 창고를 떠나는 조건에 해당해요. 통상 운송과 다른 제한은 따로 확인해요.']
 ]} draw={i=><>
   <path d="M14 128V53L90 15L166 53V128Z" fill={ice}/>
   <path d="M5 56L90 15L175 56M98 128V62H152V128" stroke={blue} strokeWidth="4"/>
   <path d="M14 129h294"/>
   <g fill={aqua}><rect x="182" y="77" width={78} height={37} rx="3"/><path d="M260 87h24l19 17v10h-43Z" fill={lime}/><circle cx="203" cy="120" r="9" fill={ink}/><circle cx="281" cy="120" r="9" fill={ink}/></g>
   <g transform={'translate('+[36,107,200][i]+' '+(i===2?39:86)+')'}><rect width="36" height="36" rx="4" fill={peach} stroke={hot}/><path d="M18 1v34M2 11h32" stroke={hot}/></g>
   <Tag x={78} y={164} fill={ink}>1982년판</Tag><Tag x={242} y={164}>2009년판</Tag>
   <Tag x={78} y={194} fill={i===2?aqua:grey}>{i===2?'시작':'시작 전'}</Tag><Tag x={242} y={194} fill={i?aqua:grey}>{i?'시작':'시작 전'}</Tag>
 </>}/>
}

function CargoRisk(){
 return <LessonDiagram caption="1982년 적하약관 B와 C에서 이 사고 자체가 목록에 있는지 골라 보세요." height={218} rows={[
  ['강물 유입','B에만 있는 항목','강물이 화물창 안에 들어왔어요.','B는 화물창 안으로 들어온 강물 때문에 생긴 물적 손해를 열거해요. C에서는 그 자체가 목록에 없어요. 좌초 등 다른 담보사고가 있었는지는 따로 봐요.'],
  ['화재','B와 C 둘 다 열거','배에 실린 짐에 불이 붙었어요.','화재·폭발은 두 조건의 공통 항목이에요. 손해와 합리적으로 연결되는지, 다른 면책은 없는지 확인해요.'],
  ['하역 중 추락','한 포장 전체 손실은 B','내리는 도중 한 포장이 떨어져 전부 없어졌어요.','본선·부선에 싣거나 내리다 떨어뜨린 한 포장의 전손을 B가 열거해요. 일부가 찌그러진 것과 구분해요.'],
  ['비만 맞음','빗물 자체는 둘 다 없음','사고 없이 비만 맞아 젖었어요.','바닷물·호숫물·강물과 비를 혼동하지 않아요. 다른 보장 원인이나 추가 특약이 없다면 이 항목만으로 보상하지 않아요.']
 ]} draw={i=><>
  <path d="M0 124Q25 109 50 124T100 124T150 124T200 124T250 124T300 124H320V144H0Z" fill={ice} stroke={blue}/>
  <path d="M151 126h169v19H151Z" fill={steel}/>
  <Ship x={81} y={108}/><Crane/>
  {i===0&&<><path d="M15 117q24-56 65-22" stroke={blue} strokeWidth="7"/><Tip x={84} y={98} deg={32} color={blue}/></>}
  {i===1&&<path d="M81 89Q58 84 78 52L84 68Q100 53 93 30Q133 73 104 89Z" fill="#ffb446" stroke={hot} strokeWidth="3"/>}
  {i===2&&<><path d="M128 36v43" stroke={hot} strokeDasharray="5 4"/><Tip x={128} y={86} deg={90} color={hot}/><rect x="111" y="93" width="27" height="27" fill={peach} stroke={hot} transform="rotate(21 124 106)"/></>}
  {i===3&&[0,1,2,3,4,5].map(v=><path key={v} d={'M'+(34+v*19)+' 24l-9 20m9 7l-9 20'} stroke={blue} strokeWidth={4}/>)}
  <Card x={80} y={180} w={144} text={i!==3?'B  있음':'B  없음'} fill={i!==3?lime:steel} color={i!==3?aqua:ink}/>
  <Card x={240} y={180} w={144} text={i===1?'C  있음':'C  없음'} fill={i===1?lime:steel} color={i===1?aqua:ink}/>
 </>}/>
}

function DryGoods(){
 const [at,set]=useState(0)
 const water=[0,36,45][at],dry=900-water,missing=900-dry
 const title='물 뺀 부족량 '+missing+'kg'
 const detail='도착한 900kg에서 물 '+water+'kg을 빼면 '+dry+'kg이에요. 선적 때 건조 성분 900kg과 비교해요.'
 return <>
  <figcaption>출발은 1,000kg에 수분 10%, 도착은 900kg이에요. 도착 수분율을 바꿔 보세요.</figcaption>
  <Choose label="도착 수분" list={['0%','4%','5%']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 205" role="img" aria-label={detail}>
   {[[900,100],[dry,water]].map(([g,w],i)=><g key={i} transform={'translate(12 '+(i*78)+')'}>
    <Tag x={147} y={25}>{i?'도착':'출발'} · 물 {w}kg</Tag>
    <rect y={35} width="296" height="36" fill={steel} rx="6"/>
    <rect y={35} width={g*.296} height="36" fill={aqua} rx="5"/>
    <rect y={35} x={g*.296} width={w*.296} height="36" fill={blue}/>
    <Tag x={128} y={60} fill={paper}>곡물 {g}kg</Tag>
   </g>)}
   <Tag x={160} y={185} size={17}>초록은 건조 성분 · 파랑은 물</Tag>
  </StudyGraphic>
  <Explain title={title} lead={'출발 1,000kg 중 물 100kg. 도착은 900kg에 수분 '+[0,4,5][at]+'%.'} result={detail+(missing?' 부족률은 '+missing+' ÷ 900 = '+(missing/9)+'%예요. 보장 여부는 별도로 확인해요.':' 줄어든 100kg은 모두 물이에요.')}/>
 </>
}

function Minimum(){
 const [at,set]=useState(0)
 const loss=at+2
 return <>
  <figcaption>보험금액 100달러예요. 최저비율 3%와 항상 빼는 3달러를 비교해요.</figcaption>
  <Choose label="보장되는 일반 분손" list={['손해 2달러','손해 3달러','손해 4달러','손해 5달러']} at={at} set={set}/>
  <Bars unit="달러" max={5} values={[['손해',loss],['WA 3%',loss<3?0:loss,aqua],['3달러 공제',Math.max(loss-3,0),hot]]}/>
  <Explain lead={'일반 분손 '+usd(loss)+'이고 다른 예외는 없어요.'} title={'최저비율 지급 '+usd(loss<3?0:loss)}
   result={(loss<3?'3%에 못 미쳐 WA에서 지급액은 없어요.':'3%에 닿거나 넘어서 WA에서는 '+usd(loss)+' 전액을 계산해요.')+' 반면 3달러를 빼기로 한 공제 방식은 '+usd(Math.max(loss-3,0))+'만 남아요.'}/>
 </>
}

function WarRisk(){
 return <LessonDiagram caption="기본 해상 구간에서 전쟁위험의 시작과 끝을 짐 한 상자씩 따라가세요." height={179} rows={[
  ['육상 이동','외항선 선적 전','트럭에 실은 상자가 항구로 향해요.','일반 적하보험이 시작된 때와 전쟁위험이 시작되는 때는 달라요. 여기서는 전쟁약관의 기본 해상 구간만 봐요.'],
  ['외항선 선적','이 상자는 보장 시작','갑판에 상자 하나가 실렸어요.','외항선에 실린 부분부터 시작해요. 아직 육상에 있는 상자는 기다려요.'],
  ['3일째 양하','이 상자는 3일째 종료','도착 후 3일째 이 상자를 내렸어요.','기본 구간에서는 양하와 최종항 도착일 자정부터 15일의 만료 중 먼저 오는 때예요. 양하 뒤에 15일을 덧붙이지 않아요.'],
  ['20일째 양하','기본 구간은 그 전에 종료','도착 후 20일째까지 선상에 보관해요.','다른 합의나 연장 사유가 없으면 도착일 자정부터 15일이 찬 때 이미 끝나요. 별도 수상 구간 조건은 따로 확인해요.']
 ]} draw={i=><>
   <path d="M4 120h80V91H4zM237 120h79V91h-79Z" fill={steel}/>
   <Ship x={160} y={104}/>
   {[43,160,275].map((x,j)=><g key={j}>
    <Tag x={x} y={28}>{['육상','외항선','양하'][j]}</Tag>
    {(i===0?0:i===2?2:1)===j&&<rect x={x-19} y={47} width={38} height={33} rx={3} stroke={i===1?aqua:hot} fill={i===1?lime:peach}/>}
   </g>)}
   <path d="M78 61H110M210 61h32" stroke={ink}/><Tip x={111} y={61}/><Tip x={241} y={61}/>
   <Tag x={160} y={160} fill={i===1?aqua:hot}>{['시작 전','전쟁위험 보장 구간','3일째 먼저 종료','15일 만료가 먼저'][i]}</Tag>
 </>}/>
}

function DryDock(){
 const [at,set]=useState(0)
 const days=[5,8,10][at],owner=8,shared=Math.min(days,owner),sole=days-shared,portion=(shared/2+sole)*1000
 return <>
  <figcaption>같은 날 시작해요. 선주 정비는 8일, 겹친 날의 사용료는 반씩 부담하고 하루에 1,000달러예요.</figcaption>
  <Choose label="사고 수리 일수" list={['5일','8일','10일']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 204" role="img" aria-label={'사고 수리 '+days+'일, 선주 정비 8일 중 '+shared+'일이 겹쳐요.'}>
   {[days,owner,shared].map((length,i)=><g key={i} transform={'translate(0 '+i*67+')'}>
     <Tag x={160} y={24}>{['사고 수리','선주 정비','함께 쓴 기간'][i]} {length}일</Tag>
     {Array.from({length:10},(_,j)=><g key={j}>
       <rect x={12+j*30} y={34} width="26" height="28" rx="4" fill={j<length?[blue,hot,aqua][i]:steel}/>
       <Tag x={25+j*30} y={55} size={16} fill={j<length?paper:ink}>{j+1}</Tag>
     </g>)}
   </g>)}
  </StudyGraphic>
  <Explain title={'사고 수리 쪽 '+usd(portion)} lead={'하루 1,000달러이고 총 '+Math.max(days,owner)+'일이에요.'}
    result={'겹친 '+shared+'일의 절반은 '+(shared/2)+'일분이에요. 사고 수리만 한 '+sole+'일을 더해서 '+(portion/1000)+'일분이에요. 이 예에서는 날짜별 사용료만 계산해요.'}/>
 </>
}

function Collision(){
 const [at,set]=useState(0)
 return <>
  <figcaption>‘가’ 선박의 손해는 100달러, ‘나’ 선박은 200달러예요. 쌍방과실에서 누가 누구에게 배상할까요?</figcaption>
  <Choose label="책임을 표시할 방향" list={['가의 과실 40%','나의 과실 60%','교차책임','단일책임']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 247" role="img" aria-label={['가에서 나로 80달러','나에서 가로 60달러','가에서 나로 80달러, 나에서 가로 60달러','가에서 나로 차액 20달러'][at]}>
   <Tag x={77} y={30}>가 · 40%</Tag><Tag x={243} y={30}>나 · 60%</Tag>
   <Ship x={77} y={77}/><Ship x={243} y={77} flip color={hot}/>
   <Tag x={77} y={122} fill={blue}>손해 100달러</Tag><Tag x={243} y={122} fill={hot}>손해 200달러</Tag>
   {at!==1&&<><path d="M36 171H283" stroke={blue} strokeWidth="5"/><Tip x={288} y={171} color={blue}/><Tag x={160} y={159} fill={blue}>가 → 나 {at===3?'20':'80'}달러</Tag></>}
   {(at===1||at===2)&&<><path d="M284 227H37" stroke={hot} strokeWidth="5"/><Tip x={32} deg={180} y={227} color={hot}/><Tag x={160} y={215} fill={hot}>나 → 가 60달러</Tag></>}
  </StudyGraphic>
  <Explain title={['가 선박이 줄 돈 80달러','나 선박이 줄 돈 60달러','양쪽 금액을 그대로','차액 20달러'][at]} lead="가 선박의 손해 100달러, 나 선박의 손해 200달러. 두 배의 물적 손해만 봐요."
   result={['상대인 나 선박의 손해 200달러에 가의 과실 40%를 곱해요.','상대인 가 선박의 손해 100달러에 나의 과실 60%를 곱해요.','교차책임은 각자 지급한 것으로 보고 80달러와 60달러에서 따로 출발해요.','단일책임 방식에서는 80달러에서 60달러를 빼요. 송금액만 보고 적용 약관까지 정하지 않아요.'][at]}/>
 </>
}

function IdleTime(){
 const [at,set]=useState(0),days=at?5:7
 return <>
  <figcaption>회항 2일과 손상수리 15일 중 수리 12일이 선주 정비와 겹쳐요. 면책 10일을 먼저 적용하는 해석이에요.</figcaption>
  <Choose label="선주 정비 필요" list={['급하지 않음','즉시 필요']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 184" role="img" aria-label={'17일 중 10일은 면책, 그 다음 4일은 '+(at?'절반 인정':'전부 인정')+', 마지막 3일은 전부 인정'}>
    <Tag x={160} y={31}>회항 2일 + 수리 15일</Tag>
    {Array.from({length:17},(_,i)=><g key={i} transform={'translate('+(8+i*18)+' 54)'}><rect width="16" height="56" fill={i<10?steel:blue} rx="3"/>
     {at>0&&i>=10&&i<14&&<rect width="16" height="28" fill={peach} rx="3"/>}
    </g>)}
    <Tag x={92} y={142} size={16}>면책 10일</Tag>
    <Tag x={221} y={142} size={16}>{at?'4일 ÷ 2':'4일'}</Tag>
    <Tag x={284} y={142} size={16}>3일</Tag>
    <Tag x={160} y={174} size={17} fill={blue}>파란 면적이 인정된 {days}일분</Tag>
  </StudyGraphic>
  <Explain title={'불가동손실 '+usd(days*20000)} lead="회항과 수리를 합쳐 17일. 일당 20,000달러예요."
   result={at?'회항도 공동이라고 가정해요. 공통 14일 중 면책 10일을 빼고 남은 4일의 절반인 2일에 단독 3일을 더해 5일분이에요.':'같이 한 정비가 급하지 않고 손상수리 기간을 늘리지 않아요. 17일에서 10일을 뺀 7일분이에요.'}/>
 </>
}

function Carrier(){
 const [at,set]=useState(0),count=[1,2,4][at],piece=count*666.67,kg=2000,limit=Math.max(piece,kg),damage=2300
 return <>
  <figcaption>1,000kg의 화물이 모두 손상됐고 인정 손해는 2,300SDR이에요. 증권에서 인정하는 포장 수를 바꿔 보세요.</figcaption>
  <Choose label="인정 포장 수" list={['한 단위','두 단위','네 단위']} at={at} set={set}/>
  <Bars unit=" SDR" max={2800} values={[['포장 기준',piece],['중량 기준',kg],['인정 손해',damage]]}/>
  <Explain title={'가능한 배상액 '+n(Math.min(damage,limit))+' SDR'} lead={'포장 '+count+'단위에 666.67을 곱하면 '+n(piece)+' SDR, 중량 기준은 1,000에 2를 곱해 2,000 SDR이에요.'}
   result={'큰 쪽인 '+n(limit)+' SDR이 한도예요. '+(damage<limit?'한도보다 손해가 작아 손해까지예요.':'인정 손해보다 한도가 작아 한도까지만 봐요.')+' 가액 신고나 제한 배제 사유가 없다는 가정이에요.'}/>
 </>
}

function Montreal(){
 const [at,set]=useState(0),[i,weight]=useState(1)
 const kg=[10,100,250][i],each=[15,19,22,26][at]
 const basis=['상법상 국내 구간','상법 일반 기준','조정 전 협약','조정 후 협약']
 return <>
  <figcaption>국내법과 협약, 운송 시점을 먼저 정한 뒤 해당 중량만 곱해요.</figcaption>
  <Choose label="적용 기준" list={['국내 구간','상법 일반','협약 종전','협약 조정 후']} at={at} set={set}/>
  <Choose label="손해가 난 화물" list={['10kg','100kg','250kg']} at={i} set={weight}/>
  <StudyGraphic viewBox="0 0 320 178" role="img" aria-label={basis[at]+'에서 '+kg+'kg 곱하기 '+each+' SDR'}>
   <Tag x={160} y={28}>{basis[at]}</Tag>
   <Card x={75} y={75} w={115} text={kg+'kg'} fill={ice} color={blue}/>
   <Tag x={160} y={84} size={27}>×</Tag>
   <Card x={245} y={75} w={115} text={each+' SDR'} fill={peach} color={hot}/>
   <path d="M75 100v18h170v-18M160 118v16" stroke={ink} fill="none" strokeWidth="2.5"/><Tip x={160} y={139} deg={90}/>
   <Tag x={160} y={164} fill={aqua} size={22}>{n(kg*each)} SDR</Tag>
  </StudyGraphic>
  <Explain title={'일반 한도 '+n(kg*each)+' SDR'} lead={basis[at]+'에서 '+kg+'킬로그램에 '+each+'를 곱해요.'}
   result={['상법 제915조에서 계약상 출발지, 도착지, 중간 착륙지가 모두 대한민국 안인 운송이에요.','상법 제915조 조문에 적힌 일반 한도예요. 몬트리올협약 적용 여부를 먼저 확인해요.','몬트리올협약이 적용되는 2019년 12월 28일부터 2024년 12월 27일까지의 기준이에요.','몬트리올협약이 적용되는 2024년 12월 28일부터의 기준이에요.'][at]+' 특별신고와 한도 변경 약정이 없는 예예요.'}/>
 </>
}

function Combined(){
 const [at,set]=useState(0),road=at===2?800:200
 return <>
  <figcaption>육로 운임 500달러, 해상 운임 300달러예요. 손해가 난 구간을 확인할 수 있나요?</figcaption>
  <Choose label="발견한 단서" list={['트럭 사고 확인','구간 모름','거리도 같음']} at={at} set={set}/>
  <Bars values={[['육로 거리',road,aqua],['해상 거리',800,blue]]} unit="km"/>
  <Explain title={['손해 구간 → 육로','최장 거리 → 해상','비싼 운임 → 육로'][at]} lead={'육로 '+road+'킬로미터에 500달러. 해상은 800킬로미터에 300달러.'}
    result={['손상이 육로에서 생겼음을 확인했어요. 배로 더 멀리 갔어도 육로 구간에 적용할 법을 찾아요.','손상 위치를 몰라 가장 긴 거리를 찾아요. 육로 운임이 더 비싸도 800km인 해상 구간의 법을 봐요.','손상 위치를 알 수 없고 둘 다 800km예요. 그때에야 운임이 더 비싼 육로 구간의 법을 찾아요.'][at]}/>
 </>
}

function Average(){
 const [at,set]=useState(0),saved=100-at*20,damaged=100-saved
 return <>
  <figcaption>가치 100달러짜리 화물과 배를 함께 구했어요. 총분담률 10%로 가정하고 인정된 화물 희생액만 바꿔 볼게요.</figcaption>
  <Choose label="인정 희생액" list={['희생 없음','20달러','40달러']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 169" role="img" aria-label={'남은 몫 '+usd(saved)+'과 희생액 '+usd(damaged)+'의 합계는 100달러'}>
   <Tag x={160} y={27}>한 칸에 10달러</Tag>
   {Array.from({length:10},(_,i)=><rect key={i} x={12+i*30} y="43" width="26" height="34" fill={i<saved/10?blue:hot} rx="5"/>)}
   <Tag x={87} y={110} fill={blue}>남은 {usd(saved)}</Tag>
   <Tag x={245} y={110} fill={hot}>희생 {usd(damaged)}</Tag>
   <Tag x={160} y={150}>분담가액 100달러</Tag>
  </StudyGraphic>
  <Explain title={at?'정산 후 '+usd(damaged-10)+' 받음':'정산 후 10달러 부담'} lead={'나중에 보전받는 '+usd(damaged)+'를 남은 가치 '+usd(saved)+'에 더해요.'}
   result={'분담할 돈은 100달러의 10%라서 10달러예요. '+(at?'돌려받을 '+usd(damaged)+'에서 자기 몫 10달러를 빼요.':'화물에 희생이 없어도 함께 위험을 벗어났다면 분담에 참여해요.')}/>
 </>
}

function Constructive(){
 const [at,set]=useState(0)
 const threshold=at===2?120000:80000,repaired=at?90000:80000,met=repaired>threshold
 return <>
  <figcaption>수리 후의 시장가치가 80,000달러, 보험가액은 120,000달러예요. 인정 수리비와 적용 기준을 바꿔 보세요.</figcaption>
  <Choose label="전손 판단 조건" list={['법 · 수리비 8만','법 · 수리비 9만','약관 · 수리비 9만']} at={at} set={set}/>
  <Bars values={[['수리비',repaired,hot],[at===2?'보험가액':'수리 후 가치',threshold,blue]]} unit="달러" max={120000}/>
  <Explain title={met?'비용 요건 충족':'비용 요건 미충족'} lead={'수리비 '+usd(repaired)+'와 기준 '+usd(threshold)+'를 비교해요.'}
   result={['영국 해상보험법 제60조의 비용 요건은 수리 후 가치를 넘어야 해요. 같은 금액은 넘지 않아요.','영국 해상보험법의 이 기준만 보면 10,000달러가 넘어가요. 담보위험과 위부 등도 확인해요.','1983년 선박 기간약관 제19조에서는 보험가액이 비교 기준이에요. 같은 90,000달러로도 120,000달러를 넘지 않아요.'][at]}/>
 </>
}

export const marineLab:LabSet={
 S15:['창고 안의 첫 이동',Transit,key('45-7'),'협회적하약관 제8조 · 판본 대조'],
 S4:['강물과 빗물의 차이',CargoRisk,key('49-4 43-6 37-7'),'1982년 협회적하약관 · 위험 열거'],
 S5:['화물이 배에 실린 순간',WarRisk,key('49-9 45-6'),'적하 전쟁약관 · 기본 구간'],
 S17:['물만 빠졌을까',DryGoods,key('37-3 46-3'),'수분과 건조 성분 · 별도 연습'],
 S18:['문턱과 공제액',Minimum,key('41-1 39-3 42-4 46-2'),'WA 3%와 3달러 공제 · 예외 없는 연습'],
 S29:['건선거의 두 일정',DryDock,key('47-2 41-7'),'입거 사용료 · 조건을 단순화한 예시'],
 S35:['충돌과 화살표 두 개',Collision,key('48-6 39-7 37-2'),'보험 비율 적용 전 · 계산 방식 비교'],
 S42:['멈춘 17일의 분배',IdleTime,key('49-6'),'제49회 6번 · 공통 회항 가정'],
 S3:['상자와 무게 중 큰 한도',Carrier,key('45-8'),'상법 제797조 · 포장 수 변경 예시'],
 S56:['항공화물 1kg의 기준',Montreal,key('49-10'),'상법 제915조와 몬트리올협약 · 일반 한도'],
 S55:['트럭과 배 중 어떤 기준',Combined,key('40-8'),'상법 제816조 · 손해 위치 변경'],
 S1:['누가 얼마나 부담할까',Average,key('37-1'),'분담률을 정해 둔 계산 예시'],
 S43:['희생액과 분담금',Average,key('49-2 40-3 39-1'),'분담률을 고정한 예시 · 다른 조정 없음'],
 S2:['수리비가 넘는 선',Constructive,key('44-8 47-1'),'영국법과 기간약관 제19조 · 조건 비교']
}
