// 판본을 기출 당시에 소급하지 않는지, 읽기 화면에 실제 내용이 들어가는지 확인한다.
import assert from 'node:assert/strict'
import {units,worked} from '../src/learn/library'
import {answerOutline,editionsFor,readingLesson,reviewInfo,checkPoints} from '../src/learn/lessonGuide'
import {cutaways,positions,references} from '../src/learn/vehicleParts'
import versions from '../src/learn/statuteEditions.json'
import chapters from '../src/learn/chapterCases.json'
import {stepFor} from '../src/learn/answerParts'
const date='20261227'
const urls=new Set<string>()
for(const [key,[name,url,day]]of Object.entries(versions)){
 assert.equal(key,name.replace(/\s/g,''))
 const u=new URL(url)
 assert.equal(u.host,'www.law.go.kr')
 assert.match(u.searchParams.get('lsiSeq')||'',/^\d+$/)
 assert.equal(u.searchParams.get('efYd'),day)
 assert.match(day,/^\d{8}$/)
 assert.ok(day<=date)
 urls.add(url)
}
assert.equal(urls.size,58)
const current=[['상법 제650조','https://www.law.go.kr/법령/상법/제650조']]
assert.deepEqual(editionsFor(current,true),[])
assert.deepEqual(editionsFor(current),[versions.상법])
const seen=new Set<string>(),opens=new Map<string,string>()
let linked=0,pinned=0,sources=0,conditions=0,second=0
for(const id of Object.keys(units)){
 const u=readingLesson(id)
 assert(u.scene?.trim()&&u.approach?.trim(),id)
 opens.set(u.first,u.scene)
 assert(u.linked.includes(u.example.id),id)
 assert(u.example.finding?.trim()&&u.example.analysis?.trim(),id)
 assert(u.table.length===3&&u.table.every(row=>row.body&&row.short&&row.label),id)
 if(u.formula)linked++
 const basis=reviewInfo(id)
 assert(!basis.missing&&basis.categories.length>0,id)
 if(basis.editions.length)pinned++
 for(const [,url]of basis.editions)if(urls.has(url))seen.add(url)
}
assert.equal(opens.size,178)
assert.equal(new Set(opens.values()).size,opens.size)
assert.deepEqual([...opens.keys()].sort(),Object.keys(chapters).sort())
assert.equal(linked,256)
assert.equal(pinned,653)
assert.deepEqual([...seen].sort(),[...urls].sort())
for(const [id,row]of Object.entries(worked)){
 const review=reviewInfo(row[0],id)
 if(review.limited)conditions++
 if(review.editions.length)sources++
 assert(!review.missing&&review.categories.length,id)
 for(const [,url,day] of review.editions){
  assert.equal(new URL(url).searchParams.get('efYd'),day)
  assert(review.docs.some(r=>r[1]===url),id)
 }
 if(/^\d/.test(id))continue
 second++
 const outline=answerOutline(id)
 assert(outline.rows.length&&outline.path.length&&outline.revision&&outline.reason,id)
 for(const [i]of outline.rows.entries())assert(stepFor(id,i)?.hint?.trim(),id+' '+i)
}
assert.deepEqual([sources,conditions,second],[1573,16,954])
for(const k of Object.keys(checkPoints))assert(worked[k][10]?.trim()&&checkPoints[k].trim(),k)
for(const [id,point] of Object.entries(positions)){
 const [diagram,n]=point!
 assert(units[id]&&cutaways[diagram]?.parts[n],id)
}
assert.equal(Object.keys(positions).length,17)
assert.equal(Object.values(cutaways).flatMap(s=>s.parts).length,15)
assert(Object.values(references).every(r=>r[0]&&r[1].startsWith('https://')))
console.log('PASS 첫 문단',opens.size,'계산 단원',linked,'법령',seen.size,'시행본 대조',pinned,sources,'전제 확인',conditions,'2차 구성',second)
