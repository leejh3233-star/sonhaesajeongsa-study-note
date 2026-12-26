import {useState} from 'react'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'
import {LessonDiagram as Lesson,Tag,Path,ice,blue,grey,hot,aqua,ink,lime,peach,steel,paper} from './LessonDiagram'
import {repairAmounts,otherFault,prepay,hourly,enginePrice,engineWear,idleLoss} from './vehicleCases'

function Prepay(){
 const [ix,select]=useState(0),[idx,set]=useState(2),[choice,toggle]=useState(0)
 const cost=repairAmounts[ix],percent=otherFault[idx],byCase=choice===0
 const {paid,front,recovery,separately,refund,liability,personal,insurer}=prepay(cost,percent,byCase)
 const share=percent+'%'
 return <>
  <figcaption>같은 사고도 약정에 따라 어떻게 달라질까요?</figcaption>
  <p>자차로 먼저 모두 수리해요. 부담률 20%, 최저 200,000원, 최고 500,000원인 부분손해를 가정해요.</p>
  <b>인정 수리비</b>
  <Choose label="인정 수리비" at={ix} set={select} list={repairAmounts.map(won)}/>
  <b>상대방의 책임 비율</b>
  <Choose label="상대방의 책임 비율" at={idx} set={set} list={otherFault.map(n=>n+'%')}/>
  <b>비교할 조건</b>
  <Choose label="적용되는 약정 예시" at={choice} set={toggle} list={['판결 사례','재정산 조항']}/>
  <p>먼저 본인 {won(front)}과 보험사 {won(paid)}을 합쳐서 수리해요. 상대방이 질 책임은 {won(cost)}의 {share}인 <strong>{won(liability)}</strong>이에요.</p>
  <Bars values={[[byCase?'보험사 대위':'보험사 구상',recovery,blue],[byCase?'본인 별도 청구':'보험사 환급',byCase?separately:refund,aqua],['최종 본인 부담',personal,hot]]} max={cost}/>
  <Explain title={'최종 본인 부담 '+won(personal)}
   lead={['인정 수리비 '+won(cost),'상대 책임 '+share,'본인이 먼저 낸 금액 '+won(front),byCase?'2026년 판결과 같은 조건':'별도 재정산 조항이 있는 예'].join('. ')}
   result={byCase?'보험사는 지급액의 '+share+'인 '+won(recovery)+'을 대위해요. 본인은 자기가 낸 돈의 '+share+'인 '+won(separately)+'을 따로 청구해요. 두 몫을 합하면 상대 책임액과 같아요.':
    '보험사가 상대 책임액을 전부 받아 왔다고 가정해요. 수리비에서 그 돈을 뺀 '+won(cost-recovery)+'의 20%는 '+won((cost-recovery)/5)+'이에요. 최저·최고액을 적용하고 나면 먼저 낸 돈에서 '+won(refund)+'을 돌려받아요.'}>
    <p><b>합계 확인</b><br/>상대 {won(liability)} + 보험사 순부담 {won(insurer)} + 본인 {won(personal)} = {won(cost)}</p>
    <p className="sn-small">{byCase?'2026년 1월 29일과 5월 14일 판결의 약정을 가정해요. 별도 청구액을 모두 받았을 때의 결과예요.':'확정 부담과 구상 후 차액 지급을 별도로 정한 약관의 계산 예예요. 이 조항의 적용 여부는 계약마다 확인해요.'} 두 예의 금액을 합산하지 않아요.</p>
  </Explain>
 </>
}
function Labor(){
 const [idx,pick]=useState(2),[i,set]=useState(0)
 const rate=[40000,60000,80000][i],minutes=[60,90,150][idx],whole=Math.floor(minutes/60),half=minutes%60>0,amount=hourly(minutes,rate)
 return <>
   <figcaption>30분은 한 시간의 얼마일까요?</figcaption>
   <b>시간당 공임</b>
   <Choose label="시간당 공임" at={i} set={set} list={[40000,60000,80000].map(won)}/>
   <Choose label="인정 시간" at={idx} set={pick} list={['1시간','1시간 30분','2시간 30분']}/>
   <Bars max={amount} values={[[whole+'시간',rate*whole],['추가 30분',half?rate/2:0,aqua],['공임 합계',amount,blue]]}/>
   <Explain title={'공임 '+won(amount)} lead={'시간당 '+won(rate)+'에 '+minutes+'분'}
    result={whole+'시간은 '+won(rate*whole)+'이에요. '+(half?'30분은 60분의 절반이라 '+won(rate/2)+'을 더해요. '+minutes+'분은 '+(minutes/60)+'시간이에요.':'30분을 더하지 않아 한 시간 요금만 봐요.')}/>
 </>
}
function Wear(){
 const [i,set]=useState(1)
 const months=[12,24,60,180][i],w=engineWear(months)
 return <>
   <figcaption>새 엔진 값에서 사용한 기간만큼 빼 볼까요?</figcaption>
   <p>가격 {won(enginePrice)}, 내용연수 15년, 마지막에 10%를 남겨요. 한 달 미만의 날은 생략한 연습이에요.</p>
   <Choose label="사용 기간" at={i} set={set} list={['12개월','24개월','60개월','180개월']}/>
   <Bars values={[[ '새 부품',enginePrice ],['가치 공제',w,hot],['인정 부품값',enginePrice-w,aqua]]}/>
   <Explain title={'인정 부품값 '+won(enginePrice-w)} lead={'사용한 기간 '+months+'개월, 새 엔진 값 '+won(enginePrice)}
    result={'처음 값의 90%인 9,000,000원을 180개월로 나누면 매달 50,000원씩이에요. '+months+'개월분인 '+won(w)+'을 빼요. 전체 수리비는 공임 등도 따로 봐야 해요.'}/>
 </>
}
function Idle(){
 const [d,set]=useState(1),[i,select]=useState(0)
 const daily=300000,cost=[80000,110000,140000][i],days=[1,3,5][d],amount=idleLoss(daily,cost,days)
 return <>
   <figcaption>운행을 쉬어서 생긴 손해는 얼마일까요?</figcaption>
   <p>하루 수입은 {won(daily)}이에요. 운행하지 않아 쓰지 않은 비용과 인정된 날짜를 바꿔 보세요.</p>
   <Choose label="하루에 아낀 운행경비" at={i} set={select} list={[80000,110000,140000].map(won)}/>
   <Choose label="인정된 휴차일수" at={d} set={set} list={['1일','3일','5일']}/>
   <Bars values={[[ '하루 수입',daily ],['아낀 경비',cost,grey],['하루 손해',daily-cost,aqua]]}/>
   <Explain title={'휴차료 '+won(amount)} lead={'하루 수입 '+won(daily)+' 중 아낀 비용 '+won(cost)}
    result={'수입에서 아낀 돈을 빼면 하루 '+won(daily-cost)+'이에요. 이 금액을 '+days+'일치로 계산해요. 과실과 한도를 적용하기 전 금액이에요.'}/>
 </>
}

function Scratch(){return <Lesson caption="흠집이 어느 층에서 멈췄나요?" rows={[
 ['투명층만','1유형 · 광택 작업','가장 겉의 투명층에만 얕은 흠이 있어요.','투명층 안에서 멈추고 그 밑의 색상층이 멀쩡하다면 경미손상 기준의 광택 작업을 봐요.'],
 ['색상층까지','2유형 · 보수도장','흠이 투명층을 지나 색상층까지 이르렀지만 소재는 온전해요.','표면만 광택을 내서는 벗겨진 색을 되살릴 수 없어요. 손상된 면의 도장 복원을 살펴요.'],
 ['소재 일부','3유형 · 복원 가능성','범퍼의 바탕 소재까지 얕게 손상됐으나 구멍은 나지 않았어요.','기능과 안전을 유지하며 복원할 수 있는 예예요. 사고 부품, 손상 유형과 약관 적용 시점에 따라 품질인증부품 교환 비용 기준도 확인해요.'],
 ['관통 손상','판단 범위를 다시 봐요','구멍이 소재를 뚫고 바닥까지 이어졌어요.','구멍 난 범퍼를 경미한 긁힘과 같은 3유형으로 처리할 수 없어요. 실제 수리·교환 필요성과 제작사 지침을 따로 확인해요.']
 ]} draw={n=>{
   const tip=[80,122,164,226][n]
   return <>
    {[['투명층',ice],['색상층',peach],['범퍼 소재',steel]].map(([name,fill],i)=><g key={name}>
     <rect x="12" y={53+i*46} width="296" height={i===2?60:46} fill={fill}/>
     <Tag x={237} y={82+i*46}>{name}</Tag>
    </g>)}
    <path d={n===3?'M73 46H132L122 221H87Z':'M72 46H134L103 '+tip+'Z'} fill="#f7faff" stroke="none"/>
    <path d={n===3?'M74 53 87 209M131 53 122 209':'M75 53 103 '+tip+' 131 53'} stroke={hot} strokeWidth="4"/>
    <Path d="M103 14v21" x={103} y={43} deg={90} color={hot}/>
    <Tag x={225} y={32} fill={hot}>{n===3?'구멍':'흠집 깊이'}</Tag>
   </>
 }}/>}
function Chain(){return <Lesson caption="맨 앞차가 충격을 몇 번 받았을까요?" rows={[
 ['사고 전','세 차의 위치부터 확인해요','왼쪽이 뒤차, 가운데가 중간 차, 오른쪽이 앞차예요. 진행 방향은 오른쪽이에요.','A가 뒤차, B가 가운데 차, C가 앞차예요. 앞차와 가운데 차가 이미 부딪친 상태였는지 영상과 손상 기록을 봐요.'],
 ['밀려서 추돌','A가 먼저 B를 밀었어요','첫 충격은 A에서 B로, 다음 충격은 밀린 B에서 C로 전달돼요.','B가 정지해 있었는데 A가 들이받는 바람에 B가 C를 친 경우예요. B가 독립해서 잘못한 부분이 있는지 따로 살펴요.'],
 ['앞에서 먼저','B가 먼저 C를 쳤어요','첫 충격은 가운데에서 앞쪽으로, 다음 충격은 뒤에서 가운데로 전달돼요.','먼저 B와 C의 손해를 살펴요. 뒤늦게 A가 B를 치며 늘어난 손해와 이미 생긴 손해를 나눠요. 겹친 부분은 인과관계와 공동책임을 검토해요.']
 ]} draw={n=><>
   <Tag x={72} y={29}>진행 방향</Tag><Path d="M130 22h139" x={277} y={22} color={blue}/>
   <rect x="6" y="81" width="308" height="75" fill={steel} rx="7" stroke="none"/>
   {[57,160,263].map((x,i)=><g key={i} transform={'translate('+x+' 119)'}>
    <path d="M-24 -22h11M8 -22h11M-24 22h11M8 22h11" strokeWidth="7"/>
    <rect x="-36" y="-20" width="72" height="40" rx="11" fill={[ice,peach,lime][i]}/>
    <path d="M12 -14 21 -15Q26 0 21 15L12 14Z" fill={ink}/>
    <Tag x={-6} y={6}>{'ABC'[i]}</Tag>
    <Tag x={0} y={80} size={17}>{['뒤차','가운데','앞차'][i]}</Tag>
   </g>)}
   {!!n&&[108,212].map((x,i)=><g key={i}>
    <Tag x={x} y={70} fill={n===i+1?hot:blue}>{n===i+1?'먼저':'다음'}</Tag>
    <Path d={'M'+x+' 80v32'} x={x} y={117} deg={90} color={n===i+1?hot:blue}/>
    <path d={'M'+(x-6)+' 131l12 12m0-12-12 12'} stroke={hot} strokeWidth="4"/>
   </g>)}
 </>}/>}
function Partial(){return <Lesson caption="가입액 전부가 차값 전부일까요?" rows={[
 ['전부 가입','가입액과 가액이 같아요','열 칸이 모두 채워져 있어요.','가액 10,000,000원에 10,000,000원을 가입하면 가액 전부예요. 이 예의 전손 인수비율은 100%예요.'],
 ['8백만 원','가입한 비율은 80%예요','열 칸 중 여덟 칸이 채워지고 두 칸이 남아요.','8,000,000원을 전부 지급해도 가액 10,000,000원의 80%예요. 약관 예에서 인수하는 권리의 비율도 80%예요.'],
 ['5백만 원','가입한 비율은 50%예요','열 칸 중 다섯 칸만 채워져 있어요.','가액의 절반만 계약했어요. 이 예에서는 약관상 전손으로 5,000,000원 전액을 지급해도 인수하는 비율은 절반이에요.']
 ]} height={200} draw={n=>{
  const k=[10,8,5][n]
  return <>
   <Tag x={160} y={29}>차값 10,000,000원</Tag>
   {Array.from({length:10},(_,i)=><rect key={i} x={16+29*i} y="50" width="25" height="60" rx="6" fill={i<k?blue:paper} stroke={i<k?blue:grey}/>)}
   <Tag x={160} y={147} fill={blue}>{'가입액 '+won(k*1000000)}</Tag>
   <Tag x={160} y={179}>한 칸은 1,000,000원</Tag>
  </>
 }}/>}
const ids=(...nums:string[])=>nums.map(n=>'차량-대물·차량-'+n)
export const motorLab:LabSet={
 V20:['연쇄 추돌 순서 바꾸기',Chain,ids('42-6'),'충격이 발생한 순서 · 과실 판단 전'],
 V25:['분을 시간으로 바꾸기',Labor,ids('49-6','46-5','41-2'),'가상 시간당 공임 · 부품과 도장 비용 제외'],
 V27:['긁힌 범퍼의 단면',Scratch,ids('46-7','40-1'),'경미손상 유형 구별 · 깊이를 과장한 그림'],
 V28:['엔진 교체와 경과 개월',Wear,ids('48-5','43-4'),'제48회 계산 예 · 중요 부품 공제 요건을 충족한 경우'],
 V31:['차값 열 칸과 가입액',Partial,ids('48-3','39-2'),'일부보험 · 자차 전손으로 가입액 전부를 지급한 예'],
 V32:['자기부담금과 구상금',Prepay,ids('47-5'),'판결의 약정과 별도 정산 약관 · 비교용 가상 수치'],
 V34:['사업용 차가 쉬는 날',Idle,ids('49-4','48-6'),'휴차료 · 수입과 운행경비 증빙이 있는 예']
}
