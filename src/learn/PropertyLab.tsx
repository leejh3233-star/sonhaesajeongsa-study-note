import {useState} from 'react'
import {FireNeighbours} from './FireNeighbours'
import {StudyGraphic} from './StudyGraphic'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'
import {Tag,Tip,Card,LessonDiagram,ink,blue,aqua,hot,grey,paper,ice,peach,steel,lime,type PlateRow} from './LessonDiagram'

const key=(s:string)=>s.split(' ').map(id=>'재물-책임·화재·기술-'+id)

function Crate({x,y,fill=peach}:{x:number;y:number;fill?:string}){
 return <g transform={'translate('+x+' '+y+')'} fill={fill} stroke={ink} strokeWidth={2}>
   <path d="M-16 -12h32v24h-32z"/><path d="M-16 -12l7 -6h32l-7 6M16 12l7 -6v-24"/><path d="M0 10v-22l7 -6" strokeWidth="5" stroke={grey}/>
 </g>
}
function Flame({x,y}:{x:number;y:number}){
 return <g transform={'translate('+x+' '+y+')'} stroke={hot}>
  <path d="M0 5Q-24 0 -15 -24Q-10 -14 -7 -19Q-10 -33 0 -48Q1 -34 10 -26Q24 -15 14 -1Q10 4 0 5Z" fill="#f47938"/>
  <path d="M0 4Q-13 2 0 -21Q15 2 0 4" fill="#ffe274" stroke="none"/>
 </g>
}
function Shop({shell=false,items=false,fire=false}:{shell?:boolean;items?:boolean;fire?:boolean}){
 return <g>
   <path d="M16 156V61l82-41 82 41v95Z" fill={shell?peach:ice} stroke={shell?hot:ink} strokeWidth={shell?4:2}/>
   <path d="M8 64L98 18l90 46" stroke={shell?hot:blue} strokeWidth={6}/>
   <path d="M32 155V70h131v85" fill={paper}/>
   <path d="M33 77h129M33 85h129" stroke={grey}/>
   <Crate x={62} y={140} fill={items?lime:steel}/><Crate x={62} y={109} fill={items?lime:steel}/>
   <Crate x={113} y={140} fill={items?lime:steel}/>
   {fire&&<Flame x={144} y={120}/>}
   <path d="M8 157h300" strokeWidth={3}/>
 </g>
}
function TenantAndFire(){return <><Tenant/><FireNeighbours/></>}
function UnpaidAndFire(){return <><NotYetPaid/><FireNeighbours initial={3}/></>}
function Tenant(){
 return <LessonDiagram caption="한 증권 안에서 건물과 상품의 주인을 바꿔 읽지 않게 선을 따라가 보세요." rows={[
   ['건물','건물은 임대인 소유','임차인이 가입했고 소유자를 위해 건물 손해를 보장해요.','계약자와 피보험자가 다를 수 있어요. 가입 경위와 문구에서 건물 부분이 누구를 위한 계약인지 확인해요.'],
   ['상품','상품은 임차인 소유','같은 계약이라도 상품은 임차인의 것이에요.','건물주에게 남은 손해와 임차인에게 남은 손해를 합산하면 누구의 권리를 대신 행사하는지 알 수 없어요.'],
   ['우선 지급','임차인 계약부터 단독 계산','건물주를 위해 든 계약이고 다른 보험사가 임차인에게 대위할 수 있다고 가정해요.','임차인 계약에서 먼저 건물주에게 지급해요. 남은 건물 손해만 건물주의 다른 계약에서 약정 한도 안으로 살펴요.']
 ]} draw={i=><>
  <Shop shell={i!==1} items={i===1}/>
  <Card x={255} y={45} text="건물주" fill={i===1?paper:peach} color={i===1?grey:hot}/>
  <Card x={255} y={117} text="임차인" fill={i===1?lime:paper} color={i===1?aqua:grey}/>
  {i===1?<><path d="M138 125l61-8" stroke={aqua} strokeWidth="4"/><Tip x={203} y={117} color={aqua}/></>:<><path d="M144 44h57" stroke={hot} strokeWidth="4"/><Tip x={203} y={44} color={hot}/></>}
  <Tag x={160} y={193} fill={i===1?aqua:hot}>{['건물의 손해 → 건물주','상품의 손해 → 임차인','건물주에게 지급 → 남은 손해'][i]}</Tag>
 </>}/>
}
function Flood(){
 return <LessonDiagram caption="같은 침수 사진도 물이 들어온 길을 바꾸어 보면 다르게 읽혀요." rows={[
  ['제방 붕괴','폭우로 제방이 무너진 경우','제방을 넘은 물이 창고 바닥까지 찼어요.','이 예에서는 폭우가 원인이에요. 풍수재와 관계없이 제방이 무너진 경우와 구별해요.'],
  ['열린 창','열어 둔 틈으로 들이친 비','창문은 원래 열려 있었어요.','예시의 들이친 비 제외를 검토해요. 폭풍이 직접 파손한 틈이라는 증거가 없어요.'],
  ['깨진 지붕','폭풍이 먼저 지붕을 부쉈어요','폭풍이 만든 구멍으로 비가 쏟아졌어요.','풍수재가 직접 건물을 파손해서 생긴 틈으로 비가 들어온 경우의 예외를 봐요. 손상의 순서가 중요해요.']
 ]} draw={i=><>
   <Shop/>
   <g stroke={blue} strokeWidth="3">
    {Array.from({length:12},(_,n)=><path key={n} d={'M'+(208+n%4*27)+' '+(10+Math.floor(n/4)*22)+'l-8 12'}/>)}
    {i===0?<><path d="M8 142q25-15 50 0t50 0t50 0t50 0t50 0t50 0v18H8Z" fill="#75cff3" opacity=".86"/><path d="M222 135v-30h28l8 8v21M278 131v-26h19v30" fill={grey} stroke={ink}/><path d="M296 121q-26 9 -47 7h-41"/><Tip color={blue} x={202} y={128} deg={180}/></>
     :i===1?<><rect x={167} y={89} width={20} height={34} fill={paper}/><path d="M263 79L149 111" strokeWidth={4}/><Tip color={blue} x={146} y={112} deg={164}/></>
     :<><path d="M131 34l6 11l12-1l1 11l14-1" stroke={hot} strokeWidth={6}/><path d="M181 13L124 77" strokeWidth={4}/><Tip x={122} y={79} color={blue} deg={130}/></>}
   </g>
   <Tag x={160} y={196} fill={blue}>{['제방 붕괴의 원인을 확인','파손 전부터 열린 틈','지붕이 먼저 파손'][i]}</Tag>
 </>}/>
}
function Frozen(){
 return <LessonDiagram caption="냉동식품이 녹은 이유를 한 단계씩 찾아보세요." rows={[
  ['화재 장소','같은 구내에서 난 불인지 확인','왼쪽 건물에서 불이 났어요.','근처의 다른 구내에서 일어난 정전인지, 이 설비가 있는 구내의 불인지 구별해요.'],
  ['설비 변화','설비가 멈춘 시각을 대조','불이 난 뒤 전원 장치와 냉동기가 멈췄어요.','화재가 장치를 손상시키거나 정상 작동을 바꿨다는 기록이 필요해요. 정전 원인과 장치의 자료를 봐요.'],
  ['온도 변화','변질된 시각까지 연결','식품 보관실의 온도가 상승했어요.','온도 변화로 실제 상품이 상했는지 확인해요. 이미 상했던 상품이나 직접 탄 손해는 나눠요.']
 ]} draw={i=><>
   <path d="M10 141V66l51-31 41 31v75Z" fill={ice}/><Flame x={60} y={125}/>
   <rect x="129" y="53" width="65" height="88" fill={i?peach:paper} rx="8"/>
   <circle cx="162" cy="91" r="24" fill={steel}/>{[0,120,240].map(k=><path key={k} transform={'rotate('+k+' 162 91)'} d="M162 91Q144 78 163 71Q175 88 162 91" fill={grey}/>)}
   {i>0&&<path d="M135 62l52 55M135 117l52-55" strokeWidth={5} stroke={hot}/>}
   <rect x="221" y="36" width="88" height="105" fill={i===2?peach:ice} rx="7"/>
   <path d="M221 81h88M253 69V51h44" stroke={grey}/>
   <Crate x={261} y={121}/>
   {i===2?<path d="M254 69l17-7 7 3 19-14" stroke={hot} strokeWidth="4"/>:<path d="M254 68h43" stroke={blue} strokeWidth="4"/>}
   <Tip x={125} y={103} color={i?hot:grey}/><Tip x={217} y={103} color={i===2?hot:grey}/>
   {['화재','작동 변화','변질'].map((s,k)=><Card x={55+k*105} y={182} key={s} text={s} fill={k===i?peach:paper} color={k===i?hot:grey}/>)}
 </>}/>
}
function Leak({install=false}:{install?:boolean}){
 const rows:PlateRow[]=install?[
  ['설치 중','작업 중의 사고','정수기를 설치하던 중 물이 흘렀어요.','진행 중인 작업에서 생긴 사고와 배상책임을 도급업자 조건에서 확인해요.'],
  ['완료 뒤 누수','완료 뒤 생긴 타인 손해','설치는 끝났는데 밸브에서 물이 샜어요.','인도와 작업 완료 시점, 최초로 피해가 생긴 때를 봐요. 아래층의 천장 손해는 완성작업의 배상책임을 검토해요.'],
  ['밸브 교체','원인 제품 자체의 수리','문제의 밸브를 새것으로 바꿉니다.','밸브 자체를 바로잡는 비용은 아래층 피해와 달라요. 자기 생산물·작업 자체에 대한 제외와 예외를 확인해요.']
 ]:[
  ['새는 곳','원인과 책임부터 확인','위층 급수관에서 물이 새요.','배관이 왜 새고 누구의 관리 영역인지 봐요. 점유자가 할 수 있는 주의를 다했는지와 소유자 책임도 확인해요.'],
  ['아랫집','타인의 천장 복구비','아랫집 천장에 얼룩이 번졌어요.','아래층에 대한 배상책임과 증권의 주택·가족 조건을 봐요. 집을 빌려줬다면 가입한 시기의 문안과 기재를 확인해요.'],
  ['우리 집','탐지비와 전면 교체비 구분','위층에서 원인을 찾고 관을 수리해요.','추가 피해를 막기 위해 필요하거나 유익한 지출인지 살펴요. 욕실 전체를 새로 꾸민 비용까지 모두 방지비가 되지는 않아요.']
 ]
 return <LessonDiagram caption={install?'정수기의 밸브와 다른 사람의 천장을 나눠 보세요.':'위층에서 아랫집까지, 물을 따라가며 돈을 쓴 이유를 확인해요.'} rows={rows} draw={i=><>
  <path d="M18 207V13h159v194ZM18 106h159" fill={i===1?peach:ice}/><path d="M18 106h159" strokeWidth={7} stroke={grey}/>
  <rect x={37} y={28} width={51} height={68} fill={paper} rx="4"/>
  <path d="M44 38h37v21H44ZM51 75h23v20H51Z" fill={steel}/>
  <path d="M89 68h71v-44" stroke={blue} strokeWidth={8}/><path d="M113 62l16 11V62l-16 11Z" fill={peach} stroke={hot}/>
  <path d="M121 69l-3 10 8 12 -6 16" stroke={blue} strokeWidth={4} strokeDasharray="3 6"/>
  <path d="M68 111h96c0 30-40 11-44 24-4-15-42 5-52-24" fill="#72b9f0" stroke={blue}/>
  <path d="M32 189h129l-5-16H87l-1-10H41ZM43 160v-20h37v20" fill={paper}/>
  <circle cx={i===2&&!install?92:120} cy={i===1?121:68} r={i===2&&!install?68:26} fill={i===1?ice:peach} fillOpacity=".25" stroke={hot} strokeWidth={4} strokeDasharray="9 5"/>
  <Card x={246} y={62} text={install?'설치한 곳':'위층'} color={i===1?grey:hot} fill={i===1?paper:peach} w={118}/>
  <Card x={246} y={152} text="아랫집" color={i===1?hot:grey} fill={i===1?peach:paper} w={118}/>
 </>}/>
}
const Fitting=()=><Leak install/>
function Excavation(){
 return <LessonDiagram caption="굴착기가 땅속 관을 건드렸어요. 어떤 돈인지 손해별로 따라가세요." rows={[
  ['작업 현장','공사 자체의 복구비','굴착 중 현장이 손상됐어요.','공사 자체의 손해는 재물 부문에서 봐요. 제삼자 배상과 나눠서 가입 대상과 공제를 확인해요.'],
  ['배관 자체','수도관을 원래대로','지하 수도관에 금이 갔어요.','위치 조회와 예방조치 여부, 관 자체의 수리비를 확인해요. 직접 수리비에 한정한 약정이라면 이 부분부터 검토해요.'],
  ['밖으로 샌 물','상가 피해와 후속 손실','관 밖으로 샌 물이 상가로 흘렀어요.','샌 물의 값과 가게 침수, 영업손실은 직접 수리비에 합치지 않아요. 도급업자의 다른 담보에서 배상 범위를 확인해요.']
 ]} draw={i=><>
  <path d="M10 106h108l20 32h52l13-32h107v75H10Z" fill="#ebdbc3"/>
  <rect x="22" y="84" width="86" height="21" rx="10" fill={steel}/>
  {[34,57,80,96].map(x=><circle key={x} cx={x} cy="94" r={6} fill={grey}/>)}
  <path d="M26 82V52h31V25h29l13 57Z" fill="#ffbb54"/><path d="M64 33h16l6 23H64Z" fill={ice}/>
  <path d="M87 64L146 14l34 92" stroke={i===0?hot:grey} strokeWidth="14"/><path d="M166 89l16-5 6 40h-40Z" fill="#ffbb54"/>
  <path d="M216 107V61l42-26 47 26v46Z" fill={i===2?peach:ice}/><path d="M208 64l49-29 54 29M245 105V75h30v30"/>
  <path d="M15 153h143m25 0h122" stroke={i===1?hot:blue} strokeWidth={15}/>
  <path d="M153 145l11 7-12 9M191 146l-9 4 8 10" stroke={ink} strokeWidth={3}/>
  <path d="M169 152Q188 17 258 100" stroke={blue} strokeWidth={5} strokeDasharray="5 7"/>
  <Tip x={258} y={102} color={blue} deg={52}/>
  <circle cx={[83,172,260][i]} cy={[69,151,84][i]} r={[58,28,46][i]} stroke={hot} strokeWidth={3.6} strokeDasharray="11 6"/>
  <Tag x={160} y={211} fill={hot}>{['작업 구간의 손상','직접 수리비','관 밖에서 생긴 손해'][i]}</Tag>
 </>}/>
}
function Bridge(){
 return <LessonDiagram caption="설계를 잘못한 부품 하나가 끊어져 정상 부분도 파손됐어요. 예시 문안을 바꿔 보세요." height={240} rows={[
  ['결함부 찾기','원래 잘못된 곳부터 표시','가운데 연결부에 처음부터 설계 오류가 있었어요.','설계대로는 하중을 견딜 수 없던 연결부와, 사고 전에는 멀쩡한 상판을 나눠 적어요.'],
  ['기본 조건','설계결함의 결과까지 제외','독일식 기본 문안에서 설계결함으로 인한 상판 손해까지 표시했어요.','이 예에서는 설계결함으로 생긴 손해 전반이 제외돼요. 재료나 시공 결함의 문구를 그대로 옮기지 않아요.'],
  ['115 특약','상판의 사고손해는 검토','가운데 연결부는 제외하고 정상 상판을 표시했어요.','불량 설계 부분을 직접 교정하는 돈은 여전히 제외해요. 사고로 파손된 정상 부분의 손해는 조건에 따라 보상할 수 있어요.']
 ]} draw={i=><>
   <path d="M7 139Q40 125 75 139t66 0t66 0t66 0t40 0v15H7Z" fill={ice} stroke={blue}/>
   {[50,270].map(x=><g key={x}>
    <path transform={'translate('+x+' 0)'} d="M-8 135V18h16v117Z" fill={steel}/>
    <path d={'M'+x+' 22L'+(x===50?10:310)+' 82M'+x+' 22L'+(x===50?110:210)+' 82'}/>
   </g>)}
   <path d="M50 22L153 91M270 22L166 91" strokeWidth={4}/>
   <path d="M9 79h110l35 15v14l-37-13H9ZM310 79H199l-33 15v14l34-13h110Z" fill={i===2?lime:i===1?peach:steel} stroke={i===2?aqua:i===1?hot:ink} strokeWidth="3"/>
   <path d="M145 87l13 3 -4 10 11 3 -4 9M175 86l-7 9 4 7" stroke={hot} strokeWidth={6}/>
   <circle cx="160" cy="98" r="25" stroke={hot} strokeDasharray="7 5" strokeWidth="3"/>
   <Tag x={160} y={52} fill={hot}>연결부</Tag>
   <path d="M160 58v13" stroke={hot}/>
   <Card x={82} y={191} text="결함 연결부" color={hot} fill={peach} w={142}/>
   <Card x={237} y={191} text="정상 상판" color={i===1?hot:i?aqua:grey} fill={i===1?peach:i?lime:paper} w={142}/>
   <Tag x={82} y={233} fill={hot}>{i?'제외':'원래 결함'}</Tag><Tag x={237} y={233} fill={i===1?hot:aqua}>{['사고 손상','제외','보상 검토'][i]}</Tag>
 </>}/>
}

function TimeBar({labels,at}:{labels:string[];at:number}){
 return <>
   <path d="M25 62h277" stroke={grey} strokeWidth="4"/><Tip x={309} y={62} color={grey}/>
   {labels.map((s,i)=><g key={s} transform={'translate('+(43+i*76)+' 62)'}>
     <circle r={i===at?13:9} fill={i===at?hot:paper} stroke={i===at?hot:grey}/>
     <Tag x={0} y={i%2===0?-30:43} fill={i===at?hot:ink} size={17}>{s}</Tag>
   </g>)}
 </>
}
function FirstTest(){
 return <LessonDiagram caption="두 기계를 같은 날 들여왔어요. 시험이 인수보다 먼저 끝난다는 예시입니다." height={194} rows={[
  ['현장 하역','두 기계가 현장에 왔어요','두 기계 모두 명세에 있고 작업은 아직 시작하기 전이에요.','이 예시의 시작 조건인 현장 하역을 봐요. 다음에는 중고품 여부를 구별해요.'],
  ['시험 시작','중고품은 여기까지','시운전 시작일이에요.','중고품은 시험 시작 시 종료돼요. 신품은 별도 합의가 없다면 4주 한도와 다른 종료 조건을 확인해요.'],
  ['시험 완료','신품도 여기까지','신품의 첫 시험이 2주 만에 완료돼요.','인수 전이라도 첫 시험 완료가 먼저예요. 4주보다 일찍 끝날 수 있어요.'],
  ['인수','인수 전 이미 종료','시험을 마친 기계를 발주자에게 넘겨요.','시험 완료가 더 빨랐어요. 인수를 더 먼저 했다면 해당 부분은 인수 시점을 먼저 봐요.']
 ]} draw={i=><>
  <TimeBar labels={['하역','시험 개시','완료','인수']} at={i}/>
  <Card x={83} y={153} w={142} text={'신품 '+(i>=2?'종료':'진행')} color={i>=2?hot:aqua} fill={i>=2?peach:lime}/>
  <Card x={238} y={153} w={141} text={'중고 '+(i>=1?'종료':'진행')} color={i>=1?hot:aqua} fill={i>=1?peach:lime}/>
 </>}/>
}
function Claims(){
 return <LessonDiagram caption="배상청구 기준 계약입니다. 소급일 뒤 생긴 사건과 계약 종료 후의 새 사건을 구별해요." height={218} rows={[
  ['종료 전 사건','원인 사건은 보장기간 안','첫 청구가 도착할 때는 계약이 끝난 상황을 가정해요.','계약이 살아 있을 때 사고가 났다는 사실만으로 결론을 내리지 않아요. 최초 청구와 연장보고기간 조건을 살펴요.'],
  ['종료 후 청구','연장 조건을 확인해요','사고는 종료 전에 났고 첫 배상청구만 만료 후에 도착했어요.','보고기간이 연장되는 사유와 최초로 받은 날, 보험사에 알린 때를 확인해요. 이 연습만으로 지급을 확정할 수는 없어요.'],
  ['종료 후 사건','새 사고까지 연장되지 않아요','원인이 된 행위부터 계약 종료 후에 생겼어요.','보고 기회를 늘린 조항은 종료 후에 새로 한 행위를 담보하지 않아요. 새 계약 여부를 살펴요.']
 ]} draw={i=><>
  <rect x="40" y="45" width={i===2?78:154} height="34" rx="6" fill={lime} stroke="none"/>
  <TimeBar labels={i===2?['시작','종료','새 사고','최초 청구']:['시작','사고','종료','최초 청구']} at={[1,3,2][i]}/>
  <Tag x={160} y={148} fill={aqua}>초록 구간 · 원인 행위의 기간</Tag>
  <Tag x={160} y={187} fill={hot}>{['사고는 기간 안','청구만 기간 밖','사고도 기간 밖'][i]}</Tag>
 </>}/>
}
function Cargo(){
 return <LessonDiagram caption="한 칸은 1톤이에요. 이 예에서는 적재정량 15톤을 기준으로 돈을 나눠요. 과적이 사고 원인은 아니라고 입증했어요." rows={[
   ['15톤','적재정량 안','실은 15칸과 기준이 같아요.','다른 제한이 없다면 이 조항으로는 금액을 줄이지 않아요.'],
   ['20톤','15 ÷ 20 = 75%','20칸 중 15칸만큼 적용해요.','공제 후 인정액이 10,000,000원이라면 이 중 7,500,000원이에요.'],
   ['25톤','15 ÷ 25 = 60%','25칸 중 약정한 15칸을 봐요.','공제 후 인정액이 10,000,000원이라면 6,000,000원이에요. 과적이 원인이었다면 먼저 면책 여부를 봐요.']
 ]} draw={i=><>
  {Array.from({length:25},(_,k)=><rect key={k} x={19+k%5*38} y={108-Math.floor(k/5)*24} width="35" height="21" rx={3} fill={k<15?lime:k<15+i*5?peach:paper} stroke={k<15?aqua:k<15+i*5?hot:steel} strokeWidth={2}/>)}
  <path d="M12 134h198V79h55l36 30v42H12Z" fill={blue}/><path d="M225 86h35l23 25h-58Z" fill={ice}/>
  {[47,98,256].map(x=><g key={x}><circle cx={x} cy="151" r="17" fill={ink}/><circle cx={x} cy="151" r="7" fill={steel}/></g>)}
  <path d="M12 58h204" stroke={hot} strokeWidth="3" strokeDasharray="6 5"/>
  <Tag x={263} y={52} fill={hot}>정량 15톤</Tag>
  <Tag x={160} y={204}>{['15칸 중 15칸','20칸 중 15칸','25칸 중 15칸'][i]}</Tag>
 </>}/>
}
function Machine(){
 return <LessonDiagram caption="창고 안의 기계에서 사고가 났어요. 손해를 하나씩 따라가며 부문을 골라요." rows={[
  ['기계 전도','Ⅱ · 기계손해','작동 중 기계가 옆으로 넘어졌어요.','먼저 넘어져 갑자기 부서진 원인과 장비를 확인해요. 이 예시는 기계 부문에서 전도로 인한 파손을 검토해요.'],
  ['번진 불','Ⅰ · 재물손해','사고 뒤 번진 불에 옆 기계가 탔어요.','기계 부문이 화재를 제외하는 예시예요. 다른 기계가 불에 탄 손해를 재물손해 부문에서 확인해요.'],
  ['영업 중단','Ⅲ · 기업휴지','창고가 작동을 멈춰 매출이 줄었어요.','보장하는 물적 손해와 연결된 중단인지 확인해요. 감소한 매출에서 실제 잃은 이익을 계산해요.'],
  ['이웃 피해','Ⅳ · 배상책임','창고 옆 이웃집으로 불이 번졌어요.','이웃에게 생긴 피해를 법적으로 배상해야 하는지 봐요. 내 기계의 수리비와 합치지 않아요.']
 ]} draw={i=><>
  <path d="M14 146V37h61v35l67-39v39l64-39v113Z" fill={ice}/>
  <path d="M225 146V91l40-32 39 32v55Z" fill={i===3?peach:steel}/>
  <rect x="248" y="103" width="27" height="42" fill={paper}/>
  <path d="M8 146h304"/>
  {[52,158].map((x,k)=><g key={k} transform={'translate('+x+' 114) rotate('+(k?0:61)+')'}>
   <rect x="-29" y="-24" width={58} height={48} rx={5} fill={i===k?peach:paper} stroke={i===k?hot:ink}/>
   <circle cx={0} cy={0} r={16} fill={steel}/><path d="M-10 -10l20 20M10-10l-20 20M-14 0h28M0-14v28"/>
  </g>)}
  {i>0&&<Flame x={165} y={115}/>}
  {i===2&&<><rect x={36} y={60} width={120} height={50} rx={8} fill={hot} stroke={paper}/><Tag x={96} y={92} fill={paper}>가동 중단</Tag></>}
  {i===3&&<Flame x={268} y={92}/>}
  <Tag x={160} y={192} fill={hot}>{['기계가 넘어짐','옆 기계의 화재','줄어든 매출','이웃 건물 피해'][i]}</Tag>
 </>}/>
}
function Trading(){
 return <LessonDiagram caption="가운데가 내 사업장이에요. 물건이 움직이는 방향을 따라가요." height={207} rows={[
  ['원료를 못 받음','공급자 쪽 사고','원료가 내게 오는 길이 막혔어요.','부품 공급처의 사고예요. 내 계약에서 정한 공급자와 약정한 위험인지 확인해요.'],
  ['납품을 못 함','수요자 쪽 사고','내가 만든 제품을 보낼 수 없어요.','고객 회사가 받을 수 없어요. 수요자 확장이 있는지, 그 사고가 내 매출에 어떤 영향을 줬는지 확인해요.'],
  ['내 사업장','내 손실을 계산','내가 직접 입은 영업 중단 손해를 기록해요.','약정 장소의 물적 손해가 영업을 어떻게 멈추게 했는지 연결해요. 상대 건물 복구비를 내 기업휴지 금액에 포함하지 않아요.']
 ]} draw={i=><>
   {['공급처','내 공장','고객사'].map((s,k)=>{
    const x=49+111*k,active=[0,2,1][i]===k
    return <g key={k}><g transform={'translate('+x+' 101)'}>
     <path d="M-31 0v-39l31-19 31 19V0Z" fill={active?peach:ice} stroke={active?hot:ink}/>
     <path d="M-18 0v-29h36V0M-18 -19h36M-18 -10h36" fill={paper}/>
     {active&&i!==2&&<Flame x={8} y={-44}/>}
    </g>
    <Card x={x} y={139} w={92} text={s} fill={active?peach:paper} color={active?hot:ink}/>
   </g>})}
   {[0,1].map(k=><g key={k} transform={'translate('+(85+k*111)+' 80)'}>
    <path d="M0 0H35" stroke={aqua} strokeWidth={4}/><Tip x={39} y={0} color={aqua}/>
    {i===k&&<path d="M5 -13l22 26M5 13l22-26" stroke={hot} strokeWidth={5}/>}
   </g>)}
   <Tag x={160} y={193}>{['공급 중단','판매 중단','내 영업손실'][i]}</Tag>
 </>}/>
}
function ShareLimit(){
 const [at,set]=useState(0)
 const paid=[6000000,9000000,10000000][at],defence=2000000,inside=Math.min(defence,10000000-paid)
 return <><figcaption>한도 10,000,000원 안에서 배상금과 방어비 2,000,000원을 함께 지급해요. 배상금을 바꿔 보세요.</figcaption>
  <Choose label="공제 후 배상금" list={['600만 원','900만 원','1,000만 원']} at={at} set={set}/>
  <Bars values={[[ '배상금',paid],['방어비 전액',defence],['인정 방어비',inside],['합계',paid+inside]]} max={10000000}/>
  <Explain lead={'사고당 한도 천만 원. 공제 후 배상금 '+won(paid)+'과 일반 방어비 이백만 원이에요.'} title={'인정 방어비 '+won(inside)}
    result={'한도에 남은 돈은 '+won(10000000-paid)+'이에요. 필요한 방어비와 남은 한도 중 작은 금액까지만 들어갑니다. 두 항목 합계는 '+won(paid+inside)+'이에요.'}/>
 </>
}
function NotYetPaid(){
 const [at,set]=useState(0)
 const covered=[3000000,6000000,10000000][at],need=10000000-covered,claim=Math.min(need,5000000),rest=5000000-claim
 return <><figcaption>손해 10,000,000원, 상대방 책임은 50%입니다. 내가 이미 받은 보험금을 바꿔 보세요.</figcaption>
  <Choose label="내 보험금" list={['300만 원','600만 원','전액 보전']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 226" role="img" aria-label={'받은 보험금 '+won(covered)+'과 부족액 '+won(need)+'. 상대방 책임 중 피해자 몫 '+won(claim)+', 대위 가능액 '+won(rest)}>
   <Tag x={160} y={27}>전체 손해 1,000만 원</Tag>
   <rect x={10} y={41} width={300} height={27} fill={peach} stroke={hot} rx={3}/>
   <rect x={10} y={41} width={covered*.00003} height={27} fill={blue} rx={3}/>
   <Tag x={80} y={95} fill={blue}>보험 {covered/10000}만</Tag>
   <Tag x={243} y={95} fill={hot}>부족 {need/10000}만</Tag>
   <Tag x={160} y={138}>상대 책임 500만 원</Tag>
   <rect x={85} y={150} width={150} height={27} fill={aqua} rx={3}/>
   <rect x={85} y={150} width={claim*.00003} height={27} fill={hot} rx={3}/>
   <Tag x={80} y={208} fill={hot}>피해자 {claim/10000}만</Tag>
   <Tag x={243} y={208} fill={aqua}>대위 {rest/10000}만</Tag>
  </StudyGraphic>
  <Explain lead={'총손해 천만 원. 상대방 책임 오백만 원. 내 보험금 '+won(covered)} title={'대위 가능액 '+won(rest)}
    result={'부족한 돈은 '+won(need)+'이에요. 상대 책임 중 '+won(claim)+'을 피해자에게 먼저 배정해요. 남은 돈 안에서만 보험사가 권리를 대신 행사할 수 있어요.'}/>
 </>
}
function Threshold(){
 const [at,set]=useState(0)
 const part=[40,60,80,100][at],pay=Math.min(1,part/80)*20000000
 return <><figcaption>가액 100,000,000원, 손해 20,000,000원이에요. 80% 조항이 있는 경우 가입 비율을 바꿔 보세요.</figcaption>
  <Choose label="가입 비율" list={['40%','60%','80%','100%']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 183" role="img" aria-label={'열 칸 중 '+part/10+'칸 가입. 기준은 8칸. 공제 전 보험금 '+won(pay)}>
   <Tag x={160} y={26}>10칸 중 {part/10}칸 가입</Tag>
   {[0,1,2,3,4,5,6,7,8,9].map(i=><rect key={i} x={16+29*i} y={55} width={25} height={47} fill={i<part/10?blue:ice} rx={4}/>)}
   <path d="M246 41v74H16v-6" stroke={hot} fill="none" strokeWidth="4"/>
   <Tag x={132} y={141} fill={hot}>필요한 가입액 8칸</Tag>
   <Tag x={160} y={174} fill={aqua}>손해의 {Math.min(100,part*100/80)}% 인정</Tag>
  </StudyGraphic>
  <Explain lead={'가액 일억 원, 손해 이천만 원, 팔십 퍼센트 조항, 가입 비율 '+part+'%.'} title={'공제 전 '+won(pay)}
   result={part<80?part/10+'칸을 기준인 8칸으로 나눠요. '+part/10+' ÷ 8 = '+part/80+'이므로 손해의 '+part*100/80+'%예요.':'8칸 기준을 채웠어요. 손해가 가입 한도 안에 있으니 20,000,000원 전액이에요. 100%보다 많이 주지는 않아요.'}/>
 </>
}
function LostProfit(){
 const [at,set]=useState(0)
 const sales=10000000,earn=3000000,save=[0,1000000,2000000][at],pay=(earn-save)*.6
 return <><figcaption>매출 감소 10,000,000원에 이익률 30%, 가입 비율 60%입니다. 실제 아낀 경상비를 골라 보세요.</figcaption>
  <Choose label="별도 절감액" list={['절감 없음','100만 원','200만 원']} at={at} set={set}/>
  <Bars values={[[ '줄어든 매출',sales],['줄어든 이익',earn],['절감 후 손실',earn-save],['가입분 60%',pay]]}/>
  <Explain lead={'매출 감소 천만 원. 이익률 삼십 퍼센트, 가입 비율 육십 퍼센트.'} title={'계산 결과 '+won(pay)}
   result={'이익 감소는 3,000,000원이에요. 따로 아낀 '+won(save)+'을 빼면 '+won(earn-save)+'이에요. 이 중 가입한 60%를 계산해요. 이익률에 이미 반영한 비용은 또 빼지 않아요.'}/>
 </>
}
function DateCheck(){
 return <LessonDiagram caption="기간이 같아도 해야 할 일이 달라요. 약관의 수선 항목과 증축 항목을 비교해요." height={204} rows={[
  ['14일 수선','수선 기간에는 하루 부족','연속 14일 동안 수선해요.','연속 15일 이상 수선 조건에는 하루가 모자라요. 별도 위험 변경 등 다른 통지 사유는 다시 확인해요.'],
  ['15일 수선','경계인 15일도 포함','연속 15일 수선 예정이에요.','예시 통지 항목의 15일 이상에 포함돼요. 지체 없이 서면으로 알리고 증권에 확인을 받아요.'],
  ['10일 증축','증축은 별도 통지 항목','면적을 넓히는 증축은 열흘 걸려요.','수선에 붙은 15일 조건이 증축에 붙지는 않아요. 이 예시에서는 증축을 지체 없이 알려야 해요.']
 ]} draw={i=><>
   <Tag x={160} y={24}>{i===2?'증축':'연속 수선'} {[14,15,10][i]}일</Tag>
   {Array.from({length:15},(_,k)=><rect key={k} x={13+k*20} y={55} width={15} height={54} fill={k<[14,15,10][i]?i===2?hot:blue:ice} rx={3} stroke="none"/>)}
   {i!==2?<><path d="M302 46v70h-44" stroke={hot} strokeWidth={3}/><Tag x={255} y={143} fill={hot}>15일째</Tag></>:<Tag x={160} y={142} fill={hot}>증축 자체로 확인</Tag>}
   <Tag x={160} y={183}>{['기간 조건 미달','수선 통지 대상','증축 통지 대상'][i]}</Tag>
 </>}/>
}
export const propertyLab:LabSet={
 F11:['수선과 증축의 달력',DateCheck,key('48-1'),'국문 화재보험 약관 예'],
 F14:['화재와 냉동실의 온도',Frozen,key('46-2'),'냉동·냉장 특약 예'],
 F15:['물이 들어온 세 가지 길',Flood,key('48-4 43-2'),'풍수재 특약 예'],
 F21:['임차인이 가입한 건물과 상품',TenantAndFire,key('49-2 47-1 43-1'),'건물주를 위한 계약 · 우선 지급 조건을 갖춘 예시'],
 F24:['피해자에게 먼저 남긴 금액',UnpaidAndFire,key('38-4'),'재물손해 대위 · 상대방 책임과 지급액'],
 F26:['변호사비를 넣을 자리',ShareLimit,key('48-5 38-6 41-5'),'국문 영업배상 일반 방어비 · 별도 계산 예'],
 F27:['욕실에서 아래층 천장까지',Leak,key('49-3'),'일상생활배상 · 누수의 경로와 비용'],
 F30:['적재량을 늘리면 달라지는 비율',Cargo,key('48-3'),'과적이 원인이 아닌 예시 · 적재 비례 약정'],
 F32:['정수기 밸브와 천장 손해',Fitting,key('48-2'),'설치 도중과 완료 뒤 · 연습'],
 F34:['최초 청구일과 보고기간',Claims,key('44-3'),'배상청구 기준 · 소급일 요건 충족 가정'],
 F45:['먼저 끝나는 기계',FirstTest,key('37-6'),'독일식 조립보험 · 첫 시험이 인수보다 빠른 경우'],
 F46:['다리의 결함부와 상판',Bridge,key('48-6 39-3'),'건설공사 독일식 예시 · 설계결함 문안 비교'],
 F49:['굴착기와 수도관의 손해',Excavation,key('49-5 38-3'),'지하매설물 추가약관 · 직접 수리비 조건 예시'],
 F57:['기계 사고의 네 갈래',Machine,key('45-2 40-1 38-1'),'재산종합보험의 부문 구별 예시'],
 F58:['여덟 칸을 채웠을까',Threshold,key('47-2'),'80% 조건 · 자동증액 없는 별도 예시'],
 F62:['줄어든 매출에서 가입분까지',LostProfit,key('47-4 41-2'),'기업휴지 비례식 · 별도 계산 연습'],
 F64:['공급처와 고객사 사이',Trading,key('42-4'),'간접기업휴지 · 사고 사업장 확인']
}
