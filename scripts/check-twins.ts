// bun scripts/check-twins.ts · 원문을 따로 반입하지 않고 공식 정답표와 이론서 분류를 비교한다.
import assert from 'node:assert/strict'
import papers from '../src/papers.json'
import first from '../src/firstIndex.json'
import {firstAnswerKey} from '../src/lib/answerKeys'
import {studyOnly,forPractice,preferred} from '../src/learn/coverage'
import {moneyText} from '../src/lib/money'
import {sayParts} from '../src/learn/say'
import {contents,courseContents,worked} from '../src/learn/library'
import {table,chapterAt,position} from '../src/learn/outline'
import data from '../src/learn/twins.json'
import {twins,twinCues,validPair,byFrequency,chapterCounts,orderFor,correctSide,wins,chooseSide,type TwinRun} from '../src/learn/twins'
const pool=[...papers,...first.flatMap(({subject,round,year,count,url})=>Array.from({length:count},(_,i)=>{
 const number=i+1,id=[round,subject,number].join('-')
 return {year,round,subject,url,number,id,topic:worked[id][1],skill:'객관식',points:0,group:'',track:'공통'}
}))]
assert.equal(new Set(pool.map(p=>p.id)).size,2514)
const wrong=Object.keys(twins).filter(k=>!chapterAt[k])
assert.deepEqual(wrong,[])
const all=Object.values(table).flat().map(ch=>ch.ids[0]).sort()
assert.equal(all.length,178)
assert.deepEqual(Object.keys(data).sort(),all)
assert.deepEqual(Object.keys(twins).sort(),all)
assert.deepEqual(Object.keys(twinCues).sort(),all)
let solutions=0,invalid=0,clips=0
const included=new Set<string>(),sources=new Set<string>(),questions=new Set<string>()
assert.equal(pool.filter(p=>studyOnly(p).startsWith('전항 인정')).length,7)
assert.deepEqual(pool.filter(p=>studyOnly(p).startsWith('개념 연습')).map(p=>p.id),['48-손해사정이론-37'])
assert.equal(pool.filter(forPractice).length,2506)
const limits:Record<string,number[]>={B:[18,519],C:[39,518],R:[40,515],M:[7,131],W:[7,93],D:[6,74],A:[8,74],K:[10,191],S:[12,116],F:[13,93],E:[9,91],V:[9,91]}
for(const [part,[chapters,total]]of Object.entries(limits)){
 const subset=pool.filter(p=>p.subject===contents[part][0])
 const isFirst='BCR'.includes(part)
 const track=Object.keys(courseContents).find(k=>courseContents[k].includes(part))!
 const enabled=subset.filter(p=>!isFirst||firstAnswerKey(p.round,p.subject,p.number).kind==='graded')
 assert.deepEqual(subset.filter(forPractice),enabled)
 assert.ok(forPractice(preferred([...subset.filter(studyOnly),...enabled])))
 assert.equal(enabled.length,total,part)
 const sorted=Object.values(chapterCounts(part,pool)).sort(byFrequency)
 assert.equal(sorted.length,chapters)
 assert.equal(sorted.reduce((s,c)=>s+c.excluded,0),subset.length-enabled.length)
 assert.equal(sorted.reduce((s,c)=>s+c.score,0),isFirst?0:1300)
 let n=0
 for(const [i,c]of sorted.entries()){
  const key=c.first
  const chapter=chapterAt[key]
  assert.equal(position('twin:'+key,track),key)
  const list=subset.filter(p=>chapter.ids.includes(worked[p.id][0]))
  assert.deepEqual(c.questions.map(q=>q.id).sort(),list.map(q=>q.id).sort())
  for(const q of c.questions){assert.ok(!included.has(q.id));included.add(q.id);if(forPractice(q))n++}
  assert.equal(c.excluded,list.filter(p=>!enabled.includes(p)).length)
  assert.equal(c.years.size,new Set(list.map(p=>p.round)).size)
  assert.ok(c.years.size>=2&&c.years.size<=13)
  assert.equal(c.hits,new Set(list.filter(p=>p.round>=45).map(p=>p.round)).size)
  assert.equal(c.score,list.reduce((s,p)=>s+p.points,0))
  if(key==='E22')assert.deepEqual([c.questions.length,c.years.size,c.score],[15,12,230])
  if(i){
   const prior=sorted[i-1]
   const expected=prior.years.size-c.years.size||prior.hits-c.hits||prior.questions.length-c.questions.length||chapter.index-chapterAt[prior.first].index
   assert.ok(expected>0,key)
  }
  const [title,tip,both]=twins[key]
  const cues=twinCues[key]
  assert.equal(cues.length,2,key)
  assert.ok(cues.every(c=>c.length>=3&&c.length<=32),key+' '+cues)
  assert.notEqual(cues[0],cues[1],key)
  assert.ok(title.length>=6&&tip.length>=12)
  const examples=both.map(([id])=>list.find(q=>q.id===id)!)
  assert.ok(examples.every(q=>!!q&&enabled.includes(q)),key)
  assert.notEqual(examples[0].round,examples[1].round,key)
  assert.ok(examples.every(q=>q.year===q.round+1977&&worked[q.id][9]?.length),key)
  assert.notEqual(both[0][2].replace(/\s/g,''),both[1][2].replace(/\s/g,''),key)
  for(const [id,prompt,answer,why] of both){
   assert.ok(!sources.has(id),id);sources.add(id)
   assert.ok(!questions.has(prompt),prompt);questions.add(prompt)
   assert.ok(prompt.length<=100&&prompt.length>=9&&answer.length<=40&&why.length>=12,id)
   assert.doesNotMatch(prompt,/같은 두 장해|같은 방식으로|윗문제|앞의 문제|위 문제|첫 사례처럼|앞에서 구한/,key)
   const cue=cues[both[0][0]===id?0:1]
   for(const s of [title,tip,prompt,answer,why,cue]){
    assert.equal(s.trim(),s)
    assert.doesNotMatch(s,/초등학생|미작성|준비 중|undefined|NaN|[\n\r�]|공식 정답|이렇게 바꿔 내요|[가-힣]\([이가을를]\)/,id)
    assert.doesNotMatch(s,/(?<![\d.,])\d{4,}(?=(?:조|억|만|천)?\s*(?:원|달러|유로))/,id)
    assert.equal(moneyText(s),s,id+' '+s)
   }
   const audio=sayParts([prompt,cue,answer,why,tip].join('\n')).join(' ')
   assert.doesNotMatch(audio,/undefined|NaN|[㉮-㉻]/)
   assert.ok(audio.length>20)
   clips++
  }
  // 2가지 제시 순서 × 각 문항 보기 2가지씩 × 각 4종 응답
  const draws=new Set()
  for(let seed=0;seed<8;seed++){
    const sample={seed,turn:0,picks:[]}
    const cases=[correctSide(seed,0),correctSide(seed,1)]
    assert.deepEqual([...cases].sort(),[0,1])
    const buttons=[orderFor(sample),orderFor({...sample,turn:1})]
    for(const b of buttons)assert.deepEqual([...b].sort(),[0,1])
    draws.add([cases[0],buttons[0][0],buttons[1][0]].join(''))
    for(const a of [0,1])for(const b of [0,1]){
     const one=chooseSide(sample,buttons[0][a])
     assert.ok(validPair(one))
     assert.equal(chooseSide(one,1-a),one)
     const done=chooseSide({...one,turn:1},buttons[1][b])
     assert.ok(validPair(done)&&validPair({...done,turn:0}))
     assert.equal(wins(done),Number(buttons[0][a]===cases[0])+Number(buttons[1][b]===cases[1]))
     assert.equal(chooseSide(done,b),done)
     solutions++
    }
  }
  assert.equal(draws.size,8)
 }
 assert.equal(n,total)
}
assert.equal(included.size,2514);assert.equal(sources.size,356)
// 숫자를 답으로 고르는 비교 연습은 조건을 대입해 양쪽 값을 독립적으로 재계산한다.
const numeric:Record<string,[number,number,string]>={
 C108:[Math.min(16,20),20*16/(16+14+10),'억 원'],
 C8:[100*10/10,100*6/10,'%'],
 C210:[6000000*2,Math.min(6000000*2,9000000),'원'],
 R6:[3000000-1000000,3000000>1000000?3000000:0,'원'],
 R137:[2000*5000/10000,Math.min(2000,5000),'만 원'],
 R7:[Math.min(12000/3,1000),Math.min(12000/3,3000),'만 원씩'],
 W1:[100-100*.75*.8,90-90*.75*.8,'%'],
 K5:[120000*6/24,120000*6/30,'원'],
 K42:[400*.5,400*0,'개 몫'],
 S16:[(100*.1-6)/100*100,49/98*100,'%'],
 S39:[2+15-10,100-80,'일'],
 F7:[3/5*100,3.2/8*100,'%'],
 F14:[500000*4/(4+6),500000*4/(4+1),'원']
}
for(const [key,[a,b,suffix]] of Object.entries(numeric)){
 assert.deepEqual(twins[key][2].map(row=>row[2]),[a,b].map(n=>n.toLocaleString('ko-KR')+suffix),key)
}
assert.deepEqual(twins.R221[2].map(c=>c[2]),['리스크의 인정(위험 감수)','최종적 명백한 기회'])
assert.match(twins.V27[2][0][3],/대체부품.*더 넓은/)
const run:TwinRun={seed:0,turn:0,picks:[]}
for(const bad of [null,undefined,[],{},'4',true,{...run,turn:1},{...run,turn:-1},{...run,turn:2},{...run,seed:-1},{...run,seed:8},{...run,seed:2.3},{...run,picks:'1'},{...run,picks:[-1]},{...run,picks:[true]},{...run,picks:[0,1,0]},{...run,slot:1}]){
 assert.equal(validPair(bad),false)
 invalid++
}
for(const input of [-1,2,NaN,0.1])assert.equal(chooseSide(run,input),run)
assert.equal(position('twin:B11','공통'),undefined)
assert.equal(position('twin:E22','신체'),undefined)
console.log('장별 기출과 구별 연습',all.length,'장',included.size,'기출',sources.size,'개 응용',solutions,'가지 응답',invalid,'가지 오류 입력 차단',clips,'개 낭독문 구성')
