import assert from 'node:assert/strict'
import {unitIds,contents,courseContents,units,worked,sources,variations} from '../src/learn/library'
import {changes,checkedDate} from '../src/learn/amendments'
import {marketLoss,turnShare} from '../src/learn/vehicleCases'
import {riskValues,fullCoverage,utilityHeight} from '../src/learn/riskGraph'
import {lessons,relatedMath} from '../src/learn/maths'
import {firstAnswerKey} from '../src/lib/answerKeys'
import {moneyText,won,readWon} from '../src/lib/money'
import flowTable from '../src/learn/flows.json'
import citations from '../src/learn/citations.json'
import annotations from '../src/learn/optionNotes.json'
import corrections from '../src/learn/edits.json'
import papers from '../src/papers.json'
import words from '../src/learn/unitWords.json'
import {sayParts} from '../src/learn/say'

const usable=(v:string,key:string)=>{
  assert.equal(typeof v,'string',key)
  assert(v.trim()&&!/TODO|undefined|NaN|�|초등학생/.test(v),key+' / '+v.slice(0,44))
}
const validUrl=(v:string)=>{const u=new URL(v); assert(u.protocol==='https:'&&!u.username&&!u.password,v)}
const day=(v:string)=>{assert.match(v,/^\d{4}-\d{2}-\d{2}$/);assert.equal(new Date(v).toISOString().slice(0,10),v)}
const distinct=(a:string[])=>assert.equal(new Set(a).size,a.length)
const flows:Record<string,string[]>=flowTable
const linked:Record<string,string[]>=annotations
const ref:Record<string,string[]>=citations
const tracks=Object.values(courseContents).flat()
distinct(tracks)
assert.deepEqual(new Set(tracks),new Set(Object.keys(contents)))
assert.equal(tracks.length,12)
const ids=tracks.flatMap(unitIds)
distinct(ids)
assert.deepEqual(new Set(Object.keys(units)),new Set(ids))
assert.deepEqual(new Set(Object.keys(flows)),new Set(ids))
assert(ids.length>=1022)
const terms:Record<string,string[][]>=words
assert.deepEqual(new Set(Object.keys(terms)),new Set(ids),'단원별 용어 누락')
const normalized=(s:string)=>s.toLowerCase().normalize('NFKC').replace(/[^가-힣a-z0-9]/g,'')
let glosses=0
for(const [id,entries]of Object.entries(terms)){
 const u=units[id],body=normalized([u.title,u.hook,...u.steps.flatMap(s=>[s.label,s.body]),u.answer,u.recall].join(' '))
 assert(entries.length>=1&&entries.length<=3,id+' 핵심어 개수')
 distinct(entries.map(([term])=>normalized(term)))
 for(const pair of entries){
  assert.equal(pair.length,2,id)
  const [term,definition]=pair
  usable(term,id);usable(definition,id)
  assert(body.includes(normalized(term)),id+' 본문에 없는 용어 '+term)
  assert(definition.length>=10&&definition.length<=124&&/[.?!]$/.test(definition),id+' 설명 길이')
  assert.doesNotMatch(definition,/\d{4,}\s*원|[가-힣]이\(가\)|이렇게 바꿔 내요|무조건 외|공식 정답|https?:|^[\s.,]| {2,}/,id)
  const parts=sayParts(term+'. '+definition)
  assert(parts.length&&parts.every(s=>s&&s.length<=120&&!/NaN|undefined|Infinity/.test(s)),id+' 음성 안내')
  glosses++
 }
}
console.log('PASS 단원별 용어 '+ids.length+'단원, '+glosses+'건 · 본문 일치, 분량, 읽기 단위')
for(const [id,u] of Object.entries(units)){
  const steps=u.steps.flatMap(s=>[s.label,s.body])
  assert.equal(steps.length,6,id)
  for(const s of [u.title,u.hook,u.question,u.answer,u.recall,u.whyBlank,u.why,...steps])usable(s,id)
  assert.notEqual(u.whyBlank,u.why,id+' 두 복습 문제의 근거')
  assert.notEqual(u.whyBlank,u.recall,id+' 빈칸 풀이')
  for(const why of [u.whyBlank,u.why])assert(why.length>=13&&/[.?!]$/.test(why),id+' '+why)
  assert.equal(flows[id].length,3,id)
  for(const s of flows[id])assert.match(s,/^\S+ \S/,id)
  assert(sources[u.source]?.length,id)
  for(const [title,url] of sources[u.source]){usable(title,id);validUrl(url)}
  for(const key of [u.blank,u.contrast]){
    assert(!/\[(?:틀리다|맞다|틀려요|맞아요|옳다)\//.test(key),id+' 진술 자체를 판단할 수 있게 바꿔 주세요.')
    const v=variations(key)
    assert.notEqual(v.answer.trim(),v.wrong.trim(),id)
    assert.equal(v.solution,v.left+v.answer+v.right,id)
    assert.equal(v.altered,v.left+v.wrong+v.right,id)
    for(const p of [v.answer,v.wrong,v.solution,v.altered])usable(p,id)
  }
  const math=relatedMath(id)
  if(math)assert(lessons[math],id)
}
// 빈칸의 조사가 힌트가 되지 않으며 두 보기를 모두 올바르게 읽을 수 있어야 한다.
for(const [key,solution,altered] of [
 ['예시는 [가입액/가치]를 기준으로 한다.','예시는 가입액을 기준으로 한다.','예시는 가치를 기준으로 한다.'],
 ['[첫날/다음 달 말]로 정한다.','첫날로 정한다.','다음 달 말로 정한다.'],
 ['답은 [1개월/2주]예요.','답은 1개월이에요.','답은 2주예요.'],
 ['[패드/피스톤링]라고 한다.','패드라고 한다.','피스톤링이라고 한다.'],
 ['[N/M]으로 표시한다.','N으로 표시한다.','M으로 표시한다.'],
 ['[15%/25%]다.','15%다.','25%다.']
]){
 const v=variations(key)
 assert.equal(v.solution,solution,key);assert.equal(v.altered,altered,key)
 assert(!/^[을를이가는은]($|\s)/.test(v.right),key)
}
const guideCounts:Record<string,number>={}
const links=new Set<string>(),used=new Set<string>()
// 보험개발원 제37~49회 시행일. 각 회차의 1차·2차 시험일을 월일 4자리씩 차례로 기록.
// '비교'와 '시행 예정'으로 구분하지 않은 과거 시험 조문에 후일 시행본이 섞이는 것을 방지한다.
const examDays=['04270831','04260830','04240807','04230820','04220819','04210804','06210927','05020801','04170731','04090723','04140728','04130727','04120726']
function examDate(id:string){
  const round=Number(id.match(/\d{2}/)?.[0])
  assert(round>=37&&round<=49,id)
  const dates=examDays[round-37]
  return (1977+round)+(/^\d/.test(id)?dates.slice(0,4):dates.slice(4))
}
const editions=new Set<string>()
let correctable=0,alternatives=0
for(const [id,row]of Object.entries(worked)){
  const [unit,title,,,,flow,wrong,polished,tag,refs,,mode,goal,reasons]=row
  assert(units[unit],id)
  used.add(unit)
  assert.equal(flow.split('>').length,3,id)
  for(const s of [title,...flow.split('>'),wrong,polished,tag,mode])usable(s,id)
  const runs=wrong.split('\n')
  assert.equal(runs.length,polished.split('\n').length,id)
  assert.notEqual(wrong,polished,id)
  for(const code of refs.split(' ').filter(Boolean)){
    const k=code.replace(/^[+~]/,'').split(':')[0]
    assert(ref[k]?.length,id+' '+code)
    links.add(k)
    const issued=ref[k][2]
    if(issued){
      assert.match(issued,/^\d{8}$/,id)
      if(code.startsWith('~'))assert(issued>checkedDate.replace(/-/g,''),id+' '+code)
      else if(code.startsWith('+'))assert(issued<=checkedDate.replace(/-/g,''),id+' '+code)
      else if(code.includes(':')){
        const cutoff=examDate(id)
        assert(issued<=cutoff,id+' '+code+' ('+cutoff+')')
        editions.add(cutoff+':'+k)
      }
    }
  }
  if(!/^\d/.test(id)){
    assert(mode.length>=5,id)
    continue
  }
  const [round,subject,number]=id.split('-')
  const answer=firstAnswerKey(+round,subject,+number)
  assert.notEqual(answer.kind,'unknown',id)
  guideCounts[mode]=(guideCounts[mode]||0)+1
  if(mode==='g'||mode==='n'||mode==='o')usable(goal,id)
  if(runs.length>1)assert.equal(reasons?.split('\n').length,runs.length,id)
  if(answer.kind!=='graded'){assert.equal(mode,'a',id);usable(reasons||'',id);assert(!linked[id]);continue}
  assert(['x','o','n','v','g'].includes(mode),id)
  assert(linked[id],id+' 보기별 해설 누락')
  correctable++
  assert.equal(linked[id].length,5,id)
  for(const i of [1,2,3,4]){
    const note=linked[id][i]
    if(answer.answers.includes(i)){assert.equal(note,'',id);continue}
    alternatives++
    const parts=note.split('^')
    assert.equal(parts.length,mode==='o'?3:1,id)
    for(const p of parts)usable(p,id+' '+i)
    if(mode==='o')assert.notEqual(parts[0],parts[2],id)
  }
  if(mode!=='o'&&!reasons)usable(linked[id][0],id)
}
assert.deepEqual(used,new Set(ids))
assert.equal(correctable,Object.keys(linked).length)
assert.equal(correctable,1552)
assert.equal(alternatives,4648)
assert.deepEqual({...guideCounts},{x:691,o:208,n:269,v:241,g:143,a:8})
assert.equal(Object.values(guideCounts).reduce((a,b)=>a+b,0),1560)
assert.equal(Object.keys(worked).length,1560+papers.length)
for(const [name,url] of Object.values(ref)){usable(name,url);validUrl(url)}
for(const [tag,[unit,flow,before,reason,after,url]]of Object.entries(corrections)){
  assert(units[unit],tag)
  assert.equal(flow.split('>').length,3,tag)
  for(const r of [before,reason,after])usable(r,tag)
  assert.notEqual(before,after,tag)
  if(url)validUrl(url)
  else assert(sources[units[unit].source]?.length,tag)
}
day(checkedDate)
for(const entry of changes){
  day(entry.date)
  assert(entry.sources.length,entry.title)
  for(const s of entry.units)assert(units[s],entry.title+' '+s)
  for(const [title,url]of entry.sources){usable(title,entry.title);validUrl(url)}
  for(const s of [entry.scope,entry.change])usable(s,entry.title)
}
for(const [topic,fn] of Object.entries(lessons)){
  for(const alternate of [false,true]){
    const e=fn(alternate)
    assert(Number.isFinite(e.answer),topic)
    for(const s of [e.problem,e.check,...e.rows.flat()])usable(s,topic)
  }
}
for(const early of [true,false]){
  for(let m=1;m<=61;m++){
    const v=20_000_000
    const f=m<=12?(early ? 0.15:.20):m<=24?(early ? 0.10:.15):m<=60&&!early ? 0.10:0
    for(const r of [2_000_000,3_999_999,4_000_000,4_100_000,5_000_000,8_000_000]){
     const d=marketLoss(v,r,m,early)
     assert.equal(d.rate,Math.round(100*f))
     assert.equal(d.amount,r<=4_000_000?0:r*f)
    }
  }
}
assert.equal(marketLoss(30_000_000,7_000_000,12+6/31).amount,1_050_000)
assert.equal(marketLoss(20_000_000,4_000_001,24).costOK,true)
for(const both of [true,false])for(const extra of [0,10,20] as const){
 const d=turnShare(both,extra)
 assert.equal(d.chart,both?'차11-2':'차11-3')
 assert.equal(d.b,(both?100:60)-extra)
 assert.equal(d.a+d.b,100)
}
assert.deepEqual(riskValues,{before:50,after:10,lossChance:.2,certain:18,mean:42,fair:8,cap:32,extra:24})
assert.deepEqual([10,18,50].map(utilityHeight),[0,.8,1])
assert(utilityHeight(42)>.8)
for(let i=8;i<=40;i++){
  const c=fullCoverage(i)
  assert.equal(c.relative,Math.sign(utilityHeight(c.left)-.8))
  assert.equal(c.relative,Math.sign(32-i))
  assert.equal(c.loading,i-8)
}
for(let i=11;i<50;i++)assert(utilityHeight(i)*2>=utilityHeight(i-1)+utilityHeight(i+1)-1e-10)
assert.equal(won(123456789),'123,456,789원')
assert.equal(readWon(150020000),'1억 5,002만 원')
assert.equal(moneyText('12345만원·1조원·8천억원·3000원'),'12,345만 원·1조 원·8천억 원·3,000원')
assert.equal(moneyText('제102조에 따라 1200000원 중 15000원을 공제'), '제102조에 따라 1,200,000원 중 15,000원을 공제')
console.log('PASS',ids.length,'단원',ids.length*2,'인출 연습',Object.keys(corrections).length,'약술 교정',correctable,'보기 비교',alternatives,'대안 해설',links.size,'인용 자료',editions.size,'시험일별 법령',changes.length,'시점 비교 · 기대효용 그래프')

import {allocation,shareCases,shareVariants,contentsCase,halfExample,distributeEvenly,equalCaps,equalLoss,evenCases,arrangements38,loss38} from '../src/learn/shares'
const caseChecks:Record<string,number[]>={
 '39-보험계약법-18':[200,400,600], [halfExample]:[30,20], '43-보험계약법-18':[2,3,5],
 '44-보험계약법-10':[25,15,10],'46-보험계약법-17':[50,30,20],'48-보험계약법-15':[800,700,500],
 '41-손해사정이론-12':[150,450],'46-손해사정이론-25':[120,120,360],
 '49-손해사정이론-34':[4.5,7.5], '재물-책임·화재·기술-44-1':[250,150,100],
 '재물-책임·화재·기술-41-1':[1600,400], '차량-대물·차량-39-2':[12,18]
}
for(const [id,c]of Object.entries(shareCases)){
 assert(worked[id],id)
 assert.deepEqual(allocation(c).shares,caseChecks[id].map(n=>n*1e6),id)
 for(const amount of shareVariants(c)){
  const {shares,slice,bases,ceilings}=allocation(c,amount)
  assert(Number.isSafeInteger(slice)&&slice>0,id)
  assert.equal(shares.reduce((a,b)=>a+b),amount)
  assert.equal(shares.length,c.names.length)
  for(let i=0;i<shares.length;i++)assert(shares[i]<=(ceilings?.[i]??bases[i]),id)
 }
}
assert.deepEqual(allocation(contentsCase).shares,[500e6,500e6])
assert.deepEqual(allocation(shareCases[halfExample]).ceilings,[45e6,30e6])
assert.deepEqual(distributeEvenly(equalLoss,equalCaps).map(x=>[...x.paid,x.left]),[[1e8,1e8,1e8,250e6],[1e8,2e8,2e8,50e6],[1e8,250e6,2e8,0]])
assert.deepEqual(distributeEvenly(200,[20,30]).at(-1)?.left,150)
for(const [id,c]of Object.entries(evenCases)){
 const path=distributeEvenly(c.amount,c.caps)
 assert(worked[id]&&c.amount>0)
 assert.equal(path.length,3)
 for(const round of path){
   const contributed=round.add.filter(n=>n>0)
   assert.equal(new Set(contributed).size,1)
   assert.equal(round.left+round.paid.reduce((sum,n)=>sum+n,0),c.amount)
   round.paid.forEach((v,i)=>{assert(v<=c.caps[i]);assert(Number.isInteger(v/c.size))})
 }
 assert.equal(path.at(-1)?.left,0)
 if(id.startsWith('43-'))assert.deepEqual(path.map(x=>x.left),[30000000,10000000,0])
 if(id.startsWith('48-'))assert.deepEqual(path.map(x=>x.left),[90000000,30000000,0])
}
assert.deepEqual(arrangements38().map(({a})=>[a,loss38-a]),[[1500000,4500000],[2000000,4000000],[1200000,4800000],[2000000,4000000]])
console.log('PASS 균일부담 · 기출 분담 기준 '+Object.keys(caseChecks).length+'문항')

import {repairAmounts,otherFault,prepay,hourly,enginePrice,engineWear,idleLoss} from '../src/learn/vehicleCases'
let scenarios=0
for(const repair of repairAmounts)for(const percent of otherFault)for(const byCase of [true,false]){
 const row=prepay(repair,percent,byCase)
 const payer=repair*percent/100
 assert.equal(payer,row.liability)
 assert.equal(row.paid+row.front,repair)
 assert.equal(row.separately+row.recovery,payer)
 assert.equal(row.personal+row.insurer+payer,repair)
 assert(row.paid>=row.recovery&&row.insurer>=0&&row.personal>=0)
 if(byCase){
  assert.equal(row.refund,0)
  assert.equal(row.personal,row.front*(100-percent)/100)
 }else{
  assert.equal(row.separately,0)
  assert(row.personal>=200000&&row.personal<=500000)
  assert.equal(row.personal,Math.max(200000,Math.min(500000,(repair-payer)*.2)))
 }
 scenarios++
}
assert.deepEqual(prepay(1000000,60,true),{front:200000,paid:800000,liability:600000,recovery:480000,separately:120000,refund:0,personal:80000,insurer:320000})
assert.equal(prepay(1000000,60,false).personal,200000)
assert.equal(prepay(2000000,60,false).refund,200000)
for(const m of [60,90,150])for(const rate of [40000,60000,80000])assert.equal(hourly(m,rate),Math.floor(m/60)*rate+(m%60===30?rate/2:0))
for(let i=0;i<=185;i++)assert.equal(engineWear(i),Math.min(i*50000,enginePrice*.9))
assert.equal(engineWear(24),1200000)
assert.equal(idleLoss(300000,80000,3),660000)
console.log('PASS 선처리 '+scenarios+'가지, 부품 감가 186개월, 시간당 공임 9가지, 휴차료')

// 어색한 오답과 조사가 정답을 알려 주는 빈칸을 동시에 막는다.
for(const [prompt,solution,altered] of [
 ['[차/집]가 있다.','차가 있다.','집이 있다.'],
 ['[기준/상태]으로 본다.','기준으로 본다.','상태로 본다.'],
 ['[기일/기준]로 잡아요.','기일로 잡아요.','기준으로 잡아요.'],
 ['[리스크 프리미엄/부가보험료]이라고 해요.','리스크 프리미엄이라고 해요.','부가보험료라고 해요.'],
 ['[날짜/기간]다.','날짜다.','기간이다.'],
 ['[확인/신고]이었어요.','확인이었어요.','신고였어요.'],
 ['[전액/비례]예요.','전액이에요.','비례예요.'],
 ['[신청/서면]를 본다.','신청을 본다.','서면을 본다.'],
 ['[1.1/0.1]로 나눠요.','1.1로 나눠요.','0.1로 나눠요.'],
 ['[100%/50%]를 줘요.','100%를 줘요.','50%를 줘요.']
]){
 const row=variations(prompt)
 assert.equal(row.solution,solution)
 assert.equal(row.altered,altered)
}
assert.equal(variations('그 [차/집]가 보인다.').right,' 보인다.')
