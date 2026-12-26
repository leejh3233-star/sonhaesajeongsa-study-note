import {useState} from 'react'
import {ConditionRide} from './ConditionRide'
import {PersonSign} from './CasePath'
import {casePath} from './CasePath'
import {SideCar,TopCar} from './VehicleGlyph'
import {crashLoss,payTax,garageEstimate,wreck,goods} from './damageAmounts'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'
import {LessonDiagram as Lesson,Tag,Path,ice,blue,grey,hot,aqua,ink,lime,peach,steel,paper} from './LessonDiagram'
import {StudyGraphic} from './StudyGraphic'

// 돈을 보내는 방향과 "돈을 달라"는 권리의 방향은 서로 반대일 수 있다.
function Claim({left,right,verb,middle,years}:{left:string;right:string;verb:string;middle:string;years?:number}){
 return <>
   <Tag x={160} y={26} fill={blue} size={17}>{verb}</Tag>
   {[left,right].map((name,i)=><g key={i} transform={'translate('+(i?262:58)+' 78)'}>
     <rect x={-52} y={-41} width={104} height={83} rx={14} fill={i?lime:ice} stroke="none"/>
     {name.includes('보험')?<g stroke={ink}>
       <path d="M-17 2h34M-15-1v-29h30v29M-7 1v-8h14v8" />
       <path d="M-9-22h5m8 0h5M-9-15h5m8 0h5"/>
      </g>:<g fill={paper}><circle cy={-21} r={10}/><path d="M-19 3C-17-15 17-15 19 3Z"/></g>}
     <Tag x={0} y={29} size={17}>{name}</Tag>
   </g>)}
   <Path d="M114 78h80" x={204} y={78} color={blue}/>
   <Tag x={160} y={151} fill={ink} size={18}>{middle}</Tag>
   {!!years&&<>
     <Tag x={37} y={196} fill={hot}>{years+'년'}</Tag>
     {Array.from({length:10},(_,i)=><rect key={i} x={72+24*i} y={171} rx={4} width={19} height={32} fill={i<years?hot:paper} stroke={i<years?hot:steel}/>)}
     <Tag x={160} y={232} fill={grey} size={16}>한 칸은 1년 · 시효기간 비교</Tag>
   </>}
 </>
}
function Recourse(){
 const views=[
   ['보험사','책임자','법에 따른 구상','자배법 제29조 제1항',3],
   ['보험사 A','보험사 B','보험사 자신의 권리','보험사 사이의 직접 구상',5],
   ['보험사 A','보험사 B','이어받은 권리','피보험자의 구상권을 대위',10],
 ] as const
 return <Lesson height={248} caption="상대는 같은데 왜 시효가 다를까요?" rows={[
  ['법정 구상','자배법의 특정 구상은 3년','보험사가 책임자에게 법에서 정한 구상을 해요.','자동차손해배상 보장법 제41조에서 제29조 제1항의 구상권을 찾아요. 음주운전 등 요건을 갖춘 의무보험 구상과 다른 권리를 섞지 않아요.'],
  ['자기 권리','보험사 고유의 구상은 5년','공동으로 사고를 낸 두 사람 중 한쪽 보험사 A가 피해액을 모두 지급했어요.','대법원 2024다249729 사례에서 A는 다른 보험사 B가 부담할 몫을 자기 권리로 B에 직접 청구할 수 있어요. 여기에는 상사시효가 적용돼요.'],
  ['넘겨받은 권리','피보험자의 구상권을 이어받으면 10년','같은 A가 같은 B에게 청구해도 출발점이 달라요.','같은 판결에서 A가 지급해 피해자에 대한 공동 책임이 해소됐어요. A가 자기 피보험자의 B에 대한 구상권을 이어받아 행사하는 경우에는 실제 지급한 때부터 10년이에요. 같은 돈을 두 번 받지는 못해요.']
 ]} draw={n=>{
  const [left,right,verb,middle,years]=views[n]
  return <Claim {...{left,right,verb,middle,years}}/>
 }}/>
}
function Bill(){return <Lesson height={175} caption="피해자가 받는 돈과 다시 청구하는 돈" rows={[
 ['피해 보상','차량 수와 사고 수를 구분해요','보험사에서 피해자 쪽으로 보상금이 가요.','같은 사고로 두 대가 망가져도 의무 대물배상 한도는 한 사고 기준이에요. 대인은 피해자별 기준을 봐요.'],
 ['다시 청구','구상의 상대와 사유를 확인해요','지급한 보험사가 책임자에게 다시 청구해요.','무면허·음주 등 법에서 정한 사유가 있는지 살펴요. 대법원 2026다200335 구법 사례에서 의무보험이라도 계약 당사자 사이의 사고부담금은 해당 계약의 내용으로 판단했어요.'],
 ['초과 구간','임의보험 구간은 계약을 봐요','의무보험을 넘은 부분의 사고부담금을 별도로 살펴요.','그 판결에서 구 자배법 제29조 제1항을 임의보험까지 넓히지 않았어요. 당시 계약에서 어떤 사람이 어떤 경우에 내도록 약정했는지 봐요.']
 ]} draw={n=><Claim left="보험사" right={['피해자','책임자','약정 대상'][n]} verb={['보상금 지급','지급 뒤 구상','사고부담금 청구'][n]} middle={['대물 한도 · 한 사고 기준','의무보험 구간 · 법과 약정','임의보험 구간 · 계약 확인'][n]}/>}/>}
function Routes(){return <Lesson height={175} caption="내 차 수리비는 누구에게 청구할까요?" rows={[
 ['상대 대물','피해자가 상대 보험사에 직접 청구','피해자에게서 상대 보험사로 청구가 향해요.','상법 제724조에 따라 상대 운전자가 책임질 손해에 관해 보험금액 한도에서 직접 청구할 수 있어요. 사고와 손해, 책임 범위는 확인해야 해요.'],
 ['내 자차','내 계약으로 보험금 청구','피해자인 내가 내 차의 보험사에 청구해요.','자기차량손해 보장 범위와 가입금액, 자기부담금을 확인해요. 임차·리스 등으로 차 주인이 다르다면 누가 권리를 갖는지도 봐요.'],
 ['지급 뒤','보험사가 이어받은 청구권','손해를 보상한 내 보험사가 제삼자 쪽으로 청구해요.','상법 제682조에 따라 지급한 금액 내에서 권리를 이어받아요. 일부만 보상했다면 내게 남은 권리를 해치지 않는 범위를 확인해요.']
 ]} draw={n=><Claim left={n===2?'내 보험사':'피해자'} right={['상대 보험사','내 보험사','제삼자'][n]} verb="권리를 행사하는 방향" middle={['피해자의 직접청구권','계약에 따른 보험금청구권','제삼자에 대한 보험자대위'][n]}/>}/>}
function Subrogation(){return <Lesson height={198} caption="보험사가 넘겨받는 것은 어느 쪽일까요?" rows={[
 ['남은 차','잔존물대위 · 물건의 권리','보험사의 권리가 사고 뒤 남은 차로 향해요.','상법 제681조는 보험 목적 전부 멸실과 보험금액 전부 지급을 봐요. 일부보험은 비율을 살펴요. 약관이 수리비 때문에 전손으로 처리하는 경우의 인수 조건과 나눠요.'],
 ['상대에게 청구','청구권대위 · 제삼자에게 받을 권리','제삼자의 행동으로 생긴 손해를 갚으라는 권리를 말해요.','상법 제682조는 제삼자에게 청구할 권리를 보험사가 지급액 한도에서 이어받는 규정이에요. 일부 보상 때 피보험자의 남은 권리를 해치면 안 돼요.'],
 ['수리비 일부','차 주인이 곧바로 바뀌지 않아요','일부만 망가진 차의 수리비 중 일부를 부담한 상황이에요.','수리비 일부를 냈다는 이유만으로 차 자체의 권리까지 모두 넘겨받지는 않아요. 제삼자가 책임질 손해가 있으면 그 상대에 관한 청구권대위는 따로 살펴요.']
 ]} draw={n=><>
  <rect x={89} y={9} width={142} height={45} rx={11} fill={ice}/><Tag x={160} y={39}>보험사</Tag>
  <path d="M160 54v28H79v25M160 82h81v25" stroke={grey} strokeDasharray="4 8"/>
  {n<2&&<Path d={'M160 54v28H'+(79+162*n)+'v24'} x={79+n*162} y={114} deg={90} color={blue}/>}
  {['남은 물건','받을 권리'].map((s,i)=><g key={s}>
    <rect x={7+i*162} y="116" width="144" height="60" rx="11" fill={i===n?lime:paper} stroke={i===n?aqua:steel}/>
    <Tag x={79+i*162} y={141} fill={i===n?aqua:ink}>{s}</Tag><Tag x={79+i*162} y={165} size={16}>제{681+i}조</Tag>
  </g>)}
  {n===2&&<path d="M67 80l22 22m0-22-22 22" stroke={hot} strokeWidth="5"/>}
 </>}/>}


function Estimate(){
 const [kind,select]=useState(0),[inside,set]=useState(0)
 const replace=kind===1,overlap=inside===0
 const {parts,work,paint,extra,total}=garageEstimate(replace,overlap)
 return <>
  <figcaption>견적에 적힌 네 줄을 다 더하면 될까요?</figcaption>
  <p>기존 부품의 탈착 또는 새 부품 교환 공임은 각각 60,000원이라고 가정해요. 실제 작업에 필요한 도료도 따로 넣어요.</p>
  <Choose label="부품 작업" list={['기존 부품 탈착','새 부품 교환']} at={kind} set={select}/>
  <Choose label="부속품 탈착 공임 20,000원" list={['공임에 이미 포함','별도 작업 필요']} at={inside} set={set}/>
  <Bars values={[['새 부품',parts],['공임',work,aqua],['도료',paint,hot],['추가 공임',extra,grey]]}/>
  <Explain title={'세전 합계 '+won(total)} lead={(replace?'새 부품 교환':'쓰던 부품을 떼어 다시 부착')+'. 공임 60,000원, 도료 40,000원.'}
   result={(replace?'새 부품값 150,000원을 넣어요.':'기존 부품을 그대로 써서 새 부품값이 없어요.')+(overlap?' 부속품 탈착도 공임에 들어 있어 20,000원을 또 더하지 않아요.':' 부속품 탈착이 기본 작업에 빠져 있어 필요한 공임 20,000원을 한 번 더해요.')}>
   <p className="sn-small">견적은 작업 전 예상액이에요. 수리 뒤에는 실제로 한 일과 명세서를 대조해요.</p>
  </Explain>
 </>
}
function Vat(){
 const [g,pick]=useState(0),[n,set]=useState(0),gross=[1100000,2200000][g],rate=[0,50,100][n]
 const {tax,net,refund,loss}=payTax(gross,rate)
 return <>
  <figcaption>부가세까지 냈는데 왜 제외하는 경우가 있을까요?</figcaption>
  <b>세금 10%를 포함한 견적</b>
  <Choose label="세금 포함 수리비" list={['1,100,000원','2,200,000원']} at={g} set={pick}/>
  <b>매입세액 중 공제·환급 가능한 몫</b>
  <Choose label="공제·환급할 몫" list={['없음','절반','전부']} at={n} set={set}/>
  <StudyGraphic role="img" viewBox="0 0 320 157" aria-label={'열 칸의 세전 가격 '+won(net)+', 한 칸의 부가세 '+won(tax)+'. 제외액 '+won(refund)}>
    <Tag x={130} y={33} fill={blue}>세전 가격 · 열 칸</Tag><Tag x={284} y={33} fill={hot}>세금</Tag>
    {Array.from({length:11},(_,i)=><rect key={i} x={7+i*28} y="51" width={25} height={50} rx={4} fill={i<10?blue:hot}/>)}
    {refund>0&&<rect x={287} y={51} width={25} height={rate/2} fill={steel}/>}
    {refund>0&&<path d={'M288 52l23 '+(rate/2-2)+'m0 -'+(rate/2-2)+'l-23 '+(rate/2-2)} stroke={ink} strokeWidth="3"/>}
    <Tag x={160} y={136}>공제·환급 가능액 {won(refund)}</Tag>
  </StudyGraphic>
  <Explain title={'실제 부담 '+won(loss)} lead={'세금 포함 '+won(gross)+', 매입세액 중 공제·환급 가능한 비율 '+rate+'%'}
    result={'세금 포함액을 11로 나누면 세금은 '+won(tax)+'이에요. '+(n===0?'돌려받을 수 없어 이 예에서는 세금도 손해에 넣어요.':'그중 돌려받을 수 있는 '+won(refund)+'을 합계에서 한 번만 빼요.')}>
   <p className="sn-small">매입세액 공제 요건을 따로 확인한 예예요. 사업자등록증만 보고 세금 전액을 빼지 않아요.</p>
  </Explain>
  <ConditionRide fare/>
 </>
}
function Cross(){
 const [i,pick]=useState(1)
 const {own,other,ownFault,otherFault,get,give}=crashLoss([0,30,50,100][i])
 const lead='내 차 손해 '+won(own)+', 상대 차 손해 '+won(other)+'. 내 과실 '+ownFault+'%, 상대 과실 '+otherFault+'%.'
 return <>
  <figcaption>손해액 옆에 누구의 과실을 쓸까요?</figcaption>
  <b>내 과실을 바꿔 보세요</b>
  <Choose label="내 과실 비율" list={['0%','30%','50%','100%']} at={i} set={pick}/>
  <StudyGraphic role="img" viewBox="0 0 320 250" aria-label={lead+' 내 차 손해에는 상대 과실을, 상대 차 손해에는 내 과실을 곱해요.'}>
   <Path d="M239 66L89 130" x={81} y={134} color={blue}/>
   <Path d="M81 66l150 64" x={239} y={134} color={hot} dash/>
   {['내 쪽','상대 쪽'].map((label,n)=><g key={label} transform={'translate('+(81+n*158)+' 0)'}>
    <rect x={-75} y={4} width={150} height={63} rx={10} fill={n?ice:peach}/>
    <Tag x={0} y={29}>{label} 과실</Tag>
    <Tag x={0} y={55} fill={n?blue:hot}>{n?otherFault:ownFault}%</Tag>
    <rect x={-75} y={134} width={150} height={111} rx={10} fill={!n?ice:peach}/>
    <Tag x={0} y={158}>{n?'상대':'내'} 차 손해</Tag>
    <Tag x={0} y={183} size={17}>{won(n?other:own)}</Tag>
    <Tag x={0} y={208} fill={n?hot:blue}>× {n?ownFault:otherFault}%</Tag>
    <Tag x={0} y={235} size={17} fill={n?hot:blue}>{won(n?give:get)}</Tag>
   </g>)}
  </StudyGraphic>
  <Explain title={'받을 몫 '+won(get)+' · 줄 몫 '+won(give)} lead={lead}
   result={'내 차를 고칠 돈 중 상대가 책임질 비율은 '+otherFault+'%예요. 상대 차를 고칠 돈 중 내가 책임질 비율은 '+ownFault+'%예요. 금액을 빼거나 합치기 전에 두 줄로 적어요.'}/>
 </>
}
function Rental(){
 const [i,pick]=useState(0),[j,toggle]=useState(1)
 const days=[3,5,10][i],share=[80,100][j],cost=days*100000,amount=cost*share/100
 return <>
  <figcaption>대신 빌린 차의 비용 중 누가 얼마를 낼까요?</figcaption>
  <p>비사업용 차를 쓰지 못해 다른 차를 빌렸어요. 약관으로 인정한 하루 요금은 100,000원이에요.</p>
  <b>인정 기간</b><Choose label="대차 인정 기간" list={['3일','5일','10일']} at={i} set={pick}/>
  <b>상대방 책임</b><Choose label="상대 책임" list={['80%','100%']} at={j} set={toggle}/>
  <Bars values={[['하루',100000,grey],['인정 기간',cost,blue],['상대 부담',amount,aqua]]}/>
  <Explain title={'상대방 부담 '+won(amount)} lead="비사업용 차를 빌린 비용, 하루 100,000원."
   result={'하루 값에 '+days+'일을 곱하면 '+won(cost)+'이에요. 이 중 상대방이 책임지는 '+share+'%를 구해요. 영업을 못 한 택시의 휴차료 계산과는 출발점이 달라요.'}/>
 </>
}

function IntoService(){
 const [at,toggle]=useState(1)
 const before=10000000,insured=8000000,now=[10000000,9000000,7500000][at]
 return <>
  <figcaption>보험증권의 숫자가 오늘의 차값일까요?</figcaption>
  <p>계약할 때의 기준가액은 10,000,000원, 가입금액은 8,000,000원이에요. 사고 때 가치만 바꿔 보세요.</p>
  <Choose label="사고 때 평가한 가액" list={['1,000만 원','900만 원','750만 원']} at={at} set={toggle}/>
  <Bars values={[['계약 때',before,grey],['가입금액',insured,blue],['사고 때',now,aqua]]}/>
  <Explain title={'사고 때 '+(now>insured?'가액이 ':'가입금액이 ')+won(Math.abs(insured-now))+' 더 커요'} lead="가입금액 8,000,000원은 그대로예요."
   result={'사고 때 가액은 '+won(now)+'이에요. 가액표를 쓰려면 차종·연식·세부 형식과 적용할 시점을 확인해요. 중고차 거래가와 보험가입금액은 각각의 기준을 살펴요.'}/>
 </>
}
function Stock(){
 const [qty,choose]=useState(1),[sold,change]=useState(0)
 const n=[2,4,7][qty],{value,sale,total}=goods(n,!!sold)
 return <>
  <figcaption>진열대에 있던 상품 열 개가 모두 손해일까요?</figcaption>
  <p>같은 상품을 사고 때 다시 구하는 값이 하나에 30,000원이에요. 망가진 상품 수와 그 뒤 남은 가치를 바꿔 보세요.</p>
  <Choose label="손상 수량" list={['2개','4개','7개']} at={qty} set={choose}/>
  <Choose label="손상품 한 개당 남은 가치" list={['남은 가치 없음','개당 5,000원']} at={sold} set={change}/>
  <StudyGraphic role="img" viewBox="0 0 320 174" aria-label={'선반 위 상품 10개 중 손상된 상품 '+n+'개, 나머지는 멀쩡해요.'}>
   <Tag x={160} y={26}>손상 {n}개 · 정상 {10-n}개</Tag>
   {[0,1].map(y=><rect key={y} x={8} y={87+y*63} width="304" height="9" rx="3" fill={ink}/>)}
   {Array.from({length:10},(_,i)=><g key={i} transform={'translate('+(40+60*(i%5))+' '+(63+63*Math.floor(i/5))+')'}>
     <rect x="-22" y="-23" width="44" height="46" rx="6" fill={i<n?peach:lime} stroke={i<n?hot:aqua} strokeWidth="2"/>
     <path d="M-9-22v8h18v-8" fill={i<n?hot:aqua}/>
     {i<n?<path d="M-9-6l18 21m0-21-18 21" stroke={hot} strokeWidth="4"/>:<path d="M-13 4l10 9L13-5" fill="none" stroke={aqua} strokeWidth="4"/>}
    </g>)}
  </StudyGraphic>
  <Explain title={'상품 손해 '+won(total)} lead={'상품 10개 중 '+n+'개 손상.'}
   result={'30,000원씩 '+n+'개만 계산하면 '+won(value)+'이에요. '+(sold?'손상품에 남은 가치 '+won(sale)+'을 빼요.':'손상된 물건에 남은 가치가 없어 더 뺄 돈이 없어요.')+' 가게 건물과 비품의 손해는 따로 구해요.'}/>
 </>
}
function Wreck(){
 const [i,choose]=useState(0),[j,toggle]=useState(0)
 const {original,scrap,deduct,extra,total}=wreck(!i,!!j)
 return <>
  <figcaption>남은 차를 넘겨도 차값을 또 뺄까요?</figcaption>
  <p>상대가 전부 책임지는 대물 전손 예예요. 사고 직전 같은 차의 값은 {won(original)}, 남은 차의 값은 {won(scrap)}이에요.</p>
  <Choose label="잔존물의 귀속" list={['내가 보유','상대 측에 이전']} at={i} set={choose}/>
  <b>실제로 쓴 동종 차량 대체 비용 중 별도 인정액</b>
  <Choose label="인정 대체 비용" list={['없음','300,000원']} at={j} set={toggle}/>
  <Bars values={[['사고 전',original,blue],['빼는 돈',deduct,hot],['더하는 돈',extra,aqua],['배상액',total,ink]]}/>
  <Explain title={'배상액 '+won(total)} lead={'사고 전 '+won(original)+', 잔존가 '+won(scrap)}
   result={(i?'남은 차를 넘겨서 내 손에 남는 가치가 없어요. 같은 값은 빼지 않아요.':'사고 차를 가지고 있으니 '+won(deduct)+'은 이미 내게 남아 있어요. 그만큼을 빼요.')+(j?' 인정된 비용 300,000원은 한 번만 더해요.':' 추가로 인정할 비용은 없어요.')}>
   <p className="sn-small">대물의 배상액을 구하는 단순 예예요. 자차 보험금은 그 계약의 보험가액과 한도를 따로 확인해요.</p>
  </Explain>
 </>
}

function Damage(){return <><Lesson height={203} caption="담장을 들이받으면 어느 계약을 볼까요?" rows={[
 ['남의 담장','담장 주인에게 갚을 책임','벽돌로 쌓은 남의 담장이 부서졌어요.','다른 사람의 재물을 망가뜨려 법률상 배상책임이 생기면 대물배상에서 살펴요. 소유·사용·관리 관계와 약관상 제외도 확인해요.'],
 ['내 범퍼','내 차의 손해는 따로 확인','같은 충격으로 보험에 든 내 차의 앞범퍼도 찌그러졌어요.','자기차량손해에서 단독사고까지 보장하는 조건을 확인해요. 다른 자동차와의 충돌만 보장하는 부분에 담장 충돌을 넣을 수는 없어요.'],
 ['둘 다 손상','사고 한 번, 판단은 두 줄','두 물건이 동시에 손상됐어요.','한쪽이 보장돼도 다른 쪽까지 자동으로 보장되지는 않아요. 담장은 배상책임, 범퍼는 내 차의 보장 범위와 자기부담금을 따로 봐요.']
 ]} draw={n=><>
   <path d="M12 146h296" stroke={grey} strokeWidth="4"/>
   <SideCar x={23} y={56} scale={1.3}/>
   <g fill={n===1?steel:peach} stroke={n===1?grey:hot}>
    {Array.from({length:5},(_,i)=><g key={i}><rect x={235} y={36+i*22} width="66" height="21" rx="2"/><path d={'M'+(i%2?279:255)+' '+(36+i*22)+'v21'}/></g>)}
   </g>
   {n!==1&&<path d="M236 100l26-16 4 17 28-30" strokeWidth="4" stroke={hot}/>}
   {n!==0&&<><circle cx={220} cy={114} r={17} stroke={hot} strokeWidth={5}/><Path d="M180 46l30 43" x={214} y={96} deg={55} color={hot}/></>}
   <Tag x={143} y={32} fill={n?hot:grey}>내 차</Tag><Tag x={263} y={25} fill={n===1?grey:hot}>담장</Tag>
   <Tag x={160} y={181} fill={blue}>{['대물배상','자기차량손해','각각 보장 확인'][n]}</Tag>
 </>}/><ConditionRide/></>}
function Water(){return <Lesson height={228} caption="물이 어디로 들어왔을까요?" rows={[
  ['불어난 물','차가 물에 잠긴 상황','바깥 수위가 올라 문 아래부터 잠겨요.','침수를 보장하는 계약인지 확인해요. 주변 수위와 차에 남은 물자국을 대조하고 그 때문에 어느 부위가 손상됐는지 찾아요.'],
  ['열린 창','열린 창으로만 빗물이 들어온 상황','도로는 잠기지 않고 열린 창문 안쪽만 젖어요.','예시 약관은 창문이나 선루프 등을 열어 둬 빗물만 들어온 경우를 침수에서 제외해요. 차 안이 젖었다는 결과만 같아요.'],
  ['노면 충격','물이 아니라 노면에 부딪친 상황','차가 높은 턱을 넘으며 아랫부분에 충격을 받았어요.','이번 충격이 손상을 일으켰는지 조사하고 사고 당시 단독사고 확장 등 보장 조건을 찾아요. 다른 차와 부딪친 사고와 구별해요.']
 ]} draw={n=><>
  <rect x={8} y={158} width={304} height={13} rx={4} fill={steel} stroke="none"/>
  <SideCar x={34} y={50} scale={1.57} windowOpen={n===1}/>
  {n===0&&<>
   <path d="M6 112 q15-9 30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0t30 0 v55H6Z" fill="#168cbd" opacity=".75" stroke={blue}/>
   <path d="M5 124h308" stroke={paper} strokeDasharray="10 5"/>
   <Tag x={160} y={28} fill={blue}>물에 잠긴 높이</Tag>
   <Path d="M19 60v38" x={19} y={106} color={blue}/></>}
  {n===1&&<>
   {[45,87,129,171,213,255,297].map(x=><path key={x} d={'M'+x+' 10l-14 25'} stroke="#168cbd" strokeWidth={4}/>)}
   <Path d="M240 30l-50 41" x={184} y={76} deg={142} color={hot}/>
   <path d="M191 101q-14 20 0 21q14 0 0-21" fill={ice}/>
  </>}
  {n===2&&<>
   <path d="M112 158Q156 77 198 158Z" fill={peach} stroke={hot}/>
   <Path d="M155 58v45" x={155} y={111} deg={90} color={hot}/>
   <Tag x={160} y={32} fill={hot}>충격 위치</Tag>
  </>}
  <Tag x={160} y={205}>{['침수 보장 확인','빗물 유입 경로 확인','단독사고 조건 확인'][n]}</Tag>
 </>}/>}
function GarageGate(){return <Lesson height={240} caption="주차장에 차단기만 있으면 도로가 아닐까요?" rows={[
 ['자유 통행','누구나 드나들었다면','입구가 열려 있고 여러 차가 도로에서 자유롭게 오가요.','생활 속에서 불특정 다수가 통행하는 곳인지 확인해요. 주차장이라는 이름만으로 도로교통법상 도로에서 빼지 않아요.'],
 ['출입 통제','관리 실태를 확인해요','관리인이 허가한 차만 들어가도록 통제하는 예예요.','누가 통행할 수 있는지와 실제 관리 상태를 함께 살펴요. 차단기 하나만으로 결론 내리지 않아요. 일반 무면허운전 금지와 약관상 면책은 요건이 달라요.'],
 ['음주운전','도로 밖이어도 금지돼요','출입이 제한된 주차장이라고 가정해요.','도로교통법상 음주운전 금지는 도로 외의 곳까지 포함해요. 일반 무면허운전 금지와 똑같은 장소 기준을 쓰면 안 돼요.']
 ]} draw={n=><>
   <rect x="7" y="8" width="306" height="187" rx="12" fill={ice} stroke="none"/>
   <path d="M12 111h96V9M308 111h-96V9M57 111V9M263 111V9" stroke={grey}/>
   <TopCar x={82} y={57} body={blue}/><TopCar x={237} y={58} body={grey}/>
   <TopCar x={160} y={162} scale={.72}/>
   <rect x="98" y="103" width="17" height="20" rx="3" fill={grey}/>
   {n===0?<Path d="M160 137V47" x={160} y={37} deg={-90} color={blue}/>:<>
    <path d="M108 113h101" stroke={paper} strokeWidth={10}/><path d="M108 113h101" stroke={hot} strokeWidth={10} strokeDasharray="12 10"/>
   </>}
   {n===2&&<g stroke={hot} strokeWidth={5}><circle cx={160} cy={162} r={29}/><path d="M140 142l40 40"/></g>}
   <Tag x={160} y={224}>{['출입과 이용 실태 조사','운전 장소와 약관 구별','음주운전은 도로 밖도 금지'][n]}</Tag>
 </>}/>}
function Pickup(){
 const [i,set]=useState(1),[day,pick]=useState(0)
 const hours=[6,8,10,19],hour=hours[i],time=i===1||i===3,valid=time&&!day
 const title=!time?'시간대에서 벗어나요':day?'주말·공휴일은 제외돼요':'요일과 시간 조건을 채워요'
 return <>
  <figcaption>같은 출근길이어도 달라질까요?</figcaption>
  <p>실제로 집과 직장 사이를 출퇴근하며 승용차를 함께 탄다고 가정해요.</p>
  <Choose label="함께 탄 날" at={day} set={pick} list={['공휴일 아닌 월요일','일요일']}/>
  <Choose label="승용차에 함께 탄 시각" at={i} set={set} list={['오전 6시','오전 8시','오전 10시','오후 7시']}/>
  <StudyGraphic role="img" viewBox="0 0 320 192" aria-label={'승용차 카풀 시간대는 오전 7시부터 9시, 오후 6시부터 8시. 선택한 때는 '+(day?'일요일 ':'공휴일 아닌 월요일 ')+hour+'시.'}>
   {[['아침',6],['저녁',17]].map(([label,h],row)=>{
    const start=Number(h)
    return <g key={label} transform={'translate(0 '+(row*91+7)+')'}>
     <Tag x={36} y={43} size={17}>{label}</Tag>
     <path d="M78 36H290" stroke={ink} strokeWidth="3"/>
     <rect x="131" y="26" width={106} height="20" rx="4" fill={day?steel:lime} stroke={day?grey:aqua}/>
     {[0,1,2,3,4].map(n=><g key={n}><path d={'M'+(78+n*53)+' 32v11'} stroke={ink}/><Tag x={78+n*53} y={69} size={16}>{(start+n)%12}시</Tag></g>)}
     {hour>=start&&hour<=start+4&&<path d={'M'+(78+(hour-start)*53)+' 29l-13-24h26Z'} fill={valid?blue:hot} stroke="none"/>}
    </g>
   })}
  </StudyGraphic>
  <Explain title={title} lead={(day?'일요일 ':'공휴일 아닌 월요일 ')+hour+'시. 승용차 함께 타기 예.'}
   result={'토요일·일요일과 공휴일을 빼고 오전 7시부터 9시까지 또는 오후 6시부터 8시까지예요. '+(valid?'실제로 출퇴근을 함께한 경우인지와 가입 시점의 약관도 확인해요.':'이 카풀 예외를 쓸 수 없어요. 그 외 면책 요건과 다른 특약은 다시 확인해요.')}/>
 </>
}
function Overlap(){return <Lesson height={222} caption="새 계약의 보험료를 미리 냈어요. 누가 맡을까요?" rows={[
 ['보험료 낸 날','납부일과 시작일을 구분해요','첫 계약이 유효한 동안 새 의무보험료를 냈어요.','새 계약의 보험료를 받은 때와 증권에 적힌 시작 시각, 앞 계약이 끝나는 때를 한 줄에 표시해요. 여기서는 두 계약의 기간이 겹치는 경우만 봐요.'],
 ['넘기기 전','아직 앞 의무보험의 기간이에요','납부한 뒤지만 앞 계약이 끝나지 않았어요.','예시 약관에서는 겹치는 기간에 새 의무보험의 시작을 앞 계약이 끝나는 때로 늦춰요. 새 보험료까지 냈다고 두 회사로 반씩 나누지 않아요.'],
 ['넘긴 뒤','새 의무보험을 확인해요','앞 계약은 끝나고 새 계약 기간에 들어섰어요.','사고 시각이 앞 계약 종료 뒤이고 새 계약의 기간에 들어왔다면 새 의무보험을 봐요. 임의보험의 시작 시점은 그 계약 조항을 따로 읽어요.']
 ]} draw={n=>{
  const x=[50,111,240][n]
  return <>
   <Tag x={160} y={26}>앞 계약의 끝</Tag>
   <path d="M162 38v146" stroke={ink} strokeDasharray="4 5"/>
   <rect x={11} y={58} width={151} height={45} rx={9} fill={n===2?steel:ice}/>
   <Tag x={86} y={86}>앞 의무보험</Tag>
   <rect x={162} y={112} width={147} height={45} rx={9} fill={n===2?lime:steel}/>
   <Tag x={235} y={140}>새 의무보험</Tag>
   <Path d="M15 174h281" x={306} y={174}/>
   <path d={'M'+x+' 171l-12-14h24Z'} stroke="none" fill={hot}/>
   <Tag x={n===0?60:x} y={206} fill={hot}>{n?'사고 시각':'미리 납부'}</Tag>
  </>
 }}/>}

const caseV12=casePath("분류","보험으로 피해 차를 고쳤어요. 무엇이 남을까요?","내가 낸 교통사고",[
 ["수리비","민사","재산 피해 배상","남은 손해부터 살펴요","부서진 차를 고치는 비용은 남에게 입힌 손해를 갚는 문제예요. 보험사가 낸 돈과 아직 보상되지 않은 손해를 나눠요."],
 ["처벌","형사","공소제기 특례와 예외","치상과 사망은 달라요","법이 정한 보험·공제가 있는 치상 사고도 도주 등 예외가 있으면 특례로 공소제기를 막을 수 없어요. 사망사고는 이 특례의 대상에서 빠져요."],
 ["면허","행정","벌점과 운전 자격","면허 처분을 따로 봐요","운전자에게 면허정지나 취소 사유가 있는지 확인해요. 피해 차 수리비를 모두 냈다는 사실만으로 면허 문제가 끝나지는 않아요."]
])

const caseV16=casePath("사람","누구의 사실혼 상대일까요?","기명피보험자 기준",[
 ["본인의 상대","본인","특약상 배우자에 포함","내 배우자를 보는 칸이에요","기명피보험자와 실제로 부부가 되려는 뜻이 있고 부부로 생활하는 요건을 갖춘 예예요. 단순히 같이 산 기간만으로 정하지 않아요."],
 ["어머니의 상대","어머니","이 특약의 부모에서 제외","어머니의 상대는 달라요","사실혼 상대를 포함한 항목은 기명피보험자의 배우자예요. 같은 문구를 어머니의 사실혼 상대에게까지 넓혀서 부모라고 세면 안 돼요."],
 ["아들의 상대","아들","이 특약의 며느리에서 제외","법률상 관계를 확인해요","아들의 사실혼 상대는 여기서 정한 며느리에 들지 않아요. 실제 가입한 특약의 가족 목록과 설명 여부, 대인배상Ⅰ의 적용은 따로 확인해요."]
])

const caseV19=casePath("분류","옆집 물건이 망가졌다면 무엇을 확인할까요?","소유자는 옆집 사람",[
 ["스쳐 지나감","단순 접촉","사용·관리 근거 부족","직접 부딪혔다고 관리한 걸까요?","차로 옆집 우편함을 들이받았어요. 부딪힌 것만으로 내가 우편함을 쓰거나 관리했다는 뜻이 되지는 않아요. 배상책임과 다른 면책 사유도 살펴요."],
 ["혼자 오래 씀","전용 사용","사용·관리 면책 검토","명의만으로 결론 내리면 안 돼요","옆집 장비를 빌려 장기간 혼자 쓰며 열쇠와 사용 일정을 관리했어요. 피보험자가 실제로 자기 것처럼 쓰거나 관리했다면 대물 보상에서 빠질 수 있어요."],
 ["맡아 둠","일시 보관","맡은 목적과 지배 정도","잠깐 맡았다는 말만으로는 부족해요","고객의 오토바이를 정비용으로 잠시 맡았어요. 수리를 위해 보관한 것인지, 내 이익을 위해 자유롭게 쓴 것인지 구체적으로 따져요."]
])

const caseV23=casePath("단계","내 블랙박스 영상을 어디에 내면 될까요?","구상 분쟁의 세 고비",[
 ["가입 회사","이의 전달","자료 보완","어느 부분이 다른지 짚어요","상대가 어디에서 차선을 바꿨는지, 영상 몇 초에 방향지시등이 보이는지 표시해 가입 회사에 전해요. 개인이 직접 재심의를 신청하는 구조로 쓰면 주체가 틀려요."],
 ["협의 불성립","소심의","결정서 확인","다투는 기한을 찾아요","이 예에서는 협정회사가 협의로 해결하지 못해 소심의로 넘어갔어요. 결정서를 받은 날과 재심의나 제소 등으로 다툴 수 있는 기간을 확인해요."],
 ["재심의 후","확정 여부","지급 기한","다툴 기간과 지급 기한을 나눠요","정해진 기간에 소송 등으로 다퉜는지 먼저 확인해요. 결정이 확정됐다면 결정금을 낼 기한은 해당 협정의 별도 조항에서 찾아요. 조정의 효력이 미치는 당사자도 표시해요."]
])

const caseV35=casePath("기록","견적 금액만 적으면 무엇이 빠질까요?","사정서에서 확인할 내용",[
 ["손상 사진","확인 자료","사고 관련성","먼저 확인한 사실을 적어요","사진을 찍은 시점과 손상 위치를 적어요. 사고 전부터 있던 흠인지 의견이 다르면 확인된 부분과 더 조사할 부분을 가릅니다."],
 ["산출 내역","공제 근거","보험금 계산","견적과 지급액의 차이를 풀어요","수리 견적의 어떤 항목을 이번 손해로 인정했는지 표시해요. 그다음 적용 약관, 한도와 공제액을 적고 최종 금액이 나온 식을 보여 줘요."],
 ["교부와 설명","법정 대상","중요 내용","보험사에만 보내면 빠져요","보험회사 위탁을 받아 사정서를 작성한 경우 지체 없이 보험회사·보험계약자·피보험자·보험금청구권자에게 내어 주고 중요한 내용을 알려요."]
])

const caseV36=casePath("비교","사고나 수리 내역이 사실과 다른 이유는 무엇일까요?","보험금 청구 사례",[
 ["사고를 꾸밈","허위 사고","경성의 예","사고를 꾸며 청구했어요","일어나지 않은 사고를 실제 사고처럼 속여 보험금을 청구했어요. 만들어 낸 부분이 사고 자체예요."],
 ["기존 흠 포함","고의 과장","연성의 예","실제 사고에 손해를 덧붙였어요","이번에 범퍼만 깨졌는데 오래전 문에 난 흠까지 이번 사고라고 속여 보험금을 청구했어요. 실제 사고가 있어도 허위 청구가 될 수 있어요."],
 ["견적 중복","입력 착오","기망 확인","중복 자체로 단정하지 않아요","같은 부품이 두 번 적혔다면 작업 기록과 청구 이유를 대조해요. 실수와 보험사를 일부러 속여 청구하는 행위는 구별해야 해요."]
])

function Seat(){return <Lesson height={216} caption="운전석 문 옆에 서 있던 사람이 운전했을까요?" rows={[
 ['사고 전','누가 탔는지 확인해요','출발할 때의 운전석과 타고 내린 사람을 표시해요.','출발할 때의 영상에는 가 씨가 운전석에 앉아 있어요. 중간에 운전자를 바꿨을 가능성까지 확인해야 해요.'],
 ['충돌 순간','기준은 사고가 난 순간이에요','충돌 순간 운전석에 있는 사람을 확인해요.','차가 달리는 동안 누가 운전했는지가 쟁점이에요. 적법하게 확보한 연속 영상과 목격 진술, 운전석 쪽 흔적을 대조해요.'],
 ['구조 중','나중의 위치만으로 정하지 않아요','나 씨는 사고 뒤 구조를 위해 운전석 문 옆으로 왔어요.','나 씨가 문을 열고 구조했을 수 있어요. 사고 뒤에 서 있던 위치를 충돌 순간의 탑승 위치로 바꿔 쓰면 운전자를 잘못 짚을 수 있어요.']
]} draw={n=><>
 <path d="M66 3V174M254 3V174" stroke={steel} strokeWidth="5"/>
 <TopCar x={160} y={89} scale={2.02} body={aqua}/>
 <rect x="125" y="72" width="70" height="43" fill={ice} stroke="none" rx="5"/>
 <circle cx="142" cy="84" r="11"/><path d="M131 84h22m-11 0v10"/>
 {n===1?<path d="m132 4 17 12 10-12 7 12 17-7-7 18-32 5Z" fill={peach} stroke={hot}/>:null}
 {n===0?<Tag x={142} y={112}>가</Tag>:<Tag x={142} y={112}>?</Tag>}
 {n===2?<><path d="m117 68-36 29" stroke={aqua} strokeWidth={6}/><circle cx="83" cy="120" r="17" fill={peach}/><Tag x={83} y={126}>나</Tag><Path d="M83 166V140" x={83} y={140} deg={-90} dash color={hot}/></>:null}
 <Tag x={56} y={38} fill={blue}>운전석</Tag>
 <Path d="M57 49L121 79" x={121} y={79} deg={25} color={blue}/>
 <Tag x={160} y={201}>{['출발 시점','사고 시점','구조 시점'][n]}</Tag>
 </>}/>}
function AfterCrash(){return <Lesson height={205} caption="사고가 나면 무엇을 누구에게 알려야 할까요?" rows={[
 ['사람이 다침','구호와 안전이 먼저예요','사고가 나면 즉시 정차하고 사상자 구호와 필요한 안전 조치를 해요.','도로교통법상 사고 조치를 먼저 떠올려요. 2차 사고 위험이 있는 상황에서 수리비 증거를 모으려고 차로에 머물면 위험해요.'],
 ['피해자에게','피해자에게 인적 사항을 제공해요','사고 관련 운전자가 피해자에게 이름과 연락처 등을 전해요.','피해자에게 성명·전화번호·주소 등 인적 사항을 제공하는 의무가 있어요. 경찰 신고 의무와 그 예외는 별개예요.'],
 ['보험사에','보험 접수는 별도로 살펴요','사고 조치와 구분해서 보험사에 사고 사실을 알려요.','보험사에 사고를 접수했다고 구호나 인적 사항 제공을 다 한 것은 아니에요. 보험사는 해당 담보와 계약 조건에 따라 지급 범위를 따져요.']
]} draw={n=><>
 <SideCar x={8} y={64} scale={.72}/>
 <Tag x={65} y={143}>운전자</Tag>
 <Path d="M129 93H185" x={185} y={93} color={blue}/>
 <rect x="194" y="44" width="110" height="93" rx="18" fill={[peach,lime,ice][n]}/>
 {n===0?<path d="M237 59H261V78H280V102H261V121H237V102H218V78H237Z" fill={hot} stroke="none"/>:n===1?<><PersonSign x={244} y={74}/><path d="M222 104H276M222 117H263"/></>:<path d="M217 80L249 56L282 80ZM222 91V116M240 91V116M258 91V116M276 91V116M214 122H284" stroke={blue} strokeWidth={5}/>}
 <Tag x={249} y={161}>{['다친 사람','피해자','보험사'][n]}</Tag>
 <Tag x={160} y={25} fill={blue}>{['필요한 조치','인적 사항 제공','사고 통지'][n]}</Tag>
 </>}/>}
function Parking(){
 return <Lesson height={235} caption="표시선만 볼까요, 거리를 잴까요?" rows={[
  ['모퉁이 4m','5m 이내라서 금지돼요','도로 모퉁이 기준 5미터 이내에 차를 세운 예예요.','위험 방지를 위한 일시정지 등 법정 예외가 없는 경우예요. 도로의 모퉁이부터 5m 이내는 정차와 주차가 모두 금지돼요.'],
  ['횡단보도 8m','10m 이내라서 금지돼요','횡단보도 끝에서 8미터 떨어졌어요.','도로 모퉁이의 5m를 그대로 적용하면 틀려요. 횡단보도부터 10m 이내는 정차와 주차가 모두 금지되는 게 원칙이에요.'],
  ['횡단보도 12m','이 거리 조건은 벗어나요','12미터는 횡단보도부터 10미터 이내 구간 밖이에요.','다른 금지 장소나 별도의 표시가 있는지 확인해야 해요. 거리만 보고 주차 가능이나 사고 과실 0%를 확정하면 안 돼요.']
 ]} draw={n=>{
  const start=70,bound=start+(n===0?5:10)*14,x=start+(n+1)*56
  return <>
   <path d={'M6 84H314V149H6Z'} fill={steel} stroke="none"/>
   {n===0?<><path d="M8 15H70V218H8" fill={steel} stroke="none"/><path d="M70 25V84H314M70 215V149H314"/></>:
    <>{[0,1,2,3,4].map(i=><rect key={i} x={12} y={86+13*i} width="58" height="8" stroke="none" fill={paper}/>)}<path d="M6 84H314M6 149H314"/></>}
   <path d={'M70 86H'+bound+'V147H70Z'} fill={peach} stroke="none"/>
   <path d={'M70 50V170M'+bound+' 68V172'} strokeDasharray="5 4" stroke={hot}/>
   <path d={'M70 61H'+x+'m0-8V77'} stroke={blue}/>
   <Tag x={(start+x)/2} y={42} fill={blue}>{(n+1)*4}m</Tag>
   <TopCar x={x+34} y={117} angle={-90} scale={.85} body={n===2?aqua:hot}/>
   <path d={'M70 169H'+bound} strokeWidth="4" stroke={hot}/>
   <Tag x={n===0?124:140} y={195} fill={hot}>{n===0?'5m 이내':'10m 이내'}</Tag>
   <Tag x={n===0?162:160} y={221}>{n===0?'도로 모퉁이 기준':'횡단보도 기준'}</Tag>
  </>
 }}/>
}

function Pothole(){return <Lesson height={215} caption="시설의 문제가 어떤 손해를 키웠을까요?" rows={[
 ['도로의 구멍','바퀴에서 충격 흔적을 찾아요','바퀴가 구멍의 가장자리에 부딪히는 예예요.','도로의 구멍을 포트홀이라고 해요. 타이어 옆면과 둥근 금속 테인 휠의 찌그러진 위치가 충격 방향과 맞는지 보고, 연결된 부품으로 충격이 전해졌는지도 살펴요.'],
 ['보수 기회','위험을 발견할 시간이 있었을까요?','구멍이 생긴 때와 신고 시점, 사고 시점을 순서대로 봐요.','신고가 여러 번 있었는데도 경고나 보수가 없었는지, 방금 갑자기 생긴 구멍인지 대조해요. 공공도로의 안전성은 위치와 관리 여건까지 따져요.'],
 ['번진 불','처음 탄 부분과 번진 부분을 나눠요','주차장 왼쪽 차에서 오른쪽 차로 불이 번진 예예요.','차에서 불이 난 원인과 소방시설이 작동하지 않아 손해가 커진 원인을 나눠요. 정상 작동했다면 막을 수 있었을 손해가 어디까지인지 확인해요.']
]} draw={n=>n===2?<><path d="M10 161H310M25 51H295M230 52V74M214 74H246"/>
  <SideCar x={17} y={104} scale={.82} body={hot}/><SideCar x={171} y={104} scale={.82}/>
  <path d="M46 130Q27 101 51 72L60 86L79 36Q120 106 101 130Z" fill="#ffb058" stroke={hot}/>
  <path d="M205 123L219 91L239 123Z" fill={peach} stroke={hot}/>
  <Path d="M118 102Q160 67 201 106" x={201} y={106} deg={43} dash color={hot}/>
  <Tag x={160} y={25}>정상 작동했다면?</Tag>
  <Tag x={79} y={192}>처음 손해</Tag><Tag x={238} y={192}>확대 손해</Tag>
 </>:<>
  <path d="M5 125H99L126 158H190L202 125H315V173H5Z" fill={steel}/>
  <circle cx="164" cy="99" r="45" fill={ink}/><circle cx="164" cy="99" r="32" fill={steel}/>
  {[0,72,144,216,288].map(a=><path key={a} d="M164 99V72" transform={'rotate('+a+' 164 99)'} strokeWidth={8}/>)}
  <circle cx="164" cy="99" r="10" fill={paper}/>
  {n===0?<><Path d="M103 25H222" x={222} y={25} color={blue}/>
   <circle cx="201" cy="125" r="12" fill={peach} stroke={hot}/>
   <Path d="M259 69L213 115" x={213} y={115} deg={135} color={hot}/>
   <Tag x={265} y={56} fill={hot}>충격점</Tag><Tag x={160} y={201}>구멍의 가장자리</Tag>
  </>:<><Tag x={160} y={26}>시각을 대조해요</Tag>
    <Tag x={43} y={202}>발생</Tag><Tag x={159} y={202}>신고</Tag><Tag x={277} y={202}>사고</Tag>
    <Path d="M74 196H124" x={124} y={196}/><Path d="M193 196H244" x={244} y={196}/>
   </>}
 </>}/>}
function Panel(){return <Lesson height={207} caption="앞 모서리 충돌이라면 어디까지 살펴볼까요?" rows={[
 ['범퍼 끝','직접 닿은 자리부터 봐요','화면 오른쪽 위에 있는 앞 범퍼 모서리로 충격이 들어와요.','다른 차와 맞닿은 범퍼 끝의 높이, 눌린 모양, 긁힌 방향을 살펴요. 새로 생긴 흔적이 충돌 상황과 일치하면 직접손상으로 볼 단서예요.'],
 ['안쪽 주름','연결부를 따라가요','모서리에 들어온 힘이 안쪽 길쭉한 부재로 전달돼요.','상자 앞을 누르면 옆면도 접히죠. 직접 닿지 않은 안쪽 부재가 휘었다면 기준점 치수와 주변 틈새 변화를 확인해 이번 사고와 이어지는지 봐요.'],
 ['뒤쪽 흠','원래 있던 흠을 구별해요','앞 모서리와 멀리 떨어진 흠을 사고 전 사진과 대조해요.','사고 전 사진에 있던 같은 흠이고 이번에 더 심해지지도 않았다면 이번 수리 범위에 더하지 않아요. 거리만으로 무관하다고 정하지는 않아요.']
]} draw={n=><>
 <path d="M50 65Q27 67 27 85V152Q29 170 50 170H235Q258 169 258 145V91L232 65Z" fill={ice}/>
 <path d="M60 66V169M159 66V169M62 88H180L193 94L205 89L241 94M60 145H238" strokeWidth="7" stroke={n===1?aqua:grey}/>
 <path d="M249 168Q267 163 266 150V97L249 89L246 72L223 61" strokeWidth="10" stroke={n===0?hot:grey}/>
 <path d="m38 141 5-13 4 11 6-15" strokeWidth="4" stroke={hot}/>
 <Tag x={111} y={123} size={17}>차체</Tag>
 <Path d="M295 22L254 67" x={254} y={67} deg={134} color={hot}/>
 <Tag x={240} y={28} fill={hot}>충격</Tag>
 {n===1&&<Path d="M236 85L205 92" x={205} y={92} deg={168} dash color={blue}/>}
 <circle cx={[249,194,47][n]} cy={[80,92,132][n]} r="23" strokeWidth="4" stroke={hot}/>
 <Tag x={45} y={198}>뒤</Tag><Path d="M82 191H224" x={224} y={191} color={blue}/><Tag x={261} y={198}>앞</Tag>
 </>}/>}
function Film(){return <Lesson height={217} caption="어떤 자리에 어떤 막을 복원해야 할까요?" rows={[
 ['색을 냄','색상층과 투명층을 구별해요','색상층 위에 투명한 보호층이 있는 도장 예예요.','차 색깔을 내는 재료와 겉을 보호하는 투명 재료가 달라요. 수용성 색상층은 습도와 공기 흐름에 따라 마르는 속도가 달라질 수 있어요.'],
 ['이음부','겹친 판 사이로 물이 스며들 수 있어요','두 판이 만나는 바깥쪽을 실런트가 덮어요.','이음부를 메우는 재료를 실런트라고 해요. 판금이나 용접으로 원래 막이 손상됐는지, 실제 어떤 부분의 틈을 메웠는지 확인해요.'],
 ['빈 공간','보이지 않는 안쪽도 살펴요','패널 안쪽 벽면을 보호하고 아래쪽 배수구는 남겨 둔 예예요.','안쪽 공간의 벽에 보호막을 만드는 인너왁스와 이음부를 메우는 실런트를 나눠요. 물이 들어올 틈과 물이 나갈 길을 바꿔 적지 마세요.']
]} draw={n=>n===0?<>{['금속판','바탕층','색상층','투명층'].map((s,i)=><g key={s}>
 <rect x="17" y={160-i*44} width="163" height="32" rx="3" fill={[steel,peach,blue,ice][i]} stroke={i===2?blue:ink}/>
 <Tag x={247} y={182-i*44} fill={i===2?blue:ink}>{s}</Tag>
</g>)}</>:n===1?<><rect x="15" y="124" width="180" height="29" fill={steel}/><rect x="125" y="95" width="180" height="29" fill={steel}/>
 <path d="M75 124Q98 119 110 98Q128 83 159 95H125V124Z" fill={lime} stroke={aqua}/>
 <Path d="M88 52L110 93" x={110} y={93} deg={60} color={aqua}/>
 <Tag x={74} y={35} fill={aqua}>실런트</Tag>
 <Tag x={163} y={191}>두 판이 겹치는 곳</Tag>
 </>:<>
 <path d="M142 150H43V36H277V150H178" stroke={ink} strokeWidth={17} strokeLinecap="butt"/>
 <path d="M135 137H56V49H264V137H185" stroke={aqua} strokeWidth={8}/>
 <Tag x={160} y={101} fill={aqua}>안쪽 보호막</Tag>
 <Path d="M160 115V176" x={160} y={176} deg={90} dash color={blue}/>
 <Tag x={160} y={204} fill={blue}>배수구</Tag>
 </>}/>}
function Hoist(){return <Lesson height={206} caption="도랑에 빠진 차, 어느 비용을 따져야 할까요?" rows={[
 ['도로까지','차를 들어 올린 인양 작업이에요','기울어진 차를 아래에서 도로 높이로 올려요.','사용 장비, 실제 작업 시간과 현장 기록을 대조해요. 정비소까지 몇 km를 갔는지만으로 인양 작업을 설명할 수 없어요.'],
 ['정비소까지','이동 거리를 보는 견인이에요','도로에 올라온 차를 수리할 곳으로 옮겨요.','수리할 수 있는 정비소가 어디였는지와 실제 이동 거리를 대조해요. 비용 전부가 약관상 필요한 운반비인지 확인해요.'],
 ['도로에서 고장','인양 작업이 있었을까요?','이미 도로에 있고 따로 끌어 올릴 필요가 없는 예예요.','길에서 시동이 꺼져 운반만 했다면 도랑에서 들어 올린 작업까지 청구한 근거가 없어요. 같은 작업에 대한 청구가 겹치는지도 살펴요.']
]} draw={n=><>
 <path d="M5 94H310V179H5Z" fill={steel} stroke="none"/>
 {n===0?<><path d="M6 94H200L167 173H6Z" fill={ice} stroke="none"/><path d="M5 173H167L200 94H310"/>
  <SideCar x={22} y={113} scale={.81} angle={-8}/>
  <Path d="M83 105V42H221" x={221} y={42} color={aqua}/>
  <Tag x={161} y={24} fill={aqua}>끌어 올림</Tag>
  <Tag x={251} y={124}>도로</Tag>
 </>:<>
  <SideCar x={14} y={46} scale={.68}/>
  <path d="M214 94V37H294V94ZM204 37L254 11L305 37Z" fill={ice}/>
  <path d="M230 94V59H278V94M230 70H278M230 82H278" fill={paper}/>
  <Tag x={254} y={127}>정비소</Tag>
  <Path d="M131 73H206" x={206} y={73} color={aqua}/>
  <Tag x={108} y={131}>{n===1?'운반 거리':'평지에서 고장'}</Tag>
 </>}
 <Tag x={160} y={199}>{['인양 장비와 시간','견인 경로와 거리','인양 여부 확인'][n]}</Tag>
 </>}/>}

export const motorScenes:LabSet={
 V21:["도로와 주차장의 두 가지 사고",Pothole,["차량-대물·차량-38-1","차량-대물·차량-38-2","차량-대물·차량-40-4"],"시설의 상태와 사고 경위 · 실제 책임은 증거로 판단"],
 V24:["범퍼에서 안쪽 부재까지",Panel,["차량-대물·차량-40-2","차량-대물·차량-44-4","차량-대물·차량-45-1","차량-대물·차량-46-2"],"위에서 본 충격 예 · 실제 접촉과 기존 손상 확인"],
 V26:["자동차 도장과 방청 단면",Film,["차량-대물·차량-45-4","차량-대물·차량-44-5","차량-대물·차량-47-2"],"두께를 늘린 개념도 · 제품과 공법별 차이 확인"],
 V33:["인양과 견인의 방향",Hoist,["차량-대물·차량-38-7","차량-대물·차량-43-6","차량-대물·차량-44-2"],"작업 내역을 구분하는 예 · 실제 요율은 시점별 확인"],
 V7:["사고 전후 운전석의 위치",Seat,["차량-대물·차량-37-5"],"가상의 사고 조사 · 시점별 증거 구분"],
 V10:["사고 뒤 전할 내용과 상대",AfterCrash,["차량-대물·차량-40-6"],"조치·정보 제공·계약상 통지를 나눠 보는 예"],
 V22:["모퉁이와 횡단보도의 거리",Parking,["차량-대물·차량-45-3"],"도로교통법 제32조 · 법정 예외가 없는 경우"],
 V12:["사고 뒤 남는 세 가지 책임",caseV12,["차량-대물·차량-44-6","차량-대물·차량-46-4"],"한 사고에 여러 책임이 함께 생길 수 있는 예"],
 V16:["가족 관계의 중심에 설 사람",caseV16,["차량-대물·차량-41-3"],"제41회 가족한정 운전 특약의 표현에 한한 예"],
 V19:["사고 때 누가 쓰던 물건일까",caseV19,["차량-대물·차량-47-4","차량-대물·차량-44-3"],"대물배상에서 사용·관리 중인 재물을 가르는 단서"],
 V23:["과실비율 이의에서 결정까지",caseV23,["차량-대물·차량-42-4"],"협정회사 사이 구상 분쟁의 진행 예"],
 V35:["견적서에서 손해사정서까지",caseV35,["차량-대물·차량-41-1","차량-대물·차량-46-3","차량-대물·차량-48-4","차량-대물·차량-40-5"],"보험회사가 맡긴 차량 사정 업무의 예"],
 V36:["실제 사고와 청구 내용 비교",caseV36,["차량-대물·차량-39-4","차량-대물·차량-45-7"],"경성·연성은 행태를 익히는 분류예요"],
 V4:["담장과 내 범퍼",Damage,["차량-대물·차량-49-5","차량-대물·차량-44-7"],"대물배상과 자기차량손해 · 다른 차와 충돌하지 않은 예"],
 V18:["물의 높이와 빗물의 경로",Water,["차량-대물·차량-46-1","차량-대물·차량-43-5","차량-대물·차량-40-7","차량-대물·차량-44-1"],"약관이 정한 침수와 단독사고 구별"],
 V11:["주차장의 입구와 실제 통행",GarageGate,["차량-대물·차량-48-2"],"도로교통법상 장소와 운전의 구분"],
 V17:["카풀을 하는 요일과 시각",Pickup,["차량-대물·차량-43-3"],"승용차 출퇴근 예외 · 계약 시점별 약관 확인"],
 V14:["의무보험 갱신의 경계",Overlap,["차량-대물·차량-37-7"],"두 계약의 의무보험 기간이 겹치는 경우"],
 V8:["바뀌는 차값과 그대로인 가입액",IntoService,["차량-대물·차량-41-4"],"가상의 차량기준가액 · 지급액을 정하기 전 비교"],
 V29:["가게의 재고 열 개",Stock,["차량-대물·차량-47-7"],"사고 시점의 대체 가치 · 손상품을 피해자가 보유"],
 V30:["차를 갖거나 넘긴다면",Wreck,["차량-대물·차량-43-1","차량-대물·차량-39-5","차량-대물·차량-37-3"],"상대 책임 100% · 배상한도 충분 · 다른 조정 없음"],
 V1:["대차료와 인정 기간",Rental,["차량-대물·차량-40-3"],"약관 요건과 하루 요금이 확인된 가상 예 · 다른 공제 없음"],
 V3:["두 차의 손해와 엇갈린 화살표",Cross,["차량-대물·차량-39-7","차량-대물·차량-47-6","차량-대물·차량-49-3"],"두 운전자 사이의 단순 과실상계 · 사고 비율을 미리 정한 계산 예"],
 V6:["세금 포함 11칸의 수리비",Vat,["차량-대물·차량-42-5","차량-대물·차량-49-2"],"세율 10% · 매입세액 공제 범위가 확인된 손해배상 예"],
 V9:["하나의 작업은 한 번만",Estimate,["차량-대물·차량-39-3","차량-대물·차량-47-3","차량-대물·차량-42-1"],"견적서 합계 연습 · 가상 부품값과 작업비"],
 V15:["구상권 3년·5년·10년",Recourse,["차량-대물·차량-48-7","차량-대물·차량-41-7"],"자동차손해배상 보장법 제41조 · 2024다249729 적용 사례"],
 V13:["피해자에게 준 돈과 사고부담금",Bill,["차량-대물·차량-41-5","차량-대물·차량-43-2"],"대물배상 한도와 법정 구상 · 2026다200335의 구법 판단"],
 V2:["수리비를 청구하는 화살표",Routes,["차량-대물·차량-42-7","차량-대물·차량-39-1","차량-대물·차량-38-4"],"손해가 난 차를 직접 소유한 예 · 화살표는 청구 방향"],
 V5:["물건의 권리와 청구권",Subrogation,["차량-대물·차량-49-1","차량-대물·차량-37-2"],"상법 제681조·제682조 · 약관상 인수와 구분"]
}
