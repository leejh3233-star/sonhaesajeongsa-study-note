// 2차 원문의 요구사항에서 예시의 해당 문단까지, 기기 안에 저장된 항목 표시까지 대조한다.
import assert from 'node:assert/strict'
import {answerSteps,exampleLines,stepFor,startItem} from '../src/learn/answerParts'
import {demands,markItem,pointLabel,promptText} from '../src/learn/demands'
import {answerLines} from '../src/lib/answerLayout'
import {secondLesson} from '../src/lib/basicLessons'
import {moneyText} from '../src/lib/money'
import {sayParts} from '../src/learn/say'
import {worked} from '../src/learn/library'
import papers from '../src/papers.json'

const all=papers.map(p=>p.id).sort()
assert.deepEqual(Object.keys(answerSteps).sort(),all)
assert.deepEqual(Object.keys(demands).sort(),all)
assert(!stepFor('찾을 수 없는 문제',0))
let total=0,joint=0,conditions=0,labelled=0,paragraphs=0
for(const id of all){
 const rows=demands[id],steps=answerSteps[id],note=secondLesson({id,group:''})?.note
 assert(note&&note[0]&&note[1],id)
 const parts=exampleLines(id)
 assert.equal(parts.join('\n'),note[0].split(/\n+/).map(x=>x.trim()).filter(Boolean).join('\n'),id)
 assert.equal(steps.length,rows.length,id)
 assert(!stepFor(id,rows.length)&&!stepFor(id,-1),id)
 assert.equal(new Set(steps.map(s=>s[1])).size,rows.length,id)
 const seen=new Set<number>()
 assert.equal(startItem(id,''),0,id)
 let marks=''
 for(const [i,row]of rows.entries()){
   const tag=id+' '+(i+1)
   const item=stepFor(id,i)
   assert(item&&item.text&&item.why,tag)
   assert.deepEqual(row,item.row,tag)
   assert.equal(item.why,note[1],tag)
   assert.equal(item.condition,worked[id][10]||'',tag)
   assert(item.hint.trim()===item.hint&&item.hint.length>=6&&item.hint.length<=81&&item.hint!==row[2],tag)
   assert(!/[|:;<>]|초등학생|공식 정답|^정답|https?:|undefined|null|NaN|�/.test(item.hint),item.hint)
   const code=steps[i][0]
   assert(/^[1-9A-Z]+$/.test(code),tag)
   const group=[...code].map(s=>parseInt(s,36)-1)
   assert.deepEqual(item.indices,[...new Set(group)].sort((a,b)=>a-b),tag)
   assert.equal(item.text,group.map(n=>parts[n]).join('\n'),tag)
   assert.equal(item.shared,steps.some(([s],j)=>j!==i&&[...s].some(c=>code.includes(c))),tag)
   group.forEach(n=>seen.add(n))
   const lines=answerLines(item.text)
   assert(lines.length>0&&lines.every(x=>x.text&&moneyText(x.text)),tag)
   for(const s of [promptText(row),item.hint,item.text,item.why,item.condition].filter(Boolean)){
    const audio=sayParts(s)
    assert(audio.length&&audio.every(x=>x&&x.length<=120&&!/undefined|NaN|�/.test(x)),tag)
   }
   assert.equal(startItem(id,marks),i,tag)
   marks=markItem(id,marks,i,'1')
   const retry=markItem(id,'',i,'2')
   assert.equal(startItem(id,retry),i,tag)
   assert.equal(markItem(id,retry,i,'2'),'',tag)
   assert.equal(markItem(id,retry,i,'1')[i],'1',tag)
   total++
   if(item.shared)joint++
   if(pointLabel(row))labelled++
   if(item.condition)conditions++
 }
 assert.equal(marks,'1'.repeat(rows.length))
 assert.equal(startItem(id,marks),0)
 assert.equal(seen.size,parts.length,id+' 연결이 빠진 문단')
 paragraphs+=parts.length
}
assert.match(sayParts('순효과 (−)15,000원')[0],/마이너스\s*만오천원/)
assert.match(sayParts('현금 유입 (+)5,000원')[0],/플러스\s*오천원/)
const line=answerLines('20×1년 말 = 20×1 + 10원')[0]
assert.equal(line.text,'20×1년 말 = 20 × 1 + 10원')
assert(sayParts(line.text)[0].includes('이십 엑스 일년'))
assert.match(stepFor('재물-회계원리-49-4',0)!.text,/80억 원/)
assert.match(stepFor('재물-회계원리-49-4',1)!.text,/차이는 0원/)
assert.match(stepFor('신체-의학이론-43-10',1)!.condition,/2023년/)
assert.match(stepFor('신체-의학이론-48-10',2)!.text,/우심방 .*좌심방/s)
assert.match(stepFor('신체-의학이론-47-4',2)!.text,/정중신경/)
assert.doesNotMatch(stepFor('신체-의학이론-47-4',2)!.text,/척골신경/)
assert.deepEqual([all.length,total,labelled],[954,1886,712])
console.log('PASS 항목별 회상',all.length,'문항',total,'물음',labelled,'배점',paragraphs,'문단',joint,'공통 문단 포함',conditions,'전제 포함')
