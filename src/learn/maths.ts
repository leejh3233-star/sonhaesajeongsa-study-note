import {appliedMath,extraSections} from './appliedMath'
import {propertyMath} from './propertyMath'
import {firstMath} from './firstMath'
import {carMath} from './carMath'
import {bodyMath} from './bodyMath'
import {marineMath} from './marineMath'
import {accountMath} from './accountMath'
import {digits as n,won as w,readWon} from '../lib/money'

type Line=[string,string,string]
type Case={name:string;problem:string;rows:Line[];answer:number;unit:string;check:string;ratio?:number}
export type Exercise=(alt:boolean)=>Case
const value=(answer:number)=>w(answer)+(answer>=10000&&readWon(answer)!==w(answer)?' ('+readWon(answer)+')':'')
const total=(part:number,whole:number)=>Math.round(part/whole*100)
export const lessons:Record<string,Exercise>={
 unit(alt){
  const amount=alt?85:1200,answer=amount*10000
  return {name:'원·만 원·억 원',problem:n(amount)+'만 원은 몇 원일까요?',rows:[
   ['한 묶음','1만 원 = 10,000원','만 원은 1원짜리 10,000개예요.'],
   ['묶음 수',n(amount)+' × 10,000원','0을 네 개 붙여 원 단위로 맞춰요.'],
   ['읽기',value(answer),'숫자의 쉼표는 오른쪽부터 세 자리마다, 만·억은 네 자리마다 끊어요.']
  ],answer,unit:'원',check:w(answer)+' ÷ 10,000 = '+n(amount)+'만큼의 만 원 묶음이에요.'}
 },
 fraction(alt){
  const count=alt?4:6,answer=count*10
  return {name:'분수와 나눗셈',problem:'전체 열 칸 중 '+count+'칸을 칠하면 몇 %일까요?',rows:[
   ['분모는 전체',count+' ÷ 10','아래에 쓰는 10은 같은 크기로 나눈 전체 칸 수예요. 위에는 색칠한 칸 수를 써요.'],
   ['한 칸은 얼마','1 ÷ 10 = 0.1','1을 열 몫으로 나눈 한 칸을 소수로 쓰면 0.1이에요.'],
   ['백 칸으로 바꾸기',count+' ÷ 10 = 0.'+count+' = '+answer+'%','각 칸을 다시 열 칸으로 나누면 백 칸 중 '+answer+'칸에 색이 들어가요.']
  ],answer,unit:'%',check:'칠하지 않은 '+(100-answer)+'%를 더하면 전체 100%가 돼요.',ratio:answer}
 },
 percent(alt){
  const base=alt?800000:1200000,p=alt?15:25,answer=base*p/100
  return {name:'퍼센트 계산',problem:w(base)+'의 '+p+'%를 구해 보세요.',rows:[
   ['무엇의 몇 %',n(p)+'% = '+p+' ÷ 100','%는 전체를 100으로 나눈 뒤 몇 몫을 가져가는지 알려 줘요.'],
   ['한 몫 구하기',w(base)+' ÷ 100 = '+w(base/100),'100등분한 한 몫이 1%예요.'],
   ['필요한 만큼 모으기',w(base/100)+' × '+p+' = '+w(answer),'이 한 몫을 '+p+'개 모으면 '+p+'%가 돼요.']
  ],answer,unit:'원',check:alt?'10%인 80,000원과 그 절반 40,000원을 더해도 120,000원이에요.':'25%는 4분의 1이에요. 300,000원을 네 번 더하면 1,200,000원이에요.',ratio:p}
 },
 share(alt){
  const base=alt?120000:900000,x=alt?3:2,y=alt?2:1,part=base/(x+y),answer=x*part
  return {name:'비율로 나누기',problem:w(base)+'을 두 회사가 '+x+' 대 '+y+'로 분담하면 첫 회사는 얼마를 부담할까요?',rows:[
   ['총 몇 몫',x+' + '+y+' = '+(x+y)+'몫','회사 수 대신 양쪽이 맡기로 한 몫의 수를 더해요.'],
   ['한 몫',w(base)+' ÷ '+(x+y)+' = '+w(part),'먼저 전체 금액을 똑같이 나눠요.'],
   ['첫 회사의 몫',w(part)+' × '+x+' = '+w(answer),'첫 회사가 맡은 '+x+'몫만 모아요.']
  ],answer,unit:'원',check:w(answer)+' + '+w(y*part)+' = '+w(base)+'. 두 회사의 합이 원래 금액과 같아요.',ratio:total(x,x+y)}
 },
 prorate(alt){
  const base=alt?8000000:12000000,insured=alt?4000000:7200000,loss=alt?3000000:2000000,p=total(insured,base),answer=loss*p/100
  return {name:'일부보험 비례보상',problem:'가치 '+w(base)+' 중 '+w(insured)+'을 가입했어요. 손해 '+w(loss)+'을 단순 비례로 보상하면 얼마일까요?',rows:[
   ['전체와 부분',w(insured)+' ÷ '+w(base),'전체 가치를 아래에 놓고 보험에 든 부분을 위에 놓아요.'],
   ['가입한 비율',n(insured/100000)+' ÷ '+n(base/100000)+' = '+p/100+' = '+p+'%','양쪽을 똑같이 100,000원 단위로 바꿔도 비율은 같아요.'],
   ['손해에만 적용',w(loss)+' × '+p+'% = '+value(answer),'계약의 보장 한도와 손해액을 구분해요. 예제는 공제나 다른 약정이 없어요.']
  ],answer,unit:'원',check:w(loss-answer)+'은 나머지 손해예요. 보상액과 합치면 실제 손해와 같아요.',ratio:p}
 },
 loss(alt){
  const loss=alt?380000:850000,ex=alt?80000:100000,limit=500000,left=loss-ex,answer=Math.min(limit,left)
  return {name:'자기부담금과 한도',problem:'손해 '+w(loss)+'에서 '+w(ex)+'을 먼저 빼요. 최대 '+w(limit)+'까지 주면 실제 지급액은요?',rows:[
   ['본인 부담 먼저',w(loss)+' − '+w(ex)+' = '+w(left),'먼저 본인이 부담할 부분을 빼기로 한 예예요. 손해보다 공제가 크면 0원까지만 내려가요.'],
   ['두 금액 비교',w(left)+(left>limit?' > ':' < ')+w(limit),'부등호가 크게 벌어진 쪽이 큰 수예요. 한도는 넘을 수 없는 최대 금액이에요.'],
   ['작은 금액 선택',w(answer),'남은 돈과 한도 중 작은 쪽이 이 예에서의 지급액이에요.']
  ],answer,unit:'원',check:'실제 손해에서 받은 금액을 빼면 본인에게 '+w(loss-answer)+'이 남아요. 다른 약정은 차감 순서가 다를 수 있어요.'}
 },
 fault(alt){
  const loss=alt?5000000:10000000,paid=alt?1000000:6000000,p=alt?20:25,left=loss-paid,answer=left*(100-p)/100
  return {name:'괄호와 과실',problem:'같은 손해 '+w(loss)+', 산재급여 '+w(paid)+', 근로자 과실 '+p+'%예요. 급여를 먼저 빼면 남은 청구액은요?',rows:[
   ['괄호 안부터','('+w(loss)+' − '+w(paid)+') = '+w(left),'이미 메운 같은 성질의 손해를 먼저 빼는 사례예요.'],
   ['남의 책임 비율','100% − '+p+'% = '+(100-p)+'%','근로자 본인 몫을 제외한 비율을 찾아요.'],
   ['남은 손해에 적용',w(left)+' × '+(100-p)+'% = '+w(answer),'전체 손해가 아니라 괄호에서 구한 금액에 비율을 적용해요.']
  ],answer,unit:'원',check:w(answer)+' + '+w(left-answer)+' = '+w(left)+'. 대법원 2023다297141과 같은 공제 후 과실상계 예예요.',ratio:100-p}
 },
 depreciation(alt){
  const base=alt?6000000:12000000,end=alt?600000:2000000,years=alt?3:5,answer=(base-end)/years
  return {name:'감가상각',problem:'원가 '+w(base)+', 남는 가치 '+w(end)+', 사용 기간 '+years+'년이에요. 매년 같은 금액으로 나눈 한 해 비용은요?',rows:[
   ['사용하면서 줄어들 값',w(base)+' − '+w(end)+' = '+w(base-end),'끝에 남는 금액은 사용한 비용에 넣지 않아요.'],
   ['전체 기간',years+'년 = '+years+'몫','정액법은 같은 기간에는 같은 금액을 배분해요. 연초부터 사용한다고 가정해요.'],
   ['한 해의 금액',w(base-end)+' ÷ '+years+' = '+w(answer),'나눌 돈을 전체 연수로 나누면 1년분이에요.']
  ],answer,unit:'원',check:w(answer)+' × '+years+' + '+w(end)+' = '+w(base)}
 },
 expected(alt){
  const p=alt?2:5,cost=alt?30000:100000,answer=cost*p/100
  return {name:'평균과 기대손실',problem:'같은 조건의 물건 100개 중 평균 '+p+'개가 고장 나고 한 개 수리비는 '+w(cost)+'이에요. 물건 한 개당 기대손실은요?',rows:[
   ['전체의 예상 비용',w(cost)+' × '+p+' = '+w(cost*p),'고장 난 물건을 고치는 비용을 먼저 모아요.'],
   ['위험을 나눌 수','전체 100개','고장 나지 않은 것까지 포함한 전체 수로 나눠야 한 개당 평균이 나와요.'],
   ['한 개당 평균',w(cost*p)+' ÷ 100 = '+w(answer),'한 개가 이만큼씩 꼭 손해를 본다는 뜻은 아니에요.']
  ],answer,unit:'원',check:w(cost)+' × '+p+'% = '+w(answer)+'. 고장 날 확률을 먼저 곱해도 같아요.',ratio:p}
 },
 interest(alt){
  const present=alt?2000000:1000000,percent=alt?5:10,future=present*(100+percent)/100,factor=(100+percent)/100
  return {name:'이자와 현재가치',problem:'연 '+percent+'%로 1년 후 '+w(future)+'을 만들려면 지금 얼마가 있어야 할까요?',rows:[
   ['원금에 이자 더하기','100% + '+percent+'% = '+(100+percent)+'%','100%는 원금 전부예요. 여기에 한 해 이자가 붙어요.'],
   ['배수로 읽기',(100+percent)+' ÷ 100 = '+factor+'배','현재 돈에 이 배수를 곱하면 1년 뒤 금액이 돼요.'],
   ['거꾸로 가기',w(future)+' ÷ '+factor+' = '+w(present),'앞으로 가며 곱한 수로 나누면 지금의 가치로 돌아와요. 세금과 수수료는 없어요.']
  ],answer:present,unit:'원',check:w(present)+' + '+w(future-present)+' = '+w(future)}
 },
 breakEven(alt){
  const base=alt?8000:5000,cost=3000,total=600000,part=base-cost,answer=total/part
  return {name:'손익분기점',problem:'개당 '+w(base)+'에 팔고 '+w(cost)+'의 변동비가 들어요. 고정비 600,000원을 다 메우는 데 몇 개가 필요할까요?',rows:[
   ['한 개에서 남는 돈',w(base)+' − '+w(cost)+' = '+w(part),'한 개당 공헌이익이에요. 아직 고정비는 안 뺐어요.'],
   ['메울 돈',w(total),'영업이익이 0원이 되려면 남는 돈이 고정비만큼 쌓여야 해요.'],
   ['몇 번 모을까',w(total)+' ÷ '+w(part)+' = '+answer+'개','필요한 돈에 한 개 몫이 몇 번 들어가는지 나눠요.']
  ],answer,unit:'개',check:w(part)+' × '+answer+' − '+w(total)+' = 0원'}
 },
 vat(alt){
  const total=alt?440000:1100000,answer=total/11
  return {name:'세금 포함과 별도',problem:'세율 10%를 가정해요. 세금 포함 수리비 '+w(total)+' 중 세금 부분은요?',rows:[
   ['세금 전','원래 가격 100 + 세금 10','세율 10%는 원래 가격에 붙여요.'],
   ['세금 포함','10 ÷ 110 = 1 ÷ 11','이미 세금을 더한 전체는 110이에요. 위아래를 같은 수 10으로 나누면 11분의 1이에요.'],
   ['세금만 찾기',w(total)+' ÷ 11 = '+w(answer),'공급가액이 주어졌다면 공급가액에 10%를 곱해요.']
  ],answer,unit:'원',check:w(total-answer)+' × 10% = '+w(answer)}
 },
 time(alt){
  const mins=alt?75:90,rate=60000,answer=mins*rate/60
  return {name:'분을 시간으로',problem:'시간당 공임 '+w(rate)+'으로 '+mins+'분 작업했어요. 공임은 얼마일까요?',rows:[
   ['한 시간은 60분',mins+'분 = 60분 + '+(mins-60)+'분','먼저 온전한 한 시간을 꺼내 놓아요.'],
   ['남은 분을 시간으로',(mins-60)+' ÷ 60 = '+(mins-60)/60+'시간','60분을 나눌 기준으로 잡아요. 100으로 나누지 않아요.'],
   ['시간당 가격 적용',w(rate)+' × '+mins/60+' = '+w(answer),'시간당 요금에 작업한 전체 시간을 곱해요.']
  ],answer,unit:'원',check:w(rate)+' ÷ 60 = 분당 1,000원이에요. 이 금액을 '+mins+'분만큼 더해도 같아요.'}
 },
 ...accountMath,
 ...propertyMath,
 ...firstMath,
 ...carMath,
 ...bodyMath,
 ...marineMath,
 ...appliedMath
}
function topics(table:Record<string,Exercise>,from:string,until?:string){
 const list=Object.keys(table)
 return list.slice(list.indexOf(from),until?list.indexOf(until):list.length)
}
export const mathSections:{name:string;track?:string;list:string[]}[]=[
 {name:'기초와 보험 계산',list:Object.keys(lessons).filter(id=>!/^m[A-Z][0-9]+$/.test(id))},
 {name:'회계 · 장부와 재고',track:'재물',list:topics(accountMath,'mK2','mK26')},
 {name:'회계 · 자산과 부채',track:'재물',list:topics(accountMath,'mK26','mK12')},
 {name:'회계 · 현금과 원가',track:'재물',list:topics(accountMath,'mK12')},
 {name:'보험업법 · 비율과 한도',track:'공통',list:topics(firstMath,'mB14','mC74')},
 {name:'보험계약법 · 분담과 대위',track:'공통',list:topics(firstMath,'mC74','mR3')},
 {name:'위험과 확률',track:'공통',list:topics(firstMath,'mR3','mR105')},
 {name:'보험료와 보상액',track:'공통',list:topics(firstMath,'mR105','mR173')},
 {name:'배상과 기대효용',track:'공통',list:topics(firstMath,'mR173')},
 {name:'차량 구조와 원리',track:'차량',list:topics(carMath,'mE1','mV1')},
 {name:'차량 손해와 과실',track:'차량',list:topics(carMath,'mV1','mV25')},
 {name:'정비와 잔존가치',track:'차량',list:topics(carMath,'mV25')},
 {name:'의학 검사표',track:'신체',list:topics(bodyMath,'mM7','mW1')},
 {name:'산재와 배상책임',track:'신체',list:topics(bodyMath,'mW1','mD6')},
 {name:'질병·상해와 실손',track:'신체',list:topics(bodyMath,'mD6','mA2')},
 {name:'자동차 대인배상',track:'신체',list:topics(bodyMath,'mA2')},
 {name:'해상보험',track:'재물',list:Object.keys(marineMath)},
 {name:'화재 · 가치와 지급액',track:'재물',list:topics(propertyMath,'mF8','mF24')},
 {name:'책임 · 공사와 휴업',track:'재물',list:topics(propertyMath,'mF24')},
 ...extraSections
]
export function relatedMath(id:string){
 const map:Record<string,string>={B5:'percent',B6:'unit',C7:'prorate',C9:'share',R3:'expected',R5:'fraction',R6:'loss',R7:'share',R10:'interest',W1:'fault',W2:'percent',W3:'percent',W6:'share',D6:'share',D8:'percent',A2:'percent',A3:'interest',A4:'percent',A5:'fault',K6:'breakEven',K7:'depreciation',K11:'expected',S1:'share',S13:'share',S21:'mS16',S37:'share',S46:'percent',S49:'percent',F2:'percent',F5:'prorate',V1:'time',V3:'percent',V4:'loss',V6:'vat',V9:'time'}
 if(Object.hasOwn(lessons,'m'+id))return 'm'+id
 return map[id]
}
