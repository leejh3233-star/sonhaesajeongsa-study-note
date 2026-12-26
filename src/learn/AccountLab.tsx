import {useState} from 'react'
import {StudyGraphic} from './StudyGraphic'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'
import {Tag,Tip,ink,blue,hot,aqua,paper,ice,peach,lime,grey,steel} from './LessonDiagram'

const key=(s:string)=>s.split(' ').map(n=>'재물-회계원리-'+n)

function Calendar(){
 const [t,set]=useState(0)
 const start=[10,7,4,1][t],used=13-start
 const result='한 달에 10,000원씩 '+used+'개월이 지났어요. 남은 '+(12-used)+'개월 몫은 '+won(start*10000-10000)+'이에요.'
 return <>
  <figcaption>보험료 120,000원으로 12개월을 보장해요. 첫날을 옮겨 올해와 내년 몫을 나눠 보세요.</figcaption>
  <Choose label="보장 시작일" list={['10월 1일','7월 1일','4월 1일','1월 1일']} at={t} set={set}/>
  <StudyGraphic viewBox="0 0 320 198" role="img" aria-label={'보장 시작 '+start+'월, 올해 '+used+'개월, 내년 '+(12-used)+'개월'}>
   {Array.from({length:12},(_,i)=><g key={i} transform={'translate('+(6+i%4*78)+' '+(8+Math.floor(i/4)*46)+')'}>
    <rect width={72} height={40} rx={8} fill={i<used?blue:peach}/>
    <Tag x={36} y={27} fill={i<used?paper:ink}>{(start+i-1)%12+1}월</Tag>
   </g>)}
   <Tag x={79} y={174} fill={blue}>올해 비용</Tag><Tag x={237} y={174} fill={hot}>내년 선급분</Tag>
  </StudyGraphic>
  <Explain lead={'12개월 보험료 120,000원. '+start+'월 1일부터 시작해요.'} title={'올해 비용 '+won(used*10000)} result={result}/>
 </>
}

function BeforeAfter(){
 const [at,set]=useState(0)
 const end=at===0?5000:5500,cost=25500-end,sales=cost+5000
 return <>
  <figcaption>기말 재고 5,500원이 언제의 금액인지에 따라 계산이 달라져요.</figcaption>
  <Choose label="5,500원의 시점" list={['평가하기 전','이미 평가한 뒤']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 197" role="img" aria-label={'판매 가능 금액 25,500원에서 재고 '+won(end)+'을 제외한 매출원가 '+won(cost)+'에 이익 5,000원을 더해요.'}>
   <Tag x={160} y={28}>팔 수 있었던 원가 25,500원</Tag>
   <rect x="12" y="42" width={296*cost/25500} height="42" rx="6" fill={blue}/>
   <rect x={12+296*cost/25500} y="42" width={296*end/25500} height="42" rx="6" fill={peach}/>
   <Tag x={125} y={69} fill={paper}>매출원가 {won(cost)}</Tag>
   <Tag x={278} y={69} fill={hot}>재고</Tag>
   <path d="M112 87v23" stroke={blue} strokeWidth="3"/><Tip x={112} y={115} deg={90} color={blue}/>
   <Tag x={256} y={107} fill={hot}>{won(end)}</Tag>
   <rect x="12" y="121" width={296*cost/25500} height="36" rx="6" fill={blue}/>
   <rect x={12+296*cost/25500} y="121" width={296*5000/25500} height="36" rx="6" fill={lime}/>
   <Tag x={125} y={146} fill={paper}>매출원가</Tag><Tag x={275} y={146} fill={aqua}>이익</Tag>
   <Tag x={160} y={185}>이익 5,000원 포함 → {won(sales)}</Tag>
  </StudyGraphic>
  <Explain lead={'기말 재고 5,500원이 '+(at?'평가 후':'평가 전')+' 금액이라면'} title={'매출액 '+won(sales)}
   result={(at?'이미 평가손실을 반영했다면 500원을 또 빼지 않아요.':'평가 전이라면 500원을 한 번 빼서 5,000원이 남아요.')+' 기초와 순매입의 합계 25,500원에서 최종 재고를 빼고 이익을 더해요. 원문은 평가 전후를 명시하지 않아 두 해석을 함께 봐요.'}/>
 </>
}

function Batches(){
 const [at,set]=useState(0)
 const avg=at===2
 const notes=['기초 100개와 3월 400개가 있어요. 10월 100개는 아직 들어오지 않았어요.','기초에서 100개, 3월에서 250개를 꺼내요. 100 × 100원 + 250 × 120원 = 40,000원이에요.','6월에 앞서 산 상품만 합치면 58,000원이에요. 500개로 나눈 한 개당 116원에 350개를 곱해요. 10월 가격은 쓰지 않아요.']
 return <>
  <figcaption>6월에 판 350개는 어디서 꺼낼까요? 한 칸은 50개예요.</figcaption>
  <Choose label="출고 방식" list={['판매 직전','선입선출','이동평균']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 200" role="img" aria-label={notes[at]}>
   <Tag x={55} y={28} fill={avg?aqua:blue}>{avg?'같은 값':'기초'}</Tag>
   <Tag x={170} y={28} fill={avg?aqua:hot}>{avg?'116원씩':'3월'}</Tag>
   <Tag x={264} y={28} fill={grey}>10월</Tag>
   {[0,1].map(row=><g key={row} transform={'translate(0 '+(row*68+44)+')'}>
    {Array.from({length:6},(_,i)=>{
     const n=i*2+row,c=avg?aqua:n<2?blue:hot,sold=at>0&&n<7
     return <g key={n} transform={'translate('+(15+i*48)+' 0)'}>
      <rect width="43" height="54" rx="6" fill={n>=10?paper:sold?c:(avg?lime:n<2?ice:peach)} stroke={n>=10?grey:c} strokeWidth={1.8} strokeDasharray={n>=10?'5 4':undefined}/>
      <Tag x={21} y={34} fill={n>=10?grey:sold?paper:ink} size={16}>{n>=10?'뒤':sold?'판':avg?'116':n<2?'100':'120'}</Tag>
     </g>
    })}
   </g>)}
   <Tag x={160} y={192}>{at?'진한 칸 7개 × 50개':'칸 안 숫자는 한 개 가격'}</Tag>
  </StudyGraphic>
  <Explain title={['판매 직전 500개','매출원가 40,000원','매출원가 40,600원'][at]} result={notes[at]} lead="6월 판매 수량은 350개예요."/>
 </>
}

function Shrink(){
 const [at,set]=useState(0)
 const [label,description]=[
  ['감모손실 25,000원','사라진 한 칸에만 원가 500원을 곱해요. 50개 × 500원이에요.'],
  ['평가손실 19,500원','아직 있는 39칸의 물건은 한 개 값이 500원에서 490원으로 떨어졌어요. 1,950개에 하락한 10원만 곱해요.'],
  ['매출원가에 더할 금액 29,500원','제47회 조건상 감모의 60%인 15,000원은 기타비용이에요. 나머지 감모 10,000원과 평가손실 19,500원만 기본 매출원가에 더해요.']
 ][at]
 return <>
  <figcaption>장부 2,000개 중 50개가 사라졌어요. 한 칸에 50개씩 담아 볼게요.</figcaption>
  <Choose label="수량과 가격" list={['없어진 것','남은 것','원가에 더하기']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 211" role="img" aria-label="총 40칸. 빈칸 하나는 사라진 50개, 39칸은 남은 1,950개">
   {Array.from({length:40},(_,i)=><g key={i} transform={'translate('+(13+i%8*37)+' '+(7+Math.floor(i/8)*34)+')'}>
    <rect width="32" height="29" rx="5" fill={i===39?peach:at?blue:ice} stroke={i===39?hot:blue} strokeWidth="1.5"/>
    {i===39?<path d="M8 7l16 15 M24 7L8 22" stroke={hot} strokeWidth="3"/>:<path d="M2 10h28 M16 1v9" stroke={at?paper:blue} strokeWidth="1.6"/>}
   </g>)}
   <Tag x={116} y={199} fill={blue}>남은 1,950개</Tag><Tag x={249} y={199} fill={hot}>감모 50개</Tag>
  </StudyGraphic>
  <Explain title={label} result={description} lead="2,000개 중 50개가 없어졌어요."/>
 </>
}

function Recover(){
 const [at,set]=useState(0),recovery=[450,360,300][at],newValue=Math.min(400,recovery)
 return <>
  <figcaption>손상 후 320억 원인 기계예요. 손상이 없었다면 400억 원일 때 얼마까지 올릴 수 있을까요?</figcaption>
  <Choose label="회수가능액" list={['450억 원','360억 원','300억 원']} at={at} set={set}/>
  <Bars unit="억 원" max={480} values={[['현재',320,blue],['손상 없을 때',400,grey],['회수 가능',recovery,hot],['조정 후',newValue,aqua]]}/>
  <Explain title={['환입 80억 원','환입 40억 원','추가 손상 20억 원'][at]}
   lead={'원가모형 기계의 장부금액 320억 원. 손상 없을 때 400억 원. 회수가능액 '+recovery+'억 원.'}
   result={['제49회 조건이에요. 450억 원이 회수 가능해도 400억 원까지만 올려요. 400 − 320 = 80억 원이에요.','금액을 바꾼 예예요. 회수가능액이 더 작으므로 360억 원에서 멈춰요. 360 − 320 = 40억 원이에요.','금액을 바꾼 예예요. 회수가능액이 현재 금액보다 작아서 320억 원에서 300억 원까지 낮춰야 해요.'][at]}/>
 </>
}

function Bond(){
 const [at,set]=useState(0),principal=[950000,1000000,1050000][at],payment=40000+20000*at,cost=principal*6/100,end=principal+cost-payment
 return <>
  <figcaption>액면 1,000,000원, 유효이자율 연 6%예요. 발행 조건을 바꿔 첫해 말 빚이 어디로 움직이는지 보세요.</figcaption>
  <Choose label="약속한 이율" list={['연 4% 할인','연 6% 액면','연 8% 할증']} at={at} set={set}/>
  <Bars max={80000} values={[['지급한 현금',payment,hot],['이자비용',cost,blue]]}/>
  <Explain title={'기말 잔액 '+won(end)} lead={'기초 잔액 '+won(principal)+'에 6%를 곱하면 이자비용 '+won(cost)+'이에요. 액면에 '+(4+at*2)+'%를 곱하면 현금이자 '+won(payment)+'이에요.'}
   result={won(principal)+' + '+won(cost)+' − '+won(payment)+'. '+['준 돈보다 이자비용이 더 커서 빚이 17,000원 늘어요.','이자비용만큼 냈으니 남은 빚이 그대로예요.','비용보다 17,000원을 더 줬으니 남은 빚은 줄어요.'][at]}/>
 </>
}

function Progress(){
 const [at,set]=useState(0)
 return <>
  <figcaption>공사대금 30,000원에서 지금까지 번 돈과 올해 번 돈을 분리해요.</figcaption>
  <Choose label="공사수익" list={['작년 말','올해 말까지','올해만']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 175" role="img" aria-label="작년까지 열 칸 중 세 칸. 올해는 네 칸 더 진행해 누적 일곱 칸">
   {['작년까지 30%','올해까지 70%'].map((title,r)=><g key={r} transform={'translate(0 '+(r*76)+')'} opacity={r&&at===0 ? .4:1}>
    <Tag x={160} y={29}>{title}</Tag>
    {Array.from({length:10},(_,i)=><rect key={i} x={12+i*30} y={42} width="26" height="30" rx="4" fill={i<3?(at===2?ice:blue):r>0&&i<7?aqua:steel} stroke={i<3?blue:r>0&&i<7?aqua:grey} strokeWidth={1.8}/>)}
   </g>)}
   <Tag x={160} y={170} size={16}>한 칸에 3,000원</Tag>
  </StudyGraphic>
  <Explain title={['지난 기간 수익 9,000원','누적 수익 21,000원','올해 수익 12,000원'][at]} lead="한 칸에 3,000원. 작년 말에 3칸, 올해까지 7칸이에요."
   result={['7,200원을 쓰고 예상 원가가 24,000원이므로 30% 진행했어요. 세 칸만 수익이에요.','누적 원가 17,850원을 수정한 예상 총원가 25,500원으로 나눠요. 70% 진행했으니 일곱 칸이에요.','이미 적은 세 칸은 빼요. 일곱 칸에서 세 칸을 빼면 올해 네 칸, 21,000원 − 9,000원 = 12,000원이에요. 이익을 물으면 여기에 올해 원가도 빼요.'][at]}/>
 </>
}

function Operating(){
 const [at,set]=useState(0)
 const names=['순이익','상각비','매출채권','재고자산','지급할 돈'],values=[70000,80000,71000,81000,74000]
 const explanation=['장부에서 구한 이익에서 시작해 통장에 오간 현금으로 바꿔요.','비용에 넣었지만 이때 현금이 나가지는 않았어요. 감가상각비 10,000원을 더해요.','순매출채권이 8,000원에서 17,000원으로 늘었어요. 못 받은 9,000원을 빼요. 충당금도 순액에 반영했어요.','재고가 10,000원 줄었어요. 올해 사들인 것보다 더 많은 원가를 비용으로 썼으니 차이를 더해요.','매입채무가 5,000원, 미지급비용이 2,000원 줄었어요. 빚까지 갚느라 더 쓴 현금 7,000원을 빼요.']
 return <>
  <figcaption>순이익을 실제 현금의 흐름으로 바꿔요. 항목을 차례대로 눌러 보세요.</figcaption>
  <Choose label="간접법 조정" list={names} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 232" role="img" aria-label={names.slice(0,at+1).map((label,i)=>label+' 반영 뒤 '+won(values[i])).join(', ')}>
   {names.map((title,i)=><g key={i} transform={'translate(0 '+(i*45)+')'} opacity={i<=at?1:.45}>
    <Tag x={60} y={28} fill={i===at?blue:ink}>{title}</Tag>
    {i<=at?<><rect x={115} y={6} rx={5} width={values[i]/425} height={32} fill={i&&values[i]<values[i-1]?hot:blue}/>
     <Tag x={193} y={29} fill={paper}>{won(values[i])}</Tag></>:<path d="M115 24h186" stroke={grey} strokeDasharray="5 6"/>}
   </g>)}
  </StudyGraphic>
  <Explain title={(at===4?'영업현금흐름 ':'조정 중 ')+won(values[at])} result={explanation[at]} lead={(at?'앞 단계 '+won(values[at-1])+'. ':'')+names[at]}/>
 </>
}

function Convert(){
 const [at,set]=useState(0)
 const p=[50,25,100][at]
 return <>
  <figcaption>1,600개는 완성했고 400개는 공정에 있어요. 가공을 얼마나 마쳤는지 바꿔 보세요.</figcaption>
  <Choose label="가공 완성도" list={['절반','4분의 1','전부 완성']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 215" role="img" aria-label={'한 칸에 100개 분량. 가공 완성도 '+p+'%. 아래 네 칸을 합치면 '+(4*p)+'개 분량.'}>
   <Tag x={160} y={26}>한 칸에 가공 100개 분량</Tag>
   {Array.from({length:20},(_,i)=><g key={i} transform={'translate('+(22+i%4*70)+' '+(38+32*Math.floor(i/4))+')'}>
    <rect width={64} height="26" stroke={i<16?blue:aqua} strokeWidth="2" fill={i<16?blue:lime} rx="4"/>
    {i>=16&&<rect width={64*p/100} height="26" fill={aqua} rx="3"/>}
   </g>)}
   <Tag x={160} y={210} size={16}>아래 네 칸을 모으면 {4*p}개</Tag>
  </StudyGraphic>
  <Explain lead={'가공 '+p+'%로 환산해요.'} title={'가공 환산량 '+(1600+4*p).toLocaleString('ko-KR')+'개'}
    result={'400개에 '+p+'%를 곱하면 '+4*p+'개 몫이에요. 완성한 1,600개에 이 분량을 더해요. 재료는 언제 넣었는지 따로 봐야 해요.'}/>
 </>
}

function Order(){
 const [at,set]=useState(0),size=[2000,3000,4000][at],lost=size-2000,total=lost*900,price=1600+total/size
 return <>
  <figcaption>한 칸에 1,000개씩, 10칸 중 8칸은 이미 팔 곳이 있어요. 빈자리를 넘는 주문은 어떻게 할까요?</figcaption>
  <Choose label="새 주문 크기" list={['2,000개','3,000개','4,000개']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 188" role="img" aria-label={'원래 판매 8,000개에서 '+lost.toLocaleString('ko-KR')+'개를 비워서 특별주문을 받아요.'}>
   {['주문을 받기 전','받은 뒤'].map((title,r)=><g key={r} transform={'translate(0 '+r*78+')'}>
     <Tag x={160} y={26}>{title}</Tag>
     {Array.from({length:10},(_,i)=>{
       const extra=r&&i>=10-size/1000,empty=!r&&i>=8
       return <g key={i} transform={'translate('+(12+30*i)+' 36)'}>
        <rect width={26} height={33} rx={4} stroke={extra?hot:empty?grey:blue} strokeWidth={1.5} fill={extra?peach:empty?paper:blue}/>
        <Tag x={13} y={23} fill={extra?hot:empty?ink:paper} size={16}>{extra?'새':empty?'빈':'기'}</Tag>
       </g>
     })}
   </g>)}
   <Tag x={160} y={177} size={16}>기존 판매 · 빈자리 · 새 주문</Tag>
  </StudyGraphic>
  <Explain lead={'기존 판매 8,000개, 새 주문 '+size.toLocaleString('ko-KR')+'개. 한 개를 포기할 때 900원씩 잃어요.'} title={'한 개에 최소 '+won(price)}
   result={'기존 판매 '+lost.toLocaleString('ko-KR')+'개를 포기해서 잃는 이익은 '+won(total)+'이에요. 새 주문 전체에 나누면 한 개에 '+won(total/size)+'이므로 변동원가 1,600원에 이 금액을 더해요.'}/>
 </>
}

function Machine(){
 const [at,set]=useState(2),other=Math.min(5,12-at*3),total=9000*at+4000*other,remain=12-at*3-other
 return <>
  <figcaption>12시간 동안 ‘가’는 3시간에 9,000원, ‘나’는 1시간에 4,000원이 남아요. ‘나’는 최대 5개까지만 팔려요.</figcaption>
  <Choose label="가 제품 개수" list={['가 0개','가 1개','가 2개','가 3개','가 4개']} at={at} set={set}/>
  <StudyGraphic viewBox="0 0 320 157" role="img" aria-label={'가 '+at+'개, 나 '+other+'개, 비는 시간 '+remain+'시간'}>
   {Array.from({length:12},(_,i)=>{
    const mine=i<3*at,empty=i>=3*at+other
    return <g key={i} transform={'translate('+(12+i%6*50)+' '+(8+Math.floor(i/6)*56)+')'}>
     <rect rx={7} width={46} height={46} fill={mine?blue:empty?ice:aqua}/>
     <Tag x={23} y={30} fill={empty?grey:paper} size={17}>{mine?'가'+(1+Math.floor(i/3)):empty?'빈':'나'}</Tag>
    </g>
   })}
   <Tag x={160} y={141}>한 칸에 1시간 · 남은 {remain}시간</Tag>
  </StudyGraphic>
  <Explain title={'가 '+at+'개 + 나 '+other+'개 → '+won(total)} lead="가는 3칸, 나는 1칸씩 써요."
   result={['나를 5개까지 만들어도 7시간이 남아요. 가를 더 만들어 볼 수 있어요.','남는 4시간 중 3시간으로 가를 하나 더 만들 수 있어요.','‘나’는 한 시간에 더 많이 남지만 이 조합은 1시간이 비어요. 나 2개를 빼고 그 자리에 가 1개를 더 만들어 보세요.','다섯 조합 중 가장 많이 남아요. 나 2개에서 남는 8,000원보다 이 3시간으로 가 1개를 만들어 남기는 9,000원이 더 커요.','12시간을 다 썼지만 3시간짜리 가 한 개를 빼고 나 세 개를 넣으면 3,000원 더 남아요.'][at]}/>
 </>
}

export const accountLab:LabSet={
 K14:['열두 달을 나누기',Calendar,key('48-2 44-8 39-13'),'월별 배분 연습'],
 K9:['기말 재고와 평가 시점',BeforeAfter,key('49-2'),'제49회 2번 · 조건별 해석'],
 K23:['창고에서 하나씩 꺼내기',Batches,key('48-1'),'제48회 1번 · 판매 시점'],
 K24:['사라진 물건과 남은 물건',Shrink,key('47-4'),'제47회 4번 · 수량과 가격'],
 K28:['되돌릴 수 있는 금액',Recover,key('49-4'),'제49회 4번 · 조건을 바꿔 보기'],
 K4:['사채의 두 이율',Bond,key('41-1 39-1 37-9'),'발행 조건별 가상 예시'],
 K22:['누계에서 올해만 분리',Progress,key('45-4'),'제45회 4번 · 공사 수익'],
 K41:['순이익에서 현금으로',Operating,key('49-10'),'제49회 10번 · 간접법'],
 K45:['반쪽 두 개를 한 개로',Convert,key('47-14'),'제47회 14번 · 완성도 바꿔 보기'],
 K49:['빈자리와 기회비용',Order,key('49-14'),'제49회 14번 · 주문량 바꿔 보기'],
 K50:['열두 시간에 몇 개씩 만들까',Machine,key('44-15'),'기계시간과 판매 제한 · 별도 연습 예시']
}
