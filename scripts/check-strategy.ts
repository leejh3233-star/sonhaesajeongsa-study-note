import assert from 'node:assert/strict'
import {analyze,hundredths,retrospective,summarizeIssues,roundList,practiceTarget} from '../src/learn/scoring'
for(const [s,n] of [['0',0],['0.05',5],['39.99',3999],['40.00',4000],['100.00',10000],['',null],['   ',null]] as const)assert.equal(hundredths(s),n)
for(const raw of ['-1','100.01','00.009','일','8e1','∞','%','.5','0x1','60.'])assert(Number.isNaN(hundredths(raw)))
assert.equal(analyze(['35','70','75']).needed,500)
assert.equal(analyze(['35','70','75']).meanGap,0)
assert.equal(analyze(['40','60','80']).needed,0)
assert.equal(analyze(['39.99','100']).needed,1)
assert.equal(analyze(['39.99','39.99','90']).extra,1000)
assert.equal(analyze(['50','70','59.99']).needed,1)
assert.equal(analyze(['0','80','']).needed,null)
assert.equal(analyze(['40','40','80','80']).needed,0)
assert.equal(analyze(['50','x','100']).total,null)
let runs=0
let scenarios=0
function verifyTarget(list:string[],first:boolean){
 const expected=list.map(s=>Math.round(Number(s)*100))
 const amount=expected.reduce((s,x)=>s+x,0)
 const minimum=Math.max(expected.reduce((s,n)=>s+Math.max(0,4000-n),0),6000*list.length-amount)
 for(let choice=-1;choice<list.length;choice++){
  const plan=practiceTarget(list,first,choice)!
  assert.equal(plan.needed,minimum)
  assert.equal(plan.target,amount+minimum)
  assert.equal(plan.byQuestion,first&&expected.every(n=>n%250===0))
  assert.equal(plan.rows.reduce((s,r)=>s+r.goal,0),plan.target)
  assert.ok(plan.target>=list.length*6000)
  for(const [i,r] of plan.rows.entries()){
   assert.equal(r.score,expected[i])
   assert.ok(r.goal>=4000&&r.goal<=10000&&r.goal>=r.score)
   assert.equal(r.toFloor,Math.max(0,4000-r.score))
   assert.equal(r.toFloor+r.toMean,r.goal-r.score)
   if(choice!==i)assert.ok(r.goal<=Math.max(r.score,6000))
   else assert.equal(r.toMean,Math.min(plan.extra,10000-r.toFloor-r.score))
   if(plan.byQuestion)assert.equal(r.gain%250,0)
   if(!plan.needed){
    assert.ok(r.score-r.allowed>=4000&&amount-r.allowed>=6000*list.length)
    assert.ok(r.score-r.allowed===4000||amount-r.allowed===6000*list.length)
   }
  }
  scenarios++
 }
}
function sweep(list:number[]){
 if(list.length>=2){
  const result=analyze(list.map(String))
  const projected=list.map(x=>Math.max(40,x))
  const addFloor=projected.reduce((s,x,i)=>s+x-list[i],0)
  const addAverage=Math.max(0,list.length*60-projected.reduce((s,x)=>s+x,0))
  assert.equal(result.needed,(addFloor+addAverage)*100)
  verifyTarget(list.map(String),list.length===3)
  runs++
 }
 if(list.length===4)return
 for(const n of [0,25,35,39,40,41,59,60,61,70,100])sweep([...list,n])
}
sweep([])
for(const list of [['39.99','41.25','44.47'],['37.5','45','100'],['0','0','0','0'],['100','61.65'],['60','60','59.99','60'],['40','40','99.99','100']])verifyTarget(list,list.length===3)
assert.equal(practiceTarget(['','80','60'],true),null)
assert.equal(practiceTarget(['120','80'],false),null)
assert.deepEqual(practiceTarget(['35','75','70'],true,1)?.rows.map(r=>r.goal),[4000,7500,7000])
assert.deepEqual(practiceTarget(['30','50','80'],true,1)?.rows.map(r=>r.goal),[4000,6000,8000])
assert.deepEqual(practiceTarget(['30','50','80'],true,2)?.rows.map(r=>r.goal),[4000,5000,9000])
console.log('PASS',scenarios,'과목별 배분 · 100점 상한 · 과락 보완 중복 방지 · 여유 점수')
const sample=roundList.flatMap(round=>[0,1,2].map(number=>({id:round+'-'+number,round,number,points:10,topic:round>=47?'C':number<2?'A':'B'})))
const stats=summarizeIssues(sample,x=>x.topic,new Set(['37-1']))
assert.equal(stats[0].years.size,10)
assert.equal(stats[0].ordered.length,20)
assert.equal(stats[0].flagged[0]?.id,'37-1')
assert.equal(stats[0].hits,2)
assert.equal(stats[2].years.size,3)
assert.equal(stats[2].top,true)
assert.deepEqual(retrospective(sample,x=>x.topic).map(x=>x.matched),[3,3,0,0,0])
console.log('PASS',runs,'score combinations, precision, missing, same round deduplication and retrospective split')

// 회차·연도·공지와 종목을 맞춰 둔다. 고득점과 커트라인 열이 바뀌면 실패한다.
import {published,announcement,publishedScore} from '../src/learn/cutoffs'
assert.deepEqual(published.map(s=>s.round),roundList)
assert.equal(new Set(published.map(announcement)).size,roundList.length)
for(const row of published){
 assert.equal(Number(row.date.slice(0,4)),row.round+1977)
 for(const subject of ['신체','재물','차량'] as const){
  const [cut,top]=row[subject]
  assert(Number.isInteger(cut)&&Number.isInteger(top)&&cut>=4000&&cut<6500&&cut<top&&top<=10000)
  assert.equal(hundredths(publishedScore(cut)),cut)
  assert.equal(hundredths(publishedScore(top)),top)
 }
}
assert.deepEqual(published.at(-1)?.신체,[5583,7238])
assert.deepEqual(published.at(-1)?.재물,[4855,7078])
assert.deepEqual(published.at(-1)?.차량,[5367,7250])
assert.deepEqual(published.at(-2)?.재물,[6011,7756])
assert.equal(publishedScore(published[0].차량[1]),'70.00')
console.log('PASS 종목별 커트라인·최고득점 13회 · 공지 번호와 회차 · 0.01점 단위')
