import assert from 'node:assert/strict'
import {lessons,relatedMath,mathSections} from '../src/learn/maths'
import {portion} from '../src/learn/parts'
import {scaledInteger,groupAmount} from '../src/learn/mathInput'
import {unitIds,units,courseContents} from '../src/learn/library'
import {spoken} from '../src/learn/say'
import golden from './qa/math-key.json'

for(const [input,precision,out] of [
 ['0.00000001',8,1],['9,999.99999999',8,999999999999],['0.0000001',4,undefined],['10,000',4,100000000],
 ['31',0,31],['',0,undefined],['230,000',0,230000],['1,2,3',0,undefined],['100,000.02',4,1000000200],
 ['1,000,0',0,undefined],['.3',4,undefined],['1.000000000000000001',0,undefined],['1.00',0,1],['0',0,0],
 ['-10',0,undefined],['+20',0,undefined],['1e3',0,undefined],['1.2,0',4,undefined],['9007199254740992',0,undefined]
] as const){
 assert.equal(scaledInteger(input,precision),out,input)
 if(out!==undefined)assert.equal(scaledInteger(groupAmount(input),precision),out)
}
for(const [s,t]of [['20mL','밀리리터'],['몇 mm','밀리미터'],['180mg','밀리그램'],['몇 mg','밀리그램'],['90dB','데시벨'],['2.1kWh','킬로와트시'],['6㎤','세제곱센티미터'],['15kg','킬로그램'],['몇 N','뉴턴'],['3.6V','볼트']])assert(spoken(s).includes(t),s)
assert.equal(groupAmount('0001200.01000009'),'1,200.01000009')
const keys=mathSections.flatMap(group=>group.list)
assert.deepEqual(keys.slice().sort(),Object.keys(lessons).sort())
assert.deepEqual(Object.keys(golden).sort(),Object.keys(lessons).sort())
for(const id of unitIds('K'))assert.ok(relatedMath(id),id)
for(const [track,subjects] of Object.entries(courseContents)){
 for(const id of subjects.flatMap(unitIds)){
  const topic=relatedMath(id)
  if(topic)assert.ok(mathSections.some(s=>(!s.track||s.track===track)&&s.list.includes(topic)),track+units[id].title)
 }
}
for(const [id,expected]of Object.entries(golden)){
 if(/^m[A-Z]/.test(id)){assert.ok(units[id.slice(1)],id);assert.equal(relatedMath(id.slice(1)),id)}
 for(const [n,num] of expected.entries()){
  const ex=lessons[id](!!n)
  assert(Number.isSafeInteger(ex.answer)&&ex.answer>=0,id)
  assert.equal(ex.answer,num,id)
  assert.notEqual(ex.problem,lessons[id](!n).problem)
  assert.equal(ex.rows.length,3,id)
  assert(!portion(id,!!n,0,ex.ratio),id)
  if(ex.ratio!==undefined){
   const bar=portion(id,!!n,3,ex.ratio)!
   assert.ok(bar,id)
   assert.ok(bar.fill>0&&bar.fill<=bar.total,id)
   assert.equal(Math.round(bar.fill*100/bar.total),ex.ratio,id)
   if(id==='share')assert.equal(bar.fill*(n?120000:900000)/bar.total,ex.answer)
  }
  for(const t of [ex.problem,...ex.rows.flat(),ex.check]){
   assert(!/NaN|Infinity|undefined|\d{4,}원/.test(t),id+t)
   assert(!/[+<>×=÷%]/.test(spoken(t)),t)
  }
 }
}
// 비교 기준은 완제품 수의 모든 조합. 남는 시간 때문에 시간당 이익 순서만으로는 틀릴 수 있다.
for(const alt of [true,false]){
 let best=0
 for(let a=0;a<=(alt?4:12);a++){
  for(let b=0;b<=(alt?12:5);b++){
   if(a*(alt?2:3)+b<=12)best=Math.max(best,a*(alt?12000:9000)+b*4000)
  }
 }
 assert.equal(best,lessons.mK50(alt).answer)
}
console.log('PASS 계산 주제',keys.length,'기본·변형',keys.length*2,'원 단위·쉼표·연결·정수 최적해')
