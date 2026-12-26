import {useState} from 'react'
import {ReadButton} from './Voice'
import {limitSplit,fees49} from './marineSplit'
import {Bars,Choose,Explain} from './LabTools'
import {Tag,Path,blue,ice,ink,aqua,lime,peach,hot,paper} from './LessonDiagram'
import {StudyGraphic} from './StudyGraphic'
import {CaseRound,Pick,type MarkCase} from './CaseRound'
import {PaperSources} from './PaperSources'
import {worked} from './library'

const dollars=(x:number)=>x.toLocaleString('ko-KR',{maximumFractionDigits:2})+'달러'
const describe=(lines:[string,number][])=>lines.map(([s,v])=>s+' '+dollars(v)).join(', ')

function Evidence({year}:{year:number}){
 const id='재물-해상보험-'+year+'-1'
 return <details className="sn-source">
  <summary>제{year}회 1번 풀이 근거</summary>
  <PaperSources id={id} codes={worked[id][9]}/>
 </details>
}
function Balance({year,mark}:{year:40|43;mark:MarkCase}){
 const x=limitSplit(year)
 const b=year===40
 const crew=b?'B선':'C선'
 const note=b?'두 배의 과실이 절반씩이에요. B선 선원이 A선주에게 전액을 직접 청구한다고 봐요.':'A선주가 전부 책임져요. C선 선원의 손해를 먼저 봐요.'
 const initial:[string,number][]=[['선원 청구',x.crew],['인적 한도',x.personCap]]
 const question='물적 손해와 함께 나눠 받을 선원의 잔액은 얼마일까요?'
 const left=b?'인적 한도를 다 썼어도 아직 못 받은 120,000달러가 있어요. 선원의 청구와 선주끼리 주고받을 돈은 별개예요.':'선원은 이미 100,000달러를 다 받았어요. 인적 한도에서 남은 500,000달러를 물적 한도로 옮기지 않아요.'
 const order=b?'두 선주의 채권만 서로 빼요. B가 받을 160,000달러의 절반에서 A가 받을 120,000달러의 절반을 빼면 20,000달러가 남아요.':'B선 수리비 150,000달러에 배를 못 쓴 손해 50,000달러를 더해요. 좌초한 A선의 잔해를 치운 비용은 이 배분에서 빼요.'
 const split=b?'60,000달러 ÷ 180,000달러 = 1/3':'300,000달러 ÷ 600,000달러 = 1/2'
 const finish=b?'처음 못 받은 120,000달러 중 1/3인 40,000달러를 더 받아요. 먼저 받은 80,000달러와 합치면 120,000달러예요. 두 금액의 뜻이 달라요.':'인적 한도가 충분해서 선원이 물적 손해와 나눠 받을 돈은 없어요. 물적 손해 네 건에만 절반씩 배분해요.'
 return <>
  <p>{note}</p>
  <Bars unit="달러" values={initial}/>
  <Pick mark={mark} given={'제'+year+'회. '+note+' '+describe(initial)+'.'} prompt={question} choices={b?['0달러','120,000달러','200,000달러']:['0달러','100,000달러','500,000달러']} right={+b}
   reasons={b?[left,'선원이 청구한 200,000달러에서 먼저 받는 80,000달러를 빼요.','200,000달러는 처음 청구한 돈이에요. 먼저 받은 80,000달러를 뺀 뒤 남은 돈만 넣어요.']:[left,'100,000달러는 선원에게 이미 준 돈이에요. 같은 손해를 두 번 갚지 않아요.',left]}>
   <strong>1. 선원이 아직 못 받은 돈</strong>
   <p>{dollars(x.crew)} − {dollars(x.first)} = {dollars(x.unpaid)}</p>
   <strong>2. 물적 한도를 나눌 순서</strong>
   <p>{order}</p>
   <Bars values={x.claims} unit="달러"/>
   <p>위 금액을 모두 더하면 {dollars(x.pool)}예요. 물적 한도를 이 합계로 나눠요.</p>
   <p>{split}</p>
   <strong>3. 각자에게 돌아간 돈</strong>
   <Bars values={x.paid} unit="달러"/>
   <p>배분 합계는 물적 한도 {dollars(x.propertyCap)}와 같아요.{b?' 센트 단위로 반올림했어요.':''}</p>
   <Explain title={crew+' 선원이 A에게서 받은 돈 '+dollars(x.received)} lead={['선원이 먼저 받은 돈 '+dollars(x.first)+'. '+left,order,'배분 전 '+describe(x.claims),split,'배분 후 '+describe(x.paid)].join(' ')} result={finish+(b?' 이 배분에서 아직 받지 못한 돈은 80,000달러예요.':'')}/>
   <p className="sn-small">상법 제770조 제3항·제4항을 적용했어요. 여객 이외의 인명 손해 중 선주가 책임을 제한할 수 있는 청구를 다뤄요.</p>
   <Evidence year={year}/>
  </Pick>
 </>
}
export function CrewBalance(){
 return <CaseRound unit="S37" kind="sn-sea-test" title="기출 비교 · 남은 한도와 못 받은 돈" label="선원의 청구" list={['43회 태풍','40회 충돌']}>
  {(n,mark)=><Balance year={n?40:43} mark={mark}/>}
 </CaseRound>
}

function Ship({left}:{left:boolean}){
 const inkColor=left?blue:aqua
 return <g transform={'translate('+(left?8:244)+' 27)'} stroke={ink} strokeWidth="2" strokeLinejoin="round">
  <rect x="12" y="1" width="42" height="39" rx="5" fill={paper}/>
  <path d="M3 32H63L53 54H13Z" fill={inkColor}/>
  <path d="M1 59q8 -5 16 0t16 0t16 0t16 0" stroke={blue} fill="none"/>
  <Tag x={33} y={24} fill={inkColor} size={20}>{left?'A':'B'}</Tag>
 </g>
}
function Costs({mark}:{mark:MarkCase}){
 const f=fees49()
 const given='일반비는 A와 B가 각 20,000달러씩 썼어요. 서로 80%를 인정하고, 인정한 돈은 과실에 따라 나눈다고 봐요. 과실은 A가 80%, B가 20%예요.'
 const ask='A가 B에게 내는 일반비는 얼마일까요?'
 const exchange='A는 B에게 '+dollars(f.outgoing)+'를 내고 B에게서 '+dollars(f.incoming)+'를 받아요.'
 const net='20,000달러 + '+dollars(f.outgoing)+' − '+dollars(f.incoming)+' = '+dollars(f.net)
 const explanations=[
  ['공통비 나누기','A가 청구한 500,000달러와 B가 청구한 2,000,000달러는 1 대 4예요. A의 일반비를 다섯 몫으로 나눠 내 청구에 한 몫, 상대 청구를 막는 데 네 몫을 붙여요.','내 청구 '+dollars(f.a)+' · 방어 '+dollars(f.b)],
  ['받는 쪽','내 청구 비용 10,000달러에서 상대가 내 준 8,000달러를 빼요. 일반비 한 몫을 붙여요. 내 손해 중 선체 수리비는 절반이므로 이 보험의 회수비도 절반만 넣어요.','(2,000달러 + 5,920달러) × 1/2 = '+dollars(f.recover)],
  ['막는 쪽','내 방어비 20,000달러에 내가 내 준 상대의 공격비 8,000달러를 더해요. 일반비 네 몫을 붙이고 사전 서면동의를 전제로 약정 비율을 곱해요.','(28,000달러 + 23,680달러) × 3/4 = '+dollars(f.defence)],
  ['최종 지급','내 선체 수리비에서 상대가 책임질 20%를 빼요. 상대가 입은 2,000,000달러의 80%에 3/4을 곱한 값은 충돌 한도 750,000달러를 넘어요. 한도까지만 넣고 비용 두 건을 더한 뒤 공제는 한 번 해요.','200,000달러 + 750,000달러 + 3,960달러 + 38,760달러 − 30,000달러 = '+dollars(f.total)]
 ]
 const [n,set]=useState(0)
 const [,why,result]=explanations[n]
 return <>
  <p className="sn-small">제49회 1번 · 민간 가답안과 금액을 대조한 학습 예시예요. 합의를 어떻게 해석하느냐에 따라 달라질 수 있어요.</p>
  <p>{given}</p>
  <Pick mark={mark} prompt={ask} given={given} choices={['3,200달러','12,800달러','16,000달러']} right={1}
   reasons={['3,200달러는 B가 내는 쪽이에요. B의 일반비 중 인정한 16,000달러에 A의 과실 80%를 곱해요.','비용 중 80%를 인정하면 16,000달러예요. 여기에 A의 과실 80%를 곱해요. 두 비율의 뜻이 달라요.','16,000달러는 서로 인정한 금액이에요. A가 낼 몫은 그중 80%예요.']}>
   <StudyGraphic viewBox="0 0 320 159" role="img" aria-label={exchange+' A에게 남는 일반비는 '+dollars(f.net)}>
    <Ship left/><Ship left={false}/>
    <Tag x={160} y={28} fill={hot}>{dollars(f.outgoing)}</Tag>
    <Path d="M78 43H228" x={238} y={43} color={hot}/>
    <Path d="M238 69H88" x={78} y={69} deg={180} color={aqua}/>
    <Tag x={160} y={94} fill={aqua}>{dollars(f.incoming)}</Tag>
    <rect x="11" y="106" width="298" height="42" rx="10" fill={peach}/>
    <Tag x={160} y={133}>A의 순일반비 {dollars(f.net)}</Tag>
   </StudyGraphic>
   <p>{net}</p>
   <ReadButton title="돈의 방향 듣기" text={exchange+' '+net}/>
   <strong>법률비용을 두 갈래로 나누기</strong>
   <p>서로 인정한 공격비 8,000달러씩은 상대가 부담하는 것으로 가정해요.</p>
   <Choose label="비용의 흐름" list={explanations.map(a=>a[0])} at={n} set={set}/>
   {n===0&&<StudyGraphic viewBox="0 0 320 107" role="img" aria-label={'일반비 다섯 몫 중 내 청구 한 몫, 방어 네 몫'}>
    {[0,1,2,3,4].map(i=><rect key={i} x={12+i*60} y={12} width="54" height="42" rx="6" stroke={i?aqua:blue} strokeWidth="2" fill={i?lime:ice}/>)}
    <path d="M11 61v7h55v-7" fill="none" strokeWidth="3" stroke={blue}/>
    <path d="M72 61v7h235v-7" fill="none" strokeWidth="3" stroke={aqua}/>
    <Tag x={39} y={92} fill={blue}>1몫</Tag><Tag x={189} y={92} fill={aqua}>4몫</Tag>
   </StudyGraphic>}
   <Explain title={result} lead={explanations[n][0]} result={why}/>
   <Evidence year={49}/>
  </Pick>
 </>
}
export function LegalCosts(){
 return <CaseRound unit="S39" kind="sn-sea-test" title="제49회 · 두 번 나오는 80%">
  {(_,mark)=><Costs mark={mark}/>}
 </CaseRound>
}
