import assert from 'node:assert/strict'
import papers from '../src/papers.json'
import {demands,demandKinds,questionStyles,markItem,patternStats,pointLabel,validMarks,promptText} from '../src/learn/demands'
import {contents,worked} from '../src/learn/library'
import {roundList} from '../src/learn/scoring'
import {spoken,sayParts} from '../src/learn/say'

assert.deepEqual(Object.keys(demands).sort(),papers.map(p=>p.id).sort())
const topics=new Map<string,number>(),sheets=new Map<string,number>()
let count=0,split=0,each=0,marked=0,steps=0
const firstCodes=['B','C','R']
const style=(id:string)=>worked[id][11]
for(const p of papers){
 const k=worked[p.id][0][0]
 assert.equal(contents[k][0],p.subject)
 const key=k+p.round
 sheets.set(key,(sheets.get(key)||0)+p.points)
 const items=demands[p.id]
 assert.ok(items.length&&items.length<=16)
 assert.equal(new Set(items.map(v=>v[2])).size,items.length)
 assert.equal(validMarks(p.id,''),true)
 for(const invalid of ['000','x',{},null,'','110',1,'1\n',Array(items.length).fill(1),'1'.repeat(items.length+1),'0'.repeat(items.length)]){
  if(invalid===''||invalid==='110'&&items.length===3)continue
  assert.equal(validMarks(p.id,invalid),false)
 }
 if(items[0][1]){
   split++
   assert.equal(items.reduce((s,item)=>s+item[1],0),p.points)
   assert.ok(items.every(item=>item[1]>0))
 }else assert.ok(items.every(item=>item[1]===0))
 for(const [i,item]of items.entries()){
  count++
  const [labels,points,question,n]=item
  assert.equal(item.length,n?4:3)
  assert.match(labels,/^[a-z]+$/)
  assert.equal(labels.length,new Set(labels).size)
  for(const label of labels){
    assert.ok(demandKinds[k][label],p.id+' '+label)
    topics.set(k+label,(topics.get(k+label)||0)+1)
  }
  assert.equal(question.trim(),question)
  assert.ok(question.length>=4&&question.length<=74)
  assert.doesNotMatch(question,/준비 중|undefined|NaN|<|>|[\n\r�]|초등학생|공식 정답/)
  if(n){each++;assert.ok(n>=2&&Number.isInteger(n));assert.equal(pointLabel(item),'각 '+points/n+'점 · '+n+'개')}
  else assert.equal(pointLabel(item),points?points+'점':'')
  if(points)marked++
  const audio=sayParts(promptText(item)).join(' ')
  assert.doesNotMatch(audio,/undefined|NaN|[①-⑳㉮-㉻]/)
  if(/20[×xX]\d년/.test(question)){assert.doesNotMatch(audio,/곱하기/);assert.match(audio,/이십 엑스/)}
  const yes=markItem(p.id,'',i,'1'),no=markItem(p.id,yes,i,'2')
  assert.ok(validMarks(p.id,yes)&&validMarks(p.id,no))
  assert.equal(yes[i],'1')
  assert.equal(no[i],'2')
  assert.equal(markItem(p.id,yes,i,'1'),'')
  assert.equal(markItem(p.id,no,i,'2'),'')
  assert.equal(markItem(p.id,no,i,'1'),yes)
  steps+=5
 }
}
assert.equal(sheets.size,117)
for(const [paper,n]of sheets)assert.equal(n,100,paper)
assert.deepEqual([count,split,each,marked],[1886,305,22,712])
assert.equal(spoken('20×1년'),'이십 엑스 일년')
assert.equal(spoken('20X1년과 20X2년'),'이십 엑스 일년과 이십 엑스 이년')
assert.ok(spoken('20×1 = 20').includes('곱하기'))
assert.equal(validMarks('absent','1'),false)
assert.equal(validMarks('신체-의학이론-49-5','102'),true)
assert.equal(validMarks('신체-의학이론-49-5','1201'),false)
assert.deepEqual(demands['신체-의학이론-49-5'].map(r=>r[1]),[4,3,3])
assert.deepEqual(demands['차량-구조·정비-38-4'].map(r=>r[1]),[2.5,2.5,2.5,2.5])
const first=Object.keys(worked).filter(k=>/^\d/.test(k)).map(id=>{
 const [round,subject,n]=id.split('-')
 return {id,round:+round,number:+n,subject,topic:worked[id][1],points:0}
})
let firstN=0,groups=0,cases=0,unique=0
for(const code of Object.keys(contents)){
 const objective=firstCodes.includes(code)
 const items=(objective?first:papers).filter(p=>p.subject===contents[code][0])
 const stats=patternStats(code,items,style)
 assert.equal(stats.length,Object.keys(objective?questionStyles:demandKinds[code]).length)
 assert.ok(stats.length)
 groups+=stats.length
 const seen=new Set<string>()
 for(const g of stats){
  const list=items.filter(q=>objective?style(q.id)===g.key:demands[q.id].some(([s])=>s.includes(g.key)))
  assert.equal(g.questions.length,list.length)
  assert.equal(g.questions.length,new Set(g.questions.map(p=>p.id)).size)
  assert.deepEqual(g.questions.map(q=>q.id).sort(),list.map(q=>q.id).sort())
  assert.equal(g.years.size,new Set(list.map(q=>q.round)).size)
  assert.equal(g.hits,roundList.slice(-5).filter(y=>list.some(p=>p.round===y)).length)
  assert.ok(g.name.trim()&&g.cue.length>25)
  for(const q of g.questions){cases++;seen.add(q.id)}
  if(objective)firstN+=g.questions.length
  else assert.ok(topics.has(code+g.key))
 }
 const expected=items.filter(p=>!objective||style(p.id)!=='a')
 assert.equal(seen.size,expected.length)
 unique+=seen.size
 console.log('OK',contents[code][0],stats.length,'유형',seen.size,'문제',stats[0].name,stats[0].questions.length,stats[0].years.size+'회')
}
assert.equal(unique,2506)
assert.equal(firstN,1552)
console.log('PASS',{questions:papers.length,count,split,each,marked,steps,types:topics.size,groups,cases,unique})
