// node scripts/qa/training-backup.cjs 현재.html [이전.html] · 공개 앱과 실계정에 연결하지 않는다.
const {withBrowser,session,fit}=require('./local-study.cjs')
const fs=require('node:fs'),assert=require('node:assert/strict')
const [latest,previous]=process.argv.slice(2)
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'})
const prefix='sonhae-study:v2:'
const legacy={
 '공통:book:pick:38-보험업법-1':2,
 '공통:book:recall:B2':{round:2,order:false,flip:true,choices:[0,1]},
 '신체:second:draft:med-t01':'연습 초안',
 '신체:book:demand:신체-의학이론-49-5':'102',
 '차량:book:condition:V6':'122100000',
 '재물:book:condition:S39':'2'
}
const at=1770000000000
const training={
 '공통:study:first:38-보험업법-1':[{id:'entry-one',at,pick:3,mode:'exam'},{id:'entry-two',at:at+1,pick:1,mode:'reader'}],
 '신체:study:essay:신체-의학이론-49-5':[{id:'essay-one',at,text:'연습 답안',elapsed:12,limit:60,mode:'reader',marks:'222x12',done:true}],
 '차량:study:due:차량-구조·정비-38-4':{day:21000,at},
 '재물:study:due:재물-회계원리-49-1':{day:21001,at},
 '공통:study:mocks':[{id:'mock-one',round:37,at,answers:'3'.repeat(120),firstEnd:at+1,secondStart:at+100,end:at+150}]
}
const omitted={
 '공통:exam:shown':'49-보험업법-1','공통:exam:quiet':true,
 '공통:errata:local:B2':'비공개 초안','공통:retry:choice:38-보험업법-1':3,
 '신체:store:passages':[{text:'개인 원문'}],
}
async function open(browser,source,width,entries={}){
 const ctx=await session(browser,{source,track:'공통',width,tab:'today',theme:width===320?'dark':'light'})
 const {p}=ctx
 async function seed(values){
  await p.evaluate(([base,data])=>{for(const [k,v]of Object.entries(data))localStorage.setItem(base+k,JSON.stringify(v))},[prefix,values])
 }
 async function show(){
  const title=p.locator('summary').filter({hasText:'학습 기록 백업'})
  if(!await title.isVisible())await button(p,'더보기').click()
  if(!await button(p,'기록 내보내기').isVisible())await title.click()
 }
 async function snapshot(){
  return await p.evaluate(base=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith(base)).map(k=>[k.slice(base.length),JSON.parse(localStorage[k])])),prefix)
 }
 async function out(){
  await show()
  const download=p.waitForEvent('download')
  await button(p,'기록 내보내기').click()
  const file=await download
  const data=JSON.parse(fs.readFileSync(await file.path(),'utf8'))
  await file.delete()
  assert.doesNotMatch(JSON.stringify(data),/exam:shown|exam:quiet|비공개 초안|개인 원문|retry:choice|errata:local|ai-settings/)
  return data
 }
 async function read(data){
  await show()
  await p.getByLabel('학습 기록 JSON 파일').setInputFiles({name:'연습.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))})
 }
 async function accept(){
  const btn=button(p,/^빈 기록 [1-9][0-9]*건 복원$/)
  await btn.waitFor()
  p.once('dialog',d=>d.accept())
  await Promise.all([p.waitForEvent('load'),btn.click()])
  await button(p,'더보기').waitFor()
 }
 await seed({...entries,...omitted})
 return {...ctx,seed,snapshot,out,read,accept,show}
}
const matches=(current,items)=>{for(const [id,v]of Object.entries(items))assert.deepEqual(current[id],v,id)}
withBrowser(async browser=>{
 const from=await open(browser,previous||latest,390,legacy)
 const oldData=await from.out()
 await from.close()
 const one=await open(browser,latest,320,training)
 await one.read(oldData)
 await one.accept()
 matches(await one.snapshot(),{...legacy,...training})
 await one.read(oldData)
 assert(await button(one.p,'빈 기록 0건 복원').isDisabled())
 await button(one.p,'취소').click()
 const exported=await one.out()
 const m=Object.fromEntries(exported.records.map(([t,k,v])=>[t+':'+k,v]))
 matches(m,{...legacy,...training})
 await one.close()
 const picks='공통:study:first:38-보험업법-1'
 const existing={...training[picks][0],pick:1}
 const local={...training[picks][1],id:'entry-local',at:at+11}
 const keep={'신체:second:draft:med-t01':'이 기기에서 계속 고치던 글',[picks]:[existing,local]}
 const second=await open(browser,latest,1024,keep)
 const invalid=structuredClone(exported)
 invalid.records.find(([_,k])=>k.startsWith('study:essay:'))[2][0].marks='------'
 await second.read(invalid)
 await second.p.getByText(/이 백업을 읽을 수 없어요/).waitFor()
 matches(await second.snapshot(),keep)
 await second.read(exported)
 await second.p.getByText(/복원 전 확인/).waitFor()
 await fit(second.p.locator('details[open]').filter({hasText:'학습 기록 백업'}),'복원 전')
 await second.seed({[picks]:[existing]})
 second.p.once('dialog',d=>d.accept())
 await button(second.p,/^빈 기록 [1-9][0-9]*건 복원$/).click()
 await second.p.getByText(/학습 기록이 바뀌었어요/).waitFor()
 assert.equal((await second.snapshot())['공통:study:mocks'],undefined)
 await second.seed(keep)
 await second.read(exported)
 await second.accept()
 const expected={...legacy,...training,...keep,[picks]:[existing,local,training[picks][1]]}
 matches(await second.snapshot(),expected)
 await second.read(exported)
 assert(await button(second.p,'빈 기록 0건 복원').isDisabled())
 await second.close()
 console.log('PASS 이전 파일 백업 → 새 버전 → 다른 기기 · 기존 기록·중복·같은 ID·다른 ID·검사 중 변경·손상·화면 상태와 원문 제외')
}).catch(e=>{console.error(e);process.exitCode=1})
