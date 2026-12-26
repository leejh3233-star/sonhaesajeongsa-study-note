// 각 과정의 가상 브라우저 환경에서 실행한다. 실제 사용자의 저장소나 API에 접근하지 않는다.
import assert from 'node:assert/strict'
import {TRACK} from '../src/course'
import {ALL_TERMS,TERMS} from '../src/lib/catalog'
import {byId,normalizeWord} from '../src/lib/plain'
import {distractorsFor,matchFor,quizMeaning,repairOptions,unambiguous,wordHint,wordPairOK,wordStep} from '../src/lib/wordSteps'
import {units,courseContents} from '../src/learn/library'
import {linked} from '../src/learn/paperIndex'
import {wordReferences} from '../src/learn/TermSources'
import {hasSymbol} from '../src/learn/Picture'
import {diagrams,sketchFor} from '../src/learn/sketches'
import {newPins} from '../src/learn/IdentifyPin'
import {absenceExample} from '../src/learn/DayPay'
import {SketchPicture} from '../src/learn/SketchPicture'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'
import data from '../src/learn/termSteps.json'
import sources from '../src/learn/wordSources.json'

let attempts=0,checked=0,refs=0
const pool=new Set(TERMS.map(t=>t.key))
assert.deepEqual(Object.keys(data).sort(),ALL_TERMS.map(t=>t.key).sort())
for(const k of Object.keys(sources))assert(byId.has(k),k)
assert.equal(new Set(ALL_TERMS.map(t=>wordHint(t.key))).size,ALL_TERMS.length)
assert.equal(wordStep('__proto__'),undefined)
assert.equal(wordStep('constructor'),undefined)
for(const target of TERMS){
 const {key,term}=target
 const row=wordStep(key)
 assert(row&&row.length===5,key)
 const [unit,near,icons,a,b]=row
 assert(units[unit]&&courseContents[TRACK].includes(unit[0]),key+' '+unit)
 assert(linked[unit]?.length,key+' has no paper in '+unit)
 assert.equal(matchFor(key),near)
 assert(pool.has(near)&&wordPairOK(target,byId.get(near)!),term+' / '+near)
 assert.equal(icons.split(' ').length,3)
 assert(icons.split(' ').every(hasSymbol),key+' '+icons)
 assert(a.length&&b.length&&a!==b&&wordHint(key)===a+' → '+b)
 const title=normalizeWord(term.split('(')[0])
 for(const v of [wordHint(key),quizMeaning(target)]){
  assert(!normalizeWord(v).includes(title),term+' 문항에 답 노출 '+v)
  assert.doesNotMatch(v,/초등학생|undefined|NaN|\d{4,}\s*원/)
 }
 const onFile=wordReferences(key)
 assert(onFile.length&&onFile.every(([t,url])=>t&&new URL(url).protocol==='https:'),key+' 출처')
 assert.equal(new Set(onFile.map(([_,url])=>url)).size,onFile.length)
 refs+=onFile.length
 for(let offset=0;offset<4;offset++){
   const n=Math.floor(TERMS.length*offset/4)
   const opts=distractorsFor(target,[...TERMS.slice(n),...TERMS.slice(0,n)])
   assert.equal(opts.length,3,term)
   assert.equal(opts[0].key,near)
   opts.splice(offset,0,target)
   assert(unambiguous(target,opts),term)
   assert.equal(repairOptions(target,opts,TERMS),opts)
   const duplicate=[...opts]
   duplicate[(offset+1)%4]=duplicate[(offset+2)%4]
   const fixed=repairOptions(target,duplicate,TERMS)
   assert.equal(fixed[offset].key,key)
   assert.equal(fixed.length,4)
   assert(unambiguous(target,fixed),term)
   attempts++
 }
 checked++
}
for(const [left,right] of [
  ['구상','구상권'],['개방성 골절','골절'],['피해자 직접청구권(자동차)','책임보험 피해자 직접청구'],
  ['도덕적 해이','위태'],['청구권대위','보험자대위'],['산재급여 공제 후 과실상계','근재 손해배상 계산 순서']
]){
 const target=ALL_TERMS.find(t=>t.term===left)!
 const wrong=ALL_TERMS.find(t=>t.term===right)!
 assert(target&&wrong,left+' '+right)
 assert(!wordPairOK(target,wrong),left+' '+right)
 assert(!wordPairOK(wrong,target))
 assert(!unambiguous(target,[wrong,target]))
}
assert(!wordPairOK(TERMS[0],{...TERMS[0],key:'custom',term:'다른 이름'}))
if(TRACK==='공통'){
 let draws=0
 for(const auto of [true,false])for(const base of [100000,120000] as const)for(const n of [3,4,5,7] as const){
   const {total,line,daily}=absenceExample(auto,n,base)
   assert.equal(line,66048)
   assert(daily>line)
   const expected=auto?(base===100000?85000:102000):(base===100000?70000:84000)
   assert.equal(daily,expected)
   assert.equal(total,!auto&&n<=3?0:n*expected)
   draws++
 }
 assert.equal(draws,16)
 const unique=new Set<string>()
 for(const deck of diagrams){
  const svg=new Set<string>()
  const labels=deck.legend
  assert(labels.length>=2&&labels.length<=5&&new Set(labels).size===labels.length)
  for(let i=0;i<50;i++){
    const first=newPins(labels.length)
    assert.deepEqual([...first.order].sort(),labels.map((_,i)=>i))
    assert.deepEqual(first.picks,[])
  }
  for(const [index,[key,heading,body]] of deck.frames.entries()){
   assert(byId.has(key)&&!unique.has(key)&&sketchFor(key)===deck,key)
   unique.add(key)
   assert(heading&&body.length>=16,key)
   const html=renderToStaticMarkup(createElement(SketchPicture,{scene:deck.scene,index}))
   assert(html.includes('<path')&&!/undefined|NaN|Infinity/.test(html),key)
   assert.deepEqual([...html.matchAll(/data-pin="(\d+)"/g)].map(m=>Number(m[1])).sort(),labels.map((_,i)=>i+1),key)
   assert.equal((html.match(/<text\b/g)??[]).length,deck.legend.length,key+' 그림 번호')
   svg.add(html)
  }
  assert.equal(svg.size,deck.frames.length,deck.scene+' 그림이 모두 구별되어야 합니다')
 }
 console.log('용어 단면도와 그림',diagrams.length,'묶음',unique.size,'장면')
}
console.log('PASS',TRACK,'용어',checked,'개 · 보기와 저장 복원',attempts,'가지 · 근거 연결',refs,'건')
