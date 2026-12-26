import {useState} from 'react'
import {StudyGraphic} from './StudyGraphic'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'

function Riders(){
 const [at,pick]=useState(0)
 const cut=[30,20,10,0,100][at]
 const why=['동승자가 먼저 태워 달라고 부탁했어요.','서로 상의해 함께 타기로 했어요.','운전자가 먼저 타라고 권했어요.','운전자가 억지로 태웠어요. 동승자가 강요한 경우와 정반대예요.','동승자가 억지로 태워 달라고 한 경우예요. 누가 강요했는지부터 읽어요.'][at]
 return <>
  <figcaption>같은 차에 탔어도 누가 먼저 말했을까요?</figcaption>
  <p>동승자 감액표가 적용되고 추가 조정이 없는 예예요. 다른 과실이나 출퇴근 예외는 없어요.</p>
  <Choose label="동승 경위" list={['동승자 요청','서로 의논','운전자 권유','운전자 강요','동승자 강요']} at={at} set={pick}/>
  <StudyGraphic viewBox="0 0 320 215" role="img" aria-label={why+' 기본 감액 '+cut+'%, 남은 비율 '+(100-cut)+'%'}>
    <path d="M54 144V68Q54 33 89 33H231Q266 33 266 68V144Z" stroke="#61769a" fill="#d6e5f7" strokeWidth={3}/>
    <rect x={43} y={78} width="15" height="17" rx="6" fill="#738aae"/>
    <rect x={262} y={78} width="15" height="17" rx="6" fill="#738aae"/>
    {[0,1].map(i=><g key={i} transform={'translate('+(101+i*118)+' 89)'}>
      <path d="M-34 35Q-32 0 0 0Q32 0 34 35Z" fill={i?'#007968':'#2758a7'}/>
      <circle cy="-12" r="19" fill="#ffdab2" stroke="#624735" strokeWidth="2"/>
      {!i&&<circle cy="29" r="17" fill="none" stroke="#182d48" strokeWidth={6}/>}
      <text textAnchor="middle" y="-66" fontSize={19} fontWeight="800" fill="#163456">{i?'동승자':'운전자'}</text>
    </g>)}
    <g fill="#994410">
     {(at===1||at===2||at===3)&&<path d="M134 56H170V48L188 60L170 72V64H134Z"/>}
     {(at===0||at===1||at===4)&&<path transform={at===1?'translate(0 29)':''} d="M186 56H150V48L132 60L150 72V64H186Z"/>}
    </g>
    <rect x="10" y="151" width="300" height="21" rx="4" fill="#f6b088"/>
    <rect x="10" y="151" width={(100-cut)*3} height="21" rx="4" fill="#006f54"/>
    <g fontSize={18} fontWeight={800}>
     <text x="10" y="199" fill="#00624c">남음 {100-cut}%</text>
     <text x="310" y="199" fill="#8d3b09" textAnchor="end">감액 {cut}%</text>
    </g>
  </StudyGraphic>
  <Explain title={'감액 후 '+won((100-cut)*10000)} result={why+' 표의 '+cut+'%는 빼는 비율이에요.'}>
    <div className="sn-small">두 사람의 자리를 단순하게 표시했어요. 화살표는 말을 먼저 건 쪽에서 시작해요. 법원의 배상액이 이 표만으로 정해지는 것은 아니에요.</div>
  </Explain>
 </>
}
function Split(){
 const [at,set]=useState(2)
 const loss=[15000000,70000000,200000000][at]
 const first=Math.min(150000000,Math.max(20000000,loss))
 const second=Math.max(0,loss-first)
 return <>
  <figcaption>대인 Ⅰ에서 어디까지 보장할까요?</figcaption>
  <p>한 명이 사고로 바로 사망한 경우의 책임보험금이에요. 다른 공제는 없고 대인 Ⅱ도 초과액을 전부 보장한다고 가정해요.</p>
  <Choose label="사망 손해" list={['1,500만 원','7,000만 원','2억 원']} at={at} set={set}/>
  <Bars unit="만 원" values={[[ '사망 손해',loss/10000],['대인 Ⅰ',first/10000,'#006959'],['대인 Ⅱ',second/10000,'#6041a3']]}/>
  <Explain title={'대인 Ⅰ '+won(first)+' · 대인 Ⅱ '+won(second)} result={loss<first?'사망 손해가 2,000만 원에 못 미쳐요. 이때는 법정 최저액을 적용해요.':second?'대인 Ⅰ에서 1억 5,000만 원을 지급해요. 2억 원과의 차이는 5,000만 원이에요.':'최저액과 최고 한도 사이예요. 대인 Ⅰ이 이 손해액을 다 보상해요.'}>
   <div className="sn-small">현재 시행령 제3조의 단순 예예요. 부상을 치료하다 사망한 경우의 합산은 따로 봐요.</div>
  </Explain>
 </>
}
function Proportion(){
 const [at,set]=useState(0)
 const delta=[0,10,-10][at],a=30+delta,b=100-a
 return <>
  <figcaption>누구의 10%포인트가 바뀌나요?</figcaption>
  <p>두 사람만 관련된 연습용 가정이에요. A 30%, B 70%에서 A의 수정 요소만 골라요.</p>
  <Choose label="A의 과실 조정" list={['기본','A에 10%p 가산','A에 10%p 감산']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 151" role="img" aria-label={'처음 A 30, B 70. 수정 후 A '+a+', B '+b+' 퍼센트'}>
   {[30,a].map((v,i)=><g key={i} transform={'translate(10 '+(12+67*i)+')'} fontSize={18} fontWeight={800}>
    <text y="18" fill="#1a426c">{i?'수정 후':'처음'} · A {v}% + B {100-v}%</text>
    {Array.from({length:10},(_,j)=><g key={j}><rect x={j*30} y="26" width={28} height={29} rx="6" fill={j*10<v?'#294ca6':'#037062'}/><text x={j*30+14} y="47" textAnchor="middle" fill="white">{j*10<v?'A':'B'}</text></g>)}
   </g>)}
  </StudyGraphic>
  <Explain title={'A '+a+'% · B '+b+'%'} result={'한 칸은 10%포인트예요. '+(delta>0?'A가 한 칸 늘면 B는 한 칸 줄어요.':delta<0?'A가 한 칸 줄면 B는 한 칸 늘어요.':'처음엔 열 칸 중 세 칸이 A, 일곱 칸이 B예요.')+' 바뀐 뒤에도 열 칸이에요.'}/>
 </>
}
const timelines=[
 ['9월 1일','9월 9일',false,false],
 ['9월 1일','11월 2일',true,false],
 ['10월 25일','11월 2일',true,true],
] as const
function Treatment(){
 const [at,set]=useState(1)
 const [start,accident,long,future]=timelines[at]
 return <>
  <figcaption>9월 개정과 10월 개정은 언제 적용될까요?</figcaption>
  <p>2026년 대인배상 사례예요. 책임개시일을 바꾼 경우와 사고일을 바꾼 경우를 비교해요.</p>
  <Choose label="2026년 사례" list={['사고 9월 9일','사고 11월 2일','보장도 10월 25일 시작']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 202" role="img" aria-label={'사고일 '+accident+', 장기치료 절차 '+(long?'개정 후':'개정 전')+'. 책임개시일 '+start+', 향후치료비 '+(future?'개정 후':'개정 전')}>
    {[long,future].map((use,i)=><g key={i} transform={'translate(8 '+(i*97+8)+')'} fontWeight={770} fontSize={18} fill="#182e53">
     <rect width="304" height="89" rx="12" fill={i?'#f3eafa':'#e0edff'}/>
     <text x="12" y="26">{i?'향후치료비 · 10월 25일 기준':'장기치료 · 9월 10일 기준'}</text>
     <text x="12" y="65">{i?'책임개시 '+start:'사고 '+accident}</text>
     <rect x="206" y="40" width="87" height="36" rx="10" fill={use?'#006453':'#4c5c75'}/>
     <text x="249" y="64" textAnchor="middle" fill="white">{use?'개정 후':'개정 전'}</text>
    </g>)}
  </StudyGraphic>
  <Explain lead={'책임개시일 '+start+'이고 사고일은 '+accident} title={future?'두 개정 모두 적용':long?'장기치료 절차만 새 기준':'두 개정 모두 적용 전'}
   result={long?'사고가 9월 10일 이후예요. '+(future?'보장도 10월 25일에 시작해 새 향후치료비 기준으로 봐요.':'보장은 10월 25일 전에 시작해 새 향후치료비 조항은 적용하지 않아요.'):'9월 10일 전에 난 사고이고 계약의 보장도 10월 25일 전부터 시작했어요.'}/>
  {long&&<ol className="sn-clockline" aria-label="자료를 요청받은 경상환자">
    <li><span>1</span><div><small>4주를 넘겨 치료하려면</small><b>사고일부터 4주 안에 진단서</b></div></li>
    <li><span>2</span><div><small>8주를 넘겨 치료하려면</small><b>사고일부터 7주 안에 자료</b></div></li>
    <li><span>3</span><div><small>진흥원이 검토해 알리는 기한</small><b>자료 받은 날부터 7일 안</b></div></li>
  </ol>}
  <p className="sn-small">기한 예시는 상해 12∼14급 경상환자가 보험사의 자료 요청을 받았을 때예요. 기간이 지나면 무조건 치료를 중지한다는 뜻은 아니에요.</p>
 </>
}
function Child(){
 const [at,set]=useState(0)
 const n=at+1,total=3+n*2
 const price=315000000/total
 return <>
  <figcaption>배우자 몫을 3칸으로 바꾸는 이유</figcaption>
  <p>배우자와 자녀만 함께 상속해요. 상속할 금액은 3억 1,500만 원이에요. 자녀 한 명이 1이면 배우자는 1.5예요.</p>
  <Choose label="자녀 수" list={['자녀 1명','자녀 2명','자녀 3명']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 162" role="img" aria-label={'배우자 '+total+'분의 3, 자녀 한 명당 '+total+'분의 2'}>
   <text x="12" y="31" fontWeight={800} fontSize={18} fill="#17375d">전체 {total}칸 · 한 칸 {(price/10000).toLocaleString('ko-KR')}만 원</text>
   {Array.from({length:total},(_,i)=>{
     const child=Math.floor((i-3)/2)+1
     return <rect key={i} x={10+i*300/total} y="52" width={300/total-3} height={43} rx={7} fill={i<3?'#224d9f':['#057464','#76429b','#aa501e'][child-1]}/>
   })}
   {Array.from({length:n+1},(_,i)=><text key={i} x={10+(i?2*i+2:1.5)*300/total} y="126" fontSize="16" fontWeight="800" fill="#142e4d" textAnchor="middle">{i?'자녀 '+i:'배우자'}</text>)}
  </StudyGraphic>
  <Explain title={'배우자 '+won(3*price)} result={'1.5와 1에 각각 2를 곱하면 3과 2예요. 배우자는 세 칸, 자녀는 한 명당 두 칸씩 '+won(2*price)+'을 받아요.'}>
   <p className="sn-small">법정상속분만 보는 예예요. 보험수익자 고유의 권리나 다른 조정은 따로 봐요.</p>
  </Explain>
 </>
}
const ids=(...nums:string[])=>nums.map(n=>'신체-자동차보험-'+n)
export const autoLab:LabSet={
 A2:['요청한 사람을 바꿔 보기',Riders,ids('48-3','41-2'),'대인배상 · 동승자 감액표 연습'],
 A12:['사망 한도의 위와 아래',Split,ids('37-2','37-5','38-2'),'현행 책임보험금 · 기출 당시와 구분'],
 A15:['과실비율 열 칸으로 나누기',Proportion,ids('42-4','46-2','47-5','38-5'),'기본 비율과 수정 비율 · 연습용 숫자'],
 A17:['사고일과 책임개시일 바꾸기',Treatment,ids('46-6','47-4'),'2026년 적용례 · 해당 회차와 구분'],
 A21:['배우자와 자녀의 몫',Child,ids('45-3','47-1','40-1'),'법정상속분 · 연습용 금액']
}
