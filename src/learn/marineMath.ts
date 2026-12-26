import type {Exercise} from './maths'
import {digits as n} from '../lib/money'
const usd=(v:number)=>n(v)+'달러'
const add=(a:number,b:number)=>usd(a)+' + '+usd(b)+' = '+usd(a+b)
const sub=(a:number,b:number)=>usd(a)+' − '+usd(b)+' = '+usd(a-b)
const pct=(a:number,p:number)=>usd(a)+' × '+n(p)+'% = '+usd(a*p/100)

export const marineMath:Record<string,Exercise>={
 mS6(alt){
  const cost=alt?7600:4000,loading=alt?340:180,premium=alt?60:20,total=cost+loading+premium
  return {name:'적하보험가액',problem:'선적 때와 장소의 상품값은 '+usd(cost)+', 선적비 '+usd(loading)+', 보험 비용 '+usd(premium)+'예요. 상법 제697조의 기본 가액은요?',rows:[
   ['어느 값인가',usd(cost),'배에 짐을 싣는 때와 장소의 값을 써요. 도착지에서 기대하는 이익은 따로 봐요.'],
   ['배에 싣기',add(cost,loading),'선적을 위해 낸 비용을 더해요.'],
   ['보험 붙이기',add(cost+loading,premium),'가격을 따로 정한 약정은 없고 보험 비용도 처음 가격에 들어 있지 않은 예예요.']
  ],answer:total,unit:'달러',check:sub(total,cost)+'. 처음보다 늘어난 값은 선적비와 보험 비용의 합이에요.'}
 },
 mS9(alt){
  const paid=alt?120:80,full=alt?200:100,claim=alt?15000:3000,p=paid*100/full
  return {name:'보험료 비율로 줄이기',problem:'영국 보험법상 고의·무모한 위반이 아니고 보험료만 달라지는 비소비자보험의 비례감액 예예요. 실제 보험료 '+usd(paid)+', 받을 보험료 '+usd(full)+', 원래 보험금 '+usd(claim)+'이면 감액 뒤 보험금은요?',rows:[
   ['비율을 놓는 순서',usd(paid)+' ÷ '+usd(full),'실제 낸 돈을 위에, 제대로 알렸을 때 받을 돈을 아래에 놓아요.'],
   ['달러끼리 나누기',n(paid)+' ÷ '+n(full)+' = '+p+'%','먼저 보험료가 얼마나 부족했는지 봐요.'],
   ['지급할 몫',pct(claim,p),'실제로 낸 보험료의 비율만큼 보상액을 계산해요.']
  ],answer:claim*p/100,unit:'달러',check:pct(claim,100-p)+'. 이만큼을 원래 보험금에서 빼도 돼요.',ratio:p}
 },
 mS16(alt){
  const insured=alt?6400:11000,sound=alt?8000:10000,bad=alt?5600:7500,p=(sound-bad)*100/sound
  return {name:'목적지에서의 감가율',problem:'도착지의 정상품 총가는 '+usd(sound)+', 손상품 총가는 '+usd(bad)+'예요. 손상된 부분의 보험금액이 '+usd(insured)+'이면 공제 전 단독해손액은요?',rows:[
   ['값이 줄어든 폭',sub(sound,bad),'같은 때 같은 곳의 값으로 맞춰요.'],
   ['줄어든 비율',usd(sound-bad)+' ÷ '+usd(sound)+' = '+p+'%','원래 정상이었다면 받을 수 있었던 값을 아래에 써요.'],
   ['보험금액에 적용',pct(insured,p),'두 가격의 차이를 보험금으로 바로 쓰면 보험금액이 반영되지 않아요.']
  ],answer:insured*p/100,unit:'달러',check:pct(insured,100-p)+'. 이 잔여 가치와 손해액의 합은 보험금액이에요.',ratio:p}
 },
 mS17(alt){
  const start=1000,a=alt?12:10,end=alt?800:900,b=alt?5:4,from=start*(100-a)/100,to=end*(100-b)/100
  return {name:'수분을 뺀 무게',problem:'출발은 1,000kg에 수분 '+a+'%, 도착은 '+end+'kg에 수분 '+b+'%예요. 물을 뺀 뒤 실제 줄어든 무게는 몇 kg일까요?',rows:[
   ['처음의 건조 성분','1,000kg × '+(100-a)+'% = '+from+'kg','수분율을 100%에서 빼고 남은 비율을 이용해요.'],
   ['도착한 건조 성분',end+'kg × '+(100-b)+'% = '+to+'kg','여기서는 도착 무게와 도착 수분율을 짝지어요.'],
   ['같은 기준으로 비교',from+'kg − '+to+'kg = '+(from-to)+'kg','바로 비교한 전체의 차이는 수분 변화까지 포함한 값이에요.']
  ],answer:from-to,unit:'kg',check:'줄어든 수분 '+(start-end-from+to)+'kg과 건조 성분의 차이를 합하면 전체 차이 '+(start-end)+'kg이에요.'}
 },
 mS18(alt){
  const base=alt?30000:20000,loss=alt?890:600,bound=base*3/100
  return {name:'WA 3%의 문턱',problem:'보험금액 '+usd(base)+'에 보장되는 일반 단독해손은 '+usd(loss)+'예요. 예외나 별도 공제 없는 구 약관 WA 3%에서 지급액은요?',rows:[
   ['최저 금액',pct(base,3),'보험금액 100 중 3에 해당하는 금액을 찾아요.'],
   ['손해와 비교',usd(loss)+(alt?' < ':' = ')+usd(bound),alt?'기준보다 10달러 작아요.':'기준과 정확히 같아요.'],
   [alt?'기준 미달':'손해 전액',usd(alt?0:loss),'이 문례의 최저비율은 기준에 이르면 손해를 전부 보고 그보다 적으면 지급하지 않아요.']
  ],answer:alt?0:loss,unit:'달러',check:alt?'손해가 10달러 늘어 900달러가 된다면 문턱에 닿아 900달러예요.':'손해가 1달러만 작아져 599달러라면 0달러예요.'}
 },
 mS23(alt){
  const amount=alt?500:100,short=alt?10:2,rate=alt?20:50,cost=100,left=amount-short
  return {name:'사라진 양과 오염된 양',problem:'기름 '+amount+'톤 중 '+short+'톤이 새고, 남은 전량은 오염돼 가치가 '+rate+'% 줄었어요. 두 손해를 모두 보장하고 톤당 100달러이면 공제 전 손해액은요?',rows:[
   ['없어진 몫',short+' × 100달러 = '+usd(short*cost),'사라진 양은 전액 손해예요.'],
   ['남은 양',amount+' − '+short+' = '+left+'톤','없어진 기름은 오염분에 넣을 수 없어요.'],
   ['오염 손해와 합치기',pct(left*100,rate)+' · '+add(short*100,left*rate),'오염된 양에 단가를 곱한 다음 줄어든 비율을 적용해요. 두 종류의 손해액을 더해요.']
  ],answer:short*cost+left*rate,unit:'달러',check:sub(amount*100,left*(100-rate))+'. 전체에서 아직 쓸 수 있는 가치를 빼요.'}
 },
 mS29(alt){
  const repair=alt?6:10,owner=8,overlap=Math.min(repair,owner),extra=repair-overlap
  return {name:'건선거 사용료',problem:'사고 수리 '+repair+'일, 선주의 별도 정비 8일을 같은 날부터 해요. 겹친 사용료를 반씩 부담하고 하루에 1,000달러면 사고 수리 쪽 사용료는요?',rows:[
   ['겹친 날',overlap+'일','같은 날 시작했으니 짧은 쪽만큼 겹쳐요.'],
   ['사고 수리 쪽의 시간',overlap+' ÷ 2 + '+extra+' = '+(overlap/2+extra)+'일분','겹친 날은 반만, 사고 수리만 한 날은 모두 넣어요.'],
   ['일수에 하루 단가 곱하기',(overlap/2+extra)+' × 1,000달러 = '+usd(1000*(overlap/2+extra)),'입거·출거 비용은 따로 넣지 않은 연습이에요.']
  ],answer:1000*(overlap/2+extra),unit:'달러',check:add(1000*(overlap/2+extra),1000*(owner-overlap/2))+'. 양쪽을 합하면 실제 쓴 날의 사용료예요.'}
 },
 mS31(alt){
  const engine=alt?20000:8000,outer=alt?14000:5000,extra=10000,basic=alt?5000:1000,net=Math.max(engine-extra,0)
  return {name:'기관 추가공제와 기본 공제',problem:'추가공제 대상인 기관 손해 '+usd(engine)+', 외판 손해 '+usd(outer)+'가 같은 사고로 생겼어요. 기관 전용 공제 10,000달러, 기본 공제 '+usd(basic)+'이면 지급액은요?',rows:[
   ['기관 전용 공제',alt?sub(engine,extra):'8,000달러 < 10,000달러 → 0달러','손해보다 공제가 커도 남는 공제를 외판 쪽으로 넘기지 않아요.'],
   ['해당 손해 모으기',add(net,outer),'기관의 남은 금액과 외판 손해를 합쳐요.'],
   ['기본 공제 한 번',sub(net+outer,basic),'이 예에서는 한 사고이고 공제 예외는 없어요.']
  ],answer:net+outer-basic,unit:'달러',check:sub(engine+outer,Math.min(extra,engine)+basic)+'. 실제로 뺀 돈만 원래 손해에서 빼요.'}
 },
 mS32(alt){
  const loss=alt?37000:20000,repair=alt?26000:30000,answer=Math.min(loss,repair)
  return {name:'수리하지 않은 배',problem:'1983년 선박 기간약관에서 미수리손상으로 종료 때 시장가치가 '+usd(loss)+' 줄었어요. 합리적 수리비 '+usd(repair)+'이고 가액은 충분해요. 후속 전손과 공제가 없으면요?',rows:[
   ['현재 차이',usd(loss),'종료 시점에서 그 손상 때문에 합리적으로 줄어든 가치를 봐요.'],
   ['수리비와 비교',usd(loss)+(alt?' > ':' < ')+usd(repair),'가치 감소액이더라도 합리적인 수리비를 넘지 못해요.'],
   ['낮은 금액만',usd(answer),alt?'수리비가 더 낮아 이 금액이 상한이 돼요.':'수리비 상한 아래이므로 가치 감소액을 써요.']
  ],answer,unit:'달러',check:sub(Math.max(loss,repair),answer)+'. 두 값에서 더 큰 금액을 고르면 이만큼 초과해요.'}
 },
 mS2(alt){
  const cost=alt?140000:90000,limit=alt?120000:80000
  return {name:'추정전손 비용 비교',problem:'담보된 한 사고의 인정 수리비는 '+usd(cost)+', 수리 후 시장가치는 80,000달러, 보험가액은 120,000달러예요. '+(alt?'1983년 선박 기간약관 제19조':'별도 약정 없는 영국 해상보험법 제60조')+'의 비용 기준을 얼마 넘나요?',rows:[
   ['비교할 쪽',alt?'보험가액':'수리 후 시장가치',alt?'이 기간약관에서는 수리 후 가치로 보험가액을 써요.':'영국법의 기본 비교에서는 수리를 마친 뒤의 가치를 써요.'],
   ['금액 비교',usd(cost)+' > '+usd(limit),'부등호의 열린 쪽이 큰 금액이에요. 같은 금액은 초과가 아니에요.'],
   ['넘어간 폭',sub(cost,limit),'묻는 것은 기준을 넘긴 차이예요. 전손보험금 자체와 구분해요.']
  ],answer:cost-limit,unit:'달러',check:add(limit,cost-limit)+'. 실제 전손 청구에는 담보와 위부 등 다른 요건도 확인하세요.'}
 },
 mS34(alt){
  const ratio=alt?75:50,expense=alt?800:300,residual=alt?400:250,extra=expense-residual
  return {name:'전손과 손해방지비',problem:'1983년 선박 기간약관에서 전손을 인정하고 보험자가 건진 재물도 받아요. 건진 가치 '+usd(residual)+', 인정 비용 '+usd(expense)+', 가입비율 '+ratio+'%일 때 제13.4조에 따라 지급할 방지비는요? 한도는 충분해요.',rows:[
   ['건진 가치까지',usd(residual),'이 사례에서는 우선 건져 낸 가치까지 인정해요.'],
   ['넘어간 비용',sub(expense,residual),'비례로 줄일 대상은 전체 중 이 금액이에요.'],
   ['비례 후 더하기',pct(extra,ratio)+' · '+add(residual,extra*ratio/100),'초과 부분의 보험자 몫만 얹어요.']
  ],answer:residual+extra*ratio/100,unit:'달러',check:sub(expense,extra*(100-ratio)/100)+'. 초과 비용 중 가입하지 않은 몫만 빼도 같아요.'}
 },
 mS35(alt){
  const mine=alt?35000:10000,theirs=alt?100000:20000,fault=alt?60:40,give=theirs*fault/100,get=mine*(100-fault)/100
  return {name:'충돌 후 한쪽이 낼 차액',problem:'가 선박 손해 '+usd(mine)+', 나 선박 손해 '+usd(theirs)+', 가 선박 과실 '+fault+'%예요. 나머지 과실은 나 선박에 있어요. 두 배끼리만 상계하면 가 선박이 얼마를 낼까요?',rows:[
   ['가에서 나로',pct(theirs,fault),'가의 과실을 상대인 나 선박의 손해에 곱해요.'],
   ['나에서 가로',pct(mine,100-fault),'반대로 나의 과실을 가 선박의 손해에 곱해요.'],
   ['주고받을 차액',sub(give,get),'여기서는 가에서 나로 갈 금액이 크므로 가 선박이 차액을 내요.']
  ],answer:give-get,unit:'달러',check:add(give-get,get)+'. 보험에서 교차책임을 쓰는 경우는 상계 전 양쪽 금액을 기억해 두세요.'}
 },
 mS38(alt){
  const harm=alt?800000:2400000,limit=alt?500000:1600000,extra=alt?300000:200000,quote=harm*3/4,ceiling=limit*3/4,over=quote-ceiling
  return {name:'초과충돌책임',problem:'보장 배상액 '+usd(harm)+', 선박 보험가액 '+usd(limit)+'에 4분의 3 충돌조항을 적용해요. 초과 책임만 별도 '+usd(extra)+'까지 보장하면 추가 보험의 지급액은요?',rows:[
   ['배상액의 4분의 3',pct(harm,75),'담보하는 배상 종류와 과실을 이미 반영한 값에서 계산해요.'],
   ['기본 한도 넘은 부분',pct(limit,75)+' · '+sub(quote,ceiling),'보험가액에서도 4분의 3을 구해 앞의 결과와 비교해요. 기본 공제는 이 차이에 섞지 않아요.'],
   ['추가 한도까지',usd(Math.min(extra,over)),alt?'초과액 전부가 별도 한도 안이에요.':'별도 한도보다 초과액이 커서 한도까지만 계산해요.']
  ],answer:Math.min(extra,over),unit:'달러',check:sub(over,Math.min(extra,over))+'. 추가 보장 뒤에도 남은 초과 책임이에요.'}
 },
 mS39(alt){
  const a=alt?90000:140000,b=alt?30000:280000,fee=alt?8000:4200,units=alt?4:3,defend=alt?1:2,answer=fee/units*defend
  return {name:'청구비와 방어비',problem:'나의 청구 '+usd(a)+', 상대의 청구 '+usd(b)+'예요. 원인조사 공통비 '+usd(fee)+'를 이 청구액 비율로 나눌 때 방어비에 넣을 몫은요?',rows:[
   ['살펴볼 방향',usd(b),'상대가 내게 요구하는 돈을 줄이는 것이 방어예요.'],
   ['두 비율 단순화',usd(a)+' 대 '+usd(b)+' → '+(units-defend)+' 대 '+defend,'두 금액을 한쪽의 작은 값으로 나눠요. 전체는 '+units+'몫이에요.'],
   ['방어 쪽 모으기',usd(fee)+' ÷ '+units+' × '+defend+' = '+usd(answer),'공통비 한 몫에 상대 청구가 차지하는 몫을 곱해요.']
  ],answer,unit:'달러',check:add(fee-answer,answer)+'. 청구비와 방어비를 합쳐요.'}
 },
 mS40(alt){
  const principal=alt?500000:250000,start=alt?36:80,finish=alt?52:100,perDay=principal/10000,days=finish-start
  return {name:'회수 이자의 날짜',problem:'사고 후 '+start+'일째 보험자가 '+usd(principal)+'를 지급하고 '+finish+'일째 전액 회수했어요. 연 3.65%, 1년 365일 단리에서 보험자 몫 이자는요?',rows:[
   ['돈을 부담한 일수',finish+' − '+start+' = '+days+'일','사고일이 아니라 보험금을 지급한 시점을 찾아요.'],
   ['하루 이자',usd(principal)+' × 3.65% ÷ 365 = '+usd(perDay),'연 이율로 1년치를 구하고 하루치로 나눠요.'],
   ['부담기간만',usd(perDay)+' × '+days+' = '+usd(perDay*days),'보험자가 원금을 부담한 기간만큼 하루치 이자를 모아요.']
  ],answer:perDay*days,unit:'달러',check:usd(perDay*days)+' ÷ '+days+' × 365 = '+usd(principal*365/10000)+'. 1년치와 맞춰요.'}
 },
 mS41(alt){
  const first=alt?360000:1000000,end=alt?420000:1400000,limit=first*125/100
  return {name:'잠정가액의 125%',problem:'기출 선박건조보험의 잠정가액은 '+usd(first)+', 최종 보험가액은 '+usd(end)+'예요. 100% 인수, 특약 변경 없음. 한 사고의 125% 제한을 반영한 최대 금액은요?',rows:[
   ['100%의 기준',usd(first),'잠정가액이 기준이에요.'],
   ['한도 확인',add(first,first/4),'125%는 원래 값에 원래 값의 4분의 1을 더한 것이에요.'],
   ['작은 쪽까지',usd(Math.min(end,limit)),alt?'한도가 더 높아도 실제 가입한 금액까지만 봐요.':'최종 보험가액이 상한을 넘어요.']
  ],answer:Math.min(end,limit),unit:'달러',check:pct(first,125)+'. 이 상한과 최종 보험가액을 비교하세요.'}
 },
 mS42(alt){
  const sail=2,repair=alt?18:15,wait=10,perDay=alt?16000:20000,days=sail+repair-wait
  return {name:'불가동 일수',problem:'손상수리에 필요한 회항 2일과 수리 '+repair+'일, 보상하지 않는 기간 10일이에요. 일당 '+usd(perDay)+'이고 다른 정비로 변동이 없다면 불가동손실은요?',rows:[
   ['일을 못 한 기간',sail+' + '+repair+' = '+(sail+repair)+'일','이동 기간도 수리를 위해 필요했고 인정한다는 조건이에요.'],
   ['보상에서 빠지는 기간',(sail+repair)+' − 10 = '+days+'일','면책기간 10일을 한 번 빼요.'],
   ['인정되는 손실',days+' × '+usd(perDay)+' = '+usd(days*perDay),'일할 수 없었던 날 중 보상하는 날에만 하루 금액을 곱해요.']
  ],answer:days*perDay,unit:'달러',check:sub((sail+repair)*perDay,wait*perDay)+'. 전체 금액에서 열흘치만 빼도 돼요.'}
 },
 mS43(alt){
  const remain=alt?5200:7000,restored=alt?2800:3000,rate=alt?20:10,due=(remain+restored)*rate/100
  return {name:'공동해손 정산',problem:'남은 화물 가치 '+usd(remain)+', 아직 반영하지 않은 인정 희생액 '+usd(restored)+', 분담률 '+rate+'%예요. 다른 조정이 없을 때 화주가 받는 순액은요?',rows:[
   ['분담할 기준',add(remain,restored),'희생해 보전받을 금액도 분담에 참여해요.'],
   ['내가 낼 돈',pct(remain+restored,rate),'분담가액에 주어진 비율을 곱해요.'],
   ['실제로 받을 차이',sub(restored,due),'받기로 한 희생 보전액에서 위 분담금을 빼요.']
  ],answer:restored-due,unit:'달러',check:add(restored-due,due)+'. 순수하게 받을 돈에 내 몫을 더하면 처음 인정받은 금액이에요.'}
 },
 mS3(alt){
  const pieces=alt?3:2,kg=1000,limit=Math.max(pieces*666.67,kg*2),damage=alt?1900:2200
  return {name:'해상운송인의 한도',problem:'상법 제797조의 일반 기준이에요. 인정 포장 '+pieces+'개, 총중량 1,000kg, 전부 손상된 화물의 손해 '+n(damage)+' SDR이에요. 신고나 예외 없이 얼마까지 배상할까요?',rows:[
   ['포장과 무게를 각각',pieces+' × 666.67 = '+n(pieces*666.67)+' SDR · 1,000 × 2 = 2,000 SDR','계산 단위는 특별인출권이에요. 포장마다 666.67, 킬로그램마다 2를 적용해요.'],
   ['더 큰 한도',n(limit)+' SDR','두 기준 중 큰 쪽을 택해요. 소수점 아래도 살펴야 해요.'],
   ['인정 손해와 비교',n(Math.min(damage,limit))+' SDR',alt?'손해가 한도보다 작아 손해액까지만 봐요.':'손해가 한도보다 커서 한도까지만 봐요.']
  ],answer:Math.min(damage,limit),unit:'SDR',check:alt?'세 포장의 기준이 중량보다 0.01 SDR 커도 손해액이 1,900 SDR이어서 배상액은 같아요.':'손해 2,200 SDR 중 200 SDR은 한도를 넘어요.'}
 },
 mS56(alt){
  const kg=alt?250:100,limit=alt?15:26
  return {name:'항공화물 kg당 한도',problem:(alt?'계약상 출발·도착·중간 착륙지가 모두 대한민국에 있어 상법 제915조 국내 기준을 써요.':'2026년 운송으로 몬트리올협약을 적용해요.')+' '+kg+'kg 화물 전부가 손상되고 특별신고와 추가 약정은 없어요. 한도는 몇 SDR일까요?',rows:[
   ['적용 기준',alt?'상법 국내 구간':'조정 후 협약',alt?'국내 구간 조건을 모두 만족해요.':'2024년 12월 28일 이후의 협약 기준을 찾아요.'],
   ['1kg의 값',limit+' SDR','SDR은 특별인출권이라는 계산 단위예요.'],
   ['해당 무게에 적용',kg+' × '+limit+' = '+n(kg*limit)+' SDR','보상 한도를 묻는 문제예요. 실제 인정 손해보다 많이 받을 수 있다는 뜻은 아니에요.']
  ],answer:kg*limit,unit:'SDR',check:n(kg*limit)+' ÷ '+kg+' = '+limit+'. 적용한 1kg당 값으로 돌아와요.'}
 }
}
