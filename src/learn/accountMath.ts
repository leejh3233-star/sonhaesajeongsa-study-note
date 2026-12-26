import type {Exercise} from './maths'
import {won as w,digits as n} from '../lib/money'

// 과목 목차 순서대로 제시한다. 금액은 원 단위로 계산하고 표시만 묶어 읽는다.
const minus=(a:number,b:number)=>w(a)+' − '+w(b)+' = '+w(a-b)
const plus=(a:number,b:number)=>w(a)+' + '+w(b)+' = '+w(a+b)
const pct=(a:number,p:number)=>w(a)+' × '+p+'% = '+w(a*p/100)
const times=(a:number,count:number)=>w(a)+' × '+n(count)+' = '+w(a*count)
const each=(a:number,count:number)=>w(a)+' ÷ '+n(count)+' = '+w(a/count)
export const accountMath:Record<string,Exercise>={
 mK2(alt){
  const cash=alt?350000:480000,debt=alt?150000:200000,more=alt?30000:90000,answer=cash-debt
  return {name:'자산에서 자본 찾기',problem:'가진 것은 현금 '+w(cash)+', 빚은 '+w(debt)+'입니다. 은행에서 '+w(more)+'을 더 빌린 직후 자본은 얼마일까요?',rows:[
   ['가진 돈',plus(cash,more),'빌려 온 돈도 통장에 들어와요.'],
   ['갚을 돈',plus(debt,more),'그만큼 빚도 늘어요.'],
   ['주인 몫',minus(cash+more,debt+more),'자산에서 부채를 빼면 자본만 남아요.']
  ],answer,unit:'원',check:minus(cash,debt)+'. 빌리기 전과 같아요.'}
 },
 mK13(alt){
  const old=alt?30000:10000,sale=alt?40000:16000,now=alt?36000:18000,answer=Math.abs(sale-now)
  return {name:'같은 상품 다시 사기',problem:'상품 하나를 '+w(old)+'에 사서 '+w(sale)+'에 팔았어요. 같은 상품을 지금 사려면 '+w(now)+'이 필요해요. 다시 산 뒤 '+(alt?'남는 돈':'부족한 돈')+'은 얼마일까요?',rows:[
   ['처음 값과 비교',minus(sale,old),'처음에 낸 돈만 되찾으려면 이만큼 남아요.'],
   ['지금 필요한 돈',w(now),'같은 영업 능력을 유지하려면 지금 다시 살 값을 확보해야 해요.'],
   [alt?'여유분':'모자란 돈',alt?minus(sale,now):minus(now,sale),alt?'받은 돈에서 새로 쓸 돈을 빼요.':'사려는 금액이 더 커요. 부족한 만큼 손실로 봐요.']
  ],answer,unit:'원',check:plus(Math.min(sale,now),answer)+'. 작은 쪽에 차액을 더해 보세요.'}
 },
 mK14(alt){
  const fee=alt?360000:120000,start=alt?4:10,months=13-start,used=fee/12*months
  return {name:'선급비용과 월수',problem:start+'월 1일에 12개월 보험료 '+w(fee)+'을 냈어요. 매달 같은 금액을 쓰면 12월 말 '+(alt?'선급비용 잔액':'올해 보험료 비용')+'은 얼마일까요?',rows:[
   ['한 달 몫',each(fee,12),'한 해 보험료를 열두 칸으로 나눠요.'],
   ['올해 사용한 달',start+'월부터 12월까지 '+months+'개월','시작한 달도 넣어 세요. 내년에 쓸 기간은 '+(12-months)+'개월이에요.'],
   [alt?'내년으로 넘길 돈':'올해 쓴 돈',times(fee/12,alt?12-months:months),alt?'아직 안 쓴 달의 몫을 자산에 남겨요.':'이미 보장을 받은 달의 몫만 비용이에요.']
  ],answer:alt?fee-used:used,unit:'원',check:plus(used,fee-used)+'. 사용분과 남은 몫은 처음 낸 돈과 같아요.'}
 },
 mK8(alt){
  const shares=alt?60:100,par=500,price=alt?1200:800,answer=shares*(price-par)
  return {name:'주식발행초과금',problem:'액면 '+w(par)+'인 보통주 '+shares+'주를 한 주에 '+w(price)+'씩 현금으로 발행했어요. 발행비용이 없을 때 주식발행초과금은요?',rows:[
   ['받은 돈',times(price,shares),'주주가 실제로 낸 돈이에요.'],
   ['자본금',times(par,shares),'한 주의 액면금액에 발행 수를 곱해요.'],
   ['액면을 넘긴 몫',minus(price*shares,par*shares),'받은 돈에서 자본금을 뺀 차액도 자본에 넣어요.']
  ],answer,unit:'원',check:times(price-par,shares)+'. 한 주의 차이부터 구해도 같아요.'}
 },
 mK16(alt){
  const own=alt?900:1600,buy=50,sell=alt?20:15,price=alt?800:2100,answer=(buy-sell)*own
  return {name:'남은 자기주식',problem:'자기주식 '+buy+'주를 한 주에 '+w(own)+'씩 샀어요. 이 중 '+sell+'주를 한 주에 '+w(price)+'씩 다시 팔았어요. 아직 가진 자기주식의 취득원가는요?',rows:[
   ['살 때 낸 돈',times(own,buy),'한 번에 같은 값으로 샀어요. 수수료는 없어요.'],
   ['판 주식의 장부금액',times(own,sell),'팔 때 받은 값은 처분 차이를 구할 때 사용해요. 여기서는 처음 산 값을 써요.'],
   ['남은 주식',minus(own*buy,own*sell),'아직 가진 주식의 취득원가만큼 자본에서 빼 두어요.']
  ],answer,unit:'원',check:times(own,buy-sell)+'. 남은 수부터 세어도 돼요.'}
 },
 mK17(alt){
  const issued=alt?3000:1000,retained=alt?150:90,dividend=alt?60:150,answer=(issued-retained)*dividend
  return {name:'배당받는 주식 수',problem:'발행 보통주 '+n(issued)+'주 중 회사가 '+retained+'주를 보유해요. 나머지는 모두 한 주에 '+w(dividend)+'씩 현금배당을 받는다면 배당총액은요?',rows:[
   ['발행 수',n(issued)+'주','회사 밖과 안에 있는 주식을 모두 센 수예요.'],
   ['밖에 있는 수',n(issued)+' − '+retained+' = '+n(issued-retained)+'주','회사가 가진 자기주식은 배당에서 빼요.'],
   ['현금배당 총액',times(dividend,issued-retained),'배당은 주주에게 돌려주는 몫이에요. 회사의 영업비용에는 넣지 않아요.']
  ],answer,unit:'원',check:plus(answer,dividend*retained)+'. 자기주식 몫까지 넣으면 발행 수 전부의 금액이에요.'}
 },
 mK18(alt){
  const start=alt?520000:400000,end=alt?870000:700000,capital=alt?140000:100000,div=alt?70000:30000,other=alt?20000:0
  const rise=end-start,answer=rise-capital+div-other
  return {name:'자본 변동으로 이익 찾기',problem:'자본이 '+w(start)+'에서 '+w(end)+'으로 늘었어요. 주주 출자 '+w(capital)+', 배당 '+w(div)+', 기타포괄이익 '+w(other)+' 외의 변화는 모두 당기순이익이에요. 얼마일까요?',rows:[
   ['자본의 순증가',minus(end,start),'마지막 금액에서 처음 금액을 빼요.'],
   ['주주 거래 걷어 내기',minus(rise,capital)+' · '+plus(rise-capital,div),'주주가 넣은 돈은 빼고 꺼내 간 돈은 더해요. 이렇게 구한 값은 총포괄이익이에요.'],
   ['순이익만 남기기',minus(rise-capital+div,other),'순이익 밖에 따로 적은 기타포괄이익을 빼요.']
  ],answer,unit:'원',check:w(start)+' + '+w(answer)+' + '+w(other)+' + '+w(capital)+' − '+w(div)+' = '+w(end)}
 },
 mK19(alt){
  const initial=alt?400:1000,add=alt?200:600,m=alt?10:7,extra=add*(13-m)/12,eps=alt?300:650,income=(initial+extra)*eps
  return {name:'기본주당이익',problem:'연초 유통 보통주가 '+n(initial)+'주이고 '+m+'월 1일에 시가로 '+add+'주를 더 발행했어요. 보통주 몫 순이익이 '+w(income)+'이면 기본주당이익은요? 월수로 계산해요.',rows:[
   ['새 주식의 기간',n(add)+' × '+(13-m)+' ÷ 12 = '+extra+'주','연말까지 있었던 달만큼 반영해요. 다른 주식 수 변동은 없어요.'],
   ['가중평균 주식 수',n(initial)+' + '+extra+' = '+n(initial+extra)+'주','처음부터 있던 주식에 기간을 조정한 수를 더해요.'],
   ['한 주에 돌아갈 몫',each(income,initial+extra),'보통주가 받을 몫을 평균 주식 수로 나눠요.']
  ],answer:eps,unit:'원',check:times(eps,initial+extra)+'. 모아 보면 보통주 몫 순이익이에요.'}
 },
 mK5(alt){
  const paid=alt?240000:120000,count=alt?6:12,done=alt?4:3,earned=paid/count*done
  return {name:'미리 받은 돈과 수익',problem:'매회 같은 수업 '+count+'회의 대금 '+w(paid)+'을 미리 받고 '+done+'회를 마쳤어요. 수업한 만큼 수익을 잡으면 '+(alt?'남은 계약부채':'지금까지 수익')+'는 얼마일까요?',rows:[
   ['한 번 몫',each(paid,count),'약속한 수업 횟수로 받은 돈을 나눠요.'],
   ['마친 수업',times(paid/count,done),'이미 해 준 수업의 대가가 수익이에요.'],
   [alt?'남은 약속':'이번에 잡을 수익',alt?minus(paid,earned):w(earned),'앞으로 할 수업의 몫은 계약부채로 남겨요.']
  ],answer:alt?paid-earned:earned,unit:'원',check:plus(earned,paid-earned)+'. 이미 해 준 몫과 남은 몫을 더해요.'}
 },
 mK20(alt){
  const a=alt?60000:30000,b=alt?40000:90000,total=alt?80000:96000,p=a*100/(a+b)
  return {name:'묶음 가격 배분',problem:'따로 팔면 책 '+w(a)+', 수업 '+w(b)+'이에요. 두 약속이 구별되고 묶음 가격 '+w(total)+'을 따로 팔 때의 비율로 나눈다면 책에 얼마를 배분할까요?',rows:[
   ['제값 합계',plus(a,b),'할인 전의 개별 판매가격을 합쳐요.'],
   ['책의 비중',w(a)+' ÷ '+w(a+b)+' = '+p+'%','책이 원래 합계에서 차지하는 비율이에요.'],
   ['계약 금액을 나누기',pct(total,p),'이 예에서는 할인액도 그 비율에 따라 나뉘어요.']
  ],answer:total*p/100,unit:'원',check:plus(total*p/100,total*(100-p)/100)+'. 책과 수업의 배분액을 더하면 묶음 가격이에요.'}
 },
 mK21(alt){
  const total=alt?900000:600000,returns=alt?100000:20000,p=alt?5:10,net=total-returns,answer=net*p/100
  return {name:'대리인의 순수수료',problem:'남의 상품 판매를 주선했어요. 고객이 '+w(total)+'을 냈고 '+w(returns)+'을 환불했어요. 남은 금액의 '+p+'%가 대리인의 확정 수수료라면 대리인의 수익은요?',rows:[
   ['환불분 빼기',minus(total,returns),'취소한 거래에는 수수료가 없다고 했어요.'],
   ['한 몫',each(net,100),'정산 기준액을 100으로 나눈 값이 1%예요.'],
   ['내가 벌어들인 돈',times(net/100,p),'상품을 넘기기 전에 통제하지 않고 주선만 한 대리인은 받을 수수료를 수익으로 잡아요.']
  ],answer,unit:'원',check:plus(answer,net-answer)+'. 수수료와 주인에게 보낼 돈을 더해요.'}
 },
 mK22(alt){
  const contract=alt?15000000:10000000,before=alt?60:30,after=alt?85:70,answer=contract*(after-before)/100
  return {name:'진행률과 당기수익',problem:'기간에 걸쳐 수익을 인식하는 공사예요. 계약금액 '+w(contract)+'이 그대로이고 진행률은 작년 말 '+before+'%, 올해 말 '+after+'%예요. 올해에만 잡는 수익은요?',rows:[
   ['올해 말까지 누계',pct(contract,after),'착공한 해부터 오늘까지 모두 합한 금액이에요.'],
   ['이미 잡은 수익',pct(contract,before),'작년 말까지 인식한 수익을 다시 넣으면 중복돼요.'],
   ['올해 새로 벌어들인 몫',minus(contract*after/100,contract*before/100),'누적한 금액에서 이전까지 기록한 금액을 빼요.']
  ],answer,unit:'원',check:pct(contract,after-before)+'. 늘어난 진행률만 써도 같아요.'}
 },
 mK9(alt){
  const open=alt?4000:6000,bought=alt?14000:19500,last=alt?3500:5500,loss=500,profit=alt?3000:5000,end=last-(alt?0:loss)
  return {name:'재고 평가 전과 후',problem:'기초 재고 '+w(open)+', 순매입 '+w(bought)+', 기말 재고 '+w(last)+'은 평가'+(alt?' 후':' 전')+' 금액이에요. 평가손실 500원을 매출원가에 넣어요. 매출총이익이 '+w(profit)+'이면 매출액은요?',rows:[
   ['평가 후의 잔액',alt?w(last)+' 그대로':minus(last,loss),alt?'이미 깎은 뒤라서 손실을 또 빼면 안 돼요.':'아직 깎기 전이므로 기말 재고를 한 번 낮춰요.'],
   ['매출원가',plus(open,bought)+' · '+minus(open+bought,end),'팔 수 있었던 금액에서 최종 재고를 빼면 손실까지 한 번 반영돼요.'],
   ['판매한 가격',plus(open+bought-end,profit),'매출액에서 매출원가를 빼면 매출총이익이니 거꾸로 더해요.']
  ],answer:open+bought-end+profit,unit:'원',check:minus(open+bought-end+profit,open+bought-end)+'. 처음에 준 매출총이익이 나오면 돼요.'}
 },
 mK23(alt){
  const early=1000,late=alt?2000:1400,a=10,b=10,sold=12,cost=alt?(early+late)/2:late,answer=(a+b-sold)*cost
  return {name:'남은 상품의 원가',problem:'같은 상품을 먼저 10개를 개당 '+w(early)+'에, 다음 10개를 개당 '+w(late)+'에 샀어요. 그 뒤 12개를 팔았다면 '+(alt?'총평균법':'선입선출법')+'의 기말 재고는요?',rows:[
   ['남은 개수','10 + 10 − 12 = 8개','사라지거나 값이 내려간 상품은 없어요.'],
   ['하나에 붙일 값',alt?each(a*early+b*late,20):w(late),alt?'두 번 산 금액을 모두 더해서 전체 수량으로 나눠요.':'처음 산 10개가 먼저 팔렸고 뒤에서 2개를 더 꺼냈어요. 뒤의 가격만 남아요.'],
   ['여덟 개 원가',times(cost,8),'남은 개수에 남은 한 개의 원가를 곱해요.']
  ],answer,unit:'원',check:plus(a*early+b*late-answer,answer)+'. 팔린 상품 원가와 남은 원가의 합이에요.'}
 },
 mK24(alt){
  const count=alt?18:9,list=alt?20:12,cost=alt?3000:5000,sale=alt?3300:4900,expense=alt?500:400,fall=cost-sale+expense
  return {name:'감모와 평가손실',problem:'장부에 '+list+'개, 실제로 '+count+'개가 있어요. 한 개 원가 '+w(cost)+', 예상 판매가 '+w(sale)+', 판매에 꼭 드는 돈 '+w(expense)+'이에요. 남은 물건의 평가손실만 구하면요?',rows:[
   ['없는 물건 분리',times(cost,list-count),'사라진 수량의 원가는 감모손실이에요. 남은 물건의 평가에 다시 넣지 않아요.'],
   ['팔고 손에 쥘 금액',minus(sale,expense),'더 완성할 일은 없어요. 예상 판매가에서 판매비용을 뺀 순실현가능가치예요.'],
   ['한 개당 하락분을 모으기',minus(cost,sale-expense)+' · '+times(fall,count),'남아 있는 수량에만 하락분을 곱해요.']
  ],answer:fall*count,unit:'원',check:plus((sale-expense)*count,fall*count)+'. 평가 후 재고에 평가손실을 더하면 남은 재고의 원가예요.'}
 },
 mK25(alt){
  const tag=alt?900000:800000,cost=alt?540000:600000,sold=alt?580000:500000,p=cost*100/tag,answer=(tag-sold)*p/100
  return {name:'소매재고법',problem:'판매 가능한 상품의 원가가 '+w(cost)+', 표시 판매가 합계가 '+w(tag)+'이에요. 이 가격으로 '+w(sold)+'어치 팔았어요. 가격 변동이나 분실이 없을 때 평균 원가율로 추정한 기말 원가는요?',rows:[
   ['판매가 기준 잔액',minus(tag,sold),'같은 기준인 판매가끼리만 빼요.'],
   ['원가가 차지하는 비율',w(cost)+' ÷ '+w(tag)+' = '+p+'%','가격표에 적힌 돈 중 사 온 값이 어느 정도인지 봐요.'],
   ['남은 물건의 원가',pct(tag-sold,p),'판매가에 원가율을 한 번만 적용해요.']
  ],answer,unit:'원',check:plus(answer,sold*p/100)+'. 남은 원가에 팔린 원가를 더해요.'}
 },
 mK15(alt){
  const old=alt?38000:16000,fake=alt?41000:24000,profit=alt?82000:56000,diff=fake-old
  return {name:'재고 오류와 이익',problem:'지난해 말 원가 '+w(old)+'인 재고를 '+w(fake)+'으로 잘못 적었어요. 그대로 올해로 옮겼고 올해 말 재고는 정확해요. 올해 기록한 매출총이익이 '+w(profit)+'이면 바른 금액은요?',rows:[
   ['지난해 과대 기록',minus(fake,old),'지난해 기말이 올해 기초가 돼요.'],
   ['올해 원가의 방향','기초 재고 '+w(diff)+' 증가 → 매출원가 '+w(diff)+' 증가','다른 값이 같으면 시작 금액을 부풀린 만큼 원가도 올라가요.'],
   ['이익 원상복구',plus(profit,diff),'올해 이익이 그만큼 작게 적혔으니 다시 더해요.']
  ],answer:profit+diff,unit:'원',check:minus(profit+diff,diff)+'. 잘못 커진 원가를 다시 적용하면 기록한 이익이 나와요.'}
 },
 mK26(alt){
  const price=alt?5800000:3000000,discount=alt?300000:100000,install=alt?220000:140000,training=alt?100000:60000
  return {name:'기계 취득원가',problem:'기계 가격 '+w(price)+'에서 '+w(discount)+'을 깎았어요. 사용에 꼭 필요한 설치비 '+w(install)+'과 직원 교육비 '+w(training)+'이 들었어요. 기계의 취득원가는요?',rows:[
   ['거래 할인 반영',minus(price,discount),'깎아 준 금액은 처음부터 지급할 필요가 없어요.'],
   ['직접 드는 지출',w(install)+' 포함 · '+w(training)+' 제외','설치비는 기계를 쓸 수 있게 해요. 교육비는 직원의 숙련을 위한 지출로 따로 처리해요.'],
   ['기계에 붙는 원가',plus(price-discount,install),'할인받은 값을 출발점으로 설치비만 더해요.']
  ],answer:price-discount+install,unit:'원',check:plus(price-discount+install,training)+'. 거래 때 쓴 돈과 기계의 원가가 왜 다른지 확인하세요.'}
 },
 mK27(alt){
  const carry=alt?1400000:530000,fair=alt?1500000:480000,cash=alt?200000:130000
  return {name:'자산 교환과 현금',problem:'장부금액 '+w(carry)+', 공정가치 '+w(fair)+'인 기계를 내주고 현금 '+w(cash)+'을 '+(alt?'받았어요.':'더 냈어요.')+' 상업적 실질이 있고 내준 기계의 공정가치가 더 명확하면 받은 기계의 원가는요?',rows:[
   ['출발점',w(fair),'이 예에서는 지금 주고받은 가치를 측정해요. 장부금액은 처분손익을 계산할 때 써요.'],
   ['현금 방향',w(cash)+(alt?' 받음':' 지급'),alt?'내준 가치 일부를 현금으로 돌려받으니 새 기계 몫은 작아져요.':'현금까지 얹어 줬으니 새 기계 몫이 더 커져요.'],
   ['새 기계 값',alt?minus(fair,cash):plus(fair,cash),'준 것과 받은 것의 가치 합계가 맞아야 해요.']
  ],answer:fair+(alt?-cash:cash),unit:'원',check:alt?plus(fair-cash,cash):minus(fair+cash,cash)}
 },
 mK28(alt){
  const value=alt?510000:320000,cap=alt?660000:400000,recover=alt?610000:480000,top=Math.min(cap,recover)
  return {name:'손상차손 환입 한도',problem:'원가모형 기계의 장부금액은 '+w(value)+', 회수가능액은 '+w(recover)+'이에요. 손상이 없었다면 지금 장부금액은 '+w(cap)+'이에요. 환입 요건을 충족하면 얼마를 되돌릴까요?',rows:[
   ['회수 가능한 최대값',w(recover),'먼저 이 기계로 회수할 수 있는 값까지 생각해요.'],
   ['손상 전 경로와 비교',w(cap)+(cap<recover?' < ':' > ')+w(recover),'손상이 없어도 정상적인 감가상각은 했을 거예요. 두 금액 중 작은 금액이 새 장부금액이에요.'],
   ['올릴 수 있는 만큼',minus(top,value),'새 장부금액과 현재 장부금액의 차이만 되돌려요.']
  ],answer:top-value,unit:'원',check:plus(value,top-value)+'. 두 상한을 모두 넘지 않는지 보세요.'}
 },
 mK29(alt){
  const from=alt?540000:900000,to=alt?460000:700000,reserve=alt?120000:60000,fall=from-to,hit=Math.min(reserve,fall)
  return {name:'재평가 감소분',problem:'토지의 장부금액이 재평가로 '+w(from)+'에서 '+w(to)+'으로 내려갔어요. 같은 토지의 재평가잉여금이 '+w(reserve)+' 남았어요. 세금은 무시할 때 당기손실은요?',rows:[
   ['전체 하락',minus(from,to),'먼저 이번에 줄어드는 자산의 크기를 봐요.'],
   ['잉여금이 받아 내는 몫',w(hit),'같은 토지의 잉여금과 하락액 중 작은 만큼 기타포괄손익으로 반영해요.'],
   ['남은 손실',minus(fall,hit),'기존 잉여금으로 담지 못한 하락액만 당기손실로 넣어요.']
  ],answer:fall-hit,unit:'원',check:plus(hit,fall-hit)+'. 당기손실이 0원이라도 토지 가치는 줄었어요.'}
 },
 mK30(alt){
  const start=alt?30000000:12000000,end=alt?29700000:12800000,rent=alt?1400000:600000,change=end-start
  return {name:'임대수익과 공정가치',problem:'공정가치모형 투자부동산의 기초 금액은 '+w(start)+', 기말 공정가치는 '+w(end)+'이에요. 임대수익 '+w(rent)+' 외 다른 수익·비용, 취득·처분은 없어요. 세전이익은요?',rows:[
   ['평가 변동',alt?minus(start,end)+' 하락':minus(end,start)+' 상승','이 모형에서는 가격 변동을 당기손익에 반영하고 감가상각은 따로 하지 않아요.'],
   ['임대수익',w(rent),'건물을 빌려주어 번 돈을 따로 모아요.'],
   ['두 효과 합치기',alt?minus(rent,-change):plus(rent,change),alt?'임대수익에서 평가손실을 빼요.':'임대수익과 평가이익을 더해요.']
  ],answer:rent+change,unit:'원',check:plus(start,rent+change)+' · '+plus(end,rent)+'. 양쪽 합이 같아요.'}
 },
 mK3(alt){
  const assets=alt?8000000:12000000,debts=alt?2400000:4000000,paid=alt?7300000:9500000,net=assets-debts
  return {name:'사업결합과 영업권',problem:'사업 전체를 현금 '+w(paid)+'에 처음 인수했어요. 식별할 수 있는 자산의 공정가치가 '+w(assets)+', 인수한 부채가 '+w(debts)+'이에요. 세금 등 다른 조정이 없을 때 영업권은요?',rows:[
   ['자산부터',w(assets),'따로 이름 붙여 확인한 자원부터 모아요.'],
   ['부채를 뺀 순자산',minus(assets,debts),'넘겨받은 빚도 내가 갚아야 해요.'],
   ['더 준 돈',minus(paid,net),'지분 전부를 한 번에 취득한 이 사례에서 식별한 순자산을 초과하는 대가가 영업권이에요.']
  ],answer:paid-net,unit:'원',check:plus(net,paid-net)+'. 순자산과 영업권의 합계가 인수대금이에요.'}
 },
 mK31(alt){
  const study=alt?40000:90000,pre=alt?50000:30000,post=alt?250000:210000,years=alt?5:3
  return {name:'개발비의 상각',problem:'연구에 '+w(study)+', 개발비 인식 요건 충족 전 '+w(pre)+', 충족 후 완성까지 직접 '+w(post)+'을 썼어요. 다음 해 1월부터 '+years+'년간 사용, 잔존가치 0원일 때 한 해 정액 상각비는요?',rows:[
   ['비용으로 남길 지출',plus(study,pre),'연구 단계와 요건 충족 전 지출은 나중에 다시 자산으로 올리지 않아요.'],
   ['상각할 개발비',w(post),'요건을 갖춘 시점 이후 자산에 직접 든 원가를 모아요.'],
   ['해마다 배분',each(post,years),'사용할 수 있는 상태가 된 때부터 기간에 맞게 나눠요.']
  ],answer:post/years,unit:'원',check:times(post/years,years)+'. 모두 상각하면 잔액은 0원이에요.'}
 },
 mK32(alt){
  const bank=alt?80000:130000,short=alt?30000:110000,long=alt?70000:50000
  return {name:'현금성자산 선별',problem:'요구불예금 '+w(bank)+', 처음부터 만기 2개월인 단기 운용 예금 '+w(short)+', 처음 만기 2년으로 지금 1개월 남은 투자용 예금 '+w(long)+'이 있어요. 단기 운용분은 즉시 정해진 돈으로 바꿀 수 있고 가치 변동 위험이 아주 작아요. 현금및현금성자산은요?',rows:[
   ['현금',w(bank),'요청하면 받을 수 있는 요구불예금을 먼저 넣어요.'],
   ['바꿔 쓰기 위한 단기 보유',w(short)+' 포함 · '+w(long)+' 제외','단기 현금 지급용이고 취득일부터 만기가 짧은 것만 더해요. 장기 투자용은 잔여기간만 보고 넣지 않아요.'],
   ['합계',plus(bank,short),'사용 제한이나 다른 보유 자산은 없다고 봐요.']
  ],answer:bank+short,unit:'원',check:plus(bank+short,long)+'. 모든 예금 합계와 차이를 확인해요.'}
 },
 mK33(alt){
  const prev=alt?38000:50000,remove=alt?25000:15000,end=alt?28000:60000,left=prev-remove
  return {name:'손실충당금 채우기',problem:'기초 손실충당금이 '+w(prev)+'이고 못 받을 매출채권 '+w(remove)+'을 충당금에서 없앴어요. 다른 변화 없이 기말 필요 잔액이 '+w(end)+'일 때 추가 손상차손은요?',rows:[
   ['사용하고 남은 충당금',minus(prev,remove),'부실 채권을 없애면서 이미 예상해 둔 손실도 함께 줄였어요.'],
   ['목표 잔액',w(end),'앞으로 받지 못할 것으로 예상하는 총액이에요.'],
   ['모자란 만큼 보충',minus(end,left),'아직 남은 예상 손실을 빼고 차액만 비용으로 잡아요.']
  ],answer:end-left,unit:'원',check:plus(left,end-left)+'. 보충 뒤 목표 잔액과 맞는지 보세요.'}
 },
 mK34(alt){
  const maturity=alt?3000000:1200000,rate=alt?8:6,months=alt?3:2,discount=maturity*rate/100*months/12
  return {name:'어음 할인과 실수령액',problem:'만기에 받을 돈 '+w(maturity)+'인 어음을 만기 '+months+'개월 전에 은행에 넘겨요. 연 '+rate+'% 단리로 남은 기간의 할인료만 떼면 통장에 얼마가 들어올까요?',rows:[
   ['1년치 할인료',pct(maturity,rate),'은행이 만기에 받을 돈이 기준이에요.'],
   ['남은 기간만',w(maturity*rate/100)+' × '+months+' ÷ 12 = '+w(discount),'전체 만기까지의 기간 중 은행이 기다릴 달만 계산해요.'],
   ['입금액',minus(maturity,discount),'이것은 받은 현금이에요. 장부에서 어음을 없앨 수 있는지는 위험과 보상의 이전 등을 따로 봐요.']
  ],answer:maturity-discount,unit:'원',check:plus(maturity-discount,discount)+'. 받은 돈과 은행 몫을 합쳐요.'}
 },
 mK1(alt){
  const count=alt?60:80,price=alt?14000:8000,quote=alt?12500:9300
  return {name:'투자주식 평가',problem:'당기손익으로 공정가치 변동을 기록하는 주식 '+count+'주를 보유해요. 한 주 장부금액은 '+w(price)+', 기말 시가는 '+w(quote)+'이에요. 평가'+(alt?'손실':'이익')+'은 얼마일까요?',rows:[
   ['바꾸기 전 금액',times(price,count),'가지고 있는 전부의 장부금액을 구해요.'],
   ['시가로 바꾼 금액',times(quote,count),'같은 수에 새 가격을 곱해요.'],
   ['달라진 돈',alt?minus(price*count,quote*count):minus(quote*count,price*count),alt?'가격이 내려갔으니 줄어든 금액이 손실이에요.':'가격이 올라갔으니 늘어난 금액이 이익이에요.']
  ],answer:Math.abs(price-quote)*count,unit:'원',check:times(Math.abs(price-quote),count)+'. 한 주의 변동부터 구해도 돼요.'}
 },
 mK35(alt){
  const invested=alt?320000:150000,fee=alt?4000:2000,quote=alt?355000:177000,gain=quote-invested
  return {name:'주식 수수료와 순이익',problem:'당기손익 공정가치 측정 주식을 '+w(invested)+'에 사고 수수료 '+w(fee)+'을 별도로 냈어요. 기말 공정가치가 '+w(quote)+'이면 세금·배당 없이 순이익이 얼마나 늘까요?',rows:[
   ['처음 장부에 넣는 돈',w(invested),'이 분류에서는 수수료를 바로 비용으로 적어요.'],
   ['당기 평가이익',minus(quote,invested),'기말에 올라간 차액을 기록해요.'],
   ['순이익 증가분',minus(gain,fee),'비용을 빼면 두 기록을 합친 결과가 나와요.']
  ],answer:gain-fee,unit:'원',check:minus(quote,invested+fee)+'. 기말 가치와 처음 낸 총액을 비교해요.'}
 },
 mK36(alt){
  const initial=alt?830000:500000,gain=alt?48000:15000,sold=initial+gain
  return {name:'처분과 누계액',problem:'기타포괄손익으로 공정가치 변동을 표시'+(alt?'하도록 선택한 지분상품':'하는 채무상품')+'의 장부금액 '+w(sold)+' 그대로 팔았어요. 평가이익 누계가 '+w(gain)+'이면 처분 때문에 당기손익으로 재분류할 이익은요?',rows:[
   ['처분가와 장부금액',minus(sold,sold),'마지막 평가 뒤 더 오른 값은 없어요.'],
   ['아직 별도 칸에 있는 금액',w(gain),'세금·손상 등 다른 영향은 없어요. 이전의 평가이익이 기타포괄손익에 쌓여 있어요.'],
   ['옮기는지 판단',alt?'0원':w(gain),alt?'이 선택을 한 지분상품의 누계액은 당기손익으로 다시 분류하지 않아요.':'이 채무상품은 제거할 때 누계액을 당기손익으로 옮겨요.']
  ],answer:alt?0:gain,unit:'원',check:minus(sold,gain)+'. 누계액이 있었다는 사실만으로 당기손익 금액을 정할 수 없어요.'}
 },
 mK4(alt){
  const face=1000000,begin=alt?1050000:950000,coupon=alt?8:4,rate=6,pay=face*coupon/100,expense=begin*rate/100
  return {name:'사채의 이자 조정',problem:'연초 사채 장부금액 '+w(begin)+', 액면 1,000,000원, 표시 연 '+coupon+'%, 유효 연 6%예요. 연말에 1년치 이자를 한 번 지급한 직후 상각후원가로 남은 빚은요?',rows:[
   ['현금으로 준 이자',pct(face,coupon),'약속한 현금은 액면과 표시이자율로 정해요.'],
   ['장부의 이자비용',pct(begin,rate),'기초 장부금액에 유효이자율을 적용해요.'],
   ['이자 반영 후 잔액',plus(begin,expense)+' · '+minus(begin+expense,pay),alt?'이자비용보다 현금을 많이 줬으니 빚이 줄어요.':'이자비용보다 현금을 적게 줬으니 빚이 늘어요.']
  ],answer:begin+expense-pay,unit:'원',check:alt?minus(begin,pay-expense):plus(begin,expense-pay)}
 },
 mK37(alt){
  const book=alt?980000:1030000,pay=alt?990000:1000000,cost=alt?3000:5000,actual=pay+cost
  return {name:'사채 조기 상환',problem:'장부에 '+w(book)+'으로 남은 사채 전부를 '+w(pay)+'에 갚고 수수료 '+w(cost)+'도 냈어요. 경과이자가 없고 수수료를 상환대가에 포함하면 상환'+(alt?'손실':'이익')+'은요?',rows:[
   ['사라지는 부채',w(book),'같은 날의 실제 장부금액을 사용해요.'],
   ['내보낸 돈',plus(pay,cost),'해당 상환에 든 금액을 모두 모아요.'],
   ['상환 차이',alt?minus(actual,book):minus(book,actual),alt?'갚는 데 더 썼으니 손실이에요.':'적게 주고 빚이 끝났으니 이익이에요.']
  ],answer:Math.abs(book-actual),unit:'원',check:plus(Math.min(book,actual),Math.abs(book-actual))+'. 두 금액의 차이와 방향을 함께 확인하세요.'}
 },
 mK39(alt){
  const pv=alt?600000:400000,rate=alt?6:5,payment=alt?220000:135000,interest=pv*rate/100
  return {name:'리스부채',problem:'처음 빌린 날의 리스부채 '+w(pv)+', 연 이자율 '+rate+'%예요. 1년 후 처음으로 '+w(payment)+'을 낸 직후 남은 부채는요? 다른 변동은 없어요.',rows:[
   ['한 해 이자',pct(pv,rate),'남은 빚에 붙는 이자를 구해요.'],
   ['갚은 원금',minus(payment,interest),'낸 돈 가운데 이자에 쓴 부분을 빼요.'],
   ['남은 빚',minus(pv,payment-interest),'처음 빚에서 갚은 원금만 줄여요. 사용할 권리의 감가상각은 따로 계산해요.']
  ],answer:pv+interest-payment,unit:'원',check:minus(pv+interest,payment)+'. 처음 빚에 이자를 붙이고 낸 돈을 빼도 돼요.'}
 },
 mK12(alt){
  const cash=alt?800000:490000,suppliers=alt?610000:330000,machine=alt?200000:120000,loan=alt?170000:90000
  return {name:'현금 흐름 세 갈래',problem:'고객에게 '+w(cash)+'을 받고 거래처에 상품값 '+w(suppliers)+'을 지급했어요. 설비 '+w(machine)+'을 현금으로 샀고 '+w(loan)+'을 빌렸어요. 현금은 모두 얼마나 늘었나요?',rows:[
   ['영업에서',minus(cash,suppliers),'판매한 돈에서 상품값으로 준 돈을 빼요.'],
   ['투자와 재무','설비 구입 '+w(machine)+' 유출 · 차입 '+w(loan)+' 유입','설비는 투자로 나간 돈, 빌린 돈은 재무에서 들어온 돈이에요.'],
   ['증가한 금액',minus(cash-suppliers+loan,machine),'영업에서 남은 돈에 빌린 돈을 더한 뒤 구입액을 빼요.']
  ],answer:cash-suppliers+loan-machine,unit:'원',check:minus(cash+loan,suppliers+machine)+'. 들어온 돈과 나간 돈을 각각 모아도 돼요.'}
 },
 mK41(alt){
  const income=alt?815000:320000,dep=alt?50000:20000,ar=alt?60000:35000,payable=alt?80000:10000
  return {name:'간접법과 현금',problem:'순이익 '+w(income)+', 감가상각비 '+w(dep)+', 매출채권 증가 '+w(ar)+', 매입채무 증가 '+w(payable)+'이에요. 이 세 가지만 조정하면 영업현금흐름은요?',rows:[
   ['현금 안 나간 비용',plus(income,dep),'순이익을 구할 때 뺐지만 당장 돈이 나가지 않은 감가상각비를 더해요.'],
   ['아직 못 받은 돈',minus(income+dep,ar),'매출 중 현금으로 못 받은 몫이 늘었어요.'],
   ['아직 안 준 돈',plus(income+dep-ar,payable),'거래처에 지급을 미뤄서 그만큼 현금이 더 남았어요.']
  ],answer:income+dep-ar+payable,unit:'원',check:w(income+dep-ar+payable)+' − '+w(payable)+' + '+w(ar)+' − '+w(dep)+' = '+w(income)}
 },
 mK10(alt){
  const asset=alt?1080000:1200000,liability=alt?1200000:800000,answer=asset*100/liability
  return {name:'유동비율',problem:'유동자산 '+w(asset)+'과 유동부채 '+w(liability)+'이 있어요. 유동비율은 몇 %일까요?',rows:[
   ['비교 기준',w(liability),'곧 갚을 빚 한 단위에 비해 가진 단기 자산이 얼마나 되는지 봐요.'],
   ['배수',w(asset)+' ÷ '+w(liability)+' = '+answer/100,'두 금액의 단위를 원으로 맞춰서 나눠요.'],
   ['백분율',answer/100+' × 100 = '+answer+'%',alt?'1배에 못 미쳐 100%보다 작아요.':'1배가 넘어서 100%보다 커요.']
  ],answer,unit:'%',check:pct(liability,answer)+'. 자산을 언제 돈으로 바꿀 수 있는지도 따로 봐야 해요.'}
 },
 mK40(alt){
  const start=alt?180000:65000,end=alt?220000:95000,avg=(start+end)/2,turn=alt?8:12,sales=avg*turn
  return {name:'외상값 회수기간',problem:'연간 순외상매출은 '+w(sales)+', 매출채권은 연초 '+w(start)+', 연말 '+w(end)+'이에요. 양 끝 금액의 평균과 1년 360일을 쓰면 평균 회수기간은 며칠인가요?',rows:[
   ['매출채권 평균',each(start+end,2),'연초와 연말 금액을 더해 둘로 나눠요.'],
   ['1년에 돌아온 횟수',w(sales)+' ÷ '+w(avg)+' = '+turn+'회','외상매출 안에 평균 채권액이 몇 번 들어가는지 봐요.'],
   ['한 번의 길이','360일 ÷ '+turn+' = '+360/turn+'일','문제에서 정한 일수를 써요. 365일로 정하면 숫자가 달라져요.']
  ],answer:360/turn,unit:'일',check:360/turn+'일 × '+turn+' = 360일'}
 },
 mK42(alt){
  const start=alt?26000:90000,total=alt?450000:700000,end=alt?46000:60000,finished=alt?55000:80000,left=alt?32000:110000,done=start+total-end
  return {name:'제품 매출원가',problem:'만드는 중인 재공품은 기초 '+w(start)+', 기말 '+w(end)+'이에요. 당기총제조원가는 '+w(total)+'이고 완성된 제품의 기초 재고는 '+w(finished)+', 기말 재고는 '+w(left)+'이에요. 매출원가는요?',rows:[
   ['완성된 원가',minus(start+total,end),'기초 재공품에 올해 쓴 제조원가를 더하고 덜 만든 몫을 빼요.'],
   ['판매 가능한 원가',plus(finished,done),'이미 완성되어 있던 제품을 더해요.'],
   ['팔린 제품의 원가',minus(finished+done,left),'팔지 못한 완성품의 원가를 빼요. 분실 등 다른 변동은 없어요.']
  ],answer:finished+done-left,unit:'원',check:plus(finished+done-left,left+end)+'. 팔린 것과 남은 것에 든 원가를 다 모으면 두 기초 잔액과 당기 제조원가의 합이에요.'}
 },
 mK43(alt){
  const budget=alt?750000:600000,hours=alt?250:120,used=alt?18:15,direct=alt?71000:60000
  return {name:'주문별 예정배부',problem:'공장 공통비 예산 '+w(budget)+', 예정 기계시간 '+hours+'시간이에요. 특정 주문에 쓴 기계시간 '+used+'시간, 직접원가 '+w(direct)+'이면 이 주문의 예정배부 후 총원가는요?',rows:[
   ['시간당 배부율',each(budget,hours),'예산을 나눌 기준은 공장 전체의 예정 기계시간이에요.'],
   ['주문이 쓴 몫',times(budget/hours,used),'해당 주문에 실제로 쓴 시간만 곱해요.'],
   ['주문 원가',plus(direct,budget/hours*used),'주문에 바로 붙일 수 있는 원가도 더해요.']
  ],answer:direct+budget/hours*used,unit:'원',check:times(budget/hours,hours)+'. 전체 예정시간으로 돌려 계산하면 처음 예산이에요.'}
 },
 mK44(alt){
  const orders=alt?7:4,inspections=alt?4:9,a=200000/20,b=150000/30
  return {name:'활동기준 원가',problem:'주문 20건 처리에 200,000원, 검사 30회에 150,000원이 들어요. 주문 '+orders+'건과 검사 '+inspections+'회를 쓴 제품군에 공통비를 얼마 배부할까요?',rows:[
   ['활동별 한 번 가격',each(200000,20)+' · '+each(150000,30),'처리는 주문 수, 검사는 검사 횟수로 나눠요.'],
   ['실제로 쓴 횟수',times(a,orders)+' · '+times(b,inspections),'각각의 단가에 해당 제품군이 쓴 횟수를 곱해요.'],
   ['두 활동비',plus(a*orders,b*inspections),'수량 기준이 달라도 원으로 바꾸면 모을 수 있어요.']
  ],answer:a*orders+b*inspections,unit:'원',check:plus(a*orders+b*inspections,a*(20-orders)+b*(30-inspections))+'. 나머지 제품군의 비용과 합치면 두 활동의 전체 금액이에요.'}
 },
 mK45(alt){
  const full=alt?260:160,part=alt?60:40,p=alt?25:50,work=part*p/100
  return {name:'완성품 환산량',problem:'기초 재공품과 공손은 없어요. '+full+'개를 완성하고 '+part+'개는 가공이 '+p+'% 끝났어요. 재료는 처음에 전부 넣었어요. 가공원가의 완성품 환산량은 몇 개일까요?',rows:[
   ['완성한 분량',full+'개 × 100% = '+full+'개','다 만든 것은 한 개마다 가공 한 개 몫이에요.'],
   ['아직 가공 중인 분량',part+'개 × '+p+'% = '+work+'개','들어간 재료의 양과 가공을 얼마나 했는지는 달라요.'],
   ['같은 기준으로 더하기',full+' + '+work+' = '+(full+work)+'개','완성품 기준으로 환산한 가공량을 더해요.']
  ],answer:full+work,unit:'개',check:full+work+' + '+(part-work)+' = '+(full+part)+'개. 남은 작업까지 끝내면 처음 재료를 넣은 수가 돼요.',ratio:p}
 },
 mK46(alt){
  const hours=alt?90:110,allowed=100,standard=alt?12000:15000,actual=alt?14500:14000
  return {name:'임률과 능률의 차이',problem:'실제 생산량의 표준 작업시간은 100시간이고 시간당 표준임금 '+w(standard)+'이에요. 실제 '+hours+'시간, 시간당 '+w(actual)+'을 지급했다면 시간 차이만으로 생긴 '+(alt?'유리한':'불리한')+' 차이는요?',rows:[
   ['가격을 같게',w(standard)+' 적용','능률차이는 시간만 달리하고 시간당 값은 표준으로 고정해요.'],
   ['시간 차이',alt?'100 − 90 = 10시간 절약':'110 − 100 = 10시간 초과','계획한 생산량이 아니라 실제로 만든 양에 허용된 시간을 써요.'],
   ['시간 차이를 돈으로',times(standard,Math.abs(hours-allowed)),'임금 자체가 달라진 영향은 임률차이로 따로 봐요.']
  ],answer:standard*Math.abs(hours-allowed),unit:'원',check:minus(standard*Math.max(hours,allowed),standard*Math.min(hours,allowed))+'. 표준임금으로 계산한 두 금액의 차이예요.'}
 },
 mK47(alt){
  const start=alt?80:10,end=alt?20:40,cost=alt?3000:2500,income=alt?540000:650000
  return {name:'재고와 고정제조간접원가',problem:'변동원가 기준 이익 '+w(income)+', 기초 제품 '+start+'개, 기말 제품 '+end+'개예요. 양쪽 제품에 붙은 고정제조간접원가는 개당 '+w(cost)+'으로 같아요. 다른 차이가 없으면 전부원가 기준 이익은요?',rows:[
   ['기말에 남긴 원가',times(cost,end),'전부원가에서는 팔리지 않은 제품에 붙은 고정비만큼 올해 비용이 작아져요.'],
   ['기초에서 넘어온 원가',times(cost,start),'변동원가 이익에서 출발할 때 이만큼은 반대로 빼야 해요.'],
   ['이익 조정',plus(income,end*cost)+' · '+minus(income+end*cost,start*cost),'기말에 남긴 몫은 더하고 기초에서 가져온 몫은 빼요.']
  ],answer:income+(end-start)*cost,unit:'원',check:times(cost,Math.abs(start-end))+'. 재고 수 차이에 단가를 곱한 만큼 이익이 '+(alt?'줄어요.':'늘어요.')}
 },
 mK48(alt){
  const sales=alt?1200000:2000000,ratio=alt?50:40,fixed=alt?540000:600000,point=fixed*100/ratio,safe=sales-point
  return {name:'안전한계율',problem:'현재 매출 '+w(sales)+', 매출 중 공헌이익 비율 '+ratio+'%, 고정비 '+w(fixed)+'이에요. 원가 구조가 같을 때 매출이 몇 % 줄면 이익이 0원이 될까요?',rows:[
   ['손익분기 매출',w(fixed)+' ÷ '+ratio+'% = '+w(point),'매출에서 남는 비율로 고정비를 나눠요.'],
   ['줄어도 되는 금액',minus(sales,point),'현재 매출에서 본전이 되는 매출을 뺀 여유분이에요.'],
   ['현재 매출의 비율',w(safe)+' ÷ '+w(sales)+' = '+safe*100/sales+'%','분모에 현재 매출을 놓아요.']
  ],answer:safe*100/sales,unit:'%',check:pct(point,ratio)+'. 줄어든 뒤 남는 돈이 고정비와 같아요.'}
 },
 mK49(alt){
  const space=alt?40:100,size=100,cost=alt?5800:4000,margin=alt?3000:2000,lost=(size-space)*margin,extra=20000,total=size*cost+lost+extra
  return {name:'특별주문 최저 가격',problem:'특별주문 100개를 받으면 개당 추가원가 '+w(cost)+'과 한 번에 준비비 20,000원이 들어요. 비는 자리는 '+space+'개이며 나머지는 한 개당 '+w(margin)+' 남는 기존 판매를 같은 수만큼 포기해요. 손해 보지 않을 개당 최저 가격은요?',rows:[
   ['포기한 이익',times(margin,size-space),'빈자리부터 써요. 기존 판매를 포기하면 그때 잃는 공헌이익이 기회비용이에요.'],
   ['주문 전체에 필요한 돈',plus(size*cost+extra,lost),'새 주문 원가와 한 번 드는 준비비에 포기하는 이익을 더해요.'],
   ['한 개 가격',each(total,size),'전체를 수락하는 조건이므로 100개로 나눠요.']
  ],answer:total/size,unit:'원',check:minus(total,size*cost+extra)+'. 주문으로 새로 남긴 돈이 기존 판매에서 잃은 돈을 메워요.'}
 },
 mK50(alt){
  const first=alt?12000:9000,hours=alt?2:3,second=4000,cap=alt?4:5,time=12,primary=first/hours>second,a=primary?cap:3,b=time-a*hours
  return {name:'기계시간과 최적 생산',problem:'기계는 12시간 비어요. 가 제품은 '+hours+'시간에 '+w(first)+', 나 제품은 1시간에 4,000원이 남아요. 시간당 더 남는 제품은 최대 '+cap+'개, 다른 제품은 제한 없이 팔려요. 완제품만 팔 때 최대 공헌이익은요?',rows:[
   ['한 시간 기준',each(first,hours)+' · 나 4,000원','한 개를 만드는 시간이 다르기 때문에 시간당 남는 돈으로 비교해요.'],
   ['우선 채워 보기',primary?'가 '+a+'개 × '+hours+'시간 = '+a*hours+'시간':'나 5개와 가 2개 → 38,000원',primary?'가를 먼저 채우고 남은 시간에 나를 만들어요.':'나를 먼저 채우면 7시간이 남아요. 가 두 개를 만들면 1시간이 비어요. 완제품만 팔 수 있으니 다른 조합도 봐요.'],
   ['제품별 남는 몫',plus(a*first,b*second),primary?'가 '+a+'개, 나 '+b+'개의 공헌이익을 더해요.':'나를 두 개 줄이면 남는 1시간과 합쳐 가를 하나 더 만들 수 있어요. 가 3개와 나 3개가 가장 유리해요.']
  ],answer:a*first+b*second,unit:'원',check:alt?'가 한 개를 줄여 나 두 개를 늘리면 12,000원을 잃고 8,000원만 얻어요.':'가 0개부터 4개까지 각각 나를 최대로 채워 보면 20,000원, 29,000원, 38,000원, 39,000원, 36,000원이에요.'}
 },
 mK51(alt){
  const a=alt?600000:300000,b=alt?400000:900000,total=alt?500000:480000,p=a*100/(a+b)
  return {name:'결합원가 나누기',problem:'한 공정에서 가와 나 두 제품이 나와요. 갈라지는 시점 판매가치는 가 '+w(a)+', 나 '+w(b)+'이에요. 분리점 판매가치로 전체 결합원가 '+w(total)+'을 나누면 가의 원가는요?',rows:[
   ['동일 시점의 가치',plus(a,b),'갈라진 뒤 더 가공한 가격은 섞지 않아요.'],
   ['가 제품의 비중',w(a)+' ÷ '+w(a+b)+' = '+p+'%','두 제품 중 가가 차지하는 판매가치의 비율이에요.'],
   ['함께 쓴 원가의 배분',pct(total,p),'공통으로 들어간 돈을 나누는 기준으로 비율을 써요.']
  ],answer:total*p/100,unit:'원',check:plus(total*p/100,total*(100-p)/100)+'. 두 제품에 배분한 돈을 더하면 원래 결합원가예요.'}
 },
 mK52(alt){
  const assets=alt?3000000:2400000,income=alt?440000:300000,p=alt?12:10,charge=assets*p/100
  return {name:'부문의 잔여이익',problem:'부문 평균 영업자산 '+w(assets)+', 영업이익 '+w(income)+', 최소 요구수익률 '+p+'%예요. 최소한 벌어야 할 금액을 넘긴 잔여이익은요?',rows:[
   ['기준 자금',w(assets),'회사가 이 부문에 맡긴 평균 영업자산이에요.'],
   ['요구하는 이익',pct(assets,p),'맡긴 금액에 최소 요구수익률을 곱해요.'],
   ['초과해서 번 돈',minus(income,charge),'실제로 번 영업이익에서 요구하는 몫을 빼요. 잔여이익의 단위는 원이에요.']
  ],answer:income-charge,unit:'원',check:plus(charge,income-charge)+'. 요구이익에 초과분을 더하면 영업이익이에요.'}
 }
}
