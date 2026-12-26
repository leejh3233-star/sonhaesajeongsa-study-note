import assert from 'node:assert/strict'
import {worked,courseContents,units} from '../src/learn/library'
import {spokenNumber,spoken,sayParts} from '../src/learn/say'
import {choiceWords,spokenChoice} from '../src/learn/choiceWords'
import {moneyText} from '../src/lib/money'
import {highlights,plainAnswer,isRun,pointsFor,promptFor,paperPoint,pocketKey,weightedPoints,byScope,plan,reciteData} from '../src/learn/pocketData'

// 연습 카드 생성 로직을 거치지 않고 전체 기록에서 회차별 쟁점 집계를 다시 만든다.
const groups=new Map<string,Map<string,number>>()
const appearances=new Set<string>(),covered=new Set<string>(),questions=new Set<string>()
for(const [id,row] of Object.entries(worked)){
 const [part]=row[0],fields=id.split('-')
 const round=Number(fields.length===3?fields[0]:fields.at(-2))
 const group=part+'|'+row[8]
 assert(row[8]&&round>=37&&round<=49,id)
 if(!groups.has(group))groups.set(group,new Map())
 groups.get(group)!.set(id,round)
}
let issues=0,chapters=0,top=0
const report:string[]=[]
const day=22000
for(const [t,parts]of Object.entries(courseContents)){
 const list=pointsFor(t)
 for(const p of list){
  assert(parts.includes(p.chapter[0])&&units[p.chapter],p.key)
  assert(p.ids.includes(p.anchor),p.key)
  assert.equal(p.chapter,worked[p.anchor][0],p.key)
  assert.equal(promptFor(p.key),p)
  assert(p.prompt.trim()&&p.answer.trim()&&p.hint.trim(),p.key)
  for(const text of [p.prompt,plainAnswer(p.answer),p.hint]){
   assert(!/undefined|NaN|TODO|[\[\]�]|초등학생/.test(text),p.key)
   const chunks=sayParts(text)
   assert(chunks.length&&chunks.every(s=>s.length>0&&s.length<=120&&!/undefined|NaN/.test(s)),p.key)
  }
  if(!p.issue){
   chapters++
   assert.strictEqual(p.key,p.chapter)
   p.ids.forEach(id=>{assert.equal(worked[id][0],p.key);assert(!covered.has(id),id);covered.add(id)})
   continue
  }
  ++issues
  if(p.top)++top
  assert(!questions.has(p.prompt),p.prompt)
  questions.add(p.prompt)
  const tags=highlights(p.answer)
  assert(tags.length>=1&&tags.length<=5&&tags.every(s=>s.trim()&&s.length<=29),p.key)
  assert(!/[\[\]]/.test(p.answer.replace(/\[[^\[\]]+\]/g,'')),p.key)
  const label=p.key[1]+'|'+p.title
  const samples=groups.get(label)!
  const years=[...new Set(samples.values())].sort((a,b)=>a-b)
  assert(years.length>=2&&!appearances.has(label),p.key)
  appearances.add(label)
  assert.deepEqual(p.years,years)
  assert.equal(p.recent,years.filter(r=>r>=45).length)
  assert.equal(p.top,years.length>=7||p.recent>=3)
  assert.deepEqual(new Set(p.ids),new Set(samples.keys()))
  p.ids.forEach(id=>assert.equal(paperPoint(id),p.key))
 }
 const ranked=weightedPoints(t,{},day,new Set())
 const focus=byScope(ranked,'focus')
 assert(focus.every(x=>x.p.issue&&x.p.top))
 assert.equal(byScope(ranked,'due').length,0)
 const run=plan(ranked,5)
 assert.equal(run.keys.length,5)
 assert(new Set(run.keys.map(k=>promptFor(k)!.chapter[0])).size===parts.length,t+' 첫 다섯 문제 과목 분산')
 for(const part of parts){
  const pool=ranked.filter(x=>x.p.issue&&x.part===part)
  const most=byScope(ranked,'frequent',part)
  assert(most.length&&most.every(x=>x.p.issue&&x.p.years.length===Math.max(...pool.map(y=>y.p.years.length))),part)
  report.push(part+pool.length+'('+pool.filter(x=>x.p.top).length+')')
  const v=pool.at(-1)!.p,wrong=new Set([v.anchor])
  const missed=weightedPoints(t,{},day,wrong)
  assert.equal(plan(missed,1).keys[0],v.key)
  assert.equal(byScope(missed,'weak',part).length,1)
  const now={step:0,lapses:1,last:day,due:day}
  const due=weightedPoints(t,{[pocketKey(v.key)]:now},day,new Set())
  assert.equal(plan(due,1).keys[0],v.key)
  assert.equal(byScope(due,'due')[0].p.key,v.key)
  const later=weightedPoints(t,{[pocketKey(v.key)]:{...now,due:day+1,step:1}},day,wrong)
  assert.notEqual(plan(later,1).keys[0],v.key)
  assert.equal(byScope(later,'new').length,ranked.length-1)
 }
 assert(isRun(run,t))
 assert(isRun({...run,marks:['know','unknown','learning'],revealed:true},t))
 assert(!isRun({...run,marks:['skip']},t))
 assert(!isRun({...run,marks:Array(5).fill('know'),revealed:true},t))
 assert(!isRun({...run,marks:Array(6).fill('know')},t))
 assert(!isRun({...run,extra:true},t))
 assert(!isRun({...run,keys:[]},t))
 assert(!isRun({...run,keys:[...run.keys,run.keys[0]]},t))
 assert(!isRun({...run,keys:['__proto__']},t))
 assert(!isRun({...run,keys:[run.keys[0],run.keys[0]]},t))
 for(const alt of Object.keys(courseContents))if(alt!==t)assert(!isRun(run,alt))
}
assert.equal(covered.size,2514)
assert.equal(chapters,Object.keys(units).length)
assert.equal(issues,Object.keys(reciteData).length)
assert.equal(issues,540)
assert.equal(top,63)
for(const [name,occ]of groups){
 const repeated=new Set(occ.values()).size>=2
 assert.equal(appearances.has(name),repeated,name)
 for(const id of occ.keys())assert.equal(promptFor(paperPoint(id))?.issue,repeated,id)
}
for(const [n,out]of [['0','영'],['10','십'],['10000','만'],['100000000','일억'],['1,004,003,002','십억사백만삼천이'],['0.05','영 점 영 오'],['37.5','삼십칠 점 오']])assert.equal(spokenNumber(n),out)
assert.equal(spoken('₩1,000,000원 × 3/5 = 600,000원'),'백만원 곱하기 오분의 삼 계산하면 육십만원')
assert.equal(spoken('￦1234567'),'백이십삼만사천오백육십칠원')
assert.equal(spoken('1,200,000 ÷ 3'), '백이십만 나누기 3')
assert.equal(spoken('0.5% × 24개월'),'영 점 오 퍼센트 곱하기 이십사개월')
assert.equal(choiceWords('g','나와 다를 비교해요. 다만 맞아요.'),'‘나’와 ‘다’를 비교해요. ‘다’만 맞아요.')
assert.equal(choiceWords('g','금액이 다를 수 있어요. 이어 가는 경우도 포함해요. 다만 보장을 추가할 때는 달라요.'),'금액이 다를 수 있어요. 이어 가는 경우도 포함해요. 다만 보장을 추가할 때는 달라요.')
assert.equal(spokenChoice('g','‘다’는 ‘가·나’를 비교해요.'),'다 항목은 가·나 항목을 비교해요.')
assert.equal(spokenChoice('x','나는 글을 읽어요.'),'나는 글을 읽어요.')
assert.equal(spoken('ⓒ와 ㉥, ㉮는 O예요.'),'항목 씨와 비읍, 항목 가는 동그라미예요.')
assert.equal(spoken('제120조의2'), '제백이십조의 이')
assert.equal(spoken('T점수 −2.5 이하, −3'), '티 점수 마이너스 이 점 오 이하, 마이너스 삼')
assert.equal(spoken('3 − 2'), '3 빼기 2')
assert.equal(spoken('70dB, 1,000Hz, 2.8 L'), '칠십데시벨, 천헤르츠, 이 점 팔리터')
assert.equal(spoken('제1형과 Ⅱ형, 30kg'), '제1형과 이형, 삼십킬로그램')
assert.equal(spoken('26SDR, 2,600SDR'), '이십육 에스 디 알, 이천육백 에스 디 알')
assert.equal(spoken('2,200㎏, 10m'), '이천이백킬로그램, 십미터')
assert.equal(spoken('−2,000원'), '마이너스 이천원')
assert.equal(spoken('600/1,600'), '천육백분의 육백')
assert.equal(spoken('TNM, 림프절 N, 언어 반응 V'), '티 엔 엠, 림프절 엔, 언어 반응 브이')
assert.equal(spoken('10N, 20 V, 몇 km'), '십뉴턴, 이십볼트, 몇 킬로미터')
assert.equal(spoken('500/µL와 500,000/mL'), '마이크로리터당 오백 개와 밀리리터당 오십만 개')
assert.equal(spoken('126 mg/dL와 100~125 mg/dL'), '데시리터당 백이십육 밀리그램과 데시리터당 백에서 백이십오 밀리그램')
assert.equal(spoken('2시간, 1.5시간, 32시간'), '두 시간, 일 점 오시간, 삼십이시간')
assert.equal(spoken('75 g, 130 mmHg'), '칠십오 그램, 백삼십 밀리미터 수은주')
assert.equal(spoken('D&O, ABS, Ⅰ·Ⅱ·Ⅲ등급'), '디 앤 오, 에이 비 에스, 일, 이, 삼등급')
assert.equal(spoken('√90,000, 260²'), '루트 구만, 이백육십의 제곱')
assert.equal(spoken('공주거리는 V에, 제동거리는 V²에 비례한다.'), '공주거리는 시속에, 제동거리는 시속의 제곱에 비례한다.')
assert.equal(moneyText('￦ 12345678, ₩ 234567원 654321.5원 2026.10.1.'),'￦ 12,345,678, ₩ 234,567원 654,321.5원 2026.10.1.')
console.log('틈새 학습',covered.size,'문제',chapters,'단원',issues,'반복 쟁점',top,'필수 반복',report.join(' '))
