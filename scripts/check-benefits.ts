import assert from 'node:assert/strict'
import {injuryAwards,lossBand} from '../src/learn/injury2021'
import {worked} from '../src/learn/library'
import {studyAmounts} from '../src/learn/studyAmounts'

const [, ,answer,lesson]=worked['신체-자동차보험-44-3']
// 원본 약관의 표는 만 원 단위이며 9급과 10급의 경계가 다르다.
const grades=[200,176,152,128,75,50,40,30,25,20,20,15,15,15].map(x=>x*10000)
assert.deepEqual(injuryAwards,grades)
const values=(s:string)=>[...s.matchAll(/([\d,]+)원/g)].map(m=>Number(m[1].replaceAll(',','')))
const injury=answer.split('②')[1].split('③')[0]
assert.deepEqual(values(injury),[...grades.slice(0,10),grades[11]])
assert(injury.includes('9급은 250,000원, 10~11급은 각 200,000원, 12~14급은 각 150,000원'))
const ranges=[
  [0,5,50],[5,9,80],[9,14,100],[14,20,120],
  [20,27,160],[27,35,200],[35,45,240],[45,50,400]
]
for(const [start,end,x] of ranges){
 for(const rate of [start||.001,(start+end)/2,end-.001]){
   assert.deepEqual(lossBand(rate),{start,end,amount:x*10000})
 }
}
for(const rate of [NaN,-1,0,50,50.01,100])assert.equal(lossBand(rate),null)
assert.deepEqual(values(lesson).slice(0,8),ranges.map(r=>r[2]*10000).reverse())
assert.equal(studyAmounts.A3a(0)[0],lossBand(49)?.amount)
assert.deepEqual([1,2,3,4].map(n=>studyAmounts.A3a(n).at(-1)),[4500,4000,8000,5000].map(x=>x*4250))
console.log('PASS 제44회 자동차보험 부상 위자료 14급수 · 상실률 8구간 · 50% 계산 4조건')
