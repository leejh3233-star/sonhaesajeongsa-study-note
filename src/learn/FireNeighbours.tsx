import {moneyWords} from '../components/moneyWords'
import {readWon,won} from '../lib/money'
import {CaseRound,Pick,type MarkCase} from './CaseRound'
import {Tag,Path,ink,blue,ice,hot,peach,aqua,lime,paper,steel} from './LessonDiagram'
import {StudyGraphic} from './StudyGraphic'
import {Bars,Explain} from './LabTools'
import {neighbour47,priorityShare,statutory43} from './fireSplit'
import {PaperSources} from './PaperSources'
import {worked} from './library'

const years=[49,43,47,38] as const
type Year=typeof years[number]
const numbers={49:2,43:1,47:1,38:4}
const cases={
 49:['임차 매장','이웃 건물','임차인 을이 설치한 배선에서 옆집으로 불이 번졌어요. 병의 손해는 30억 원, 병이 자기 보험에서 받은 돈은 16억 원이에요. 실화 경감률은 40%예요.'],
 43:['특수건물','이웃 건물','특수건물에서 불이 번져 옆집에 10억 원의 손해가 났어요. 소유자는 화재대물배상 특약에 법정 한도로 가입했어요. 문제에 실화 경감률 40%라고 적혀 있어요.'],
 47:['피혁 공장','옆 공장','휴식 중 버린 담배꽁초로 옆 공장 건물에 1,500만 원, 휴업으로 500만 원의 손해가 났어요. 50% 경감 후 회사와 근로자가 3 대 7로 나눠요. 근로자 보험의 공제액은 50만 원이에요.'],
 38:['세탁기','피해 주택','세탁기 화재로 건물 4,000만 원, 가재 5,000만 원, 임시 거주비 200만 원의 손해가 났어요. 피해자는 자기 보험에서 6,000만 원을 받았어요. 제조사 책임은 50%예요.']
}
function Scene({year}:{year:Year}){
 const [from,to]=cases[year]
 const fault=year===38
 return <StudyGraphic role="img" aria-label={from+'에서 시작된 불로 '+to+'에 손해가 났어요.'} viewBox="0 0 320 145">
  <g fill={ice} stroke={ink} strokeWidth={2} strokeLinejoin="round">
   <path d="M10 109H311" stroke="#6683a4" strokeWidth={3}/>
   {fault?<g>
    <rect x={21} y={17} width={82} height={91} rx={8} fill={paper}/>
    <path d="M21 36h82M31 27h22"/><circle cx="92" cy="27" r="5" fill={blue}/>
    <circle cx="62" cy="72" r="29" fill={steel}/><circle cx="62" cy="72" r="21" fill={blue}/>
    <path d="M44 77q8-8 16 0t21-2" stroke={ice} strokeWidth={4} fill="none"/>
   </g>:<g>
    <path d="M15 108V47l37-24v24l37-24v24h22v61Z" fill={year===43?peach:ice}/>
    <path d="M22 46l30-20M57 46l32-20" stroke={blue} strokeWidth={4}/>
    {[24,54,84].map(x=><rect key={x} x={x} y={55} width="19" height="15" rx="2" fill={paper}/>)}
    <path d="M36 108V80h36v28" fill={steel}/>
   </g>}
   <g transform="translate(101 82)" stroke={hot}>
    <path d="M0 10Q-30 4 -20 -25Q-13 -17 -12 -23Q-12 -39 3 -55Q2 -43 12 -34Q19 -29 18 -18Q23 -20 25 -26Q31 -2 15 7Q7 12 0 10Z" fill="#f17132"/>
    <path d="M-6 7Q-12 -2 -2 -17Q-2 -8 7 -10Q15 4 5 9Z" stroke="none" fill="#ffe98b"/>
   </g>
   <path d="M210 108V53l42-29 45 29v55Z" fill={paper}/>
   <path d="M202 55l50-34 54 34" stroke={aqua} strokeWidth={7} fill="none"/>
   <path d="M219 65h25v24h-25zM232 65v24M219 77h25" fill={lime}/>
   <path d="M258 108V64h23v44" fill={steel}/>
   <Path d="M139 61q26-32 56 0" x={195} y={61} deg={45} color={hot}/>
  </g>
  <Tag x={65} y={136} fill={hot}>{from}</Tag><Tag x={253} y={136} fill={aqua}>{to}</Tag>
 </StudyGraphic>
}
function Evidence({year}:{year:Year}){
 const id='재물-책임·화재·기술-'+year+'-'+numbers[year]
 return <details className="sn-source">
  <summary>제{year}회 {numbers[year]}번 풀이 근거</summary>
  <PaperSources id={id} codes={worked[id][9]}/>
 </details>
}

function Priority({year,mark}:{year:49|38;mark:MarkCase}){
 const p=priorityShare(year)
 const shop=year===49
 const given=cases[year][2]
 const title=shop?'이웃 병이 먼저 청구할 돈은 얼마일까요?':'피해자가 제조사 쪽 보험에 먼저 청구할 돈은 얼마일까요?'
 const wrong=shop?'남은 14억 원에 60%를 곱했어요. 경감은 처음 손해 30억 원을 기준으로 계산해요.':'남은 3,200만 원에 50%를 곱했어요. 책임비율을 적용할 금액은 집과 가재, 거주비를 합한 9,200만 원이에요.'
 const reasoning='피해자가 아직 못 받은 돈과 상대의 책임액 중 작은 금액을 먼저 청구해요.'
 const full=readWon(p.due)+'은 상대의 책임 전체예요. 피해자가 이미 받은 돈까지 더하면 처음 손해보다 많아져요.'
 const intro=shop?'일반 실화 경감으로 40%를 빼면 60%가 남아요.':'제조사의 책임비율을 전체 손해에 한 번만 곱해요.'
 const claimant=shop?'병이':'피해자가'
 const first=readWon(p.total)+' × '+p.rate+'% = '+readWon(p.due)
 const second=readWon(p.total)+' − '+readWon(p.paid)+' = '+readWon(p.short)
 const last=readWon(p.due)+' − '+readWon(p.victim)+' = '+readWon(p.insurer)
 const flow='상대방 책임 '+readWon(p.due)+' 중 '+claimant+' 먼저 청구할 금액 '+readWon(p.victim)+', 피해자 쪽 보험사가 대신 청구할 수 있는 금액 '+readWon(p.insurer)
 const width=288*p.victim/p.due
 const result=shop?'두 곳에 각각 4억 원이 나와요. B가 주는 4억 원은 병이 받을 14억 원에 이미 들어 있어요. 병의 보험사가 나중에 대신 청구할 수 있는 4억 원은 병에게 또 주는 돈이 아니에요.':'피해자가 받는 6,000만 원과 3,200만 원을 더하면 9,200만 원이에요. 남은 1,400만 원은 갑 보험사가 대신 청구할 수 있는 금액이에요.'
 const plan=shop?'건물주 잘못은 없고 임차인이 책임진다고 봐요. A는 0원, C 의무보험이 10억 원, B가 남은 4억 원을 병에게 줘요.':'공제액은 없고 2억 원 한도에 여유가 있어요. 을 보험사가 부담할 4,600만 원을 나눠요.'
 const choices=[p.short*p.rate/100,p.victim,p.due].map(readWon)
 return <Pick given={given} prompt={title} right={1} choices={choices} mark={mark} reasons={[wrong,reasoning,full]}>
  <strong>1. 상대가 책임질 몫</strong>
  <p>{intro}<br/>{moneyWords(first)}</p>
  <strong>2. 아직 못 받은 돈</strong>
  <p>{moneyWords(second)}</p>
  <strong>3. 책임액을 나누는 순서</strong>
  <StudyGraphic role="img" aria-label={flow} viewBox="0 0 320 154">
   <Tag x={160} y={27}>책임액 {readWon(p.due)}</Tag>
   <rect x="16" y="41" width={width} height="32" fill={blue} rx="5"/>
   <rect x={16+width} y="41" width={288-width} height="32" fill={aqua} rx="5"/>
   <path d="M83 73v17" stroke={blue} strokeWidth="3"/>
   <path d={'M'+(160+width/2)+' 73v8H240v9'} fill="none" stroke={aqua} strokeWidth="3"/>
   <Tag x={82} y={112} fill={blue}>피해자 우선</Tag>
   <Tag x={82} y={139} fill={blue}>{readWon(p.victim)}</Tag>
   <Tag x={240} y={112} fill={aqua}>보험사 대위</Tag>
   <Tag x={240} y={139} fill={aqua}>{readWon(p.insurer)}</Tag>
  </StudyGraphic>
  <p>{moneyWords(plan)}</p>
  <p>{moneyWords(last)}</p>
  <Explain title={'대위 가능액 '+readWon(p.insurer)} lead={[intro,first,second,flow,plan,last].join('. ')} result={result}/>
  <p className="sn-small">대법원 2014다46211의 기준을 적용한 예시예요. 피해자가 든 보험에서 지급한 돈은 가해자의 책임액에서 먼저 빼지 않아요.</p>
 </Pick>
}

function Special({mark}:{mark:MarkCase}){
 const x=statutory43()
 const rule='화재보험법 제4조에 따라 특수건물 소유자는 과실이 없어도 법정 한도 안에서 책임져요. 경과실이어도 이 범위에서 실화 경감률을 적용하지 않아요.'
 return <Pick given={cases[43][2]} prompt="이웃의 피해에 B 보험사가 줄 돈은 얼마일까요?" choices={['6억 원','0원',readWon(x.covered)]} right={2} mark={mark}
  reasons={['10억 원에서 40%를 뺐어요. 특수건물 소유자의 법정 책임이 먼저예요.','소유자가 직접 불을 내지 않았다는 이유로 책임이 사라지지 않아요.','피해액이 법정 대물 한도와 같아요. 여기서는 40%를 빼지 않아요.']}>
  <Bars values={[['이웃 피해',x.loss/1e8],['법정 한도',x.cap/1e8],['B 지급',x.covered/1e8,aqua]]} unit="억 원"/>
  <Explain title={'이웃에게 '+won(x.covered)} lead={'피해액과 사고당 한도 모두 10억 원.'} result={rule}/>
  <p className="sn-small">건물주 본인의 공장 손해 5억 원은 별도의 재물보험 문제예요. 여기서 계산한 이웃의 손해와 더하지 않아요.</p>
 </Pick>
}

function Factory({mark}:{mark:MarkCase}){
 const x=neighbour47()
 const order='인정한 손해 2,000만 원의 절반인 1,000만 원을 두 사람이 나눠요. 회사 몫은 300만 원, 근로자 몫은 700만 원이에요.'
 const result='근로자 몫 700만 원에서 C 보험의 공제액 50만 원을 빼요. 회사 몫은 A의 공제액 500만 원보다 적어요. 임대인에게 책임이 없다면 B도 0원이에요.'
 return <Pick given={cases[47][2]} prompt="근로자의 C 보험에서 지급할 금액은요?" mark={mark} right={0} choices={[readWon(x.c),readWon(x.worker),readWon(x.liability)]}
   reasons={['근로자 몫에서 이 계약의 자기부담금을 뺐어요.','700만 원은 근로자가 부담할 몫이에요. 보험금은 여기서 자기부담금을 빼요.','경감한 뒤 회사와 근로자의 몫을 나누기 전이에요.']}>
  <strong>먼저 책임을 나눠요</strong>
  <p>{moneyWords(order)}</p>
  <Bars values={[['회사 몫',x.company/1e4],['근로자 몫',x.worker/1e4],['C 지급',x.c/1e4,aqua]]} unit="만 원"/>
  <Explain title={'C 지급액 '+won(x.c)} lead={order} result={result}/>
  <p className="sn-small">개인 흡연이 업무 수행에 해당하지 않고, 옆 공장의 조사·자문료는 인정 근거가 없다고 봐요. 지문에 있는 분담비율로 각 계약을 계산한 예시예요. 원래 공장 건물과 비용에 대한 {won(x.buildingPayment)}은 별도예요.</p>
 </Pick>
}

export function FireNeighbours({initial=0}:{initial?:number}){
 return <CaseRound unit="F21" initial={initial} title="기출 비교 · 불이 번지면 누가 얼마를 받을까?" kind="sn-fire-test" label="화재 배상 비교"
  list={['49회 매장','43회 특수건물','47회 공장','38회 세탁기']}>
  {(i,mark)=>{
   const year=years[i]
   return <>
    <Scene year={year}/>
    <strong>제{year}회 {numbers[year]}번 · 배상 부분 연습</strong>
    <p>{moneyWords(cases[year][2])}</p>
    {year===47?<Factory mark={mark}/>:year===43?<Special mark={mark}/>:<Priority year={year} mark={mark}/>}
    <Evidence year={year}/>
   </>
  }}
 </CaseRound>
}
