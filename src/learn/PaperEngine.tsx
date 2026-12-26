import {SideCar,TopCar} from './VehicleGlyph'
import {casePath,PersonSign} from './CasePath'
import {LessonDiagram as Lesson,Tag,Path,Card,blue,ice,lime,peach,paper,ink,grey,steel,hot,aqua} from './LessonDiagram'
import {numberStory} from './NumberStory'
import {studyAmounts} from './studyAmounts'
import {type LabSet,won} from './LabTools'

function StopPath(){
 return <Lesson height={306} caption="위험을 본 곳을 0 m로 맞췄어요. 공주시간에는 같은 속력으로 달리고 제동이 시작되면 초속이 매초 5 m씩 줄어든다고 가정해요." rows={[
  ['시속 36 km · 1초','10 m를 달린 뒤 제동에 10 m가 더 필요해요','파란 구간은 반응하는 동안 간 거리, 주황 구간은 브레이크가 작용한 뒤 간 거리예요.','1시간은 3,600초, 36 km는 36,000 m예요. 나누면 초속 10 m예요. 먼저 1초 동안 10 m를 가요. 제동하면 2초 뒤 멈추므로 평균 초속은 5 m, 제동거리는 5 × 2 = 10 m예요.'],
  ['시속 72 km · 1초','속력이 두 배면 공주거리는 두 배, 제동거리는 네 배예요','파란 구간은 20 m, 주황 구간은 40 m예요.','시속 72 km는 초속 20 m예요. 1초 동안 20 m를 간 뒤 제동을 시작해요. 멈추기까지 4초가 걸려요. 제동 중 평균 초속 10 m에 4초를 곱하면 40 m예요. 두 구간을 더한 60 m가 정지거리예요.'],
  ['시속 72 km · 2초','반응이 1초 늦어지자 정지거리가 20 m 더 길어졌어요','파란 구간이 40 m로 늘고 주황 구간은 40 m 그대로예요.','초속 20 m로 2초 동안 가니까 공주거리는 40 m예요. 브레이크가 작용하기 시작할 때의 속력과 감속도는 앞과 같아서 제동거리는 그대로예요. 실제 운전의 안전거리를 정하는 수치로 쓰지 마세요.']
 ]} zones={[[6,247,102,54],[111,247,98,54],[213,247,101,54]]} draw={n=>{
  const [travel,brake,total]=studyAmounts.E4a(n)
  const end=26+total*3.3
  return <>
   <Tag x={160} y={27}>정지거리 {total} m</Tag>
   <SideCar x={end-74} y={41} scale={.49}/>
   <rect x={26} y={77} width={264} height={24} rx={4} fill={steel} stroke="none"/>
   <rect x={26} y={77} width={travel*3.3} height={24} fill={blue} stroke="none"/>
   <rect x={26+travel*3.3} y={77} width={brake*3.3} height={24} fill={hot} stroke="none"/>
   <path d={'M'+end+' 46v61'} stroke={hot} strokeDasharray="4 4"/>
   {[0,20,40,60,80].map(v=><g key={v}>
    <path d={'M'+(26+v*3.3)+' 103v6'}/>
    <Tag x={26+v*3.3} y={130} size={17}>{v}{v===80?' m':''}</Tag>
   </g>)}
   <Card x={160} y={164} text={'공주거리 '+travel+' m'} w={261} fill={ice} color={blue}/>
   <Card x={160} y={215} text={'제동거리 '+brake+' m'} w={261} fill={peach} color={hot}/>
   {['36 · 1초','72 · 1초','72 · 2초'].map((s,i)=><Card key={s} x={55+i*105} y={274} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
  </>
 }}/>
}

function ParkBrake(){
 return <Lesson height={253} caption="전자식 주차 브레이크의 한 예예요. 전기 신호와 실제로 바퀴를 잡는 힘이 어느 지점에서 바뀌는지 보세요." rows={[
  ['스위치','스위치는 체결을 요청해요','왼쪽에서 주차 브레이크 스위치가 제어기에 신호를 보내요.','스위치에서 직접 패드를 조이는 힘이 나오지는 않아요. 제어기가 차량 속도와 페달 등 작동에 필요한 조건을 살펴요. 작동 조건은 차종마다 달라요.'],
  ['체결','모터의 회전을 패드를 미는 힘으로 바꿔요','디스크 양옆에 있는 패드가 안쪽으로 붙었어요.','캘리퍼 일체형의 예예요. 감속 기어와 나사 기구로 회전을 패드를 미는 힘으로 바꿔요. 바퀴와 함께 도는 디스크를 양쪽에서 잡고 기계 구조가 힘을 유지해요.'],
  ['해제','모터를 반대 방향으로 돌려 힘을 풀어요','패드와 디스크 사이를 보기 쉽게 벌렸어요.','제어기가 해제 조건을 확인한 뒤 모터가 반대로 작동해요. 오토홀드는 주행 중 잠시 정차했을 때 정지를 유지하는 기능이에요. 주차 브레이크와 연동되더라도 쓰이는 상황을 구분하세요.']
 ]} zones={[[4,197,102,52],[111,197,99,52],[214,197,101,52]]} draw={n=><>
  <Card text="스위치" x={57} y={37} w={97} color={n===0?blue:grey} fill={n===0?ice:paper}/>
  <Card text="제어기" x={57} y={136} w={97} color={blue}/>
  <Path d="M57 60V110" x={57} y={110} deg={90} color={blue} dash/>
  <path d="M104 136H143V103" stroke={blue} strokeDasharray="5 4"/>
  <rect x={123} y={66} width={40} height={46} rx={6} fill={ice} stroke={blue}/>
  <Tag x={143} y={95} fill={blue} size={16}>모터</Tag>
  <path d="M125 68V49H291V91H270M164 90H206" stroke={ink} strokeWidth={6}/>
  <rect x={224} y={61} width={14} height={72} fill={steel}/>
  <rect x={n===1?205:192} y={65} width={18} height={56} fill={n===1?peach:paper} stroke={hot}/>
  <rect x={n===1?239:252} y={65} width={18} height={56} fill={n===1?peach:paper} stroke={hot}/>
  <Tag x={231} y={28}>{n===0?'모터와 패드':n===1?'잡기':'힘 풀기'}</Tag>
  {n>0&&<><Path d={n===1?'M165 130H209':'M209 130H165'} x={n===1?209:165} y={130} deg={n===1?0:180} color={hot}/><Path d={n===1?'M296 130H253':'M253 130H296'} x={n===1?253:296} y={130} deg={n===1?180:0} color={hot}/></>}
  <Tag x={224} y={178}>패드와 디스크</Tag>
  {['요청','체결','해제'].map((s,i)=><Card key={s} x={55+i*105} y={224} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}

function Chassis(){
 return <Lesson height={297} caption="차체를 걷어 내고 위에서 본 자동차예요. 앞에 엔진이 있고 뒤의 두 바퀴를 굴리는 예로 구조와 역할을 연결해요." rows={[
  ['동력','엔진에서 생긴 회전을 뒷바퀴로 보내요','앞쪽 엔진에서 변속기를 지나 차의 가운데를 따라 뒤로 이어져요.','엔진이 동력을 만들고 변속기가 주행 상황에 맞게 회전 속도와 힘을 바꿔요. 추진축을 지나 뒤의 차동장치로 전달돼요. 차동장치는 좌우 바퀴가 서로 다른 속도로 돌 수 있게 해요.'],
  ['조향','앞바퀴의 방향을 바꿔요','앞쪽 두 바퀴가 화면 오른쪽으로 돌아갔어요.','조향핸들을 돌리면 조향기어와 연결 막대가 앞바퀴가 향하는 방향을 바꿔요. 실제 회전에서는 안쪽과 바깥쪽 바퀴의 각도가 다를 수 있어요.'],
  ['제동','바퀴의 회전을 늦춰요','네 바퀴 안쪽에 제동 부위가 강조돼요.','마찰식 제동의 예예요. 브레이크 패드가 디스크를 눌러 운동에너지를 열 등으로 바꿔요. 정지한 상태를 유지하는 주차 제동장치도 있어요.'],
  ['현가','차체를 받치고 바퀴가 노면을 따라가도록 도와요','바퀴와 차체 사이에 스프링 모양을 표시했어요.','현가는 바퀴와 차체를 이어 주는 장치예요. 스프링은 차의 무게를 받치고 충격을 완화해요. 댐퍼는 스프링만 있을 때 오래 이어질 출렁임을 줄여요.']
 ]} zones={[[3,238,76,54],[82,238,76,54],[161,238,76,54],[240,238,76,54]]} draw={n=><>
   <Tag x={160} y={22}>앞</Tag>
   <rect x={113} y={33} width={94} height={189} fill="#f0f5fe" stroke={grey} rx={12}/>
   <path d="M123 43V209M197 43V209" stroke={steel} strokeWidth={9}/>
   <path d="M78 72H242M78 183H242" stroke={n===1?blue:grey} strokeWidth={6}/>
   <path d="M160 82V183H78M160 183H242" stroke={n===0?blue:grey} strokeWidth={8}/>
   <rect x={136} y={46} width={48} height={42} rx={7} fill={n===0?ice:paper} stroke={n===0?blue:grey}/>
   <path d="M137 90H183L171 115H149Z" fill={n===0?ice:paper}/>
   <circle cx={160} cy={183} r={15} fill={n===0?ice:paper}/>
   {n===0&&<Path d="M160 123V162" x={160} y={162} deg={90} color={aqua}/>}
   {n===0&&<>
     <path d="M69 27H98L136 55M253 28H223L180 93M89 123H126L156 138M218 219L172 195" stroke={grey} strokeWidth={1.7}/>
     <Tag x={46} y={32}>엔진</Tag><Tag x={282} y={33}>변속기</Tag><Tag x={55} y={128}>추진축</Tag><Tag x={258} y={228}>차동장치</Tag>
   </>}
   {[78,242].map(x=>[72,183].map(y=><g key={x+'-'+y} transform={'translate('+x+' '+y+')'}>
    <rect x={-15} y={-28} width={30} height={56} rx={6} fill={n===1&&y===72?blue:ink} transform={n===1&&y===72?'rotate('+(x>160?27:19)+')':''}/>
    {n===2&&<circle cx={x<160?16:-16} cy={0} r={10} stroke={hot} fill={peach}/>}
    {n===3&&<path transform={'scale('+(x<160?1:-1)+' 1)'} d="M18 -8L22 -18L30 -4L36 -18L41 -8" stroke={hot} strokeWidth={3}/>}
   </g>))}
   {n>0&&<><rect x={112} y={119} width={96} height={32} rx={6} fill={paper} stroke={steel}/><Tag x={160} y={141} size={16} fill={hot}>{['','방향 전환','속도 감소','출렁임 완화'][n]}</Tag></>}
   {['동력','조향','제동','현가'].map((s,i)=><Card key={s} x={41+i*79} y={265} w={72} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}



function AirSpring(){
 return <Lesson height={276} caption="짐을 싣거나 내릴 때도 차체가 같은 높이로 돌아오게 하는 예예요. 바퀴 중심과 차체 사이의 간격을 먼저 비교해요." rows={[
  ['짐을 실으면','차체가 내려가면 공기를 공급할 차례예요','짐이 실려 받침대가 목표선 아래로 내려왔어요.','높이를 재는 차고 센서가 차축과 차체 사이의 짧아진 거리를 알려요. 제어기가 목표와 비교해 압축기나 저장 탱크에서 밸브를 통해 공기 스프링에 공기를 넣도록 해요.'],
  ['높이 회복','짐은 그대로인데 차체는 다시 올라왔어요','공기가 들어가면서 공기 스프링이 길어졌어요. 위의 받침대가 목표선에 닿았어요.','추가 하중을 받칠 만큼 공기량을 조절하면 같은 짐을 싣고도 차체 높이를 회복할 수 있어요. 목표에 도달하면 높이 조정을 멈춰요.'],
  ['짐을 내리면','차체가 너무 높아지면 공기를 빼요','짐이 사라져 받침대가 목표선 위로 올라갔어요. 공기 스프링에서 바깥쪽으로 화살표가 향해요.','짐을 뺀 직후의 예예요. 제어기가 높아진 것을 확인하고 공기를 빼면 다시 내려와요. 센서로 재고, 목표와 비교한 뒤, 필요한 쪽으로 조절하는 순서예요.']
 ]} zones={[[5,217,100,54],[110,217,100,54],[215,217,100,54]]} draw={n=>{
  const y=[108,80,48][n],h=165-y-13
  return <>
   {n<2&&[119,169].map(x=><g key={x}>
    <rect x={x} y={y-43} width={43} height={41} fill={peach}/>
    <path d={'M'+(x+21.5)+' '+(y-43)+'v14'} stroke={hot} strokeWidth={6}/>
   </g>)}
   <rect x={82} y={y} width={155} height={13} fill={blue}/>
   <Tag x={151} y={24}>차체 높이</Tag>
   <path d="M69 80H311" stroke={aqua} strokeWidth={3} strokeDasharray="6 5"/>
   <Tag x={275} y={69} fill={aqua}>목표</Tag>
   <rect x={128} y={y+13} width={64} height={h} rx={12} fill={ice} stroke={blue}/>
   {[1,2].map(i=><path key={i} d={'M130 '+(y+13+i*h/3)+'h60'} stroke={blue}/>)}
   <path d="M70 165H248" stroke={ink} strokeWidth={7}/>
   {[71,249].map(x=><g key={x}><rect x={x-17} y={129} width={34} height={70} rx={10} fill={ink}/><rect x={x-6} y={146} width={12} height={35} fill={steel} stroke="none"/></g>)}
   <path d="M32 201H287" stroke={grey}/>
   {n===0?<Path d="M92 141H152" x={152} y={141} color={hot}/>:n===2?<Path d="M180 105H259" x={259} y={105} color={hot}/>:null}
  {['낮아짐','회복','높아짐'].map((s,i)=><Card key={s} x={55+i*105} y={244} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
  </>
 }}/>
}

function TyreWear(){
 return <Lesson height={273} caption="타이어가 도로와 만나는 면을 펼쳤어요. 회색은 남은 무늬, 주황색은 무늬가 더 닳은 예예요. 어떤 부분부터 점검할지 골라 보세요." rows={[
  ['가운데','가운데만 더 닳았다면 공기압 과다를 의심해요','타이어 한가운데에 세로로 주황색 띠가 있어요.','권장값보다 공기압이 높은 상태로 계속 달린 경우 가운데에 부담이 집중될 수 있어요. 마모 양상만으로 단정하지 말고 차종별 권장 공기압과 실제 상태를 확인해요.'],
  ['양쪽 어깨','양쪽 가장자리가 닳으면 공기압 부족과 과하중을 살펴요','무늬 양 끝에 주황색 띠가 두 줄 있어요.','트레드는 땅에 닿는 부분이고 트레드의 양 가장자리가 어깨예요. 공기압이 부족하거나 하중이 너무 크면 어깨에 부담이 몰릴 수 있어요.'],
  ['한쪽','한쪽에만 치우치면 바퀴 정렬과 부품 상태를 확인해요','왼쪽 끝에만 주황색이 있어요. 오른쪽 끝과 비교해요.','바퀴가 기울어진 각도인 캠버, 위에서 볼 때 앞쪽이 모이거나 벌어진 정도인 토 등을 확인해요. 현가장치 손상 등 다른 원인도 살펴요.'],
  ['반복된 패임','둘레를 따라 패임이 반복되면 진동 원인을 살펴요','같은 방향을 따라 떨어진 주황색 자국이 반복돼요.','이런 컵 모양의 마모는 바퀴의 무게 균형이 맞지 않거나 댐퍼가 제 역할을 하지 못하는 경우 등에 생길 수 있어요. 쭉 이어진 한쪽 편마모와 구별해요.']
 ]} zones={[[3,215,76,53],[82,215,76,53],[161,215,76,53],[240,215,76,53]]} draw={n=><>
  <Tag x={68} y={27}>어깨</Tag><Tag x={160} y={27}>중앙</Tag><Tag x={252} y={27}>어깨</Tag>
  <rect x={43} y={39} width={234} height={154} rx={28} fill={ink}/>
  {[0,1,2,3,4].map(i=><g key={i} transform={'translate('+(50+45*i)+' 0)'}>
   {Array.from({length:6},(_,j)=>{
    const worn=n===0?i===2:n===1?i===0||i===4:n===2?i===0:i===3&&j%2===0
    return <g key={j}>
     <rect x={0} y={46+j*24} width={40} height={21} rx={5} fill={worn?'#ffad64':steel} stroke="none"/>
     {!worn&&<path d={'M6 '+(61+j*24)+'l26 -9'} stroke={grey} strokeWidth={2.5}/>}
    </g>
   })}
  </g>)}
  {['중앙','양쪽','한쪽','패임'].map((s,i)=><Card key={s} x={41+i*79} y={241} w={72} text={s} fill={n===i?peach:paper} color={n===i?hot:grey}/>)}
 </>}/>
}



function Charging(){
 return <Lesson height={263} caption="구동 배터리로 전기가 들어오는 경로를 골라 보세요. 회생제동은 속력을 줄일 때 바퀴의 운동에너지 일부를 전기로 바꾸는 거예요." rows={[
  ['일반 HEV','플러그가 없어도 차 안에서 충전해요','엔진으로 발전한 전기와 감속할 때 회수한 전기가 배터리로 가요.','일반 하이브리드는 구동 배터리를 보통 외부 전원에 연결해 충전하지 않아요. 충전이 필요 없다는 말과는 달라요. 차 안에서 만든 전기를 저장했다가 써요.'],
  ['플러그인','PHEV에는 차 밖의 전원도 연결할 수 있어요','위쪽 전원에서 배터리 쪽으로 선이 이어져요. 실제 전기는 차 안의 충전 장치를 거쳐요.','플러그인 하이브리드는 차 안에서 전기를 만들면서 외부 전원으로도 충전할 수 있어요. 일반적으로 배터리 용량이 더 커 전기만으로 달릴 수 있는 거리도 길어요.'],
  ['충전량이 낮아지면','연료를 쓰는 엔진도 있어요','외부 전원과 연결되지 않은 상태에서 엔진과 모터를 함께 쓸 수 있어요.','충전량이 줄면 하이브리드 방식으로 운전할 수 있어요. 배터리에 전기가 남아도 필요한 힘이나 온도 등에 따라 엔진이 켜질 수 있어요. 배터리만 쓰는 전기차와 구분하세요.']
 ]} zones={[[4,206,100,52],[110,206,100,52],[215,206,100,52]]} draw={n=><>
  <Card x={67} y={31} w={120} text="외부 전원" fill={n===1?lime:paper} color={n===1?aqua:grey}/>
  <Card x={67} y={101} w={120} text="엔진 발전" color={blue}/>
  <Card x={67} y={171} w={120} text="회생제동" color={blue}/>
  {n===1?<Path d="M130 31H233V72" x={233} y={72} deg={90} color={aqua}/>:<g><path d="M130 31H195" stroke={grey} strokeDasharray="5 5"/><Tag x={235} y={37} fill={grey}>{n===0?'연결 없음':'주행 중'}</Tag></g>}
  <Path d="M130 101H181" x={181} y={101} color={blue}/>
  <Path d="M130 171H153V123H181" x={181} y={123} color={blue}/>
  <rect x={185} y={78} width={121} height={58} rx={9} fill={paper}/>
  <rect x={306} y={96} width={6} height={22} rx={2} fill={ink}/>
  <rect x={190} y={83} width={[65,110,18][n]} height={48} rx={5} fill={n===1?lime:ice} stroke="none"/>
  <Tag x={246} y={113}>배터리</Tag>
  <Tag x={238} y={179} fill={blue}>{['차 안에서','외부도 가능','엔진·모터'][n]}</Tag>
  {['일반형','외부 충전','주행'].map((s,i)=><Card key={s} x={55+i*105} y={232} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}

function StarterGenerator(){
 return <Lesson height={251} caption="시동도 걸고 전기도 만드는 HSG예요. 엔진 클러치가 있는 하이브리드에서 시동과 발전 때 화살표가 어떻게 바뀌는지 보세요." rows={[
  ['시동','전기로 엔진을 돌려요','배터리에서 HSG로, 다시 엔진으로 화살표가 향해요.','시동 때는 HSG가 모터 역할을 해요. 전기로 달리다가 엔진의 힘도 필요해지면 엔진을 빠르게 돌려 시동을 걸어요.'],
  ['동기화','엔진과 구동모터 쪽의 회전수를 맞춰요','나란한 두 표시의 길이가 같아졌어요.','동기화는 양쪽의 회전 속도를 비슷하게 맞춘다는 뜻이에요. 클러치를 연결할 때 속도 차이가 크면 차가 울컥할 수 있어요. HSG가 엔진 쪽 회전수 조절을 도와요.'],
  ['발전','이번에는 회전으로 전기를 만들어요','시동 때와 반대로 엔진에서 HSG를 거쳐 배터리로 가요.','가동 중인 엔진의 회전으로 HSG가 전기를 만들어 충전과 전력 공급을 도울 수 있어요. 바퀴를 직접 돌리고 감속 때 회생제동도 하는 주 구동모터와 역할을 구분해요.']
 ]} zones={[[5,191,99,55],[110,191,100,55],[215,191,99,55]]} draw={n=><>
  <Tag x={160} y={24}>{['전기에서 회전으로','연결하기 전','회전에서 전기로'][n]}</Tag>
  <Card x={50} y={74} text="배터리" w={84} color={n===1?grey:blue} fill={n===1?paper:ice}/>
  <circle cx={160} cy={74} r={32} fill={lime} stroke={aqua}/><Tag x={160} y={81} fill={aqua}>HSG</Tag>
  <Card x={270} y={74} text="엔진" w={84} color={hot} fill={peach}/>
  {n!==1&&<Path d={n===0?'M94 74H125':'M125 74H94'} deg={n===0?0:180} x={n===0?125:94} y={74} color={blue}/>}
  <Path d={n===2?'M226 74H195':'M195 74H226'} deg={n===2?180:0} x={n===2?195:226} y={74} color={hot}/>
  {n===1?['엔진 쪽','구동모터 쪽'].map((s,i)=><g key={s}>
    <Tag x={69} y={131+35*i}>{s}</Tag>
    <rect x={128} y={115+35*i} width={156} height={19} rx={5} fill={i?blue:hot} stroke="none"/>
  </g>):<Card x={160} y={148} w={245} text={n?'발전기 역할':'시동 모터 역할'} fill={lime} color={aqua}/>}
  {['시동','동기화','발전'].map((s,i)=><Card key={s} x={55+i*105} y={220} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}



function DualInjection(){
 return <Lesson height={258} caption="왼쪽에서 공기가 들어와 실린더로 내려가는 구조예요. 두 분사기가 같은 가솔린을 어디에 뿌리는지 따라가 보세요." rows={[
  ['포트분사','공기가 들어오는 길에 먼저 뿌려요','흡기밸브에 닿기 전에 연료가 공기와 섞여요.','포트는 공기가 지나가는 통로예요. 실린더에 들어가기 전부터 공기와 섞일 시간이 있어 균일한 혼합에 유리해요. 운전 조건에 따라 미세한 입자 배출도 줄일 수 있어요.'],
  ['직분사','연소실 안에 직접 뿌려요','오른쪽 분사기 끝에서 실린더 안쪽으로 연료가 퍼져요.','액체 연료가 기체로 바뀔 때 주위의 열을 흡수해요. 실린더 안에서 이 효과를 이용하면 혼합기가 비정상적으로 타며 두드리는 소리가 나는 노킹을 억제하는 데 도움이 돼요.'],
  ['두 방식 활용','필요한 시기와 양을 나눠요','분사기 두 개가 모두 표시돼요. 한 번의 작동 주기에서 두 방식을 쓸 수 있다는 뜻이에요.','엔진 제어기가 필요한 힘과 회전 속도 등을 보고 분사 방법을 선택해요. 늘 동시에 같은 양을 뿌리는 것은 아니에요. 양쪽의 장점을 쓸 수 있지만 부품 수와 제어의 복잡성은 늘어요.']
 ]} zones={[[28,21,78,82,0],[199,24,91,73,1],[4,199,101,54,0],[109,199,101,54,1],[214,199,101,54,2]]} draw={n=><>
  <path d="M18 65H162V92H214L237 65H272V184M18 92H107M107 92V184" stroke={ink} strokeWidth={5}/>
  <path d="M142 41V109M124 109H160" stroke={grey} strokeWidth={6}/>
  <rect x={128} y={155} width={141} height={24} rx={3} fill={steel}/>
  <Tag x={199} y={174}>피스톤</Tag>
  <Tag x={62} y={26} fill={n===1?grey:blue}>포트</Tag>
  <Tag x={260} y={26} fill={n===0?grey:hot}>직분사</Tag>
  <Path d="M12 78H53" x={53} y={78} color={aqua}/>
  <Tag x={53} y={129} fill={aqua}>공기</Tag>
  <path d="M65 40L82 67" stroke={n===1?grey:blue} strokeWidth={14}/>
  <path d="M251 43L221 84" stroke={n===0?grey:hot} strokeWidth={14}/>
  {n!==1&&<g stroke={blue} strokeWidth={3} strokeDasharray="2 5">
    <path d="M84 71L134 80M84 71L119 88M84 71L104 87"/>
    <Path d="M98 78H112Q125 77 117 103Q113 133 164 134" x={164} y={134} color={blue}/>
  </g>}
  {n!==0&&<path d="M219 94L174 137M219 94L212 144M219 94L249 140" stroke={hot} strokeDasharray="3 5" strokeWidth={4}/>}
  {['포트','실린더','두 방식'].map((s,i)=><Card key={s} x={55+i*105} y={228} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}

function DualClutch(){
 return <Lesson height={264} caption="1단에서 2단으로 바꾸는 중이에요. 두 입력축을 위아래로 펼쳐 그렸어요. 기어를 골라 놓는 일과 엔진 힘을 실제로 보내는 일은 달라요." rows={[
  ['1단 주행','홀수 쪽 클러치가 힘을 전달해요','엔진 쪽에서 위의 홀수 경로만 이어져 있어요.','클러치는 엔진과 변속기 사이를 이었다 끊는 장치예요. 이 예에서는 홀수와 짝수 기어가 서로 다른 클러치와 입력축을 써요. 건식은 클러치 마찰판이 오일에 잠기지 않는 방식이에요.'],
  ['2단 미리 선택','2단 기어를 골랐어도 힘은 아직 1단으로 가요','아래 칸에 2단을 준비했지만 왼쪽의 짝수 클러치는 아직 떨어져 있어요.','다른 쪽 축에서 다음에 쓸 기어를 미리 선택할 수 있어요. 준비한 기어로 동력이 전달되려면 그쪽 클러치도 이어져야 해요.'],
  ['2단 주행','클러치가 역할을 바꾸면 2단으로 전달돼요','위쪽은 떨어지고 아래쪽은 붙어 있어요.','한쪽의 전달력을 줄이면서 다른 쪽을 연결하면 동력이 끊기는 시간이 짧아져요. 건식은 오일을 휘젓는 손실이 작지만 반복 출발 등으로 마찰판이 자주 미끄러지면 열을 식히기 어려울 수 있어요.']
 ]} zones={[[4,207,100,52],[110,207,100,52],[215,207,100,52]]} draw={n=><>
  <Tag x={78} y={23}>클러치</Tag><Tag x={228} y={23}>기어 선택</Tag>
  <path d="M18 71V154M301 71V154" stroke={ink} strokeWidth={6}/>
  {[0,1].map(i=>{
   const y=71+83*i,on=i===(n===2?1:0),color=on?blue:grey
   return <g key={i} stroke={color}>
    <path d={'M18 '+y+'H65M'+(on?82:99)+' '+y+'H301'} strokeWidth={on?6:3}/>
    {[68,on?77:98].map(x=><rect key={x} x={x} y={y-24} height={48} width={7} fill={on?blue:steel}/>)}
    <Card x={213} y={y} w={147} text={i?(n===0?'짝수 · 준비 전':'짝수 · 2단'):'홀수 · 1단'} fill={on?ice:i&&n===1?lime:paper} color={on?blue:i&&n===1?aqua:grey}/>
    {on&&<Path d={'M92 '+y+'H133'} x={133} y={y} color={blue}/>}
   </g>
  })}
  <Tag x={40} y={119} size={16}>엔진</Tag><Tag x={278} y={119} size={16}>출력</Tag>
  {['1단','미리 선택','2단'].map((s,i)=><Card key={s} x={55+i*105} y={234} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}

function HoodRise(){
 return <Lesson height={261} caption="자동차 앞부분을 옆에서 본 그림이에요. 덮개인 후드와 아래의 단단한 부품 사이에 얼마나 공간이 있는지 보세요." rows={[
  ['평소','후드 바로 아래에 단단한 부품이 있어요','왼쪽 앞유리 아래에서 오른쪽 차 앞까지 파란 선이 후드예요.','충돌 때 보행자가 후드 위로 넘어지면 얇은 후드가 눌려도 그 아래 단단한 부품에 곧 닿을 수 있어요. 충격을 흡수하며 찌그러질 거리가 짧은 상태예요.'],
  ['충돌 감지','감지 신호를 바탕으로 제어기가 작동 여부를 판단해요','차 앞 범퍼 부근에 감지부를 표시했어요.','제어기가 감지부 신호와 차속 등 작동 조건을 판단해요. 모든 물체와의 충돌에 항상 후드가 올라가는 장치로 이해하면 안 돼요.'],
  ['후드 상승','후드가 찌그러지며 충격을 줄일 여유가 생겨요','앞유리 쪽 끝이 들렸고 화살표가 가리키는 간격이 넓어졌어요.','작동 조건을 만족하면 구동기가 후드 일부를 빠르게 들어 올려요. 아래의 부품에 닿기까지 공간이 커져 보행자의 머리에 가는 충격을 덜 수 있어요. 충돌 자체를 피하도록 제동하는 장치와는 역할이 달라요.']
 ]} zones={[[4,205,101,51],[110,205,100,51],[215,205,100,51]]} draw={n=><>
  <path d="M9 35H30L100 96L276 110Q301 112 301 149V168H10" fill={ice}/>
  <path d="M19 45H30L78 89H19Z" fill={paper}/>
  <path d="M96 156V115H215L229 149H248" fill={grey} stroke={ink}/>
  <path d="M94 95L280 111" stroke={grey} strokeDasharray="5 5"/>
  <path d={'M94 '+(n===2?49:95)+'L280 111'} stroke={blue} strokeWidth={8}/>
  <path d={'M93 120L94 '+(n===2?53:99)} stroke={aqua} strokeWidth={7}/>
  <rect x={269} y={129} width={38} height={22} rx={6} fill={n===1?peach:steel} stroke={n===1?hot:grey}/>
  <circle cx={186} cy={164} r={33} fill={ink}/><circle cx={186} cy={164} r={17} fill={steel}/>
  <Tag x={202} y={26} fill={n===1?hot:blue}>{['평소의 후드','범퍼 감지부','들린 후드'][n]}</Tag>
  {n===1?<Path d="M263 32Q305 51 290 125" x={290} y={125} deg={105} color={hot}/>:n===2?<Path d="M147 111V72" x={147} y={72} deg={270} color={hot}/>:<Path d="M198 34L186 97" x={186} y={97} deg={100} color={blue}/>}
  {['평소','감지','상승'].map((s,i)=><Card key={s} x={55+i*105} y={231} w={94} text={s} fill={n===i?ice:paper} color={n===i?blue:grey}/>)}
 </>}/>
}





export const paperEngine:LabSet={
 E21a:["후드가 들리면 충격이 줄어드는 이유",HoodRise,["차량-구조·정비-48-5"],"제48회 · 보행자 보호용 액티브 후드의 작동 예"],
 E15a:["다음 기어를 고르면 바로 힘이 전달될까요",DualClutch,["차량-구조·정비-48-2"],"제48회 · 건식 이중클러치의 두 동력 경로"],
 E11a:["연료를 뿌리는 두 자리",DualInjection,["차량-구조·정비-47-5"],"제47회 · 가솔린 포트분사와 실린더 직분사"],
 E22b:["시동할 때와 발전할 때 전기의 방향",StarterGenerator,["차량-구조·정비-43-2"],"제43회 · 엔진 시동 발전기의 세 가지 역할"],
 E22a:["차 안에서만 충전할까, 밖에서도 할까",Charging,["차량-구조·정비-39-7"],"제39회 · 일반형과 플러그인 하이브리드"],
 E17a:["타이어 무늬가 어디부터 닳았을까요",TyreWear,["차량-구조·정비-43-7"],"제43회 · 타이어 마모 양상과 점검할 항목"],
 E16b:["짐을 실어도 차체가 다시 올라오는 이유",AirSpring,["차량-구조·정비-48-3"],"제48회 · 전자제어 공기 현가장치의 자동 차고 유지 예시"],
 E16a:["차체 아래에서 하는 일 네 가지",Chassis,["차량-구조·정비-37-3"],"제37회 · 앞 엔진 뒷바퀴굴림의 주요 장치"],
 E4b:["주차 브레이크, 스위치에서 패드까지",ParkBrake,["차량-구조·정비-45-7"],"제45회 · 캘리퍼 일체형 EPB의 체결·해제 원리"],
 E4a:["멈출 때까지의 거리, 두 구간 더하기",StopPath,["차량-구조·정비-38-6"],"제38회 · 평지에서 감속도가 일정한 계산 연습"]
}
