import {StudyGraphic} from './StudyGraphic'
import {useState} from 'react'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'

function Age(){
 const [at,set]=useState(0)
 const m=[5,6,7,11][at],round=m>=6,age=14+Number(round)
 const when='만 14세 '+m+'개월'
 return <>
  <figcaption>여섯 달을 채우면 사망보험도 가능할까요?</figcaption>
  <p>만 14세 생일 뒤 계약일까지 지난 달 수를 바꿔 보세요.</p>
  <Choose label="지난 달" list={['5개월','6개월','7개월','11개월']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 154" role="img" aria-label={when+'일 때 보험나이는 '+age+'세'}>
   <g fontWeight={750} fill="#193452" fontSize={18}>
    <text x={12} y={27}>만 14세</text>
    <text x={308} y={27} textAnchor="end">만 15세</text>
    {Array.from({length:12},(_,i)=><rect key={i} x={12+25*i} y={39} width="21" height="35" rx="4" fill={i<m?i>=6?'#05735a':'#3457ac':'#d9e3f3'}/>)}
    <path d="M160 33V80" stroke="#b74b12" strokeWidth={3}/>
    <path d={'M'+(10+25*m)+' 76l-6 11h12Z'} fill="#193452"/>
    <text x={160} y={109} textAnchor="middle">지난 기간 {m}개월</text>
    <text x={160} y={136} textAnchor="middle" fill="#943b0d">6개월부터 보험나이 +1</text>
   </g>
  </StudyGraphic>
  <Explain lead={when} title={'보험나이 '+age+'세 · 실제 만 14세'} result={(round?'6개월을 채워 보험나이는 한 살 늘었어요.':'6개월에 못 미쳐 남은 달을 버려요.')+' 사망보험의 나이 제한은 실제 만 나이로 봐요. 아직 만 15세가 되지 않았어요.'}/>
 </>
}
function Receipt(){
 const [at,set]=useState(1)
 const total=[40000,80000,100000,140000,200000][at]
 const half=total/2,cut=Math.max(50000,half),paid=Math.max(0,total-cut)
 const compare=half===50000?'두 기준이 같아요.':half>50000?'50% 쪽이 더 커요.':'50,000원 쪽이 더 커요.'
 return <>
  <figcaption>내가 낸 돈에서 얼마가 돌아올까요?</figcaption>
  <p>5세대 비중증 비급여 특약에서 보장되는 통원 1회 금액을 골라요. 남은 한도는 충분해요.</p>
  <Choose label="통원 보장대상의료비" list={['4만 원','8만 원','10만 원','14만 원','20만 원']} at={at} set={set}/>
  <Bars values={[[ '보장 대상',total],['절반',half,'#805722'],['최소 공제',50000,'#805722'],['지급액',paid,'#05735a']]}/>
  <div className="sn-cost"><b>50,000원과 {won(half)} 비교</b><p>{compare} {won(total)}에서 {won(cut)}을 빼요.</p></div>
  <Explain lead={won(total)+'의 절반은 '+won(half)+'. '+compare} title={'지급액 '+won(paid)}
    result={paid?'내가 최종 부담하는 돈은 '+won(cut)+'이에요. 이 금액과 돌려받는 돈을 더하면 처음 낸 돈과 같아요.':'보장 대상 비용이 공제 기준보다 작아요. 받을 돈이 0원이고 차액을 보험사에 더 내진 않아요.'}>
   <p className="sn-small">2026년 5월 6일 출시 상품의 연습 예예요. 급여와 중증 비급여, 종전 계약은 따로 계산해요.</p>
  </Explain>
 </>
}
function CancerDay(){
 const [at,set]=useState(0)
 const days=[90,91,365,366],day=days[at],within=day<=90,partial=day<=365
 const paid=within?0:partial?10000000:20000000
 const pos=day<=90?10+day/90*92:partial?121+(day-91)/274*81:237
 const label=within?'보장 시작 전':partial?'보장 중 · 50%':'보장 중 · 100%'
 return <>
  <figcaption>진단이 하루 늦으면 달라지는 금액</figcaption>
  <p>연습용 계약이에요. 계약일을 1일째로 세고, 91일째부터 보장해요. 365일째까지는 기준금액 2,000만 원의 절반을 줘요.</p>
  <Choose label="진단확정일" list={days.map(d=>d+'일째')} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 123" role="img" aria-label={day+'일째 '+label}>
   {['시작 전','절반','전액'].map((v,i)=><g key={v} transform={'translate('+(8+i*104)+' 34)'} fontSize={18} textAnchor="middle" fontWeight={800}>
     <rect width={96} height={74} rx="11" fill={['#525e75','#5842ad','#036c56'][i]}/>
     <text x="48" y="29" fill="white">{v}</text>
     <text x="48" y="56" fill="white">{['1~90일','91~365일','366일~'][i]}</text>
   </g>)}
   <path d={'M'+pos+' 30l-10 -17h20Z'} fill="#b43f0a"/>
  </StudyGraphic>
  <div className="sn-small">세 구간은 날짜 순서예요. 실제 기간의 길이와 달라요.</div>
  <Explain title={label+' · '+won(paid)} lead={day+'일째 확정'} result={within?'90일이 다 지나야 해요. 오늘은 아직 보장 기간에 들어오지 않았어요.':partial?'보장은 시작됐고 전액을 주는 시점은 아직이에요. 2,000만 원을 둘로 나눠요.':'이 계약의 감액 기간까지 지났어요. 다른 지급 조건도 충족했다면 전액이에요.'}>
    <p className="sn-small">실제 상품에서는 보장 전 진단 시 계약의 효력, 부활과 감액의 기준일도 확인해요.</p>
  </Explain>
 </>
}
function Hearing(){
 const [side,select]=useState(0),[at,set]=useState(0)
 const left=[40,80,80,60],right=[80,70,90,80]
 const pts=side?right:left
 const weights=at?[1,2,2,1]:[1,2,1,0]
 const listed=pts.flatMap((v,i)=>Array<number>(weights[i]).fill(v))
 const sum=listed.reduce((a,b)=>a+b,0)
 const method=listed.length+'분법'
 const answer=sum/listed.length
 const where=(side?'오른쪽 귀':'왼쪽 귀')+' · '+method
 return <>
  <figcaption>가운데 숫자를 왜 두 번 넣을까요?</figcaption>
  <p>제40회 3번 예예요. 소리의 높이별로 잰 역치에서, 가중치를 더 주는 칸을 두 번 넣어요.</p>
  <Choose label="귀" list={['왼쪽','오른쪽']} at={side} set={select}/>
  <Choose label="평균 방법" list={['4분법','6분법']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 213" role="img" aria-label={where+' · 500, 1,000, 2,000, 4,000헤르츠 순서로 '+pts.join(', ')+' 데시벨. '+weights.join(', ')+'회 반영'}>
   <g fontWeight={750} fontSize="17" textAnchor="middle" fill="#193452">
    <text x="160" y="24">소리의 높이 (Hz)</text>
    {pts.map((v,i)=><g key={i} transform={'translate('+(10+76*i)+' 35)'}>
     <rect width="71" height="133" rx="10" fill={weights[i]===2?'#d6efe6':weights[i]?'#dfeaff':'#e4e7ed'}/>
     <text x="35" y="23">{['500','1,000','2,000','4,000'][i]}</text>
     {[0,1].map(j=>j<weights[i]&&<g key={j}>
      <rect x={6} y={32+33*j} width={59} height={30} rx="6" fill={weights[i]===2?'#09684e':'#254998'}/>
      <text x="35" y={53+33*j} fill="#fff">{v}</text>
     </g>)}
     <text x="35" y="121">{weights[i]?weights[i]+'번':'제외'}</text>
    </g>)}
    <text x="160" y="195">넣은 숫자 {listed.length}개 · 단위 dB</text>
   </g>
  </StudyGraphic>
  <div className="sn-cost">{listed.join(' + ')} = {sum}</div>
  <Explain title={where+' · '+answer+'dB'} lead={'각각 '+listed.join(', ')+' 데시벨을 더해요'} result={'합계 '+sum+'을 숫자 개수인 '+listed.length+'로 나눠요. '+(at?'1,000Hz와 2,000Hz를 두 번씩 써요.':'1,000Hz를 두 번 쓰고 4,000Hz는 빼요.')}/>
 </>
}
function Increased(){
 const [at,set]=useState(1)
 const current=[10,30,50][at]
 const final=current*100000,first=1000000
 return <>
  <figcaption>이미 받은 몫과 이번에 늘어난 몫</figcaption>
  <p>가입금액 1,000만 원의 일반 후유장해 담보예요. 지난 사고로 10%를 받았어요. 다른 사고 뒤 같은 부위의 최종 지급률을 골라 보세요.</p>
  <Choose label="최종 지급률" list={['10%','30%','50%']} at={at} set={set}/>
  <Bars values={[[ '최종 금액',final],['이미 받음',first],['추가 지급',final-first]]}/>
  <Explain title={'이번에 받을 돈 '+won(final-first)} lead={'최종 '+current+'퍼센트'} result={'최종 '+won(final)+'에서 지난번 '+won(first)+'을 빼요. '+(current===10?'지급률이 같으면 늘어난 몫이 없어요.':'이미 받은 돈이 최종 금액에 포함돼 있어서예요.')}>
   <p className="sn-small">부위별 예외, 정액 특약, 지급 한도 등 별도 조건이 없는 예예요.</p>
  </Explain>
 </>
}
const practice='기출과 조건을 구분하는 연습'
const ids=(...nums:string[])=>nums.map(n=>'신체-제3보험-'+n)
export const thirdLab:LabSet={
 D9:['여섯 달을 채우면',Age,ids('45-3','49-1'),'질병·상해 표준약관과 상법 제732조'],
 D14:['공제액과 돌려받는 돈',Receipt,ids('49-6'),'5세대 실손 · 비중증 비급여 통원 예시'],
 D23:['90일째와 91일째',CancerDay,ids('44-3','47-5'),practice],
 D20:['4분법과 6분법',Hearing,ids('40-3','48-5'),'제40회 · 귀의 역치 계산'],
 D22:['추가 장해로 늘어난 몫',Increased,ids('49-3','43-3','41-5','38-1'),practice]
}
