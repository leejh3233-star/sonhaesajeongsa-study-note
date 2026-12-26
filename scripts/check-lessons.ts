// 실제 자료와 모의 응답으로 검사한다. 시험지나 개인 키를 읽지 않는다.
import assert from "node:assert/strict"
import {answerLines} from "../src/lib/answerLayout"
import {firstLesson,secondLesson} from "../src/lib/basicLessons"
import {paperSolutions} from "../src/lib/paperExamples"
import {firstAnswerKey} from "../src/lib/answerKeys"
import papers from "../src/papers.json"
import {worked} from "../src/learn/library"
import archive from "../src/lib/archiveLessons.json"
import older from "../src/lib/archiveNotes.json"
import business from "../src/lib/businessNotes.json"
import contract from "../src/lib/contractNotes.json"
import theory from "../src/lib/theoryNotes.json"
import body from "../src/lib/bodyLessons.json"
import vehicle from "../src/lib/vehicleLessons.json"
import marine from "../src/lib/marineLessons.json"
import account from "../src/lib/accountLessons.json"

function validate(id:string, note:string[]){
  assert(note.length===2||note.length===3,id)
  for(const field of note.slice(0,2)){
    assert(field.trim().length>=12 && !/TODO|undefined|NaN|�/.test(field),id)
    assert(answerLines(field).length,id)
  }
  if(note.length===3)assert.equal(new URL(note[2]).protocol,"https:",id)
}
const firstIds=new Set<string>()
let individual=0
for(let round=37;round<=49;round++){
  for(const subject of ["보험업법","보험계약법","손해사정이론"]){
    for(let n=1;n<=40;n++){
      const id=[round,subject,n].join("-")
      firstIds.add(id)
      const data=firstLesson(id)
      assert(data,id)
      validate(id,data.note)
      const key=firstAnswerKey(round,subject,n)
      assert.notEqual(key.kind,"unknown",id)
      assert(data.individual,id)
      if(data.individual)individual++
      if(data.items)assert.equal(key.kind,"graded",id)
    }
  }
}
const ids=[business,contract,theory,older,archive.byId].flatMap(o=>Object.keys(o))
assert.equal(ids.length,new Set(ids).size)
for(const id of ids)assert(firstIds.has(id),id)
assert.equal(firstLesson("50-보험업법-1"),undefined)
const groups=new Set(papers.map(p=>p.group))
const secondIds=new Set(papers.map(p=>p.id))
const names=[body,vehicle,marine,account].flatMap(o=>Object.keys(o))
assert.equal(names.length,new Set(names).size)
for(const name of names)assert(groups.has(name)||secondIds.has(name),name)
assert.deepEqual(new Set(Object.keys(worked)),new Set([...firstIds,...secondIds]))
// 중복된 개별 풀이를 남기면 화면이나 추가 해설에서 서로 다른 결론을 낼 수 있다.
const oldNotes=[business,contract,theory,older,body,vehicle,marine,account,paperSolutions]
for(const [id,row] of Object.entries(worked)){
  assert.equal(Number(Boolean(row[2]))+oldNotes.filter(o=>Object.hasOwn(o,id)).length,1,id)
}
let specific=0
for(const p of papers){
  const d=secondLesson(p)
  assert(d,p.id)
  validate(p.id,d.note)
  const example=!!paperSolutions[p.id]
  if(example)assert.equal(d.note[0],paperSolutions[p.id].answer,p.id)
  assert(d.individual,p.id)
  if(d.individual)specific++
}
assert.equal(individual,1560)
assert.equal(specific,954)
assert.equal(groups.size,80)
assert.equal(secondLesson({id:"unknown",group:"unknown"}),undefined)

const sample=answerLines("**정답:** ②입니다.풀이: 근거입니다.①보기 하나 ②보기 둘\n검산\n80,000원−32,000원=48,000원")
assert.deepEqual(sample.filter(r=>r.heading&&!r.lead).map(r=>r.text),["정답","풀이","검산"])
assert.deepEqual(sample.filter(r=>r.lead).map(r=>r.lead),["①","②"])
assert.equal(sample.at(-1)?.text,"80,000원−32,000원 = 48,000원")
assert(sample.at(-1)?.math)
for(const value of ["1.25%","2026. 5. 6. 선고 2002다30206","2014년 1.5배","1,000,000원"]){
  const parts=answerLines(value)
  assert.equal(parts.length,1)
  assert.equal(parts[0].text,value)
  assert(!parts[0].lead)
}
const accounting=(n:number)=>secondLesson({id:"재물-회계원리-49-"+n,group:""})!.note.join("\n")
function contains(n:number,amount:number){
  assert(accounting(n).includes(amount.toLocaleString("en-US")+"원"),"회계원리 "+n)
}
const start=Math.round(100000*.683+8000*3.1699)
const after1=start+Math.round(start*.10)-8000
const interest=Math.round(after1*.10),left=(after1+interest-8000)/2
contains(7,left)
contains(7,interest-(left-(52000-4000)))
contains(8,-400000+50*5500+100000+300000)
contains(9,20000+101000-95196)
contains(11,420000+(420000-(44000+66000-20000))+47000-30000+20000-58000)
contains(12,2000*(600+.5*250))
console.log("기본 해설 · 1차 개별",individual,"개념",1560-individual,"· 2차 개별",specific,"개념",papers.length-specific,"· 계산·줄바꿈 검사 통과")
