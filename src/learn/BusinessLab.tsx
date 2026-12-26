import {useState} from 'react'
import {Bars,Choose,Explain,won,type LabSet} from './LabTools'
import {Conditions,Sequence} from './Decisions'
import {aqua,blue,hot} from './LessonDiagram'

function Permit(){
 const [at,set]=useState(0)
 const list=['신청을 받음','보완 필요','예비허가를 받음']
 return <>
   <Choose label="시간을 세는 출발점" at={at} set={set} list={list}/>
   <Sequence at={at} items={[[list[0],'통지까지 원칙 2개월'],['자료가 불명확한 경우 등','한 번만 3개월 이내 연장'],[list[2],'본허가 신청까지 원칙 6개월']]}/>
   <Explain lead={list[at]} title={['금융위가 알려야 할 때','연장해도 한 번뿐','신청인이 움직일 때'][at]}
     result={['예비허가 신청을 받으면 원칙적으로 2개월 안에 심사해 결과를 알려요. 예비허가는 선택할 수 있는 절차예요.','법정 사유가 있어야 해요. 연장할 수 있는 길이가 최대 3개월이에요. 매번 3개월씩 연장할 수는 없어요.','예비허가를 받은 날부터 세요. 원칙적으로 6개월 이내에 조건을 이행하고 본허가를 신청해요. 별도 기한이나 승인을 받은 연장도 확인해요.'][at]}/>
 </>
}
function ShortPolicy(){
 const [time,setTime]=useState(0),[fee,setFee]=useState(0)
 const months=[12,18,24][time],amount=[5000,5100][fee]
 return <>
  <p>소액단기전문보험회사가 허용 종목을 팔아요. 다른 요건은 갖췄어요.</p>
  <Choose label="보험기간" list={['12개월','18개월','24개월']} at={time} set={setTime}/>
  <Choose label="보험금" list={['5,000만 원','5,100만 원']} at={fee} set={setFee}/>
  <Conditions how="모두" result="두 기준 통과" rows={[['보험기간 1년 이내',months+'개월',!time],['보험금 5,000만 원 이하',amount.toLocaleString('ko-KR')+'만 원',!fee]]}/>
  <Explain title={time||fee?'기준을 넘겼어요':'두 한도에 꼭 맞아요'} lead={'보험기간 '+months+'개월, 보험금 '+won(amount*10000)}
   result={(time?'시행령의 2년은 금융위가 기간을 정할 수 있는 범위예요. 실제 감독규정은 1년이어서 '+months+'개월은 길어요.':'감독규정의 1년은 12개월이에요.')+(fee?' 보험금은 한도보다 1,000,000원 많아요.':' 보험금은 50,000,000원까지 포함해요.')}/>
 </>
}
function Rider(){
 const [age,changeAge]=useState(0),[size,changeSize]=useState(0),[refund,changeRefund]=useState(0)
 const fail=[age?'보험만기 80세 초과':'',size?'개인당 2억 원 초과':'',refund?'납입액보다 큰 환급금':''].filter(Boolean)
 return <>
  <p>제3보험에 질병사망 특약을 붙입니다. 낼 보험료 합계는 1,000만 원이에요.</p>
  <Choose label="만기 나이" list={['80세 만기','81세 만기']} at={age} set={changeAge}/>
  <p>한 사람의 질병사망 보험금액을 고르세요.</p>
  <Choose label="한 사람의 보험금액" list={['2억 원','2억 1,000만 원']} at={size} set={changeSize}/>
  <Choose label="만기 환급금" list={['납입액과 같음','1만 원 더 받음']} at={refund} set={changeRefund}/>
  <Conditions how="모두" result="겸영 예외 요건 충족" rows={[['보험만기 80세 이하',(80+age)+'세',!age],['개인당 2억 원 이내',won((20+size)*10000000),!size],['환급금은 낸 돈까지',won(10000000+refund*10000),!refund]]}/>
  <Explain title={fail.length?'걸리는 조건이 '+fail.length+'개예요':'세 가지를 모두 만족해요'} result={fail.length?fail.join(', ')+'. 하나만 넘겨도 이 예외에 들어갈 수 없어요.':'80세는 만기 나이, 2억 원은 한 사람의 한도예요. 환급금도 낸 돈과 같으면 한도를 넘지 않아요.'}/>
 </>
}

function Staff(){
 const [at,set]=useState(0),list=['분리 요청','평소 고충','형사처벌 대상','직원 직접 대응']
 const rule=['요청한 직원과 고객을 분리','법정 고충처리위원이 있음','위반 판단과 직원 요청','직원이 직접 소송 등 진행'][at]
 const action=['담당자 교체','전담 위원 선임·위촉','수사기관 등에 고발','행정·절차 지원'][at]
 return <>
  <Choose label="직접 고객을 응대하는 보험회사 직원" list={list} at={at} set={set}/>
  <Sequence at={1} items={[[list[at],rule],['보험회사가 할 일',action]]}/>
  <Explain title={action} lead={rule} result={['고객이 동의해야 분리한다는 조건은 없어요. 치료와 상담을 지원하고 보호를 요구했다고 불이익을 주면 안 돼요.','상시 고충처리 기구를 마련해야 해요. 이미 법에 따른 고충처리위원을 둔다면 고객응대직원 전담 위원을 정해요.','형사처벌 규정을 위반했다고 판단되고 피해 직원이 요청하면 회사가 관할 수사기관 등에 고발해요. 두 조건을 확인해요.','직원이 직접 고소·고발이나 손해배상 청구에 나설 때 회사가 필요한 행정상·절차상 도움을 줘요.'][at]}/>
 </>
}
function Sanction(){
 const [at,set]=useState(0),list=['업무정지 2회','과태료 2회','부정한 등록','법에 따른 명령 위반'],mandatory=at===0||at===2
 return <>
  <p>보험업법상 보험설계사의 등록을 살펴봅니다. 다른 제재 사유는 없어요.</p>
  <Choose label="처분의 근거" at={at} set={set} list={list}/>
  <Sequence at={1} items={[['발생한 일',list[at]],[mandatory?'등록을 취소해야 함':'업무정지 또는 등록취소 가능',mandatory?'의무':'재량']]}/>
  <Explain title={mandatory?'취소해야 해요':'취소할 수 있어요'} lead={list[at]}
    result={['이미 두 번 받은 것이 업무정지라면 등록을 취소해야 해요.','두 번 받은 것이 과태료라면 6개월 이내의 업무정지 또는 등록취소를 할 수 있어요. 횟수가 같아도 제재 이름이 달라요.','거짓이나 부정한 방법으로 등록했다면 두 번까지 기다리지 않아요.','보험업법에 따른 명령 위반은 6개월 이내의 업무정지 또는 등록취소를 할 수 있는 사유예요.'][at]}/>
 </>
}

function SelfContract(){
 const [at,set]=useState(0)
 const pct=[49,50,51][at]
 const yes=pct>50
 return <>
   <p>대리점이 모집한 10건의 보험료 합계가 1,000만 원이에요. 그중 자기가 계약자인 1건의 보험료만 비교해요.</p>
   <Choose label="해당 1건의 보험료" at={at} set={set} list={['490만 원','500만 원','510만 원']}/>
   <Bars unit="%" max={100} values={[['건수 비중',10],['금액 비중',pct,yes?hot:blue],['기준선',50,aqua]]}/>
   <Explain lead={'보험료 '+won(pct*100000)} title={yes?'주된 목적으로 봐요':'간주 규정이 적용되지 않아요'}
    result={'1건을 10건으로 나누면 10%예요. 하지만 보험료로 나누면 '+pct*10+'만 원 ÷ 1,000만 원 = '+pct+'%예요. '+(yes?'보험료가 절반을 넘었어요.':'딱 절반까지는 이 규정만으로 단정하지 않아요. 실제 목적은 따로 살펴요.')}/>
 </>
}

function Quota(){
 const [at,set]=useState(0),[sale,amount]=useState(0)
 const list=['일반 1개사','법정 합산','특례 생명','특례 손해']
 const limit=[25,33,50,75][at],pct=[30,50,70][sale]
 return <>
   <p>시행령의 적용을 받는 은행 등과, 2026년 7월 1일 금융위가 특례를 지정한 7곳을 비교해요. 카드사 특례는 제외해요.</p>
   <Choose label="모집 기관과 기준" list={list} at={at} set={set}/>
   <Choose label="같은 종류의 신규 모집총액 중 해당 회사 상품 비중" list={['30% 판매','50% 판매','70% 판매']} at={sale} set={amount}/>
   <Bars max={100} unit="%" values={[['판매 비중',pct,pct>limit?hot:aqua],['상한',limit,blue]]}/>
   <Explain lead={list[at]} title={pct>limit?'상한보다 '+(pct-limit)+'%포인트 높아요':'상한 안에 들어요'}
    result={['일반 규정은 25%까지예요.','최대주주가 같은 회사 등 시행령이 정한 관계라면 모집액을 합쳐 33%와 비교해요.','해당 지정 서비스에서 특정 생명보험사 비중은 50%까지예요.','해당 지정 서비스에서 특정 손해보험사 비중은 75%까지예요.'][at]+' 생명과 손해는 각각 그 사업연도의 신규 모집총액을 분모로 써요.'}/>
 </>
}
function Replacement(){
 const [period,when]=useState(0),[proof,proved]=useState(0),[notice,told]=useState(0)
 const list=['1개월','3개월','6개월','7개월']
 const a=period===0&&!proof,b=period<3&&!notice
 return <>
  <p>모집인이 비슷한 계약으로 바꾸게 했어요. 손해 가능성을 알고 스스로 선택했다는 증명과, 중요 사항을 비교한 안내가 필요했는지 봐요. 적용 제외 사유는 없어요. 기존 계약 소멸과 새 청약 사이 간격을 바꿔 보세요.</p>
  <Choose label="두 사건의 간격" list={list} at={period} set={when}/>
  <Choose label="손해 가능성을 알고 스스로 선택했다는 법정 증명" list={['의사 증명 없음','법정 증명 충족']} at={proof} set={proved}/>
  <Choose label="중요 사항 비교 안내" list={['비교 안 함','비교해 알림']} at={notice} set={told}/>
  <Conditions how="하나라도" result="부당 소멸로 간주" rows={[['1개월 이내·예외 없음',period?'1개월 초과':proof?'법정 예외 충족':'예외 증명 없음',a],['6개월 이내·비교 누락',period===3?'6개월 초과':notice?'비교 안내 완료':'비교 안내 빠짐',b]]}/>
  <Explain lead={'간격 '+list[period]} title={a&&b?'두 사유 모두 해당해요':a?'1개월 기준에 걸려요':b?'6개월 기준에 걸려요':'두 간주 사유에 들지 않아요'}
   result={a?'본인 의사가 명백히 증명되는 예외가 없어요. 비교 안내만으로 1개월 간주 규정에서 벗어나지 못해요.':b?'6개월 이내이고 중요 사항을 비교해 알리지 않았어요. 1개월 기준을 벗어나도 이 기준은 따로 봐요.':'앞뒤 순서가 바뀌어도 두 기간을 각각 확인해요. 실제로 부당하게 기존 계약을 없앴는지는 따로 따져요.'}/>
 </>
}
function Presents(){
 const [fee,change]=useState(0),[type,swap]=useState(0)
 const first=[200000,1200000,3000000][fee],pct=first/10,upper=type?200000:30000
 const allowed=Math.min(pct,upper)
 return <>
   <p>계약 체결·모집과 관련해 약속한 금품의 예외 한도를 계산해요.</p>
   <Choose label="처음 1년 동안 낼 보험료" list={['연 20만 원','연 120만 원','연 300만 원']} at={fee} set={change}/>
   <Choose label="선물의 성격" list={['일반 금품','보장 위험 감소 물품']} at={type} set={swap}/>
   <Bars values={[['첫해의 10%',pct],['비교 금액',upper],['작은 쪽',allowed]]}/>
   <Explain title={'예외 한도는 '+won(allowed)}
    result={'첫해 보험료 '+won(first)+'을 10으로 나누면 '+won(pct)+'이에요. '+won(upper)+'과 비교해 작은 쪽까지예요. '+(type?'이 계약이 보장하는 위험을 줄여 주는 물품에만 이 기준을 써요.':'보험료 대납처럼 따로 금지한 행위에는 이 계산을 쓰지 않아요.')}/>
 </>
}
function Building(){
 const [amount,set]=useState(0),[value,next]=useState(0)
 const base=[100,200][amount],cap=base*15/100,held=[15,20,30,31][value]
 return <>
   <p>일반계정에서 처음부터 취득이 허용된 부동산이라고 가정해요. 별도 경과조치는 없어요.</p>
   <Choose label="총자산" at={amount} set={set} list={['총 100억 원','총 200억 원']}/>
   <Choose label="보유 부동산" at={value} set={next} list={['15억 원','20억 원','30억 원','31억 원']}/>
   <Bars unit="억 원" values={[['법률 25%',base/4],['시행령 15%',cap,aqua],['보유액',held,held>cap?hot:blue]]}/>
   <Explain title={held>cap?(held-cap)+'억 원 초과':held===cap?'한도와 같아요':'한도까지 '+(cap-held)+'억 원 남아요'}
    result={'총자산 '+base+'억 원을 100으로 나누면 1%가 '+(base/100)+'억 원이에요. 여기에 15를 곱한 '+cap+'억 원이 적용 한도예요. 법률이 비율을 낮출 수 있게 했고 시행령이 낮췄어요.'}/>
 </>
}
function Foreign(){
 const [loan,purpose]=useState(0),[share,owned]=useState(0),[ratio,rate]=useState(0)
 const pct=[130,129,200][ratio]
 const fail=!!loan||!!share||pct<130
 return <>
  <p>해외 보험 자회사예요. 외국 정부의 지분 제한은 없고 보증 한도액은 모회사 총자산의 3%입니다.</p>
  <Choose label="보증 대상" list={['보험금 채무','운영 대출']} at={loan} set={purpose}/>
  <Choose label="의결권 있는 주식 지분" list={['51% 보유','50% 보유']} at={share} set={owned}/>
  <Choose label="직전 분기 말 모회사 지급여력비율" list={['130%','129%','200%']} at={ratio} set={rate}/>
  <Conditions how="모두" result="네 조건 충족" rows={[['보증 한도액 3% 이내','3%',true],['보험금 지급채무',loan?'운영자금 대출':'보험금 채무',!loan],['지분 50% 초과',share?'50%':'51%',!share],['지급여력비율 130% 이상',pct+'%',pct>=130]]}/>
  <Explain title={fail?'이 보증은 요건을 못 채워요':'보증 예외의 요건에 맞아요'}
   result={(loan?'운영자금 대출은 보험금 지급채무가 아니에요. ':'')+(share?'정확히 절반은 초과가 아니에요. ':'')+(pct<130?'129%는 1%포인트 부족해요. ':'')+'2025년 10월 28일부터 지급여력비율은 130%를 포함해요. 그 전의 200%와 구별하세요.'}/>
 </>
}
function Reserve(){
 const [size,change]=useState(0),[kind,choose]=useState(0)
 const list=['화재만','자동차','생명','연금','상해','질병','간병']
 const assets=['9,000억 원','1조 원','2조 원']
 const why=size&&kind?'두 조건 모두 해당':size?'규모만으로 대상':kind?'종목만으로 대상':'두 조건 모두 해당 없음'
 return <>
  <p>직전 사업연도 말의 자산총액과 취급 종목을 골라 보세요. 책임준비금 검증 대상일까요?</p>
  <Choose label="직전 사업연도 말 재무상태표 자산총액" list={assets} at={size} set={change}/>
  <Choose label="취급 종목" list={list} at={kind} set={choose}/>
  <Conditions how="하나라도" result="검증 대상" rows={[['자산총액 1조 원 이상',assets[size],!!size],['지정 6종 중 한 종목',list[kind]+(kind?'보험':' 취급'),!!kind]]}/>
  <Explain title={why} lead={'직전 사업연도 말 자산총액 '+assets[size]+', '+list[kind]}
   result={size?'1조 원은 10,000억 원이에요. ‘이상’에 정확히 1조 원도 들어가요. 종목이 바뀌어도 규모 조건을 만족해요.':kind?list[kind]+'보험은 지정 종목이에요. ‘1조 원 미만이면 무조건 제외’는 틀려요. 두 조건을 ‘또는’으로 연결하세요.':'9,000억 원은 1조 원보다 적고 화재보험은 지정 6종에 없어요. 자동차보험도 취급한다면 어떻게 바뀌는지 눌러 보세요.'}/>
 </>
}

function Solvency(){
 const [at,set]=useState(0),[base,split]=useState(0)
 const has=[90,100,130][at],need=base?50:100,pct=has*100/need
 return <>
  <p>‘보유’는 지급여력금액, ‘기준’은 지급여력기준금액입니다. 두 금액을 바꿔 보세요.</p>
  <Choose label="지급여력금액" list={['보유 90억 원','보유 100억 원','보유 130억 원']} at={at} set={set}/>
  <Choose label="지급여력기준금액" list={['기준 100억 원','기준 50억 원']} at={base} set={split}/>
  <Bars unit="억 원" max={130} values={[['지급여력',has],['기준금액',need]]}/>
  <Explain title={'지급여력비율 '+pct+'%'}
   result={'기준금액 '+need+'억 원을 100칸으로 나누면 한 칸은 '+(base?'5,000만':'1억')+' 원이에요. 보유한 '+has+'억 원은 '+pct+'칸이에요. '+(pct<100?'일반 유지 기준보다 부족해요.':'일반 유지 기준인 100% 이상이에요.')+' 다른 건전성 요건은 별도로 봐요.'}/>
 </>
}
function Votes(){
 const [at,set]=useState(0)
 const list=['주식회사 ①','주식회사 ②','상호회사 ①','상호회사 ②']
 const stock=at<2
 const attend=[30,60,60,64][at],votes=[20,40,45,48][at]
 const ok=stock?votes>=40:attend>60
 return <>
  <p>보험계약 이전 결의예요. 주식회사는 의결권 있는 주식만 120주, 상호회사는 사원 120명이고 1인 1표라고 가정해요.</p>
  <Choose label="출석과 찬성" list={list} at={at} set={set}/>
  <Bars values={[[stock?'발행주식':'전체 사원',120],['출석',attend],['찬성',votes]]} unit={stock?'주':'명'}/>
  <Explain title={ok?'두 조건을 모두 채웠어요':'한 조건이 부족해요'}
   lead={stock?'주식회사 발행 120주':'상호회사 사원 120명'}
   result={stock?'찬성 '+votes+'표는 출석 '+attend+'표의 3분의 2예요. 발행주식 120주의 3분의 1은 40주라서 '+(ok?'딱 40표면 충분해요.':'20표로는 모자라요.'):
     '찬성 '+votes+'표는 출석 '+attend+'명의 4분의 3이에요. 출석은 사원 수의 절반을 넘어야 하므로 '+(ok?'64명은 충분해요.':'정확히 60명으로는 모자라요.')}/>
 </>
}
function Objection(){
 const [head,count]=useState(0),[amt,size]=useState(0)
 const people=head+10,value=amt+10
 return <>
  <p>이전될 계약자는 100명, 보험금 총액은 100억 원이에요. 이의 절차가 적용되고 계약조항 변경은 없어요.</p>
  <Choose label="이의를 제기한 사람" list={['10명','11명']} at={head} set={count}/>
  <Choose label="이의를 제기한 사람들의 보험금액 합계" list={['10억 원','11억 원']} at={amt} set={size}/>
  <Conditions how="하나라도" result="계약 이전 불가" rows={[['인원 10% 초과',people+'명 · '+people+'%',!!head],['보험금액 10% 초과',value+'억 원 · '+value+'%',!!amt]]}/>
  <Explain title={amt||head?'계약을 이전할 수 없어요':'이 조항으로 막히지 않아요'}
   result={'사람 수로 '+people+'%, 금액으로 '+value+'%예요. '+(head&&amt?'두 기준을 모두 넘었어요. 하나만 넘어도 같은 결과예요.':head?'보험금액이 딱 10%여도 인원 비율이 넘었어요.':amt?'인원이 딱 10%여도 해당 보험금액이 넘었어요.':'10%를 넘은 쪽이 없어요. 인가 등 다른 요건은 여전히 필요해요.')}/>
 </>
}
function Dissolved(){
 const [at,set]=useState(0)
 const list=['2개월 뒤 사고','4개월 뒤 사고','2개월 뒤 이전 결의']
 return <>
  <p>총회 결의로 회사가 해산했어요. 강제관리 명령은 없고, 사고는 보험금 지급사유에 해당해요.</p>
  <Choose label="해산 후의 일" at={at} set={set} list={list}/>
  <Sequence at={at===1?2:1} items={[['해산일','시간을 세기 시작'],['2개월 뒤',at===0?'사고 발생':at===1?'사고 없음':'이전 결의'],['3개월 경과 후',at===1?'4개월째 사고':'3개월 기준 확인']]}/>
  <Explain lead={list[at]} title={['기간 안에 생긴 사고','3개월을 지났어요','이전 결의의 효과를 먼저 봐요'][at]}
   result={['적용 예외가 없다면 지급해야 해요. 보험금 청구서를 나중에 냈다는 이유만으로 사고 발생일이 뒤로 밀리지는 않아요.','해산 후 3개월 안에 지급사유가 발생하지 않아 제158조의 보장 기간을 벗어났어요. 적립액이나 남은 기간의 보험료를 돌려주는 규정도 보세요.','3개월 이내에 이전을 결의하면 제158조를 적용하지 않아요. 나중에 계약을 이전하지 않게 되면 다시 제158조를 봐요.'][at]}/>
 </>
}
function Council(){
 const [at,set]=useState(0),[vote,cast]=useState(0)
 const size=[6,7,8][at],yes=vote+4,meet=size>6,ok=yes*2>size
 return <>
  <p>재적위원 12명 중 4명이 요청해 회장이 회의를 소집했어요. 요청 기준은 3분의 1 이상입니다.</p>
  <Choose label="출석 인원" at={at} set={set} list={['6명 출석','7명 출석','8명 출석']}/>
  <Choose label="찬성 의사를 보인 인원" at={vote} set={cast} list={['4명 찬성','5명 찬성']}/>
  <Conditions how="모두" result="의결 가능" rows={[['재적 인원의 과반 출석',size+'명 출석',meet],['출석 인원의 과반 찬성',yes+'명 찬성',ok]]}/>
  <Explain title={!meet?'회의를 열 수 없어요':!ok?'찬성이 모자라요':'의결할 수 있어요'}
   result={'과반은 정확히 절반보다 많아야 해요. 12명 중 적어도 7명이 출석해야 해요. '+(meet?size+'명이 출석했다면 '+(Math.floor(size/2)+1)+'명 이상이 찬성해야 해요.':'6명만 모였으면 모두 찬성해도 의결할 수 없어요.')}/>
 </>
}
function Appointed(){
 const [years,total]=useState(0),[special,part]=useState(0)
 const all=[10,9,13][years],sub=[3,2][special]
 return <>
   <p>손해보험회사 선임계리사의 업무 경력만 판단해요. 장기보험 등 제외 대상은 일반손해보험 경력에 넣지 않아요.</p>
   <Choose label="전체 계리 경력" list={['10년','9년','13년']} at={years} set={total}/>
   <Choose label="그 안의 일반손해보험 경력" list={['그중 3년','그중 2년']} at={special} set={part}/>
   <Bars unit="년" max={13} values={[['전체 경력',all],['그중 일반',sub],['나머지',all-sub]]}/>
   <Explain title={all>=10&&sub>=3?'경력 기준을 채워요':'경력이 부족해요'}
    result={'일반손해보험 '+sub+'년과 나머지 '+(all-sub)+'년을 합치면 전체 '+all+'년이에요. '+(all<10?'전체가 최소 10년이어야 해요. ':'')+(sub<3?'전체 경력이 길어도 그 안에 일반손해보험 3년 이상이 있어야 해요. ':'')+'10년에 3년을 더해 최소 13년으로 읽으면 틀려요.'}/>
 </>
}
function Outsource(){
 const [last,change]=useState(0),[now,send]=useState(0)
 const prev=[60,80][last],part=[30,40,41][now],line=prev/2
 return <>
  <p>직전 사업연도와 올해의 손해사정 업무량이 각각 100이라고 가정해요.</p>
  <Choose label="직전 사업연도 위탁 비율" at={last} set={change} list={['지난해 60%','지난해 80%']}/>
  <Choose label="올해 전체 중 자회사에 위탁한 비율" at={now} set={send} list={['올해 30%','올해 40%','올해 41%']}/>
  <Bars max={100} unit="%" values={[['직전 위탁',prev],['그 절반',line,blue],['자회사',part,part>line?hot:aqua]]}/>
  <Explain title={part>line?'이사회 보고와 공시 필요':'이 비율로는 보고·공시 대상이 아니에요'}
   result={'직전 '+prev+'%를 2로 나눈 '+line+'%가 비교선이에요. 올해 자회사 위탁 비율 '+part+'%가 '+(part>line?'이 선을 넘어서 선정기준과 결과를 이사회에 보고하고 홈페이지에 공시해요.':part===line?'딱 같아요. 법은 초과할 때를 말해요.':'비교선보다 작아요.')}/>
 </>
}
function Interest(){
 const [family,set]=useState(0),[stake,change]=useState(0)
 const sum=26+(family?0:stake+4)
 return <>
  <p>법인 손해사정업자에게 26%를 출자한 사람의 보험사고예요. 동거인도 출자했어요. 다른 이해관계는 없어요.</p>
  <Choose label="동거인" list={['생계를 같이하는 친족','친족이 아닌 친구']} at={family} set={set}/>
  <Choose label="동거인의 출자 비율" list={['추가 4%','추가 5%']} at={stake} set={change}/>
  <Bars unit="%" max={40} values={[['개인 출자',26],['합산 대상',family?0:4+stake],['판단 비율',sum,sum>30?hot:blue]]}/>
  <Explain title={sum>30?'이해관계가 있어 맡을 수 없어요':'이 출자 기준에는 걸리지 않아요'}
   result={(family?'함께 살아도 친구는 친족이 아니므로 26%만 봐요.':'생계를 같이하는 친족의 출자를 더해 '+sum+'%예요.')+' 30%를 넘을 때 해당해요. 정확히 30%는 제외돼요.'}/>
 </>
}


export const businessLab:LabSet={
 B13:['예비허가를 언제까지 처리할까',Permit,['38-보험업법-33','39-보험업법-4','40-보험업법-4','42-보험업법-3','44-보험업법-5','45-보험업법-2'],'2026.12.23 기준 · 조문 적용 연습'],
 B16:['소액단기 상품의 두 상한',ShortPolicy,['47-보험업법-6','45-보험업법-3'],'2026.12.23 기준 · 조문 적용 연습'],
 B24:['질병사망 특약의 세 조건',Rider,['47-보험업법-8','38-보험업법-5','40-보험업법-8','46-보험업법-1'],'2026.12.23 기준 · 조문 적용 연습'],
 B45:['피해 직원의 요청과 회사의 의무',Staff,['45-보험업법-18','41-보험업법-16','47-보험업법-24','48-보험업법-15','49-보험업법-14'],'2026.12.23 기준 · 조문 적용 연습'],
 B46:['같은 두 번이라도 달라요',Sanction,['49-보험업법-15','38-보험업법-12','40-보험업법-16'],'2026.12.23 기준 · 조문 적용 연습'],
 B54:['열 건 중 한 건이면 괜찮을까',SelfContract,['44-보험업법-21','37-보험업법-22','42-보험업법-14','46-보험업법-15'],'2026.12.23 기준 · 조문 적용 연습'],
 B58:['한 회사 상품의 판매 한도',Quota,['37-보험업법-36','41-보험업법-19'],'2026.12.23 기준 · 조문 적용 연습'],
 B67:['보험을 바꾸는 두 시점',Replacement,['47-보험업법-22','43-보험업법-19','48-보험업법-17'],'2026.12.23 기준 · 조문 적용 연습'],
 B68:['처음 1년과 가입 선물',Presents,['48-보험업법-18','37-보험업법-21','38-보험업법-30','40-보험업법-21','44-보험업법-20','47-보험업법-23','49-보험업법-20'],'2026.12.23 기준 · 조문 적용 연습'],
 B79:['25%를 읽고 15%를 적용하는 이유',Building,['47-보험업법-12'],'2026.12.23 기준 · 조문 적용 연습'],
 B86:['해외 자회사의 빚을 보증하려면',Foreign,['41-보험업법-24'],'2026.12.23 기준 · 조문 적용 연습'],
 B96:['1조 원 또는 지정 종목',Reserve,['48-보험업법-23','45-보험업법-24'],'2026.12.23 기준 · 조문 적용 연습'],
 B98:['무엇으로 나누는지 확인하기',Solvency,['46-보험업법-21','38-보험업법-24','43-보험업법-29','49-보험업법-28'],'2026.12.23 기준 · 조문 적용 연습'],
 B100:['표를 세는 두 방법',Votes,['42-보험업법-35','38-보험업법-17','46-보험업법-30'],'2026.12.23 기준 · 조문 적용 연습'],
 B101:['사람 수와 돈 중 하나만 넘어도',Objection,['39-보험업법-39','37-보험업법-8','49-보험업법-38'],'2026.12.23 기준 · 조문 적용 연습'],
 B106:['해산 뒤 사고 날짜와 결의 날짜',Dissolved,['46-보험업법-32','37-보험업법-39','41-보험업법-30','45-보험업법-33','46-보험업법-31'],'2026.12.23 기준 · 조문 적용 연습'],
 B121:['소집과 의결에서 과반수 세기',Council,['43-보험업법-35','41-보험업법-32','40-보험업법-32','44-보험업법-36'],'2026.12.23 기준 · 조문 적용 연습'],
 B129:['전체 경력 안에서 찾기',Appointed,['38-보험업법-37','41-보험업법-36'],'2026.12.23 기준 · 조문 적용 연습'],
 B134:['자회사 위탁 비율의 기준선',Outsource,['49-보험업법-40'],'2026.12.23 기준 · 조문 적용 연습'],
 B137:['생계를 같이할 때 합칠 출자액',Interest,['46-보험업법-39'],'2026.12.23 기준 · 조문 적용 연습']
}
