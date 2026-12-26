import {digits as n,won as w} from '../lib/money'
import type {Exercise} from './maths'

// 각 문제의 금액·측정값과 단순화한 약정은 연습용이다. 관련 단원과 출처로 되돌아갈 수 있게 ID를 맞춘다.
export const appliedMath:Record<string,Exercise>={
 mR25(alt){
  const frequency=alt?2:1,loss=alt?500000:10000000,answer=loss*frequency/100
  return {name:'한 번의 큰 손해와 평균 손해',problem:'같은 조건의 가게 100곳을 생각해요. 한 곳마다 1년 중 '+frequency+'%의 확률로 '+w(loss)+'의 사고 한 번이 나고, 그 밖에는 손해가 없어요. 한 곳의 연간 기대손해액은 얼마일까요?',rows:[
   ['사고 확률',frequency+'% = '+frequency+' ÷ 100','백 곳 중 평균적으로 사고를 겪을 곳의 수를 떠올려요.'],
   ['백 곳의 기대손해',w(loss)+' × '+frequency+' = '+w(loss*frequency),'사고가 없는 곳의 손해액은 0원으로 놓아요.'],
   ['한 곳의 평균',w(loss*frequency)+' ÷ 100 = '+w(answer),'백 곳에 고르게 나누어 생각한 값이에요.']
  ],answer,unit:'원',check:'평균 손해가 '+w(answer)+'이어도 개별 사고의 손해는 '+w(loss)+'이에요. 실제 보험료와도 구분해요.'}
 },
 mR26(alt){
  const before=alt?15:20,after=alt?9:15,diff=before-after,answer=diff*100/before
  return {name:'사고가 줄어든 비율',problem:'같은 노출량과 기간을 비교했더니 사고가 '+before+'건에서 '+after+'건으로 줄었어요. 이전 건수와 비교한 감소율은 몇 %일까요?',rows:[
   ['줄어든 건수',before+' − '+after+' = '+diff+'건','전보다 얼마나 줄었는지 구해요.'],
   ['처음 건수가 전체',diff+' ÷ '+before+' = '+diff/before,'목표가 감소율이므로 원래 건수를 기준으로 삼아요.'],
   ['백분율',diff/before+' × 100 = '+answer+'%','사고를 줄이는 위험통제의 성과를 살피는 한 지표예요.']
  ],answer,unit:'%',ratio:answer,check:before+'건의 '+answer+'%는 '+diff+'건이에요. 건수만으로 원인까지 입증할 수는 없어요.'}
 },
 mR32(alt){
  const loss=alt?90000:520000,cut=150000,answer=Math.min(cut,loss),paid=loss-answer
  return {name:'손해 중 내가 보유한 몫',problem:'건별 자기부담금이 '+w(cut)+'이고 나머지는 모두 보상하는 연습 계약이에요. 손해가 '+w(loss)+'일 때 내가 부담하는 금액은 얼마일까요?',rows:[
   ['두 금액 비교',w(loss)+'과 '+w(cut),'내가 부담하는 돈은 실제 손해를 넘지 않아요.'],
   ['보험자 지급액',alt?'손해가 공제액 이내 → 0원':w(loss)+' − '+w(cut)+' = '+w(paid),'공제하고 남는 양수만 보험자가 부담해요.'],
   ['내가 부담하는 부분',w(loss)+' − '+w(paid)+' = '+w(answer),'보험에서 받지 못하는 손해가 내가 보유한 몫이에요.']
  ],answer,unit:'원',check:w(answer)+' + '+w(paid)+' = '+w(loss)+'. 두 몫을 합치면 실제 손해와 같아요.'}
 },
 mM28(alt){
  const pos=alt?50:40,confirmed=alt?15:8,answer=pos-confirmed
  return {name:'선별검사와 확인 검사',problem:'가상 자료에서 선별검사 양성 '+pos+'명 모두 추가 검사를 받았어요. 이 중 실제 질병이 있는 사람은 '+confirmed+'명, 나머지는 질병이 없다고 확인됐어요. 거짓양성은 몇 명일까요?',rows:[
   ['처음 양성',pos+'명','양성으로 나온 사람들만 모아요.'],
   ['실제 질병이 있는 사람',confirmed+'명','확인 검사에서 실제로 질병이 있는 것으로 확인됐어요. 이 수는 두 번 세지 않아요.'],
   ['거짓양성',pos+' − '+confirmed+' = '+answer+'명','처음 양성이었지만 실제로 질병이 없는 사람이에요.']
  ],answer,unit:'명',check:answer+'명과 '+confirmed+'명을 합치면 처음의 '+pos+'명이에요. 실제 검사의 정확도를 뜻하는 수치는 아니에요.'}
 },
 mW8(alt){
  const cost=alt?650000:220000,other=alt?130000:410000,product=80000,answer=cost+other
  return {name:'제품 밖으로 번진 손해',problem:'결함 있는 주전자 자체 손해 '+w(product)+', 사용자의 치료비 '+w(cost)+', 다른 가구의 손해 '+w(other)+'가 생겼어요. 인과관계가 인정됐다고 가정하고 제품 밖으로 번진 손해만 더해 보세요.',rows:[
   ['제품 자체 구별',w(product)+'은 이번 합계에서 제외','물건 자체와 그로 인해 추가로 생긴 피해를 나눠요.'],
   ['사람과 다른 재산',w(cost)+'과 '+w(other),'화상으로 든 치료비는 신체 피해, 가구가 탄 부분은 다른 재산의 손해예요.'],
   ['확대손해 합계',w(cost)+' + '+w(other)+' = '+w(answer),'다른 비용과 과실 등은 없다고 가정했어요.']
  ],answer,unit:'원',check:'여기에 주전자 값 '+w(product)+'을 더하면 전체 손해 '+w(answer+product)+'이에요. 질문은 그중 확대손해만 물었어요.'}
 },
 mD7(alt){
  const total=12000000,rate=alt?100:50,answer=total*rate/100
  return {name:'진단확정일과 지급 비율',problem:'보장 개시 후 첫 12개월 안에 진단이 확정되면 가입액의 50%, 그 뒤에는 100%를 주는 가상 특약이에요. 가입액 '+w(total)+', 진단확정은 보장 개시 '+(alt?'14':'8')+'개월 후예요. 나머지 요건을 충족하면 얼마일까요?',rows:[
   ['약관의 기준일',(alt?'14개월 → 감액 기간 뒤':'8개월 → 감액 기간 안'),'처음 아팠던 날과 약관상 확정일을 구분해요.'],
   ['적용할 몫',rate+'% = '+rate/100,'이 예의 특약에 적힌 비율만 사용해요.'],
   ['지급액',w(total)+' × '+rate/100+' = '+w(answer),'감액 기간은 아예 지급하지 않는 기간과 달라요.']
  ],answer,unit:'원',ratio:rate,check:rate===100?'가입액과 같아요. 계산 예시의 기간과 비율을 실제 계약에 그대로 쓰지 마세요.':'절반인 '+w(answer)+'을 두 번 더하면 가입액이에요. 계약마다 감액 기간과 비율이 달라요.'}
 },
 mA13(alt){
  const paid=alt?3800000:7500000,due=alt?900000:2000000,answer=paid-due
  return {name:'피해자 지급액과 회수액 구별',problem:'보험사가 피해자에게 '+w(paid)+'을 먼저 지급했어요. 그 뒤 이 사례에서 별도로 확정된 사고부담금 '+w(due)+'을 책임자에게 실제로 받았어요. 회수한 뒤 보험사에 남는 순지출은 얼마인가요?',rows:[
   ['지급한 돈',w(paid),'이미 피해자에게 지급한 돈이에요. 회수한 금액을 피해자에게 다시 빼지 않아요.'],
   ['되돌려 받은 돈',w(due),'이 문제에서 제시한 회수액이에요. 실제 사고부담금 한도나 산정 기준을 뜻하지 않아요.'],
   ['보험사 순지출',w(paid)+' − '+w(due)+' = '+w(answer),'보험사의 입장에서 나간 돈에서 들어온 돈을 빼요.']
  ],answer,unit:'원',check:'순지출 '+w(answer)+'과 회수액 '+w(due)+'을 합하면 피해자에게 보낸 금액이 돼요.'}
 },
 mK38(alt){
  const start=alt?2000000:1000000,rate=alt?5:10,first=start*rate/100,total=start+first,answer=total*rate/100
  return {name:'두 번째 해의 이자수익',problem:'물건을 넘긴 날 채권의 현재가치는 '+w(start)+'이고 2년 뒤 한 번에 받아요. 유의적인 금융요소를 분리하며 유효이자율은 연 '+rate+'%예요. 중간 수취가 없다면 두 번째 해의 이자수익은 얼마인가요?',rows:[
   ['첫해 이자',w(start)+' × '+rate+'% = '+w(first),'시간이 지나면 처음의 현재가치에 이자가 쌓여요.'],
   ['두 번째 해의 기초 금액',w(start)+' + '+w(first)+' = '+w(total),'첫해 이자를 받지 않았으므로 장부금액에 포함돼요.'],
   ['두 번째 해 이자',w(total)+' × '+rate+'% = '+w(answer),'처음의 판매대금과 기다리는 동안 생긴 이자수익은 구별해요.']
  ],answer,unit:'원',check:'만기에 받을 금액 '+w(total+answer)+'에서 둘째 해 기초 '+w(total)+'을 빼면 둘째 해 이자만 남아요.'}
 },
 mS30(alt){
  const immediate=12000,later=alt?10200:8000,extra=alt?1100:1500,temp=alt?600:900,via=later+extra+temp,answer=immediate-via
  return {name:'두 항구의 수리 경로 비교',problem:'지금 영구수리하면 12,000달러예요. 다른 항구로 갈 경우 임시수리 '+n(temp)+'달러, 추가 이동 '+n(extra)+'달러, 최종 수리 '+n(later)+'달러가 들어요. 두 번째 경로로 절약한 총비용은 몇 달러일까요?',rows:[
   ['이동 전후 추가 비용',n(temp)+' + '+n(extra)+' = '+n(temp+extra)+'달러','다른 항구의 수리 견적만 보면 이동에 든 비용이 빠져요.'],
   ['나중에 고칠 때 드는 돈',n(later)+' + '+n(temp+extra)+' = '+n(via)+'달러','다른 지출은 없다고 두고 경로 전체 금액을 구해요.'],
   ['절약한 금액','12,000 − '+n(via)+' = '+n(answer)+'달러','비용 차이를 계산한 것이며 약관상 보상액을 결정한 것은 아니에요.']
  ],answer,unit:'달러',check:n(via)+'달러에 절약한 '+n(answer)+'달러를 더하면 12,000달러가 돼요.'}
 },
 mS44(alt){
  const load=alt?320:450,unload=alt?280:350,days=alt?5:3,daily=alt?70:80,answer=load+unload+days*daily
  return {name:'피난항에서 인정된 비용만 더하기',problem:'문제에서 양하 '+n(unload)+'달러와 재선적 '+n(load)+'달러가 인정됐어요. 하루 '+daily+'달러로 '+(days+2)+'일 보관했지만 끝의 이틀은 정기정비만을 위한 기간이라 제외해요. 인정된 세 비용 합계는 몇 달러인가요?',rows:[
   ['인정 기간',(days+2)+' − 2 = '+days+'일','창고에 있었던 날과 인정되는 날을 구분해요.'],
   ['보관료',daily+'달러 × '+days+'일 = '+n(daily*days)+'달러','이 사례에서 빼기로 한 이틀을 다시 넣지 않아요.'],
   ['양하·보관·재선적',n(unload)+' + '+n(daily*days)+' + '+n(load)+' = '+n(answer)+'달러','문제에서 인정된 항목만 합해요. 실제 정산은 채택한 규칙과 사유를 대조해요.']
  ],answer,unit:'달러',check:'전체 지출 '+n(answer+daily*2)+'달러에서 제외한 이틀분 '+n(daily*2)+'달러를 빼도 같아요.'}
 },
 mF7(alt){
  const a=alt?1400000:780000,b=alt?600000:420000,left=alt?180000:60000,answer=a+b-left
  return {name:'화재와 소방수로 입은 손해',problem:'담보되는 재고 중 불로 전부 잃은 부분은 '+w(a)+'이에요. 이와 겹치지 않는 별도 재고는 화재 진압에 쓴 물로 가치가 '+w(b)+'에서 '+w(left)+'으로 줄었어요. 보험조건 적용 전 재물손해는 얼마일까요?',rows:[
   ['젖은 부분의 감소액',w(b)+' − '+w(left)+' = '+w(b-left),'쓸 수 있어 남은 가치를 빼야 해요.'],
   ['서로 다른 손해',w(a)+'과 '+w(b-left),'상법 제684조에 따라 소방으로 생긴 손해도 살펴요. 같은 물건을 두 번 더하지 않아요.'],
   ['합친 손해',w(a)+' + '+w(b-left)+' = '+w(answer),'손해액을 구한 뒤에 가입 비율이나 한도 등 보험조건을 따져요.']
  ],answer,unit:'원',check:w(answer)+'에 남은 가치 '+w(left)+'을 더하면 사고 전 두 재고의 가치 합계 '+w(a+b)+'이에요.'}
 },
 mF59(alt){
  const a=alt?180000:120000,b=alt?90000:65000,c=alt?50000:35000,out=alt?130000:60000,answer=a+b+c
  return {name:'현장 작업과 폐기물 처리비 구분',problem:'해체 '+w(a)+', 청소 '+w(b)+', 상차 '+w(c)+', 처리장 소각 '+w(out)+'이에요. 이 계약은 현장 해체·청소·상차 비용만 인정해요. 한도 적용 전 인정액은 얼마인가요?',rows:[
   ['장소 확인','현장 3개 항목 · 처리장 1개 항목','소각은 현장 작업과 따로 분류해요. 계약에 따라 포함되는 비용은 달라져요.'],
   ['해체와 청소',w(a)+' + '+w(b)+' = '+w(a+b),'견적을 항목별로 나눠 중복을 확인해요.'],
   ['차에 싣는 비용까지',w(a+b)+' + '+w(c)+' = '+w(answer),'여기서 요청한 것은 약관의 한도나 공제를 적용하기 전 금액이에요.']
  ],answer,unit:'원',check:'영수증 총액 '+w(answer+out)+'에서 소각비 '+w(out)+'을 빼도 같아요.'}
 },
 mE11(alt){
  const early=alt?4:2,main=alt?22:16,late=alt?2:3,count=alt?6:4,one=early+main+late,answer=count*one
  return {name:'여러 번 뿌린 연료 합계',problem:'실린더 하나가 한 주기 동안 예비 '+early+'mg, 주 '+main+'mg, 후 '+late+'mg을 분사해요. '+count+'개 실린더가 각각 한 주기씩 마치면 총 몇 mg을 뿌릴까요?',rows:[
   ['한 실린더의 분사',early+' + '+main+' + '+late+' = '+one+'mg','먼저 한 실린더에서 나누어 뿌린 양을 합쳐요. mg은 밀리그램이에요.'],
   ['몇 개에 뿌렸나',count+'개 × 각 1주기','분사 횟수는 앞에서 이미 반영했어요.'],
   ['전체 연료량',one+'mg × '+count+' = '+answer+'mg','가상 분사 자료이며 이 값은 레일 압력이 아니에요.']
  ],answer,unit:'mg',check:answer+'mg을 실린더 '+count+'개로 나누면 '+one+'mg씩이에요.'}
 },
 mE17(alt){
  const front=alt?1510:1494,back=alt?1504:1498,answer=Math.abs(back-front)
  return {name:'앞뒤 바퀴 간격과 토',problem:'같은 차축의 좌우 바퀴를 위에서 봐요. 같은 높이의 기준점 사이 거리는 바퀴 앞쪽 '+n(front)+'mm, 뒤쪽 '+n(back)+'mm예요. 두 거리의 차이는 방향을 빼고 몇 mm인가요?',rows:[
   ['앞뒤 비교','앞 '+n(front)+'mm · 뒤 '+n(back)+'mm','위에서 본 바퀴의 앞뒤 간격을 비교해요. 바퀴 윗부분의 기울기는 캠버예요.'],
   ['방향 읽기',alt?'앞이 더 넓음 → 토아웃':'앞이 더 좁음 → 토인','차의 진행 방향 쪽을 앞이라고 해요. 방향은 숫자의 크기와 따로 적어요.'],
   ['차이의 크기',n(Math.max(front,back))+' − '+n(Math.min(front,back))+' = '+answer+'mm','이 문제는 큰 값에서 작은 값을 뺀 거리예요. 각도나 바퀴 하나당 토를 묻지 않았어요.']
  ],answer,unit:'mm',check:n(Math.min(front,back))+'mm에 '+answer+'mm를 더하면 큰 값과 같아요. 정상 범위는 차종별 정비서를 봐요.'}
 },
 mE28(alt){
  const z=alt?385:340,seen=alt?397:331,answer=Math.abs(z-seen)
  return {name:'차체 기준점의 높이 차',problem:'같은 기준면에서 측정한 차체 기준점의 정상 높이가 '+z+'mm, 사고 후의 높이는 '+seen+'mm예요. 높이 방향 차이의 크기는 몇 mm일까요?',rows:[
   ['같은 점인지 확인','기준 '+z+'mm · 측정 '+seen+'mm','다른 지점의 값이나 서로 다른 기준면에서 잰 값을 섞지 않아요.'],
   ['변화 방향',alt?'측정값이 큼 → 기준보다 위':'측정값이 작음 → 기준보다 아래','위에서 본 대각선만으로 높이 변화를 알 수 없어요.'],
   ['높이 차',Math.max(z,seen)+' − '+Math.min(z,seen)+' = '+answer+'mm','부호를 뺀 크기를 묻는 문제예요. 방향은 앞 단계에서 따로 표시했어요.']
  ],answer,unit:'mm',check:'측정값에서 기준으로 돌아가려면 '+answer+'mm만큼 '+(alt?'아래':'위')+'예요. 이 수치만으로 수리법을 확정하지 않아요.'}
 },
 mV26(alt){
  const panels=alt?3:2,cost=alt?105000:125000,once=alt?50000:45000,protect=alt?42000:35000,answer=panels*cost+once+protect
  return {name:'도장과 방청 견적의 중복 제거',problem:'도장 '+panels+'판은 판당 '+w(cost)+', 공통 준비비는 전부 합해 한 번 '+w(once)+', 별도로 인정된 방청비는 총 '+w(protect)+'이에요. 세금은 제외하고 견적을 합해 보세요.',rows:[
   ['판 수에 따라 변하는 비용',w(cost)+' × '+panels+' = '+w(cost*panels),'판당 도장비에만 판 수를 곱해요.'],
   ['한 번만 더하는 비용',w(once)+' + '+w(protect)+' = '+w(once+protect),'지문에 공통 또는 총액이라고 적힌 값을 판마다 더하지 않아요.'],
   ['총 견적',w(cost*panels)+' + '+w(once+protect)+' = '+w(answer),'이 예시의 단가예요. 실제 수리비에서는 작업 범위와 중복 여부를 확인해요.']
  ],answer,unit:'원',check:'합계에서 준비비와 방청비를 빼고 '+panels+'로 나눠 보면 판당 '+w(cost)+'이 나와요.'}
 },
 mV35(alt){
  const minutes=alt?125:90,rate=alt?48000:72000,parts=alt?250000:180000,labor=rate*minutes/60,answer=parts+labor
  return {name:'손해사정서의 부품비와 공임',problem:'작업 내역에 인정 부품비 '+w(parts)+', 작업 '+minutes+'분, 시간당 공임 '+w(rate)+'으로 적혀 있어요. 세금과 다른 비용을 제외한 두 항목의 소계는 얼마인가요?',rows:[
   ['분당 단가',w(rate)+' ÷ 60 = '+w(rate/60),'작업을 분 단위로 기록했으니 요금도 한 시간에서 한 분으로 바꿔요.'],
   ['작업 시간만큼',w(rate/60)+' × '+minutes+' = '+w(labor),'90분을 0.9시간으로 바꾸지 않아요. 분당 단가에 분 수를 곱하면 돼요.'],
   ['부품과 공임',w(parts)+' + '+w(labor)+' = '+w(answer),'손해사정서에서 부품의 수량과 단가, 인정한 공임의 근거를 확인해요.']
  ],answer,unit:'원',check:'공임 '+w(labor)+'을 분당 '+w(rate/60)+'으로 나누면 '+minutes+'분이에요.'}
 },
 mV36(alt){
  const total=alt?1300000:725000,old=alt?200000:65000,dup=alt?50000:45000,answer=total-old-dup
  return {name:'사고 전 손상과 중복 청구',problem:'청구액 '+w(total)+'에서 사고 전 손상 수리비 '+w(old)+'과 두 번 청구된 항목의 중복분 '+w(dup)+'을 빼요. 두 항목은 서로 겹치지 않아요. 남은 금액은 얼마인가요?',rows:[
   ['기존 손상 제외',w(total)+' − '+w(old)+' = '+w(total-old),'이번 충돌과 무관하다고 확인한 작업을 한 번 빼요.'],
   ['한 번 더 들어간 몫',w(dup),'작업이 한 번 필요했다면 두 번 적힌 금액 중 중복된 한 번만 빼요.'],
   ['정리한 금액',w(total-old)+' − '+w(dup)+' = '+w(answer),'청구 차액의 원인을 정리하는 계산이에요. 금액 차이만으로 고의나 범죄를 판단하지 않아요.']
  ],answer,unit:'원',check:w(answer)+' + '+w(old)+' + '+w(dup)+' = '+w(total)+'이에요.'}
 }
}
export const extraSections=[
 {name:'사고 확률과 손해 통계',track:'공통',list:['mR25','mR26','mR32']},
 {name:'검사표와 비용 구분',track:'신체',list:['mM28','mW8','mD7','mA13']},
 {name:'이자와 비용 분류',track:'재물',list:['mK38','mS30','mS44','mF7','mF59']},
 {name:'부품 측정과 견적 검산',track:'차량',list:['mE11','mE17','mE28','mV26','mV35','mV36']}
]
