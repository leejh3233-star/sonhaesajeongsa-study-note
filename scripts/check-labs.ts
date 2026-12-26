import assert from 'node:assert/strict'
import {units,worked} from '../src/learn/library'
Object.assign(globalThis,{document:{documentElement:{dataset:{}}},window:{addEventListener(){}}})
const {loadBook}=await import('../src/learn/PaperScenes')
const {legal}=await import('../src/learn/LawLab')

const {priceQuestions}=await import('../src/learn/vehicleCases')
const seen=new Set<string>(),linked=new Set<string>()
function check(unit:string,ids:string[],extra=false){
 assert(units[unit],unit)
 if(!extra){assert(!seen.has(unit),unit);seen.add(unit)}
 for(const id of ids){
  assert.equal(worked[id]?.[0],unit,unit+' → '+id+' 단원 불일치')
  assert(!linked.has(id),id)
  linked.add(id)
 }
}
for(const [subject,load] of Object.entries(loadBook)){
 const {exerciseSet,paperScenes,byQuestion}=await load()
 for(const [unit,info] of Object.entries(exerciseSet)){
 assert.equal(unit[0],subject)
 assert.ok(info[0]&&info[3],unit)
 assert.equal(typeof info[1],'function',unit)
 check(unit,info[2])
}
for(const [key,[title,component,ids,source]] of Object.entries(paperScenes)){
 const unit=key.replace(/[a-z]+$/,'')
 assert.equal(unit[0],subject)
 assert.ok(title&&source&&ids.length,key)
 assert.equal(typeof component,'function',key)
 for(const id of ids)assert.equal(byQuestion[id],key)
 check(unit,ids,true)
}
}
for(const [unit,info] of Object.entries(legal))check(unit,info[1])
for(const id of Object.keys(units))assert(seen.has(id),'그림 연습 '+id)
// 시세하락손해 두 이론 문제에는 비율 그림과 조작형 계산기가 모두 있다.
assert.deepEqual(priceQuestions.filter(id=>linked.has(id)),['41-손해사정이론-8','47-손해사정이론-29'])
for(const id of priceQuestions){
 assert(worked[id],id)
 linked.add(id)
}
assert.deepEqual(linked,new Set(Object.keys(worked)))
console.log('PASS 그림 연습',seen.size,'단원 · 연결 문항',linked.size)
