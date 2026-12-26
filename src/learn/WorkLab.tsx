import {useState} from 'react'
import {StudyGraphic} from './StudyGraphic'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'

function Job(){
 const [at,set]=useState(1),[term,choose]=useState(0)
 const prior=[0,10,20][at]
 const base=100-prior
 const lasting=base/4
 const extra=term?0:(base-lasting)/5
 const lost=lasting+extra
 const left=base-lost
 const notes=[['기존 손실',prior,'#64748b'],['새 영구',lasting,'#264897'],['새 한시',extra,'#b34a11'],['남음',left,'#00695b']] as const
 return <>
  <figcaption>사고 전 100칸에서 몇 칸이 더 줄었을까요?</figcaption>
  <p>예전부터 잃은 비율을 바꿔 보세요. 새 영구장해는 25%, 한시장해는 20%로 놓아요.</p>
  <Choose label="사고 전 장해율" list={['없음','10%','20%']} at={at} set={set}/>
  <Choose label="시기" list={['두 장해가 겹칠 때','한시 종료 뒤']} at={term} set={choose}/>
  <StudyGraphic viewBox="0 0 320 258" role="img" aria-label={notes.map(([name,value])=>name+' '+value+'%').join(', ')}>
   <g transform="translate(10 15)">
    {notes.map(([name,value,color],i)=>
     <rect key={name} x={3*notes.slice(0,i).reduce((s,n)=>s+n[1],0)} y={6} height="41" width={value*3} fill={color}/>)}
    {Array.from({length:9},(_,i)=><path key={i} d={'M'+(30*(i+1))+' 6v41'} stroke="#fff" strokeWidth="1.5"/>)}
    <path d={'M'+(prior*3+1)+' 50v11h'+(lost*3-2)+'v-11'} fill="none" stroke="#203450" strokeWidth={2.2}/>
    <text x={(prior+lost/2)*3} y={85} textAnchor="middle" fontSize={19} fontWeight={900} fill="#193452">{lost}%</text>
    {notes.map(([name,value,color],i)=><g key={name} transform={'translate('+(i%2*153)+' '+(104+Math.floor(i/2)*65)+')'}>
      <rect x="1" y="3" width="9" height={47} rx={4} fill={color}/>
      <text x="17" y={18} fontSize={17} fill="#193452" fontWeight={800}>{name}</text>
      <text x="17" y={49} fontSize={20} fill={color} fontWeight={800}>{value}%</text>
    </g>)}
   </g>
  </StudyGraphic>
  <div className="sn-cost">
   <b>먼저 {base}칸의 25%</b><p>{base} ÷ 4 = {lasting}칸</p>
   {!term&&<><b>이제 남은 {base-lasting}칸의 20%</b><p>{base-lasting} ÷ 5 = {extra}칸</p></>}
  </div>
  <Explain title={'새로 잃은 몫 '+lost+'%'} result={term?'한시 장해 기간이 끝났어요. 이번 사고의 영구장해만 남겨요.':'새 영구 '+lasting+'칸과 한시 '+extra+'칸만 더해요. 기존 손실은 이번 사고 몫에서 빼요.'}>
   <p className="sn-small">흰 눈금 한 칸은 전체의 10%예요. 이 계산은 노동능력상실률을 결합하는 연습이에요.</p>
  </Explain>
 </>
}
function Reduction(){
 const [at,set]=useState(1)
 const amount=[0,400000,800000][at],remain=1000000-amount
 const share=remain*.8
 return <>
  <figcaption>받은 급여를 먼저 빼면 어떻게 될까요?</figcaption>
  <p>같은 성질의 손해 100만 원, 산재보험 가입 사업주 책임 80%인 사례예요. 산재보험급여를 골라요.</p>
  <Choose label="이미 받은 급여" list={['0원','40만 원','80만 원']} at={at} set={set}/>
  <Bars values={[[ '손해',1000000],['급여',amount],['남은 손해',remain,'#6444a4'],['배상액',share,'#05735a']]}/>
  <div className="sn-cost">
   <b>① 급여를 빼요</b><p>1,000,000원 − {won(amount)} = {won(remain)}</p>
   <b>② 그중 여덟 몫만</b><p>{won(remain)} ÷ 10 × 8 = {won(share)}</p>
  </div>
  <Explain title={'사용자 배상액 '+won(share)} result={amount?'거꾸로 80만 원부터 놓고 급여를 빼면 '+won(800000-amount)+'이 돼요. 이미 급여로 메운 부분에도 과실을 반영한 셈이라 이 사례에서는 틀려요.':'이미 받은 급여가 없어요. 100만 원에서 본인의 과실 20%를 반영해 80만 원으로 줄어요.'}>
   <p className="sn-small">2025년 6월 26일 판결의 산재 사례로 연습해요. 다른 보험금이나 별도 위자료의 계산 순서는 따로 봐요.</p>
  </Explain>
 </>
}
function Limit(){
 const [at,set]=useState(1),[what,select]=useState(0)
 const damage=[5000000,12000000][at]
 const ceiling=what?9000000:10000000
 const deduct=damage-1000000
 const payout=Math.min(ceiling,deduct)
 return <>
  <figcaption>자기부담금이 한도도 줄일까요?</figcaption>
  <p>사고당 1,000만 원 한도에 자기부담금 100만 원이에요. 손해와 약관 조건을 바꿔 봐요.</p>
  <Choose label="배상금" list={['500만 원','1,200만 원']} at={at} set={set}/>
  <Choose label="부담금 처리" list={['손해에서만 빼요','한도도 줄여요']} at={what} set={select}/>
  <Bars values={[[ '손해',damage],['공제 후',deduct,'#6853a8'],['적용 한도',ceiling,'#a1450b'],['보험금',payout,'#096954']]}/>
  <Explain title={'보험금 '+won(payout)} result={'손해에서 100만 원을 빼면 '+won(deduct)+'이에요. '+(what?'한도에서도 100만 원을 빼서 한도는 900만 원이에요.':'한도는 1,000만 원 그대로예요.')+' 두 금액 중 작은 쪽을 지급해요.'}>
   <p className="sn-small">배서란 계약에 더하거나 고쳐 적은 조건이에요. 언어만으로 구분하지 말고 한도를 줄이는 배서가 있는지 봐요.</p>
  </Explain>
 </>
}
function Heirs(){
 const [at,set]=useState(2)
 const pay=[30000000,60000000,70000000][at]
 const rest=Math.max(0,60000000-pay)
 return <>
  <figcaption>공제하고 남은 급여를 자녀 몫에 옮길까요?</figcaption>
  <p>배우자와 자녀 한 명에게 상속된 같은 성질의 손해 합계가 1억 원이에요. 배우자만 산재 유족연금 수급권자예요.</p>
  <Choose label="배우자에게 적용할 공제액" list={['3,000만 원','6,000만 원','7,000만 원']} at={at} set={set}/>
  <Bars unit="만 원" values={[['배우자 몫',6000],['공제 대상액',pay/10000],['배우자 잔액',rest/10000],['자녀 몫',4000,'#6853a8']]}/>
  <Explain title={'두 사람 잔액 '+won(rest+40000000)} result={'배우자 몫에서만 '+won(Math.min(pay,60000000))+'을 빼요. 자녀는 수급권자가 아니어서 4,000만 원이 그대로 남아요.'}>
   <p className="sn-small">공제액은 법에 맞게 환산한 금액으로 주어졌다고 가정해요. 위자료나 과실 조정은 따로 계산해요.</p>
  </Explain>
 </>
}
function Sea(){
 const [at,set]=useState(0)
 const spanning=at>0
 const nominal=spanning?3500000:5000000
 const floor=at===2?3800000:3000000
 return <>
  <figcaption>치료 다섯째 달에는 무엇이 바뀔까요?</figcaption>
  <p>직무상 요양의 상병보상이에요. 월 통상임금은 500만 원으로 놓고 최저임금은 연습용 가상 금액을 써요.</p>
  <Choose label="요양한 달과 하한" list={['넷째 달','다섯째 달','최저액도 바꾸기']} at={at} set={set}/>
  <Bars unit="만 원" values={[[ '월 통상임금',500], [spanning?'70%':'100%',nominal/10000],['가상 최저액',floor/10000,'#6444a4'],['지급액',Math.max(nominal,floor)/10000,'#036953']]}/>
  <Explain title={'요양 '+(spanning?5:4)+'개월째 · '+won(Math.max(nominal,floor))} result={(spanning?'500만 원을 열로 나눈 뒤 일곱 몫을 취하면 350만 원이에요.':'처음 4개월의 범위 안이므로 통상임금 전액을 놓아요.')+(nominal<floor?' 가정한 최저액 380만 원에 미달해 380만 원을 써요.':' 가정한 최저액 300만 원보다 많아요.')}>
   <p className="sn-small">현행 선원법 제96조의 월 단위 예예요. 최저액은 실제 연도와 적용 대상에 맞는 고시를 확인해요.</p>
  </Explain>
 </>
}
const ids=(...nums:string[])=>nums.map(n=>'신체-책임·근재-'+n)
const current='산재급여 공제 · 대법원 2025. 6. 26. 선고'
export const workLab:LabSet={
 W1:['먼저 빼고 나서 곱하기',Reduction,ids('38-1','39-2'),current],
 W13:['공제 순서가 중요한 이유',Reduction,ids('49-4'),current],
 W15:['손해와 한도에서 빼기',Limit,ids('48-5','38-4'),'자기부담금 처리 · 두 가지 계약 예시'],
 W23:['연금을 받는 사람의 몫',Heirs,ids('41-1'),'상속액과 유족급여를 분리하는 연습'],
 W24:['남은 능력에서 다시 계산하기',Job,ids('45-2','38-3'),'제45회 2번 · 장해율 응용'],
 W28:['임금의 70%와 최저액',Sea,ids('46-1','40-8'),'선원 상병보상 · 계산 연습용']
}
