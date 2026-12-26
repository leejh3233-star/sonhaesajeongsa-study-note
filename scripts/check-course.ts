import assert from 'node:assert/strict'
import {validRecap,notes,chapterAt,table,volumes,checkpointKey,topicAt,topicReview,volumeAt,resumeFor,position} from '../src/learn/outline'
import {courseContents,unitIds,units,worked} from '../src/learn/library'
import {firstLesson,secondLesson} from '../src/lib/basicLessons'
import {promptFor} from '../src/learn/pocketData'
import papers from '../src/papers.json'
const tests=new Map(papers.map(r=>[r.id,r]))
const lessons=new Set<string>(),keys=new Set<string>(),anchors=new Set<string>()
for(const [t,parts]of Object.entries(courseContents)){
 for(const p of parts){
  const order=unitIds(p)
  const study=volumes[p]
  assert.equal(checkpointKey(p),'book:route:'+p)
  assert.equal(study.length,3)
  assert.deepEqual(table[p].flatMap(c=>c.ids),order,p)
  assert.equal(new Set(table[p].map(c=>c.title)).size,table[p].length)
  for(const c of table[p]){
   assert(c.title.trim()&&c.ids.length>=3&&c.ids.length<=10,p+c.title)
   assert.equal(c.start,order.indexOf(c.ids[0])+1)
   assert.equal(c.index,table[p].indexOf(c)+1)
   assert(c.ids.every(id=>volumeAt[id]===c.volume&&chapterAt[id]===c),c.title)
   assert.equal(c.volume.part,p)
   const path='recap:'+c.ids[0]
   assert.equal(position(path,t,p),c.ids[0])
   assert.equal(resumeFor(p,t,path,[]).label,'장별 말하기 이어서')
   const run={keys:c.ids,marks:['know'],revealed:true}
   assert(validRecap(c.ids[0],t,run))
   assert(!validRecap(c.ids[0],t,{...run,keys:[...c.ids].reverse()}))
   assert(!validRecap(c.ids[1],t,run))
   assert(!position('recap:'+c.ids[1],t,p))
   for(const track of Object.keys(courseContents))if(track!==t){
    assert(!validRecap(c.ids[0],track,run))
    assert(!position(path,track,p))
   }
  }
  assert.deepEqual(study.flatMap(v=>v.ids),order)
  assert.equal(resumeFor(p,t,null,[]).page,'read:'+order[0])
  assert.equal(resumeFor(p,t,'drill:'+order[0],[order[0]]).page,'read:'+order[1])
  assert.equal(resumeFor(p,t,'drill:'+order.at(-1),order).page,'read:'+order[0])
  assert.equal(resumeFor(p,t,'drill:'+order[0],[]).page,'drill:'+order[0])
  for(const v of study)assert(v.ids.length>=2&&v.guide&&v.title&&v.part===p)
  for(const id of order){
   assert(units[id]&&volumeAt[id].ids.includes(id))
   assert(notes[id].length>0)
   for(const name of ['read','drill','notes','examples'])assert.equal(position(name+':'+id,t,p),id)
   for(const item of notes[id]){
    assert.equal(item.chapter,id)
    assert(item.title&&item.rounds.length>0&&item.ids.includes(item.anchor))
    assert(!keys.has(topicReview(item)))
    keys.add(topicReview(item))
    const page='lesson:'+item.anchor
    assert(!anchors.has(item.anchor))
    anchors.add(item.anchor)
    assert.equal(position(page,t,p),id)
    assert.equal(resumeFor(p,t,page,[id]).page,page)
    if(item.point)assert.equal(promptFor(item.point)?.title,item.title)
    for(const q of item.ids){
     assert(!lessons.has(q))
     lessons.add(q)
     assert.equal(topicAt[q],item)
     assert.equal(position('paper:'+q,t,p),id)
     assert.equal(worked[q][8],item.title)
     assert(worked[q][7])
     const test=tests.get(q)
     const details=test?secondLesson(test):firstLesson(q)
     assert(details?.note[0]&&details.note[1],q)
     for(const track of Object.keys(courseContents))if(t!==track)assert(!position(page,track),q)
    }
   }
  }
 }
}
assert.deepEqual(lessons,new Set(Object.keys(worked)))
assert.equal(keys.size,anchors.size)
for(const page of ['read:B1:extra','read:M3','paper:신체-의학이론-44-4','series:42-보험업법-1','lesson:__proto__','notes:unknown','pocket','drill:B0','read:constructor','read:',null,{}])assert(!position(page,'공통'))
console.log('과목별 이론서',Object.keys(volumes).length,'과목',Object.values(volumes).flat().length,'부',Object.values(table).flat().length,'장',Object.keys(volumeAt).length,'단원',keys.size,'세부 주제',lessons.size,'기출')
