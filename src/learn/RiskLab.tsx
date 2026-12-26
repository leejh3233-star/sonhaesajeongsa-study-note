import {useState} from 'react'
import {Choose,Explain,Bars,won,type LabSet} from './LabTools'
import {Conditions,Sequence} from './Decisions'
import {LessonDiagram,Card,Tag,Path,aqua,blue,grey,hot,ice,ink,lime,paper,peach,steel} from './LessonDiagram'
import {yearly,disappearing,contribution,recovery,surplus,layer,collision,careBand} from './riskScenarios'
import {StudyGraphic} from './StudyGraphic'

function Slippery(){
 return <LessonDiagram caption="같은 장면에서 사건의 앞, 사건, 사건 뒤를 나눠 보세요." height={200} rows={[
  ['사건 전','얼어 있는 바닥은 물리적 위태','얼음이 있어 미끄러질 가능성이 커졌어요.','아직 사고도 손실도 없어요. 사고가 나기 쉬운 환경이에요.'],
  ['미끄러짐','넘어지는 사건이 손인','빙판에서 미끄러져 손에 들고 있던 전화기를 떨어뜨렸어요.','손해를 바로 일으킨 사건을 찾아요. 원래부터 얼어 있던 바닥과 나눠 봐요.'],
  ['그 뒤','깨진 화면은 손실','액정을 고치는 데 80,000원이 들었어요.','잃어버린 가치를 돈으로 나타냈어요. 수리비 전액이 보험금이 되는지는 가입 조건을 따로 살펴요.']
 ]} draw={n=><>
   <rect x={8} y={6} width={304} height={147} rx={16} fill={ice} stroke="none"/>
   <path d="M12 133Q75 117 142 134Q198 149 308 128L308 148H12Z" fill="#95caef" stroke={n===0?blue:grey}/>
   <path d="M46 135L97 133M84 142L154 141M189 144L225 140" stroke={paper} strokeWidth={4}/>
   <g transform={n?'rotate(-36 130 120)':'translate(0 0)'} strokeWidth={8}>
    <circle cx={130} cy={30} r={14} fill={paper} strokeWidth={4}/><path d="M130 55V92L109 126M129 92L149 125M95 80L130 58L167 70"/>
   </g>
   <g transform={['translate(170 65) rotate(26)','translate(194 84) rotate(39)','translate(237 125) rotate(77)'][n]}>
    <rect x={-11} y={-22} width={22} height={44} rx={4} fill={paper} strokeWidth={4}/>
    {n===2&&<path d="M-9 -10L7 1L-3 7L8 16M6 1L9 -8" stroke={hot} strokeWidth={3}/>}
   </g>
   {n===0?<><Tag x={240} y={50}>얼음</Tag><Path d="M238 63L156 129" x={153} y={131} deg={141} color={blue}/></>:n===1?<><Tag x={234} y={32}>낙하</Tag><Path d="M219 42L217 81Q216 99 234 111" x={236} y={113} deg={34} color={hot}/></>:<><Tag x={241} y={52}>화면 파손</Tag><Path d="M240 67V100" x={240} y={104} deg={90} color={hot}/></>}
   <Tag x={160} y={185}>{['위태 · 위험을 키운 조건','손인 · 손해를 일으킨 사건','손실 · 수리비 80,000원'][n]}</Tag>
 </>}/>
}

function Attitude(){
 const [i,pick]=useState(0)
 return <>
  <figcaption>낡은 자물쇠가 달린 가게예요. 문제에서 강조한 부분을 바꿔 보세요.</figcaption>
  <Choose label="강조한 상황" list={['시설 상태','가입 뒤 방심','보험금 노린 거짓말']} at={i} set={pick}/>
  <Sequence at={i} items={[['물리적 위태','자물쇠가 낡았어요'],['정신적 위태','잠글 일을 소홀히 해요'],['도덕적 위태','도난을 꾸며 냈어요']]}/>
  <Explain title={['환경 자체가 문제예요','부주의와 고의는 달라요','일부러 속였어요'][i]} result={[
   '낡은 장치는 도난 위험을 키우는 물리적 조건이에요. 주인의 마음을 추측하지 않아요.',
   '보험이 있다며 경계를 늦춘 경우예요. 방심과 부정직을 나누는 위태 분류에서 정신적 위태예요.',
   '보험금을 노리고 사실을 꾸민 것이 핵심이에요. 경제학에서 도덕적 해이를 더 넓게 쓰는 경우와 구분해요.'
  ][i]}/>
 </>
}

function Building({x,burn}:{x:number;burn:boolean}){
 return <g transform={'translate('+x+' 0)'}>
  <path d="M-51 122V67L0 39L51 67V122Z" fill={burn?peach:ice} stroke={ink} strokeWidth={3}/>
  <path d="M-59 70L0 36L59 70" fill="none" stroke={ink} strokeWidth={6} strokeLinejoin="round"/>
  <rect x={-33} y={77} width={66} height={45} rx={2} fill={paper} stroke={ink} strokeWidth={2}/>
  <path d="M-30 88H30M-30 99H30M-30 110H30" stroke={steel} strokeWidth={4}/>
  {burn&&<path d="M-20 120C-44 84 -6 88 -12 52Q11 69 8 83L23 73Q35 109 14 120Z" fill="#f98545" stroke={hot} strokeWidth={2}/>}
 </g>
}
function TwinRisk(){
 const [i,set]=useState(0)
 return <>
 <figcaption>각 창고에 5,000,000원씩 보관해요. 각각 전부 잃을 확률은 10%, 그 밖의 손해는 없다고 해요.</figcaption>
 <Choose label="두 사고의 관계" list={['서로 독립','항상 같이 발생']} at={i} set={set}/>
 <StudyGraphic role="img" viewBox="0 0 320 200" aria-label={i?'두 창고가 꼭 함께 타면 동시 손실 확률 10%':'독립인 두 창고가 모두 탈 확률은 1%'}>
  <Tag x={72} y={23}>A · 10%</Tag><Tag x={248} y={23}>B · 10%</Tag>
  <Building x={72} burn/><Building x={248} burn={!!i}/>
  <path d={i?'M126 95H195':'M160 36V126'} stroke={i?hot:blue} strokeWidth={4} strokeDasharray={i?undefined:'7 4'}/>
  <Tag x={160} y={156}>{i?'같이 피해를 볼 확률 10%':'함께 탈 가능성도 있어요'}</Tag>
  <Tag x={160} y={187} fill={i?hot:aqua}>{i?'10번 중 평균 1번':'10% × 10% = 1%'}</Tag>
 </StudyGraphic>
 <Explain title={i?'같이 잃을 확률 10%':'같이 잃을 확률 1%'} result={(i?'두 사건이 함께 일어나므로 10%를 다시 곱하면 안 돼요.':'A가 탄 상황에서도 B가 탈 확률은 10%예요. 그래서 두 확률을 곱해요.')+' 어느 경우든 한 곳당 평균 손실은 500,000원, 합계는 1,000,000원이에요.'}/>
 </>
}

function Grid(){
 const [freq,f]=useState(0),[sev,s]=useState(0),x=freq+2*sev
 const result=['보유','통제와 보유','보험 등 전가','회피 검토'][x]
 return <>
  <figcaption>사고가 얼마나 자주 나는지, 한 번의 손해를 감당할 수 있는지 바꿔 보세요.</figcaption>
  <Choose label="빈도" list={['드물게','자주']} at={freq} set={f}/>
  <Choose label="한 번의 손해" list={['작은 손해','큰 손해']} at={sev} set={s}/>
  <StudyGraphic viewBox="0 0 320 180" role="img" aria-label={(freq?'자주 ':'드물게 ')+(sev?'큰 손해':'작은 손해')+' 발생 시 '+result}>
   <Tag x={127} y={24}>드물게</Tag><Tag x={251} y={24}>자주</Tag>
   <Tag x={34} y={74}>작게</Tag><Tag x={34} y={145}>크게</Tag>
   {['보유','통제·보유','전가','회피 검토'].map((v,k)=><g key={v}>
    <rect x={69+124*(k%2)} y={36+70*Math.floor(k/2)} width={116} height={62} rx={12} fill={k===x?blue:ice}/>
    <Tag x={127+124*(k%2)} y={74+70*Math.floor(k/2)} fill={k===x?paper:ink}>{v}</Tag>
   </g>)}
  </StudyGraphic>
  <Explain title={result+'부터 생각해요'} result={[
   '작고 드문 파손이라면 수리할 돈을 따로 모아 직접 감당하는 방법을 검토해요.',
   '작은 흠집이 반복돼요. 보호 덮개로 횟수를 줄이고 남은 비용은 직접 댈 수 있어요.',
   '드물지만 한 번에 큰돈이 드는 화재예요. 예방에 더해 보험으로 경제적 부담을 나누는 방법을 생각해요.',
   '자주 큰 사고가 나는 공정이라면 위험한 일을 중단하거나 다른 방식으로 대체할 수 있는지 먼저 봐요.'
  ][x]+' 실제 결정은 가능한 대안과 비용에 따라 달라져요.'}/>
 </>
}

function Chain(){
 return <LessonDiagram caption="같은 상자가 떨어져도 어디에서 연결을 끊느냐에 따라 결과가 달라져요." height={193} rows={[
  ['아무 조치 없음','사고에서 손상으로 이어져요','불안정한 상자가 떨어져 사람을 다치게 해요.','마지막 결과에서 한 칸씩 거슬러 올라가면 어떤 상태를 바꿀지 알 수 있어요.'],
  ['미리 고정','사고가 나기 전에 끊어요','상자가 넘어지지 않도록 고정했어요.','위험한 상태를 바로잡아 이 경로의 낙하를 막는 예예요.'],
  ['가림막','떨어져도 사람을 보호해요','상자는 떨어지지만 사람에게 닿지 않았어요.','사고 자체와 사고 후 손상을 구분해요. 가림막으로 사람이 다치는 경로를 끊었어요.']
 ]} draw={n=><>
  {['불안정','낙하','부상'].map((t,i)=>{
   const on=!n||i<n
   return <g key={t}>
    <rect x={27+i*109} y={35} width={34} height={82} rx={7} transform={'rotate('+(on?22:0)+' '+(44+i*109)+' 117)'} fill={on?peach:lime} stroke={on?hot:aqua}/>
    <Tag x={53+i*107} y={150} fill={on?hot:aqua}>{!on?'차단':t}</Tag>
    {i<2&&(n===i+1?<path d={'M'+(109+i*107)+' 35v85'} stroke={aqua} strokeWidth={8}/>:<Path x={126+i*107} y={75} d={'M'+(89+i*107)+' 75h35'} color={on?hot:grey}/>)}
   </g>
  })}
  <Tag x={160} y={184}>{['원인에서 결과까지','고정해 낙하 예방','가림막으로 손상 방지'][n]}</Tag>
 </>}/>
}

function Prevention(){
 return <LessonDiagram caption="창고 화재가 나기 전 선택한 방법이 무엇을 바꾸는지 살펴요." height={169} rows={[
  ['배선 교체','사고 빈도를 줄여요','낡은 전선을 미리 교체해 발화 가능성을 낮춰요.','화재 자체가 일어날 횟수를 줄이는 손실예방의 예예요.'],
  ['자동 소화','한 번의 손해 크기를 줄여요','불이 난 뒤 바로 물을 뿌려 번짐을 줄여요.','손실감소의 예예요. 불이 나는 것과 번지는 것은 다른 단계예요.'],
  ['보험 가입','비용 부담을 나눠요','불이 난 다음 돈을 마련할 방법을 미리 정해 둬요.','보험은 위험재무의 수단이에요. 보험금이 지급돼도 불탄 물건이 처음부터 안전했다는 뜻은 아니에요.']
 ]} draw={n=><>
  <Building x={74} burn={n!==0}/>
  {n===1&&<><path d="M42 15H110M76 15V32" stroke={blue} strokeWidth="6"/>{[-1,0,1].map(i=><path key={i} d={'M76 35l'+i*30+' 34'} stroke={blue} strokeDasharray="5 4" strokeWidth="3"/>)}</>}
  {n===0?<><Path d="M186 73H144" x={142} y={73} deg={180} color={aqua}/><Card x={248} y={72} w={100} text="새 배선" fill={lime}/></>:n===1?<Card x={229} y={72} w={144} text="번짐 억제" fill={lime}/>:<><Card x={241} y={72} w={119} text="보험금" fill={ice}/><Path d="M179 72H142" x={139} y={72} deg={180} color={blue}/></>}
  <Tag x={160} y={157}>{['불이 나기 전','불이 난 직후','보상할 때'][n]}</Tag>
 </>}/>
}

function Threshold(){
 const [n,set]=useState(0),loss=[600000,500000,400000][n],flat=Math.max(0,loss-500000),whole=loss>500000?loss:0
 return <>
  <figcaption>기준은 500,000원이에요. 이 예의 프랜차이즈는 기준을 ‘초과’해야 지급해요.</figcaption>
  <Choose label="손해 선택" list={['600,000원','500,000원','400,000원']} at={n} set={set}/>
  <Bars values={[['손해',loss,grey],['정액공제',flat],['프랜차이즈',whole,aqua]]}/>
  <Explain lead={'손해 '+won(loss)} title={'정액 '+won(flat)+' · 문턱 방식 '+won(whole)} result={['정액은 500,000원을 빼요. 문턱 방식은 손해가 문턱보다 크면 손해액 전부를 줘요.','딱 같은 금액은 초과하지 않았어요. 만약 ‘이상’이라면 이 사례의 문턱 방식은 500,000원을 줘요.','정액을 다 빼기도 전에 금액이 바닥나요. 문턱 방식도 기준에 닿지 않아 주지 않아요.'][n]}/>
 </>
}

function Mix(){
 const [n,set]=useState(0),a=[40,50,80][n],b=100-a,sa=a*16000,sb=b*32000
 return <>
  <figcaption>사고 한 번의 손해는 80,000원이에요. 사고가 날 확률은 A가 20%, B가 40%예요.</figcaption>
  <Choose label="100명 중 A와 B 인원" list={['40명 · 60명','50명씩','80명 · 20명']} at={n} set={set}/>
  <StudyGraphic viewBox="0 0 320 152" role="img" aria-label={'동그라미 한 개는 10명. A '+a+'명, B '+b+'명'}>
   <Tag x={160} y={24}>동그라미 한 개에 10명</Tag>
   {Array.from({length:10},(_,i)=><circle key={i} cx={24+30*i} cy={51} r={12} stroke={ink} strokeWidth={1} fill={10*i<a?blue:peach}/>)}
   <Tag x={160} y={97} fill={blue}>A {a}명 × 16,000원</Tag><Tag x={160} y={130} fill={hot}>B {b}명 × 32,000원</Tag>
  </StudyGraphic>
  <Explain title={'한 명당 평균 '+won((sa+sb)/100)} result={'A '+a+'명의 예상 합계 '+won(sa)+'과 B '+b+'명의 예상 합계 '+won(sb)+'을 더한 '+won(sa+sb)+'을 100명으로 나눠요. 인원수가 같을 때만 두 금액의 단순 평균과 같아요.'}/>
 </>
}

function Suppression(){
 return <LessonDiagram caption="같은 공장도 평가할 때 어떤 설비가 작동한다고 보느냐에 따라 손해 예측이 달라요." height={191} rows={[
  ['방재 성공','제37회 30번은 PML','방재설비와 인력이 정상 작동하는 가정이에요.','그 문제에서 고른 답이에요. 다른 평가기준에서는 PML에 일부 설비의 실패도 가정하므로 뜻을 확인해요.'],
  ['방재 실패','제41회 34번은 possible','영어로 maximum possible loss라 했어요.','방호가 실패해 불이 옆으로 번질 수도 있는 최악의 조건에 가까워요.'],
  ['영어 확인','약자 하나로 결정하지 않아요','제37회 15번은 probable, 제41회 34번은 possible이에요.','두 문제에서 MPL을 서로 다르게 풀어 썼어요. 단어와 설비에 대한 가정부터 읽어 보세요.']
 ]} draw={n=>n===2?<><Card x={160} y={24} text="MPL" fill={lime}/><Path d="M151 46L79 88" x={79} y={88} deg={150}/><Path d="M169 46L241 88" x={241} y={88} deg={30}/><Card x={78} y={113} w={136} text="probable"/><Card x={242} y={113} w={136} text="possible" fill={peach}/><Tag x={78} y={165}>37회 15번</Tag><Tag x={242} y={165}>41회 34번</Tag></>:<>
  <Building x={72} burn/><Building x={248} burn={!!n}/>
  {n?<Path d="M112 43Q160 12 205 42" x={208} y={44} deg={28} color={hot}/>:<path d="M160 36V135" stroke={aqua} strokeWidth={9}/>}
  <Tag x={160} y={170} fill={n?hot:aqua}>{n?'확산 가능성을 가정':'확산을 막는다고 가정'}</Tag>
 </>}/>
}

function Percentile(){
 const [n,pick]=useState(0),goal=[95,96,80][n],start=goal<=80?0:goal<=95?1:2,price=[0,100000,300000][start]
 return <>
  <figcaption>손해가 작은 순서대로 확률을 쌓아요. 원하는 비율에 처음 닿거나 넘어가는 줄을 찾아보세요.</figcaption>
  <Choose label="누적 기준" list={['95%','96%','80%']} at={n} set={pick}/>
  <StudyGraphic viewBox="0 0 320 222" role="img" aria-label={'0원까지 80%, 100,000원까지 95%, 300,000원까지 100%. 목표 '+goal+'%'}>
   {[80,95,100].map((p,i)=><g key={p} transform={'translate(10 '+(i*65+9)+')'}>
    <rect x="0" y="25" rx="7" width="300" height="24" fill={steel}/>
    <rect x="0" y="25" rx="7" width={p*3} height="24" fill={i===start?aqua:i>start?grey:blue}/>
    <Tag x={60} y={18}>{['0원','100,000원','300,000원'][i]}</Tag>
    <Tag x={209} y={18}>{['80%','80 + 15 = 95%','95 + 5 = 100%'][i]}</Tag>
   </g>)}
   <path d={'M'+(10+goal*3)+' 31V196'} stroke={hot} strokeWidth={3} strokeDasharray="6 5"/>
   <Tag x={160} y={216} fill={hot}>점선은 {goal}% 기준</Tag>
  </StudyGraphic>
  <Explain title={goal+'%에 처음 닿는 줄은 '+won(price)} result={['0원인 80%와 100,000원인 15%를 더하면 딱 95%예요. 그 줄의 손해액에서 멈춰요.','두 줄을 합쳐도 95%예요. 96%를 채우려면 세 번째 줄까지 내려가야 해요.','손해가 없을 확률만으로 80%에 닿았어요. 평균 손해가 0원이라는 뜻은 아니에요.'][n]}/>
 </>
}

function Pool(){
 const [k,set]=useState(0),few=[80,30,0][k],price=(few*10000+20*60000)/(few+20)
 return <>
  <figcaption>한 명당 평균 손해가 작은 집단은 10,000원, 큰 집단은 60,000원이에요. 큰 집단 20명은 계속 남아요.</figcaption>
  <Choose label="작은 위험 집단" list={['80명 가입','30명 남음','모두 이탈']} at={k} set={set}/>
  <Bars unit="명" values={[['작은 위험',few,aqua],['큰 위험',20,hot]]} max={80}/>
  <Explain title={'남은 사람당 평균 손해 '+won(price)} result={'작은 위험 '+few+'명과 큰 위험 20명의 예상 손해를 합쳐 '+(few+20)+'명으로 나눠요. 각각의 위험이 그대로여도 위험이 작은 쪽이 나가면 평균 손해가 커져요. 이탈로 구성이 바뀌는 역선택의 예예요.'}/>
 </>
}

function Trick(){
 const [fake,f]=useState(0),[over,o]=useState(0)
 return <>
  <figcaption>보험금을 청구했어요. 실제 사고가 있었는지, 금액을 어떻게 적었는지 확인해요.</figcaption>
  <Choose label="발생 사실" list={['실제 사고','꾸며 낸 사고']} at={fake} set={f}/>
  {!fake&&<Choose label="청구액" list={['사실대로','고의로 부풀림','단순 오기']} at={over} set={o}/>}
  <Sequence at={fake?0:1} items={[[fake?'실제로 없던 사고':'실제 사고','사고 사실 확인'],[fake?'사고부터 거짓':['실제 금액','고의로 과장','실수로 잘못 적음'][over],'청구 내용 확인']]}/>
  <Explain title={fake?'경성사기의 예':['이 사실만으로 사기로 볼 수 없어요','연성사기의 예','오류와 고의를 나눠요'][over]} result={fake?'일어나지 않은 사고를 꾸며 보험금을 청구했어요.':['정확히 사고 내용과 금액을 적은 상황이에요.','실제 사고를 계기로 손해를 알면서 부풀려 청구했어요. 사고 자체가 진짜여도 청구가 거짓일 수 있어요.','금액이 다르다는 사실만으로 속이려 했다고 단정하지 않아요. 오류 경위와 증빙을 살펴요.'][over]}/>
 </>
}

function Gross(){
 const [i,set]=useState(0),rate=[40,25,0][i],price=60000*100/(100-rate)
 return <>
  <figcaption>보상에 쓸 순보험료 60,000원이 남아야 해요. 판매가격에서 비용으로 쓰는 비율만 바꿔 보세요.</figcaption>
  <Choose label="영업보험료에 대한 사업비율" list={['사업비 40%','사업비 25%','사업비 없음']} at={i} set={set}/>
  <Bars values={[['판매가격',price],['사업비',price-60000,hot],['순보험료',60000,aqua]]}/>
  <Explain title={'영업보험료 '+won(price)} result={'100%에서 사업비율 '+rate+'%를 빼면 순보험료의 몫은 '+(100-rate)+'%예요. 60,000원을 '+((100-rate)/100)+'로 나눠요. 답에서 사업비 '+won(price-60000)+'을 빼면 다시 60,000원이 돼요.'}/>
 </>
}

function Rate(){
 const [n,set]=useState(0),z=[50,0,100][n],change=z*60/100
 return <>
  <figcaption>예정손해율은 50%, 실제는 80%예요. 실제 경험을 가격 변경에 얼마나 반영할지 바꿔요.</figcaption>
  <Choose label="신뢰도" list={['절반','반영 안 함','전부']} at={n} set={set}/>
  <Bars unit="%" max={60} values={[['상대 증가율',60,grey],['반영한 조정률',change,aqua]]}/>
  <Explain title={'조정률 '+change+'%'} result={'80을 50으로 나누면 1.6배예요. 원래 1배를 빼면 0.6배, 즉 60% 높아요. 이 차이의 '+z+'%를 반영하면 '+change+'%예요. 단순 차이 30%포인트를 반영한 값과 구별해요.'}/>
 </>
}

function Weight(){
 const [n,set]=useState(0),z=[50,75,0,100][n],old=50*(100-z)/100,recent=40*z/100
 return <>
  <figcaption>기존 예정손해율은 50%, 최근 실제 손해율은 40%예요. 최근 자료의 비중을 바꿔요.</figcaption>
  <Choose label="최근 자료에 둘 무게" list={['절반씩','최근 75%','기존만','최근만']} at={n} set={set}/>
  <Bars max={50} unit="%" values={[['기존 몫',old,grey],['최근 몫',recent],['다음 예상치',old+recent,aqua]]}/>
  <Explain title={'다음 예상 손해율 '+(old+recent)+'%'} result={'50%의 '+(100-z)+'%인 '+old+'%와 40%의 '+z+'%인 '+recent+'%를 더해요. 둘에 준 무게 합계는 100%예요. 결과는 40%와 50% 사이 또는 두 끝값이에요.'}/>
 </>
}

function Earned(){
 const [n,set]=useState(0),months=[3,6,9,12][n],past=10000*months
 return <>
  <figcaption>1년 보험료 120,000원을 먼저 냈어요. 이 연습에서는 매달 같은 금액만큼 보장해요.</figcaption>
  <Choose label="보장한 기간" list={['3개월','6개월','9개월','12개월']} at={n} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 179" aria-label={months+'개월 경과, '+(12-months)+'개월 남음'}>
   {Array.from({length:12},(_,k)=><g key={k}>
     <rect x={6+51*(k%6)} y={7+56*Math.floor(k/6)} width={46} height={48} rx={8} fill={k<months?blue:ice}/>
     <Tag x={29+51*(k%6)} y={37+56*Math.floor(k/6)} fill={k<months?paper:ink}>{k+1}</Tag>
   </g>)}
   <Tag x={160} y={139} fill={blue}>경과 {won(past)}</Tag>
   <Tag x={160} y={168}>미경과 {won(120000-past)}</Tag>
  </StudyGraphic>
  <Explain title={'보장한 몫 '+won(past)} result={'한 달 10,000원씩 '+months+'개월이 지났어요. 받은 돈 중 '+won(120000-past)+'은 앞으로 보장할 몫이에요. 둘을 합치면 받은 120,000원과 같아요.'}/>
 </>
}

function Incurred(){
 const [n,set]=useState(0),end=[500000,200000,100000][n],actual=400000+end-200000
 return <>
  <figcaption>기초에 미지급 200,000원이 있었고 올해 400,000원을 지급했어요. 기말에 남은 미지급 추정액만 바꿔요. 조사비 등은 생략해요.</figcaption>
  <Choose label="기말 미지급액" list={['500,000원','200,000원','100,000원']} at={n} set={set}/>
  <Bars values={[['올해 지급',400000,grey],['기말 더하기',end],['기초 빼기',200000,hot],['발생손해',actual,aqua]]}/>
  <Explain title={'발생손해액 '+won(actual)} result={'400,000원에 연말 미지급액 '+won(end)+'을 더하고 이미 앞 기간에 잡힌 200,000원을 빼요. '+['미지급액이 늘어 지급한 돈보다 커요.','미지급액에 변화가 없어 지급한 돈과 같아요.','미지급액이 줄어 지급한 돈보다 작아요.'][n]}/>
 </>
}

function Combined(){
 const [n,set]=useState(0),rate=[68,75,82][n],c=rate+25
 return <>
  <figcaption>사업비율을 25%로 두고 손해율을 바꿔요. 두 비율의 합계를 기준으로만 판단하는 연습이에요.</figcaption>
  <Choose label="손해율" list={['손해율 68%','손해율 75%','손해율 82%']} at={n} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 153" aria-label={'손해율 '+rate+'%와 사업비율 25%를 더하면 '+c+'%'}>
    <Tag x={261} y={29}>100%</Tag>
    <rect x={11} y={53} width={rate*2.5} height={48} fill={blue}/>
    <rect x={11+rate*2.5} y={53} width={62.5} height={48} fill={aqua}/>
    <path d="M261 36V62M261 92V110" stroke={ink} strokeWidth={3} strokeDasharray="6 4"/>
    <Tag x={92} y={83} fill={paper}>{rate}%</Tag>
    <Tag x={41+rate*2.5} y={83} fill={paper}>25%</Tag>
    <Tag x={77} y={140} fill={blue}>손해율</Tag>
    <Tag x={211} y={140} fill={aqua}>사업비율</Tag>
  </StudyGraphic>
  <Explain title={'합산비율 '+c+'%'} result={rate+'%에 25%를 더한 값이에요. '+['100%보다 낮아 보험영업에 이익이 난 쪽을 가리켜요.','100%로 보험영업 손익이 균형을 이루는 경계예요.','100%보다 높아 보험영업에 손실이 난 쪽을 가리켜요.'][n]+' 투자수익까지 포함한 당기순이익은 이 값만으로 확정할 수 없어요.'}/>
 </>
}

function LateReport(){
 const [n,set]=useState(0)
 return <>
  <figcaption>12월 31일에 결산해요. 아직 보상금이 지급되지 않은 한 사건의 날짜를 바꿔 보세요.</figcaption>
  <Choose label="발생과 접수" list={['접수가 내년','둘 다 올해','사고도 내년']} at={n} set={set}/>
  <Sequence at={n===0?1:n===1?2:0} items={n===0?[['12월 28일','사고'],['12월 31일','결산'],['1월 5일','사고 접수']]:n===1?[['12월 28일','사고'],['12월 30일','사고 접수'],['12월 31일','결산']]:[['12월 31일','결산'],['1월 2일','사고'],['1월 5일','사고 접수']]}/>
  <Explain title={['사고는 났지만 미보고','이미 접수된 미지급 손해','아직 일어나지 않은 사고'][n]} result={['결산 때 이미 사고가 났지만 아직 보고되지 않았어요. 좁은 뜻의 IBNR이에요.','이미 보고됐지만 지급 전인 사건이에요. 개별 추산액 등을 확인하고 미보고 손해와 이중으로 잡지 않아요.','결산일 뒤 발생한 사고예요. 올해 발생한 미보고 손해에 넣으면 안 돼요.'][n]}/>
 </>
}

function Develop(){
 const [i,set]=useState(0),past=[120,150,100][i],f=past/100,next=800000*f
 return <>
  <figcaption>과거 사고 집단의 1년째 누적액은 1,000,000원이에요. 새 집단은 같은 시점에 800,000원이에요.</figcaption>
  <Choose label="과거 집단의 2년째 누적액" list={['1,200,000원','1,500,000원','1,000,000원']} at={i} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 150" aria-label={'과거와 같은 '+f+'배로 자란다고 가정하면 새 집단의 2년째 추정액은 '+won(next)}>
   <Tag x={140} y={24}>1년째</Tag><Tag x={256} y={24}>2년째</Tag>
   {['과거','올해'].map((v,j)=><g key={v} transform={'translate(0 '+(56+59*j)+')'}>
    <Tag x={36} y={6}>{v}</Tag>
    <Card x={135} y={0} w={104} text={j?'80만 원':'100만 원'}/>
    <Card x={254} y={0} w={118} fill={j?lime:ice} text={j?Math.round(next/10000)+'만 원':past+'만 원'}/>
   </g>)}
  </StudyGraphic>
  <Explain title={'추정액 '+won(next)} result={'과거 2년째 금액을 1년째 금액으로 나누면 '+f+'배예요. 같은 추세라고 가정해 새 집단의 800,000원에 '+f+'를 곱해요. 사고 구성이 달라지면 이 가정부터 다시 살펴요.'}/>
 </>
}

function Solvency(){
 const [i,set]=useState(0),have=[80,100,130][i]
 return <>
  <figcaption>필요한 요구자본은 100억 원이에요. 손실을 흡수할 가용자본만 바꿔 봐요.</figcaption>
  <Choose label="가용자본" list={['80억 원','100억 원','130억 원']} at={i} set={set}/>
  <Bars unit="억 원" max={130} values={[['가용자본',have,have<100?hot:aqua],['요구자본',100,grey]]}/>
  <Explain title={'지급여력비율 '+have+'%'} result={'가용자본 '+have+'억 원을 요구자본 100억 원으로 나눠 백분율로 읽어요. '+(have<100?'100%에 모자라요.':have===100?'정확히 100%이므로 100% 이상에 들어가요.':'이 100% 기준보다 높아요.')+' 기본자본만 따로 비교하는 비율은 이 숫자로 확정할 수 없어요.'}/>
 </>
}

function Annual(){
 const [i,set]=useState(0),used=[120000,0,200000][i],x=yearly(150000,200000,used)
 return <>
  <figcaption>같은 보험연도에 총 200,000원을 내가 부담해요. 이번 손해는 150,000원이고 다른 제한은 없어요.</figcaption>
  <Choose label="이미 충족한 연간 공제액" list={['120,000원','처음 발생','전부 채움']} at={i} set={set}/>
  <Bars values={[['이미 낸 돈',used,grey],['남은 공제',x.left,hot],['이번 부담',x.deduct,hot],['받을 돈',x.paid,aqua]]}/>
  <Explain title={'이번 보험금 '+won(x.paid)} result={'공제 기준에서 그동안 부담한 '+won(used)+'을 빼면 '+won(x.left)+'이 남아요. 이번 손해 중 '+won(x.deduct)+'만 직접 내고 나머지를 받아요.'}/>
 </>
}

function Vanish(){
 const [i,set]=useState(0),loss=[500000,2100000,3000000,50000][i],x=disappearing(loss)
 return <>
  <figcaption>손해에서 100,000원을 먼저 빼고 남은 금액을 105%로 늘리는 예예요. 한도는 충분하고 실제 손해를 넘겨 받지는 않아요.</figcaption>
  <Choose label="사고 손해" list={['500,000원','2,100,000원','3,000,000원','50,000원']} at={i} set={set}/>
  <Bars values={[['손해',loss,grey],['처음 뺀 뒤',x.base],['보험금',x.paid,aqua],['남은 부담',x.retained,hot]]}/>
  <Explain title={'내 부담 '+won(x.retained)} result={'0원 아래로 내려가지 않게 뺀 금액은 '+won(x.base)+'이에요. 1.05배로 조정하면 '+won(Math.round(x.base*1.05))+'이에요. '+['결국 손해에서 보험금을 뺀 80,000원이 남아요.','이 지점에서 보험금과 손해가 처음 같아져 부담이 사라져요.','실제 손해가 더 작으므로 3,000,000원까지만 받아요.','처음 공제액보다 손해가 작아 보험금은 0원이에요.'][i]}/>
 </>
}

function Eighty(){
 const [i,set]=useState(0),limit=[60000000,80000000,100000000][i],x=contribution(limit,false,10000000,0)
 return <>
  <figcaption>재산가치 1억 원에 80% 가입을 요구하고, 부족하면 비례 보상하는 약정이에요. 손해는 10,000,000원이고 별도 공제는 없어요.</figcaption>
  <Choose label="실제 가입금액" list={['6,000만 원','8,000만 원','1억 원']} at={i} set={set}/>
  <Bars values={[['필요액',80000000,grey],['가입액',limit],['손해액',10000000,grey],['보험금',x.paid,aqua]]}/>
  <Explain title={'보험금 '+won(x.paid)} result={'가입액 '+won(limit)+'을 필요한 금액 80,000,000원과 비교해요. '+(i===0?'4분의 3만 채웠으니 손해의 75%를 받아요.':'필요한 금액을 채워 비례 감액하지 않아요. 손해보다 더 받지도 않아요.')}/>
 </>
}

function BeforeAfter(){
 const [i,set]=useState(0),x=contribution(60000000,i===0)
 return <>
  <figcaption>손해 50,000,000원, 공제액 10,000,000원, 보상비율 75%예요. 문제에서 어떤 순서를 지정했나요?</figcaption>
  <Choose label="약정의 적용 순서" list={['공제부터','비례부터']} at={i} set={set}/>
  <Sequence at={1} items={[[i?'비율부터 곱해요':'공제액부터 빼요',won(x.left)],[i?'공제액을 빼요':'비율을 곱해요',won(x.paid)]]}/>
  <Explain title={'받을 돈 '+won(x.paid)} result={i?'손해의 75%인 37,500,000원을 구한 다음 10,000,000원을 빼요.':'10,000,000원을 먼저 빼고 남은 40,000,000원의 75%를 받아요. 순서를 바꾸면 공제에도 75%가 적용되는지가 달라져요.'}/>
 </>
}

function Missing(){
 const [i,set]=useState(0),limit=[600000,100000,1000000][i],x=recovery(limit)
 return <>
  <figcaption>손해 1,000,000원 중 같은 손해를 보장하는 보험금 800,000원을 받았어요. 미보상 손해를 우선하는 예예요.</figcaption>
  <Choose label="가해자 책임액" list={['600,000원','100,000원','1,000,000원']} at={i} set={set}/>
  <Bars max={1000000} values={[['가해자 책임',limit],['미보상 손해',x.missing,grey],['피해자 몫',x.claim,aqua],['보험사 몫',x.recover,hot]]}/>
  <Explain title={'보험사의 대위 한도 '+won(x.recover)} result={'가해자가 배상할 '+won(limit)+'에서 피해자가 덜 받은 200,000원 중 '+won(x.claim)+'을 먼저 남겨요. '+(i===1?'피해자도 100,000원이 부족해 보험사에 돌아갈 돈은 없어요.':'남은 금액 중 보험사가 실제 준 보험금까지만 그 권리를 넘겨받아요.')}/>
 </>
}

function Debris(){
 const [n,set]=useState(0),remove=[60000000,100000000,20000000][n],used=Math.min(70000000,remove),extra=used/2,total=350000000+extra
 return <>
  <figcaption>가입액 4억 원, 가액 8억 원, 화재 손해액 7억 원이에요. 이 문제의 보통약관을 적용하고 적격 잔해제거비용만 바꿔요.</figcaption>
  <Choose label="제거비용" list={['6,000만 원','1억 원','2,000만 원']} at={n} set={set}/>
  <Sequence at={1} items={[['손해액의 10% 이내',won(used)],['가입 비율 절반 적용',won(extra)],['재물 보험금과 합계',won(total)]]}/>
  <Explain title={'합계 '+won(total)} result={'제거비용 '+won(remove)+' 중 손해액의 10%인 70,000,000원 한도를 먼저 확인해요. 인정한 금액의 절반인 '+won(extra)+'을 재물 보험금 350,000,000원에 더해요. 합계도 가입 한도 4억 원 이내예요.'}/>
 </>
}

function Sales(){
 return <LessonDiagram caption="판매자가 물건부터 보내고 대금을 못 받았어요. 누가 보험을 들었는지 바꿔 봐요." height={215} rows={[
  ['판매자가 가입','신용보험을 살펴요','외상값을 받을 판매자가 스스로 가입해요.','신용보험의 전형적인 구조예요. 구매자가 약정한 원인으로 대금을 갚지 못해 생긴 손해를 보장해요.'],
  ['구매자가 가입','보증보험을 살펴요','외상값을 줘야 하는 구매자가 보험계약자가 돼요.','보험계약자인 구매자가 약속을 이행하지 않아 돈을 받을 피보험자에게 생긴 손해를 보장하는 구조예요.']
 ]} draw={i=><>
  <Card x={68} y={44} w={128} text="판매자" fill={lime}/><Card x={252} y={44} w={128} text="구매자" fill={peach}/>
  <Path d="M132 44H184" x={186} y={44}/><Tag x={160} y={25} size={16}>물건</Tag>
  <Card x={160} y={187} w={132} text="보험회사"/>
  <Path d={i?'M253 68V122L187 159':'M94 69L144 158'} x={i?187:144} y={159} deg={i?151:60} color={blue}/>
  <Tag x={i?264:170} y={101} fill={blue}>가입</Tag>
  <Path d="M89 182Q30 168 30 72" x={30} y={72} deg={270} color={aqua}/>
  <Tag x={67} y={149} fill={aqua}>보상</Tag>
 </>}/>
}

function Quota(){
 const [i,set]=useState(0),limit=[2000000,1000000,500000][i],x=surplus(limit,400000)
 return <>
  <figcaption>보험회사가 계약마다 500,000원을 보유하고 초과액은 모두 넘길 수 있다고 해요. 손해는 400,000원으로 같아요.</figcaption>
  <Choose label="보험금액" list={['2,000,000원','1,000,000원','500,000원']} at={i} set={set}/>
  <Bars values={[['보험금액',limit,grey],['넘긴 금액',x.ceded],['실제 손해',x.insured,grey],['재보험금',x.recover,aqua]]}/>
  <Explain title={'넘긴 비율 '+(x.ceded/limit*100)+'% · 재보험금 '+won(x.recover)} result={'계약할 때 보험금액 중 '+won(x.ceded)+'을 재보험으로 넘겨요. 그 비율을 사고 손해 400,000원에 곱해요. 이후 손해에서 보유액을 다시 빼지 않아요.'}/>
 </>
}

function Layer(){
 const [i,set]=useState(0),loss=[750000,1050000,400000,900000][i],x=layer(loss)
 return <>
  <figcaption>한 번의 손해가 400,000원을 넘으면 그 위 500,000원까지 재보험이 맡아요. 높이가 손해액을 뜻해요.</figcaption>
  <Choose label="실제 손해" list={['750,000원','1,050,000원','400,000원','900,000원']} at={i} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 258" aria-label={'아래 '+won(x.before)+'과 맨 위 '+won(x.after)+'은 원보험사, 중간 '+won(x.recover)+'은 재보험사'}>
   <rect x={12} y={16} width={82} height={220} rx={6} fill={ice}/>
   <rect x={12} y={236-x.before/5000} width={82} height={x.before/5000} fill={grey}/>
   <rect x={12} y={156-x.recover/5000} width={82} height={x.recover/5000} fill={aqua}/>
   <rect x={12} y={56-x.after/5000} width={82} height={x.after/5000} fill={hot}/>
   {[56,156,236].map(y=><path key={y} d={'M5 '+y+'H310'} stroke={ink} strokeWidth={1.5} strokeDasharray="5 5"/>)}
   <Tag x={203} y={39} fill={hot}>초과 {won(x.after)}</Tag>
   <Tag x={203} y={95}>재보험사</Tag><Tag x={203} y={127} fill={aqua}>{won(x.recover)}</Tag>
   <Tag x={203} y={187}>원보험사 보유</Tag><Tag x={203} y={218}>{won(x.before)}</Tag>
  </StudyGraphic>
  <Explain title={'재보험금 '+won(x.recover)} result={'총손해 '+won(loss)+'에서 먼저 원보험사가 맡는 '+won(x.before)+'을 빼요. 남은 손해 중 재보험 한도까지 지급하고 그 위 '+won(x.after)+'은 여기서는 원보험사에 남아요. 그래서 원보험사 부담은 '+won(x.net)+'이에요.'}/>
 </>
}

function Bundle(){
 const [n,set]=useState(0),amount=[0,300000,600000][n]
 return <>
  <figcaption>태풍 한 번에 A 창고 400,000원, B 창고 400,000원, 다른 날 C 창고에 화재 300,000원이 발생했어요. 계산 단위마다 500,000원을 빼고 남은 금액은 모두 보장한다고 가정해요.</figcaption>
  <Choose label="묶는 기준" list={['창고별','사건별','한 해 합계']} at={n} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 166" aria-label={['A와 B와 C를 각각','A와 B는 같은 사건, C는 다른 사건','A와 B와 C를 한 해로'][n]+' 계산해요'}>
   {(n===0?[[6,94],[113,94],[220,94]]:n===1?[[6,201],[220,94]]:[[6,308]]).map(([x,w])=><rect key={x} x={x} width={w} y={28} height={96} rx={12} fill={ice} stroke={blue} strokeWidth={2.5}/>)}
   <Tag x={106} y={20}>같은 태풍</Tag><Tag x={266} y={20}>다른 불</Tag>
   {['A','B','C'].map((a,i)=><g key={a}>
    <Tag x={53+i*107} y={65}>{a}</Tag><Tag x={53+i*107} y={100}>{(i===2?'30':'40')+'만 원'}</Tag>
   </g>)}
   <Tag x={160} y={154} fill={aqua}>{3-n}묶음으로 계산</Tag>
  </StudyGraphic>
  <Explain title={'재보험금 합계 '+won(amount)} result={['각 창고의 손해가 500,000원을 넘지 않아요.','같은 태풍 손해 800,000원에서 500,000원을 빼요. 별개의 화재에서는 기준에 못 미쳐요.','연간 누적 손해 1,100,000원에서 기준액을 한 번만 빼요.'][n]+' 실제 계약의 사고 정의와 한도, 기간은 별도로 읽어요.'}/>
 </>
}

function Exit(){
 return <LessonDiagram caption="재보험 특약의 새 접수가 끝났어요. 기존 계약이나 손해를 언제까지 맡을까요?" height={168} rows={[
  ['런오프','기존 위험은 이어져요','새 계약만 멈추고 기존 책임은 약정에 따라 이어져요.','특약 종료 시점과 이미 넘긴 개별 위험의 만기나 정산일이 다를 수 있어요.'],
  ['컷오프','정한 시점에 책임을 끊어요','남은 위험을 약정한 날짜에 잘라 처리해요.','장래 책임을 누가 인수하는지, 미경과보험료나 미지급 손해를 어떻게 정산하는지 확인해요.'],
  ['선셋','손해 통지 마감에 주목해요','약정한 기한까지 알렸는지 확인해요.','기한이 지난 뒤 통지한 손해의 보장 여부를 정하는 조항이에요. 특약 종료와 같은 날이라고 단정하지 않아요.']
 ]} draw={i=><>
  <rect x={17} y={64} width={286} height={37} fill={ice} stroke="none" rx={4}/>
  <rect x={17} y={64} width={[286,117,226][i]} height={37} fill={blue} stroke="none" rx={4}/>
  <path d="M134 44V125" stroke={hot} strokeWidth={3} strokeDasharray="6 6"/>
  <Tag x={127} y={32}>새 접수 끝</Tag>
  {i===2&&<path d="M243 45V127" stroke={aqua} strokeWidth="5"/>}
  <Tag x={[235,134,229][i]} y={149} fill={i===1?hot:aqua}>{['기존 책임 유지','책임 단절','통지 마감'][i]}</Tag>
 </>}/>
}

function CatBond(){
 const [i,set]=useState(0),out=[0,400000,1000000][i]
 return <>
  <figcaption>대재해채권에 투자한 원금 1,000,000원을 준비해 뒀어요. 약정한 지급 조건과 손실 비율을 바꿔요. 이자 등은 생략해요.</figcaption>
  <Choose label="원금에서 지급하는 비율" list={['조건 미달','40% 지급','전액 지급']} at={i} set={set}/>
  <Bars max={1000000} values={[['준비 원금',1000000,grey],['재해 보전',out,aqua],['남은 원금',1000000-out]]}/>
  <Explain title={'투자자 원금 손실 '+won(out)} result={'재해의 크기나 약정 지표 등이 조건을 채우면 원금 일부 또는 전부가 재해 보전에 쓰일 수 있어요. 이 경우 원금 중 '+won(1000000-out)+'이 남아요. 재해 위험을 자본시장의 투자자가 나눠 맡아요.'}/>
 </>
}

function Rain(){
 const [rain,r]=useState(0),[broken,b]=useState(0),loss=broken?800000:0,pay=rain?500000:0
 return <>
  <figcaption>관측소 하루 강수량이 100mm 이상이면 500,000원을 주는 가상 계약이에요. 지표와 실제 피해를 따로 바꿔 보세요.</figcaption>
  <Choose label="관측소 강수량" list={['99mm','100mm']} at={rain} set={r}/>
  <Choose label="가게 실제 피해" list={['피해 없음','800,000원 피해']} at={broken} set={b}/>
  <Bars max={800000} values={[['실제 피해',loss,hot],['약정 지급',pay,aqua]]}/>
  <Explain title={'지표에 따른 지급액 '+won(pay)} result={(rain?'100mm는 기준을 채워요.':'99mm는 기준에 1mm 못 미쳐요.')+' 가게의 손해 '+won(loss)+'과 지표로 정한 돈의 차이는 '+won(Math.abs(pay-loss))+'이에요. 손해와 보상이 어긋날 위험을 베이시스 리스크라고 해요.'}/>
 </>
}

function Boundary(){
 return <LessonDiagram caption="독립손해사정사가 어느 선까지 일을 맡을 수 있는지 살펴요." height={192} rows={[
  ['사정 서류','관련 서류의 제출 대행','사정 업무에 관련된 서류를 작성하고 제출해요.','손해 사실, 약관 적용과 손해액 산정 등 법에서 정한 업무에 관련된 서류예요.'],
  ['의견 진술','사정 근거를 설명해요','손해액을 산정한 이유를 보험회사에 설명해요.','보험회사에 대한 의견 진술은 손해사정 업무에 포함돼요.'],
  ['보험금 청구','청구를 대신하지 않아요','보험금 청구 대행은 금지돼요.','사정을 위한 서류를 대신 내는 일과 보험금을 달라고 대신 청구하는 일은 달라요.'],
  ['금액 합의','합의나 절충을 맡지 않아요','보험회사와 합의할 금액을 흥정하는 것은 금지돼요.','손해액을 산정해 의견을 내는 것과 당사자를 대신하여 합의하는 것을 나눠요.']
 ]} draw={n=><>
  <Card x={160} y={27} w={185} text="독립손해사정사"/>
  <Path d="M160 50V125" x={160} y={129} deg={90} color={n<2?aqua:hot}/>
  {n>1&&<path d="M144 72L176 104M176 72L144 104" stroke={hot} strokeWidth="7"/>}
  <Tag x={77} y={95}>{['관련 서류','사정 의견','대리 청구','대리 합의'][n]}</Tag>
  <Tag x={239} y={95} fill={n<2?aqua:hot}>{n<2?'허용':'금지'}</Tag>
  <Card x={160} y={157} w={144} text="보험회사" fill={n<2?lime:peach}/>
 </>}/>
}

function Crash({split=false}:{split?:boolean}){
 const [n,set]=useState(0),[mode,pick]=useState(Number(split)),pct=[40,75,25][n],x=collision(3000000,1000000,pct)
 const toB='A가 B에게 '+won(x.toB),toA='B가 A에게 '+won(x.toA)
 const result=x.net===0?'차액은 0원':(x.net>0?'A가 B에게 ':'B가 A에게 ')+won(Math.abs(x.net))
 return <>
  <figcaption>A의 손해는 3,000,000원, B의 손해는 1,000,000원이에요. 과실 외 다른 조정은 없어요.</figcaption>
  <Choose label="A의 과실" list={['A 40%','A 75%','A 25%']} at={n} set={set}/>
  <Choose label="정산 방법" list={['차액만','각각 지급']} at={mode} set={pick}/>
  <StudyGraphic role="img" viewBox="0 0 320 239" aria-label={toB+', '+toA+(mode?'':', 차액만 정산하면 '+result)}>
   <Card x={62} y={26} w={112} text={'A '+pct+'%'}/>
   <Card x={258} y={26} w={112} text={'B '+(100-pct)+'%'} fill={lime}/>
   <Tag x={62} y={76} size={17}>손해 300만 원</Tag><Tag x={258} y={76} size={17}>손해 100만 원</Tag>
   <Tag x={160} y={118} fill={blue}>{toB}</Tag>
   <Path x={296} y={135} d="M24 135H292" color={blue}/>
   <Tag x={160} y={173} fill={aqua}>{toA}</Tag>
   <Path x={24} y={190} deg={180} d="M296 190H28" color={aqua}/>
   <Tag x={160} y={228}>{mode?'두 화살표 그대로 지급':result}</Tag>
  </StudyGraphic>
  <Explain lead={toB+'. '+toA} title={mode?'두 방향을 모두 남겨요':result} result={'A가 줄 돈은 B의 손해 1,000,000원에 '+pct+'%를 곱한 '+won(x.toB)+'이에요. B가 줄 돈은 A의 손해 3,000,000원에 '+(100-pct)+'%를 곱한 '+won(x.toA)+'이에요. '+(mode?'교차책임은 두 금액을 각각 써요.':'순액은 큰 쪽에서 작은 쪽을 빼요.')}/>
 </>
}
function Cross(){return <Crash split/>}

function Health(){
 const [i,set]=useState(0),[old,age]=useState(0),rate=[80,60,100][i],total=10000*rate
 const patient=old?total-600000:4000*rate,fund=total-patient
 return <>
  <figcaption>이미 든 치료비 1,000,000원 중 건강보험공단이 600,000원을 부담했어요. 제3자에 대한 손해배상 예예요.</figcaption>
  <Choose label="판례" list={['변경 후','종전 계산']} at={old} set={age}/>
  <Choose label="가해자 책임비율" list={['80% 책임','60% 책임','100% 책임']} at={i} set={set}/>
  <Bars max={1000000} values={[['가해자 책임',total,grey],['피해자 청구',patient,aqua],['공단 대위',fund]]}/>
  <Explain lead={'가해자 책임비율 '+rate+'%. '+(old?'종전 계산.':'변경 후.')} title={(old?'종전 비교용 · ':'변경 후 · ')+'피해자 '+won(patient)} result={(old?'종전 계산은 전체에 책임비율을 적용한 금액에서 공단부담금 600,000원을 빼요. 지금 이 사례의 계산 순서와 달라요.':'2021년 3월 18일 전원합의체 판결을 반영해요. 공단 몫을 뺀 400,000원에 '+rate+'%를 적용해요.')+' 공단 몫 '+won(fund)+'과 합치면 책임액 '+won(total)+'이에요.'}/>
 </>
}

function Direct(){
 return <LessonDiagram caption="누가 누구에게 돈을 달라고 했는지, 화살표의 꼬리부터 읽어 보세요." height={210} rows={[
  ['가해자에게','피해자의 손해배상 청구','피해자가 가해자에게 배상을 요구해요.','법률상 누가 손해를 배상해야 할지 확인해요.'],
  ['보험사에게','피해자의 직접청구','피해자가 가해자의 책임보험사에 바로 청구해요.','피보험자가 책임질 사고인지 확인하고 상법상 보험금액 한도 등을 살펴요. 보험사에서 피보험자에게 알리는 일과 피보험자의 허락을 받는 일은 달라요.'],
  ['먼저 받은 뒤','지급한 보험사의 대위','피해자의 손해를 메운 보험사가 가해자에게 청구해요.','같은 재산 손해를 지급한 피해자 쪽 보험사가 그 권리를 넘겨받는 예예요. 피보험자에게 남은 손해를 방해하지 않는지도 살펴요.']
 ]} draw={n=><>
  <Card x={76} y={30} w={122} text="피해자" fill={lime}/><Card x={245} y={30} w={120} text="가해자" fill={peach}/>
  <Card x={76} y={176} w={146} text="피해자 보험사"/><Card x={245} y={176} w={146} text="책임보험사"/>
  {n===0?<><Path x={183} y={30} d="M138 30H180" color={blue}/><Tag x={160} y={110}>가해자에게 배상 요구</Tag></>:n===1?<><Path x={247} y={151} d="M76 52V113H247V148" deg={90} color={blue}/><Tag x={175} y={92} fill={blue}>바로 청구</Tag></>:<>
   <Path d="M57 154V57" x={57} y={54} deg={270} color={aqua}/><Tag x={93} y={88} fill={aqua}>지급</Tag>
   <Path d="M101 151V125H247V54" x={247} y={53} deg={270} color={blue}/><Tag x={196} y={112} fill={blue}>대위</Tag>
  </>}
 </>}/>
}

function Basis(){
 const [i,set]=useState(0)
 return <>
  <figcaption>2025년에 실수가 있었고 그해에 손해가 발생했어요. 두 보험이 사고를 다루는 기준을 바꿔요.</figcaption>
  <Choose label="기준" list={['사고발생','최초 배상청구','보험사 보고']} at={i} set={set}/>
  <Sequence at={i} items={[['2025년 11월','업무상 손해가 발생'],['2026년 12월','첫 배상 요구를 받음'],['2027년 1월','피보험자가 보험사에 알림']]}/>
  <Explain title={['2025년 사고일부터','2026년 청구일부터','보고는 별도의 날짜예요'][i]} result={[
   '사고발생기준은 손해가 난 시점이 속한 계약부터 봐요. 약관에서 어떤 사건을 사고로 정했는지 읽어요.',
   '피해자가 처음 손해를 갚으라고 한 해예요. 소급담보일, 과거에 알던 사정과 보고 기한을 확인한 뒤 보장 여부를 결정해요.',
   '보험사에 알린 날만 보고 2027년 계약이라고 정하지 않아요. 보고 기한과 연장보고기간 유무도 별도로 확인해요.'
  ][i]}/>
 </>
}

function Umbrella(){
 const [n,set]=useState(0),loss=[150000000,80000000,230000000][n],bottom=Math.min(100000000,loss),top=Math.min(100000000,loss-bottom)
 return <>
  <figcaption>같은 사고를 보장하는 기초 보험과 우산형 보험의 각 한도가 1억 원이고 다른 공제는 없는 예예요.</figcaption>
  <Choose label="배상책임액" list={['1억 5,000만 원','8,000만 원','2억 3,000만 원']} at={n} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 260" aria-label={'기초 보험 '+won(bottom)+' 우산형 '+won(top)+' 남은 책임 '+won(loss-top-bottom)}>
    <path d="M41 60Q160 -44 279 60Q219 40 160 60Q101 40 41 60Z" fill={blue} stroke={ink} strokeWidth="2"/>
    <path d="M160 6V13" stroke={ink} strokeWidth="4"/>
    {[bottom,top].map((amount,j)=><g key={j} transform={'translate(12 '+(158-j*86)+')'}>
     <rect width={296} height={76} rx={8} fill={ice}/>
     <rect width={296*amount/1e8} height={76} rx={8} fill={j?peach:lime}/>
     <Tag x={148} y={28}>{j?'우산형':'기초 보험'}</Tag><Tag x={148} y={59}>{won(amount)}</Tag>
    </g>)}
  </StudyGraphic>
  <Explain title={'위에서 보장하는 돈 '+won(top)} result={'아래 보험 '+won(bottom)+'을 먼저 채우고 위 한도를 적용해요. 두 보험 밖에 남은 책임은 '+won(loss-top-bottom)+'이에요. 기초 보험에서 제외하는 위험은 우산형 약관을 별도로 살펴요.'}/>
 </>
}

function Triple(){
 const [known,k]=useState(1),[action,a]=useState(0),[damage,d]=useState(1)
 return <>
  <figcaption>제품 결함과 손해의 인과관계는 인정됐다고 해요. 제조물책임법의 가중배상 요건을 바꿔요.</figcaption>
  <Choose label="결함을 알았나요" list={['몰랐음','알았음']} at={known} set={k}/>
  <Choose label="필요한 조치" list={['하지 않음','조치함']} at={action} set={a}/>
  <Choose label="중대한 신체 피해" list={['재산 피해만','중대한 부상']} at={damage} set={d}/>
  <Conditions how="모두" result="가중배상 검토" rows={[['제조업자의 결함 인식',known?'알았어요':'몰랐어요',!!known],['필요한 조치 누락',action?'필요한 조치를 함':'필요한 조치를 안 함',!action],['중대한 생명·신체 손해',damage?'중대한 부상':'재산만 손해',!!damage]]}/>
  <Explain title={(known&&!action&&damage)?'최대 3배까지 검토해요':'가중배상 조건이 모자라요'} result={(known&&!action&&damage)?'그 조치 누락으로 중대한 부상이 생겼다는 관계도 확인해요. 손해액의 3배는 상한이에요. 법원이 사정을 고려해 정해요.':'결함을 알았는지, 필요한 조치를 하지 않았는지, 그 결과 중대한 생명·신체 손해가 났는지 모두 필요해요. 일반 배상책임은 따로 살펴요.'}/>
 </>
}

function Rest(){
 const [n,set]=useState(0),days=[3,4,5][n],pay=days>3?days*112000:0
 return <>
 <figcaption>업무상 재해로 요양하느라 일을 못 했어요. 하루 평균임금은 160,000원이고 별도 특례는 없어요. 2026년 기준이에요.</figcaption>
 <Choose label="일을 못 한 기간" list={['3일','4일','5일']} at={n} set={set}/>
 <StudyGraphic role="img" viewBox="0 0 320 145" aria-label={days+'일 쉬었을 때 지급 일수 '+(pay?days:0)+'일'}>
  {Array.from({length:days},(_,i)=><g key={i}>
   <rect x={10+i*61} y={12} width={55} height={74} rx={9} fill={pay?lime:peach}/>
   <Tag x={37+i*61} y={40}>{i+1}일</Tag>
   <Tag x={37+i*61} y={71} fill={pay?aqua:hot}>{pay?'지급':'제외'}</Tag>
  </g>)}
  <Tag x={160} y={125}>{pay?days+'일 모두 계산해요':'3일 이내에는 지급하지 않아요'}</Tag>
 </StudyGraphic>
 <Explain title={'휴업급여 '+won(pay)} result={pay?'160,000원의 70%인 112,000원에 '+days+'일을 곱해요. 매번 3일치를 공제하지 않아요.':'일을 못 한 전체 기간이 3일 이내이면 휴업급여를 지급하지 않아요. 다른 급여의 요건은 별도예요.'}/>
 </>
}

function Visit(){
 const [i,pick]=useState(0),[j,set]=useState(0)
 return <>
  <figcaption>제47회 기본형 실손 질병급여 조항에서 계약 종료 뒤 계속 중인 통원이에요. 자동 갱신이나 같은 회사 재가입은 없어요.</figcaption>
  <Choose label="종료 다음 날부터" list={['180일째','181일째']} at={i} set={pick}/>
  <Choose label="방문 차례" list={['90번째','91번째']} at={j} set={set}/>
  <Conditions how="모두" result="다른 보상 요건 검토" rows={[['기간은 180일 이내',(180+i)+'일째',i===0],['횟수는 최대 90회',(90+j)+'번째',j===0]]}/>
  <Explain title={i?j?'둘 다 넘겼어요':'기간을 넘겼어요':j?'횟수를 넘겼어요':'두 한도에 모두 들어와요'} result={'종료 다음 날을 첫날로 계산해 '+(180+i)+'일째, '+(90+j)+'번째 통원이에요. 달력과 횟수 중 하나라도 넘으면 이 연장 조항으로 보상할 범위에서 벗어나요.'}/>
 </>
}

function Band(){
 const [i,pick]=useState(0),[d,set]=useState(0),score=[51,50,45,44,60,75,95][i]
 const result=careBand(score,!d)
 return <>
  <figcaption>점수 경계 연습이에요. 1~4등급은 각 점수대의 도움 필요 정도도 맞고 신청 요건도 갖췄다고 가정해요.</figcaption>
  <Choose label="장기요양인정 점수" list={['51점','50점','45점','44점','60점','75점','95점']} at={i} set={pick}/>
  <Choose label="법정 치매 요건" list={['치매 요건 충족','해당 없음']} at={d} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 287" aria-label={score+'점 '+(d?'치매 요건이 없을 때 ':'법정 치매 요건을 충족하면 ')+result}>
   {['95점 이상','75점 이상 95점 미만','60점 이상 75점 미만','51점 이상 60점 미만','45점 이상 51점 미만','45점 미만'].map((line,k)=>{
     const name=k===5?'인지지원':k+1+'등급',active=result.startsWith(name)
     return <g key={line} transform={'translate(4 '+(4+k*47)+')'}>
      <rect x="0" width="312" height="42" rx="8" fill={active?blue:k>3&&d?peach:ice}/>
      <Tag x={55} y={27} fill={active?paper:ink}>{name}</Tag>
      <Tag x={208} y={27} fill={active?paper:ink}>{line}</Tag>
     </g>
   })}
  </StudyGraphic>
  <Explain title={score+'점 · '+result} result={score>=51?'이상은 시작 숫자를 포함해요. 예를 들어 51점은 4등급 점수 구간의 시작이에요. 60점은 3등급 점수 구간의 시작이에요.':d?'51점 미만에서 5등급과 인지지원등급은 모두 법정 치매 요건이 있어요. 점수만으로는 해당하지 않아요.':'법정 치매 요건을 충족하고 45점 이상 51점 미만이면 5등급, 45점 미만이면 인지지원등급이에요.'}/>
 </>
}

function Legacy(){
 const [n,set]=useState(0),[spouse,pick]=useState(0)
 const lead=['자녀','부모','형제자매'][n]
 return <>
  <figcaption>대습·결격·상실·포기 등은 없어요. 아래 표시한 혈족과 배우자만 있다고 가정해요.</figcaption>
  <Choose label="남은 혈족" list={['자녀·부모·형제자매','부모·형제자매','형제자매만']} at={n} set={set}/>
  <Choose label="배우자 유무" list={['배우자 있음','배우자 없음']} at={spouse} set={pick}/>
  <StudyGraphic role="img" viewBox="0 0 320 211" aria-label={'상속인은 '+(spouse?lead:n===2?'배우자 한 명':'배우자와 '+lead)}>
    <Card x={160} y={80} w={100} text="사망자" fill={steel}/>
    <path d="M160 42V58M106 80H89M214 80H229M160 103V132" stroke={ink} strokeWidth="3"/>
    <Card x={160} y={24} text={n>1?'없음':'부모'} fill={n===1?lime:ice}/>
    <Card x={46} y={80} w={84} text={spouse?'없음':'배우자'} fill={spouse?ice:lime}/>
    <Card x={274} y={80} w={89} text="형제자매" fill={n===2&&spouse?lime:ice}/>
    <Card x={160} y={151} text={n===0?'자녀':'없음'} fill={n===0?lime:ice}/>
    <Tag x={160} y={202} fill={aqua}>초록 칸이 상속인이에요</Tag>
  </StudyGraphic>
  <Explain title={spouse?lead+' 순위예요':n===2?'배우자 단독상속':'배우자와 '+lead+' 공동상속'} result={spouse?'배우자가 없으면 이 예에 남은 혈족 중 가장 먼저 해당하는 순위를 찾아요.':n===2?'직계비속과 직계존속이 모두 없을 때 배우자는 형제자매와 나누지 않아요.':'배우자는 직계비속 또는 직계존속과 공동상속해요. 먼저 해당하는 쪽 한 줄만 찾아요.'}/>
 </>
}

function Speed(){
 const [n,set]=useState(0),v=[70,71,59][n],diff=v-50
 return <>
  <figcaption>시속 50km가 제한속도인 도로예요. 사고가 났다고 가정하고 특례법의 속도 조건만 확인해요.</figcaption>
  <Choose label="실제 속도" list={['시속 70km','시속 71km','시속 59km']} at={n} set={set}/>
  <Bars unit="km/h" max={75} values={[['제한속도',50,grey],['실제 속도',v],['초과한 폭',diff,hot]]}/>
  <Explain title={'시속 '+diff+'km 차이 · '+(diff>20?'단서 기준 충족':'단서 기준 미달')} result={v+'에서 50을 빼면 '+diff+'예요. '+(diff===20?'20과 같으므로 20을 초과하지 않았어요.':diff<20?'20보다 작아요.':'20을 넘었어요.')+' 세 경우 모두 과속이에요. 이 비교만으로 사고의 모든 법적 책임을 판단하지 않아요.'}/>
 </>
}

function Priority(){
 const [n,set]=useState(0),part=['부상 위자료','부상 휴업손해','후유장애 위자료','후유장애 상실수익','대물배상'][n],rate=n===0||n===2?100:50
 return <>
  <figcaption>각 항목의 약관상 산출액을 6,000,000원으로 가정해요. 교통사고처리 특례법의 우선지급을 연습해요.</figcaption>
  <Choose label="손해 항목" list={['부상 위자료','휴업손해','후유장애 위자료','상실수익','대물배상']} at={n} set={set}/>
  <Bars values={[['산출액',6000000,grey],['우선지급액',60000*rate,aqua]]}/>
  <Explain lead={part} title={'먼저 '+won(rate*60000)} result={part+' 항목은 '+(rate===100?'산출액 전액을 먼저 지급해요.':'산출액의 절반을 먼저 지급해요. 최종 배상액의 한도를 절반으로 줄이지 않아요.')+' 자동차손해배상 보장법의 가불금 청구와 구분해요.'}/>
 </>
}

function Discount(){
 const [n,set]=useState(0),t=n+1,compound=[11000,12100,13310][n],simple=10000+1000*t
 return <>
  <figcaption>지금 10,000원에 1년마다 연 10% 이자가 붙는 예예요. 미래에 얼마가 될지 본 뒤 현재로 거꾸로 와 보세요.</figcaption>
  <Choose label="기간" list={['1년 뒤','2년 뒤','3년 뒤']} at={n} set={set}/>
  <Bars max={14000} values={[['처음 원금',10000,grey],['단리',simple],['복리',compound,aqua]]}/>
  <Explain title={t+'년 뒤 차이 '+won(compound-simple)} result={'단리는 매년 원금의 10%인 1,000원씩 더해 '+won(simple)+'이에요. 복리는 전해 이자에도 이자가 붙어 '+won(compound)+'이에요. '+(n?'거꾸로 같은 미래 금액을 할인하면 단리의 현재가치가 더 커요.':'첫해에는 두 금액이 같아요.')+' 연습 이율과 실제 약관상 이율은 구분해요.'}/>
 </>
}

function Age(){
 const [i,set]=useState(0)
 return <>
  <figcaption>3월 10일에 만 30세가 됐어요. 일반적인 보험나이를 구하는 첫 계약일만 바꿔 보세요.</figcaption>
  <Choose label="첫 계약일" list={['9월 9일','9월 10일','9월 11일']} at={i} set={set}/>
  <Sequence at={i+1} items={[['3월 10일','만 30세가 된 날'],['9월 9일','6개월에 하루 모자람'],['9월 10일','정확히 6개월'],['9월 11일','6개월이 지남']]}/>
  <Explain title={'9월 '+(9+i)+'일 계약 · 보험나이 '+(i?31:30)+'세'} result={(i?'6개월 이상이라 한 살을 더해요.':'6개월 미만인 끝수는 버려요.')+' 실제 만 나이는 세 경우 모두 30세예요. 이후엔 매년 계약해당일을 봐요.'}/>
 </>
}

function Root(){
 const [n,set]=useState(0),p=[20,0,40,100][n],wealth=100-p*0.75,expected=(100-p)*0.1+p*0.05,equiv=expected**2
 return <>
  <figcaption>재산은 무사하면 100, 사고가 나면 25예요. 만족은 돈의 제곱근이에요. 돈과 만족 점수는 단위가 달라요.</figcaption>
  <Choose label="사고 확률" list={['20%','0%','40%','100%']} at={n} set={set}/>
  <Sequence at={1} items={[['돈 100 또는 25','만족 10 또는 5'],['확률을 곱한 만족의 합',String(expected)+'점'],['같은 만족을 주는 돈',expected+' × '+expected+' = '+equiv]]}/>
  <Bars unit="" max={100} values={[['평균 재산',wealth,grey],['확실성등가',equiv],['최대 보험료',100-equiv,aqua]]}/>
  <Explain title={'최대 보험료 '+(100-equiv)} result={'만족 10의 '+(100-p)+'%와 만족 5의 '+p+'%를 더하면 '+expected+'점이에요. 다시 돈으로 바꾸면 '+equiv+'예요. 처음 가진 100에서 빼면 '+(100-equiv)+', 평균 재산 '+wealth+'에서 빼면 추가로 더 낼 리스크 프리미엄 '+(wealth-equiv)+'예요.'}/>
 </>
}

export const riskLab:LabSet={
 R11:['빙판에서 찾는 위태·손인·손실',Slippery,['47-손해사정이론-10','47-손해사정이론-11','48-손해사정이론-1'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R12:['물리적·정신적·도덕적 위태',Attitude,['40-손해사정이론-14','43-손해사정이론-30','47-손해사정이론-13','49-손해사정이론-20'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R19:['한꺼번에 피해를 입는다면',TwinRisk,['37-손해사정이론-1','47-손해사정이론-1'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R24:['빈도와 크기로 찾는 네 가지 대처',Grid,['37-손해사정이론-40','38-손해사정이론-4','39-손해사정이론-15'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R26:['불이 나기 전과 뒤의 선택',Prevention,['39-손해사정이론-25','42-손해사정이론-23','43-손해사정이론-16','45-손해사정이론-16'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R29:['상자의 낙하와 연결이 끊기는 곳',Chain,['38-손해사정이론-31','42-손해사정이론-39','46-손해사정이론-1'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R43:['독립과 동시 손실의 차이',TwinRisk,['46-손해사정이론-26'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R45:['공제액을 빼는 경우와 넘기는 경우',Threshold,['38-손해사정이론-28'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R49:['집단 구성에 따라 달라지는 평균',Mix,['48-손해사정이론-26'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R50:['소화설비가 작동할 때와 실패할 때',Suppression,['37-손해사정이론-30','38-손해사정이론-39','41-손해사정이론-34','42-손해사정이론-2'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R52:['처음으로 기준에 닿는 줄',Percentile,['39-손해사정이론-20','45-손해사정이론-33'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R69:['작은 위험이 빠지는 집단',Pool,['44-손해사정이론-23','49-손해사정이론-14'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R73:['사실과 과장을 나누는 두 질문',Trick,['38-손해사정이론-8','41-손해사정이론-29','44-손해사정이론-5'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R105:['사업비를 뺀 뒤 남기는 금액',Gross,['40-손해사정이론-40','47-손해사정이론-31'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R107:['경험을 요율 조정에 반영하는 정도',Rate,['39-손해사정이론-38'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R108:['다음 손해율 예상에 주는 두 무게',Weight,['45-손해사정이론-22'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R109:['보장이 지난 달과 남은 달',Earned,['39-손해사정이론-33','39-손해사정이론-40'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R110:['기말은 더하고 기초는 빼는 이유',Incurred,['41-손해사정이론-13','43-손해사정이론-22'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R112:['보험영업의 100% 경계',Combined,['40-손해사정이론-8','48-손해사정이론-14'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R113:['결산일에 어떤 사고가 보였을까',LateReport,['40-손해사정이론-24','43-손해사정이론-21'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R114:['사고 집단의 누적액이 자라는 비율',Develop,['37-손해사정이론-36'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R122:['가진 자본과 필요한 자본',Solvency,['40-손해사정이론-5','41-손해사정이론-9'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R125:['올해 남은 자기부담금',Annual,['48-손해사정이론-28'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R126:['정액공제와 프랜차이즈 비교',Threshold,['37-손해사정이론-23','38-손해사정이론-3','43-손해사정이론-25','45-손해사정이론-20'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R128:['손해가 커지면 공제가 사라지는 이유',Vanish,['41-손해사정이론-33','42-손해사정이론-22','47-손해사정이론-27'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R129:['소멸점에서의 손해와 보험금',Vanish,['38-손해사정이론-27'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R138:['가치의 80%와 손해의 75%',Eighty,['40-손해사정이론-19','42-손해사정이론-34','46-손해사정이론-18'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R139:['공제가 먼저일 때와 비례가 먼저일 때',BeforeAfter,['37-손해사정이론-29','38-손해사정이론-26','42-손해사정이론-8'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R148:['먼저 남겨야 하는 피해자 몫',Missing,['48-손해사정이론-4'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R155:['잔해를 치우는 돈의 두 한도',Debris,['44-손해사정이론-19','45-손해사정이론-25'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R160:['외상판매에서 보험료를 내는 쪽',Sales,['40-손해사정이론-11','49-손해사정이론-30'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R184:['가입할 때 나눈 계약 비율',Quota,['43-손해사정이론-15','45-손해사정이론-15','49-손해사정이론-38'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R185:['손해액을 세 층으로 나누기',Layer,['39-손해사정이론-39','44-손해사정이론-30'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R187:['위험당·사건당·한 해 누적',Bundle,['44-손해사정이론-31','47-손해사정이론-36'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R191:['특약 종료와 책임 종료 시점',Exit,['47-손해사정이론-33','47-손해사정이론-35'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R197:['큰 재해가 나면 누구의 돈이 쓰일까',CatBond,['39-손해사정이론-22','48-손해사정이론-19'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R200:['관측소 강수량과 실제 피해',Rain,['44-손해사정이론-33','48-손해사정이론-20'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R203:['독립손해사정사가 제출할 수 있는 서류',Boundary,['41-손해사정이론-28','45-손해사정이론-26','48-손해사정이론-29'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R216:['서로 줄 돈에서 순액 찾기',Crash,['37-손해사정이론-21','40-손해사정이론-39'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R217:['과실은 누구의 손해에 곱할까',Cross,['42-손해사정이론-28'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R219:['공단 몫을 먼저 빼는 이유',Health,['37-손해사정이론-37','41-손해사정이론-3'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R228:['청구하는 사람과 받는 사람',Direct,['39-손해사정이론-18','43-손해사정이론-10','48-손해사정이론-10'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R229:['사고·배상 요구·보험사 보고의 세 날짜',Basis,['37-손해사정이론-17','43-손해사정이론-18','47-손해사정이론-4'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R231:['두 보험의 한도를 쌓아 보기',Umbrella,['39-손해사정이론-36'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R235:['제품 결함과 가중배상의 세 조건',Triple,['43-손해사정이론-7','44-손해사정이론-27'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R240:['일을 못 한 3일과 4일의 차이',Rest,['39-손해사정이론-23','44-손해사정이론-38'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R249:['질병급여의 달력과 통원 횟수',Visit,['47-손해사정이론-40'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R251:['장기요양인정 점수 경계',Band,['48-손해사정이론-23'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R253:['배우자와 함께 상속하는 사람',Legacy,['44-손해사정이론-37'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R261:['시속 20km 차이와 초과',Speed,['46-손해사정이론-27'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R264:['위자료와 상실수익 먼저 지급할 몫',Priority,['44-손해사정이론-34','49-손해사정이론-31'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R266:['단리·복리로 불리고 거꾸로 할인하기',Discount,['44-손해사정이론-36','49-손해사정이론-28'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R267:['생일 여섯 달 뒤의 하루 차이',Age,['43-손해사정이론-8'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습'],
 R272:['돈을 만족으로 바꿨다가 되돌리기',Root,['44-손해사정이론-18'],'2026.12.23 기준 · 조건을 바꾸는 적용 연습']
}
