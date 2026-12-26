// bun scripts/check-training.ts · 브라우저 저장소 대신 시험용 메모리만 사용한다.
import assert from 'node:assert/strict'
import type {Mock} from '../src/learn/mockPaper'
const db=new Map<string,string>()
let full=false
const memory={
 getItem:(k:string)=>db.get(k)??null,
 setItem:(k:string,s:string)=>{if(full)throw Error('용량');db.set(k,s)}
}
Object.assign(globalThis,{location:{hash:'#공통',protocol:'file:'},window:{addEventListener(){},dispatchEvent(){},localStorage:memory},
 document:{documentElement:{dataset:{}}},localStorage:memory})
const {prefix}=await import('../src/course')
const {allRounds,mockKey,minute,phase,entryAt,startMock,saveMock,finishPart,mockChoice,mockResult,mockRecords,mockRows}=await import('../src/learn/mockPaper')
const {eventStamp,essayRecords,essayKey,submitHistory,updateRows,firstKey,recordPick,rubricScore}=await import('../src/learn/attempts')
const initial=startMock(38)
assert.equal(prefix,'sonhae-study:v2:공통:')
assert.equal(allRounds.length,13)
let multi=0,excluded=0,gradable=0
for(const round of allRounds){
 const row=startMock(round)
 const choices=Array.from(row.answers,(_,i)=>{
  const {key}=entryAt(round,i)
  assert.notEqual(key.kind,'unknown')
  if(key.kind!=='graded'){excluded++;return '0'}
  if(key.answers.length>1)multi++
  gradable++
  return String(key.answers.at(-1))
 }).join('')
 const blank=mockResult(row),perfect=mockResult({...row,answers:choices})
 assert.equal(perfect.mean,100)
 assert.equal(perfect.meets,true)
 assert.equal(blank.mean,0)
 assert.equal(blank.meets,false)
 assert.equal(blank.below.length,3)
 assert.deepEqual(perfect.totals.map(r=>r.missing),[0,0,0])
 assert.equal(blank.totals.reduce((n,t)=>n+t.missing,0),choices.replaceAll('0','').length)
}
assert.deepEqual([gradable,multi,excluded],[1552,7,8])
const target=(scores:number[])=>mockResult({...initial,answers:Array.from(initial.answers,(_,i)=>{
 const {key}=entryAt(initial.round,i)
 assert.ok(key.kind==='graded')
 return i%40<scores[Math.floor(i/40)]?key.answers[0]:0
}).join('')})
assert.equal(target([16,24,32]).mean,60)
assert.equal(target([16,24,32]).meets,true)
assert.equal(target([15,40,40]).meets,false)
assert.equal(target([16,24,31]).meets,false)
assert.equal(target([24,24,24]).meets,true)
const t=initial.at
for(const [ms,state]of [[0,'first'],[80*minute-1,'first'],[80*minute,'break'],[110*minute-1,'break'],[110*minute,'second'],[150*minute,'result']]as const)
 assert.equal(phase(initial,t+ms).step,state)
for(const [ms,index,pick]of [[-1,0,1],[0,80,1],[81*minute,15,2],[112*minute,30,2],[60,0,5],[60,0,1.5],[60,0,-1],[150*minute,100,1]]){
 assert.equal(mockChoice(initial,t+ms,index,pick),initial)
}
const first=mockChoice(initial,t+1,79,4)
assert.equal(first.answers[79],'4')
const rest=finishPart(first,t+1000,'first')
assert.equal(phase(rest,t+1050).step,'break')
const second=finishPart(rest,t+1200,'break')
assert.equal(phase(second,t+1300).step,'second')
const marked=mockChoice(second,t+1500,80,3)
assert.equal(marked.answers[80],'3')
const done=finishPart(marked,t+2000,'second')
assert.equal(phase(done,t+2400).step,'result')
assert(mockRecords.safeParse([done]).success)
assert(!mockRecords.safeParse([done,done]).success)
for(const bad of [{answers:'a'.repeat(120)},{round:99},{end:first.at-100},{id:''},{firstEnd:first.at+90*minute},{notes:'임의 값'}]){
 assert(!mockRecords.safeParse([{...first,...bad}]).success)
}
assert(saveMock(initial))
assert.equal(saveMock(startMock(38)),undefined)
const reordered=Object.fromEntries(Object.entries(initial).reverse()) as Mock
assert(saveMock(first,reordered))
assert.equal(saveMock(rest,initial),undefined)
assert.deepEqual(mockRows(),[first])
assert(saveMock(rest,first));assert(saveMock(second,rest));assert(saveMock(marked,second));assert(saveMock(done,marked))
assert.deepEqual(mockRows(),[done])
const key=prefix+mockKey,raw=db.get(key)!
db.set(key,'[invalid')
assert.equal(saveMock(startMock(49)),undefined)
assert.equal(db.get(key),'[invalid')
db.set(key,raw)
full=true
assert.equal(saveMock({...done,end:t+3000},done),undefined)
assert.equal(db.get(key),raw)
full=false
const id='38-보험계약법-1'
assert.equal(recordPick(id,2,'exam')?.length,1)
assert.equal(recordPick(id,1,'reader')?.length,2)
assert.equal(recordPick(id,5,'exam'),undefined)
assert.equal(JSON.parse(db.get(prefix+firstKey(id))!).length,2)
const essay={...eventStamp(),text:'자료를 확인하고 근거와 결론을 썼다.',elapsed:120,limit:120,marks:'222x22',done:true,mode:'exam' as const}
for(const [marks,expected]of [['222x22',100],['111x1x',50],['------',null],['111102',50],['000000',0],['212012',67]]as const)
 assert.equal(rubricScore({marks}),expected)
assert(essayRecords.safeParse([essay]).success)
assert(essayRecords.safeParse([{...essay,elapsed:0,marks:'222x2x'}]).success)
assert(!essayRecords.safeParse([{...essay,marks:'222x-2'}]).success)
assert(!essayRecords.safeParse([{...essay,elapsed:125}]).success)
assert(!essayRecords.safeParse([{...essay,text:'   '}]).success)
const store=essayKey('연습')
assert(updateRows(store,essayRecords,()=>[essay]))
const newer={...essay,...eventStamp(),at:essay.at+10}
assert(!updateRows(store,essayRecords,rows=>{
 memory.setItem(prefix+store,JSON.stringify([newer]))
 return [...rows,{...newer,text:'기존 창'}]
}))
assert.deepEqual(submitHistory('연습'),[newer])
console.log('PASS 모의 13회 · 1,552 채점 7 복수 8 제외 · 40점·60점 경계 · 종료 시각 · 자기채점·동시 수정·용량·손상')
