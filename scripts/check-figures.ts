import assert from 'node:assert/strict'
import {studyAmounts} from '../src/learn/studyAmounts'
import expected from './qa/amounts.json'
import {annuityCap,inCare,phaseIncome,returnShare,wageDrop,workerPortion} from '../src/learn/autoFigures'
import {capRefund,ratedBenefit,splitBenefit,splitBills} from '../src/learn/benefitExamples'
import {averageExample,gasLimitExample,leaveExample,liabilityExample,ownerLoss} from '../src/learn/workAmounts'
import {crashLoss,payTax,garageEstimate,goods,wreck} from '../src/learn/damageAmounts'
import {glasgowExample,jointScore,metabolicFlags} from '../src/learn/exampleScores'

// 화면의 보기와 독립적으로 만든 대조표. 손해를 받은 쪽과 남에게 갚을 쪽 금액을 서로 바꾸지 않는다.
let sums=0
for(const [fault,receive,send] of [[0,1000000,0],[30,700000,180000],[50,500000,300000],[100,0,600000]]){
 const {otherFault,get,give}=crashLoss(fault)
 assert.equal(fault+otherFault,100)
 assert.deepEqual([get,give],[receive,send])
 sums++
}
for(const [gross,net,tax] of [[1100000,1000000,100000],[2200000,2000000,200000]])for(const [part,owed] of [[0,gross],[50,net+tax/2],[100,net]]){
 const r=payTax(gross,part)
 assert.deepEqual([r.net,r.tax,r.loss,r.refund],[net,tax,owed,gross-owed])
 sums++
}
for(const replace of [false,true])for(const overlap of [false,true]){
 const r=garageEstimate(replace,overlap)
 assert.equal(r.total,[[120000,100000],[270000,250000]][+replace][+overlap])
 assert.equal(r.total,r.parts+r.work+r.paint+r.extra)
 sums++
}
for(const keep of [true,false])for(const extra of [true,false]){
 const r=wreck(keep,extra)
 assert.equal(r.total,[[8000000,8300000],[6500000,6800000]][+keep][+extra])
 assert.equal(r.original,r.total+r.deduct-r.extra)
 sums++
}
for(const [count,full,less] of [[2,60000,50000],[4,120000,100000],[7,210000,175000]]){
 assert.equal(goods(count,false).total,full)
 assert.equal(goods(count,true).total,less)
 sums+=2
}

// 기록을 해석하는 연습. 평가 불가를 최저점으로 바꾸거나 기간의 경곗값을 바꾸면 실패한다.
for(const [e,v,m,result] of [[1,1,1,3],[3,4,5,12],[4,3,5,12],[3,null,5,null],[4,5,6,15]] as const)
 assert.equal(glasgowExample(e,v,m),result)
assert.equal(jointScore(false,6),null)
assert.deepEqual(jointScore(true,5),{parts:[2,2,1,0],total:5,meets:false})
assert.deepEqual(jointScore(true,6),{parts:[2,2,1,1],total:6,meets:true})
for(const [female,waist,hdl,count]of [[false,88,45,1],[true,88,45,3],[true,85,50,2],[true,85,49,3]] as const){
 const result=metabolicFlags(female,waist,130,80,99,149,hdl)
 assert.equal(result.count,count)
 assert.equal(result.meets,count===3)
}
for(const female of [false,true]){
 const waist=female?85:90,hdl=female?50:40
 assert.deepEqual(metabolicFlags(female,waist-1,129,84,99,149,hdl).flags,[false,false,false,false,false])
 assert.deepEqual(metabolicFlags(female,waist,129,85,100,150,hdl-1).flags,[true,true,true,true,true])
}
console.log('OK · 차량 손해액 대조',sums,'개, 의학 기록 예와 경곗값 대조 16개')

let labor=0
for(const [days,money]of [[3,0],[4,420000],[10,1050000]]){
 assert.equal(leaveExample(days),money)
 labor++
}
for(const [rule,covered,one,two] of [[0,0,6000000,3000000],[1,0,5400000,3600000],[2,3000000,3000000,3000000]]){
 const {paid,first,second,remaining}=liabilityExample(rule)
 assert.deepEqual([paid,first,second],[covered,one,two])
 assert.equal(remaining,first+second)
 assert.equal(first+second+paid,9000000)
 labor++
}
for(const [percent,lost] of [[0,0],[50,2000000],[100,4000000]]){
 assert.equal(ownerLoss(percent).loss,lost)
 labor++
}
for(const [i,pay]of [80000000,120000000,20000000].entries()){
 assert.equal(gasLimitExample(i).amount,pay)
 labor++
}
for(const [i,before,after] of [[0,100000,100000],[1,110000,110000],[2,100000,120000]]){
 const {daily,amount}=averageExample(i)
 assert.deepEqual([daily,amount],[before,after])
 labor++
}
console.log('OK · 책임·근재 계산 사례',labor,'개')


let billA=0,billB=0
for(const [index,a,b,left,right] of [[0,80000,80000,40000,40000],[1,140000,0,140000,0],[2,350000,350000,175000,175000]]){
 const split=splitBills(index)
 assert.deepEqual([split.a,split.b,split.first,split.second],[a,b,left,right])
 assert.equal(split.total,left+right)
 assert(split.total<=split.spend)
 billA+=split.first
 billB+=split.second
}
assert.deepEqual([billA,billB],[355000,215000])
assert.deepEqual(capRefund(),{feb:3000000,july:2000000,yearly:5000000,ceiling:4000000,refund:1000000,burden:1000000,paid:800000})
for(const [index,left,right] of [[0,60000000,40000000],[1,0,40000000],[2,60000000,0]]){
 const split=splitBenefit(index)
 assert.deepEqual([split.a,split.b],[left,right])
 assert.equal(split.paid,left+right)
 assert.equal(split.paid+split.except,100000000)
}
assert.deepEqual([10,20,35].map(ratedBenefit),[5000000,10000000,17500000])
console.log('OK · 제3보험 계산 대조 10개와 통원 내역 회사별 합계 2건')

assert.deepEqual([0,1,2].map(i=>annuityCap(i).amount),[230000000,240000000,230000000])
assert.deepEqual([100000,50000,0].map(i=>wageDrop(i).amount),[850000,425000,0])
assert.deepEqual([0,1,2].map(i=>phaseIncome(i).total),[36000000,49200000,61200000])
assert.deepEqual([0,1,2].map(i=>returnShare(i).sum),[1130000000,110000000,460000000])
for(const [grade,days,amount]of [[2,45,5850000],[4,30,3900000],[5,15,1950000]]){
 assert.equal(inCare(grade).days,days)
 assert.equal(inCare(grade).amount,amount)
}
for(const [fault,worker,fund]of [[0,4000000,6000000],[20,3200000,4800000],[40,2400000,3600000]]){
 const p=workerPortion(fault)
 assert.deepEqual([p.worker,p.fund],[worker,fund])
 assert.equal(p.both,10000000*(100-fault)/100)
}
console.log('OK · 자동차 대인 계산 대조 18개')

let scenarios=0
assert.deepEqual(Object.keys(studyAmounts).sort(),Object.keys(expected).sort())
for(const id of Object.keys(expected) as (keyof typeof expected)[]){
 for(const [n,gold] of expected[id].entries()){
  const values=studyAmounts[id](n)
  assert.deepEqual(values,gold,id+' '+n)
  assert(values.every(Number.isFinite))
  scenarios++
 }
}
console.log('OK · 조건을 바꿔 본 표와 계산',scenarios,'개')

// 기출 원표의 손해, 공제·비례 적용 후 지급금, 지급금에 확률을 반영한 금액 순으로 교차 확인한다.
import {lossLines} from '../src/learn/outcomes'
for(const [key,paid,weighted,mass,total] of [
 ['40-20',[0,5000,15000,20000],[0,1000,1500,2000],100,4500],
 ['46-12',[0,1000,2500,4000],[0,100,100,40],100,240],
 ['42-9',[0,200,400,600],[0,40,60,30],100,130],
 ['48-37',[0,0,100,400],[0,0,20,40],110,60],
 ['41-17',[0,70,350,700],[0,7,35,70],100,112],
 ['49-22',[0,750,3125,3750,5000],[0,75,187.5,187.5,50],100,500]
] as const){
 const d=lossLines(key),scale=key==='46-12'?1:10000
 assert.deepEqual(d.rows.map(r=>r.pay),paid.map(n=>n*scale),key)
 assert.deepEqual(d.rows.map(r=>r.piece),weighted.map(n=>n*scale),key)
 assert.equal(d.mass,mass)
 assert.equal(d.total,total*scale)
 assert.equal(d.expected,mass===100?total*scale:null)
}
console.log('OK · 기출 6개 분포표의 행별 지급액, 가중값, 확률 합계와 채점 제외 조건')

import {machineBenefits} from '../src/learn/machineBenefits'
for(const [example,breakdown] of [
 [0,[32,368,20,100,120,280,0,0,0,0]],
 [1,[30,170,0,0,0,0,200,30,100,130]],
 [2,[30,170,30,150,180,20,0,30,100,130]],
] as const){
 const b=machineBenefits(example)
 assert.deepEqual([b.dueInjury,b.dueDisability,b.firstInjury,b.firstDisability,b.first,b.extra,b.other,b.selfInjury,b.selfDisability,b.self],breakdown.map(x=>x*1e6))
 assert.equal(b.first+b.extra+b.other,b.due)
 assert.equal((b.injury+b.disability)*b.percent/100,b.due)
 assert.equal(b.selfInjury+b.selfDisability,b.self)
 assert(!b.other||!b.first&&!b.extra)
}
console.log('OK · 제38회 굴삭기와 제41회 고소작업차 손해 및 한도, 담보별 지급액 3가지')


import {limitSplit,fees49} from '../src/learn/marineSplit'
for(const [year,expected,fees] of [
 [43,[100000,0,500000,600000,600000,.5,0,100000,0],[100000,120000,20000,60000]],
 [40,[80000,120000,0,60000,180000,1/3,40000,120000,80000],[10000,3333.33,6666.67,40000]]
] as const){
 const x=limitSplit(year)
 assert.deepEqual([x.first,x.unpaid,x.spare,x.property,x.pool,x.share,x.more,x.received,x.owed],expected)
 assert.deepEqual(x.paid.map(v=>v[1]),fees)
 assert.equal(x.paid.reduce((s,c)=>s+Math.round(c[1]*100),0),x.propertyCap*100)
 assert.equal(x.first+x.spare,x.personCap)
 assert.equal(x.received+x.owed,x.crew)
}
assert.deepEqual(fees49(),{claimA:500000,claimB:2000000,agreed:16000,outgoing:12800,incoming:3200,net:29600,a:5920,b:23680,attack:8000,recover:3960,defence:38760,hull:200000,liability:750000,total:962720})
console.log('OK · 제40·43회 인적 잔액과 물적 한도 안분, 제49회 법률비용 지급 예')

import {neighbour47,priorityShare,statutory43} from '../src/learn/fireSplit'
import {conditionSizes,updateCondition,validConditions,resumeCondition,type ConditionId} from '../src/learn/conditionMarks'
for(const [year,expected] of [
 [49,[3_000_000_000,1_600_000_000,60,1_800_000_000,1_400_000_000,400_000_000,1_000_000_000,400_000_000]],
 [38,[92_000_000,60_000_000,50,46_000_000,32_000_000,14_000_000,32_000_000]]
]as const){
 const f=priorityShare(year)
 assert.deepEqual([f.total,f.paid,f.rate,f.due,f.victim,f.insurer,...f.layers],expected)
 assert.equal(f.victim+f.paid,f.total)
 assert.equal(f.victim+f.insurer,f.due)
 assert.equal(f.layers.reduce((x,y)=>x+y,0),f.victim)
 assert.notEqual(f.short*f.rate/100,f.victim)
}
assert.deepEqual(statutory43(),{loss:1_000_000_000,cap:1_000_000_000,covered:1_000_000_000})
assert.deepEqual(neighbour47(),{total:20_000_000,liability:10_000_000,company:3_000_000,worker:7_000_000,a:0,c:6_500_000,buildingPayment:98_800_000})
let casesTested=0
for(const id of Object.keys(conditionSizes) as ConditionId[]){
 const size=conditionSizes[id]
 let marks=''
 for(let i=0;i<size;i++){
  assert.equal(resumeCondition(marks),i)
  marks=updateCondition(id,marks,i,false)
  assert(validConditions(id,marks))
  assert.equal(marks,'2'.repeat(i+1)+'0'.repeat(size-i-1))
  casesTested++
 }
 for(let i=0;i<size;i++){
  assert.equal(resumeCondition(marks),i)
  marks=updateCondition(id,marks,i,true)
  assert.equal(updateCondition(id,marks,-1,false),marks)
  assert.equal(updateCondition(id,marks,size,false),marks)
 }
 assert.equal(marks,'1'.repeat(size))
 assert.equal(resumeCondition(marks),0)
 for(const v of ['0'.repeat(size),marks+'1','3'.repeat(size),['1'],{},null])assert(!validConditions(id,v))
}
console.log('OK · 재물 4회차 이웃 피해와 대위, 그림 비교 조건',casesTested,'개 오답·복원·재도전')
