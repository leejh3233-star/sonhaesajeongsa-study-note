import assert from 'node:assert/strict'
import {yearly,disappearing,contribution,recovery,surplus,layer,collision,careBand} from '../src/learn/riskScenarios'
let rows=0
for(const loss of [0,50000,99999,100000,100001,150000,200000,375000,400000,750000,899999,900000,1050000,2100000,3000000]){
 for(const used of [0,120000,200000,260000]){
   const a=yearly(loss,200000,used)
   assert.equal(a.paid+a.deduct,loss)
   assert.equal(a.deduct,Math.min(200000,loss+used)-Math.min(200000,used))
   ++rows
 }
 const d=disappearing(loss)
 assert.equal(d.paid+d.retained,loss)
 assert.equal(d.retained,loss>=2100000?0:loss<=100000?loss:Math.ceil((2100000-loss)/20-0.5))
 const current=layer(loss)
 assert.equal(current.net+current.recover,loss)
 assert.equal(current.after,Math.max(0,loss-900000))
 assert.equal(current.recover,Math.max(0,Math.min(loss,900000)-400000))
 const {claim,recover}=recovery(loss)
 assert.equal(claim+recover,Math.min(1000000,loss))
 assert(claim<=200000&&recover<=800000)
 assert(!recover||claim===200000)
 for(const limit of [0,500000,1000000,2000000]){
  const v=surplus(limit,loss)
  assert.equal(v.recover+v.net,Math.min(limit,loss))
  assert(v.recover<=v.ceded)
  assert(v.net<=500000)
  ++rows
 }
}
for(let pct=0;pct<=100;pct++){
 const x=collision(3000000,1000000,pct)
 const y=collision(1000000,3000000,100-pct)
 assert(x.net===-y.net)
 assert.equal(x.toA,30000*(100-pct))
 assert.equal(x.toB,10000*pct)
 assert.equal(x.net,40000*pct-3000000)
 ++rows
}
assert.deepEqual([0,1,2,3,4].map(i=>contribution(i*20000000,false,10000000,0).paid),[0,2500000,5000000,7500000,10000000])
assert.equal(contribution(60000000,true).paid,30000000)
assert.equal(contribution(60000000,false).paid,27500000)
for(const [value,grade] of [[95,'1등급'],[94.9,'2등급'],[75,'2등급'],[74.99,'3등급'],[60,'3등급'],[59.9,'4등급'],[51,'4등급'],[50.9,'5등급'],[45,'5등급'],[44.99,'인지지원등급']] as const){
 assert.equal(careBand(value,true),grade)
 assert.equal(careBand(value,false),value<51?'법정 치매 요건 미충족':grade)
 rows+=2
}
console.log('PASS 자기부담·비례보상·대위·재보험·교차책임·장기요양',rows+7,'건')
