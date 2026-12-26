// node scripts/qa/drills.cjs [오프라인 파일 또는 주소] [full]
// 비어 있는 프로필에서 실제 과목 목차로 시작해 다음 단원 버튼만으로 끝까지 이동한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const url=process.argv[2]||'http://127.0.0.1:5178/'
const base=/^https?:/.test(url)?url:pathToFileURL(resolve(url)).href
const full=process.argv[3]==='full'
const courses=[['공통','BCR','First'],['신체','MWDA','Body'],['재물','KSF','Property'],['차량','EV','Car']]
const shots=process.env.DRILL_SHOTS
async function test(browser,[track,parts,name],subj){
 const rows=require('../../src/learn/test'+name+'.json')
 const target=Object.fromEntries(Object.entries(rows).filter(([key])=>key[0]===subj))
 const width=Number(process.env.DRILL_WIDTH||320)
 const ctx=await browser.newContext({viewport:{width,height:801},locale:'ko-KR',reducedMotion:'reduce',offline:base.startsWith('file:'),serviceWorkers:'block',colorScheme:parts.indexOf(subj)%2?'dark':'light'})
 const p=await ctx.newPage(),failures=[],sent=[]
 p.setDefaultTimeout(22000)
 p.on('pageerror',e=>failures.push(e.message))
 p.on('request',r=>{if(!['GET','HEAD'].includes(r.method()))sent.push(r.url().split('?')[0])})
 const prefix='sonhae-study:v2:'+track+':'
 await p.addInitScript(()=>{
   localStorage.setItem('sonhae:clock-paused','1')
   localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
 })
 await p.goto(base+'#'+encodeURIComponent(track))
 await p.locator('.sn-front').getByRole('button',{name:'전체 목차',exact:true}).click()
 await p.locator('.sn-subjects button').nth(parts.indexOf(subj)).click()
 await p.locator('.sn-road[data-subject="'+subj+'"] .sn-course-next').click()
 await p.locator('.sn-chapter').waitFor()
 // 선택지를 읽은 다음 매 문항을 한번 틀리고 다시 풀어 두 문장 방향과 복습 기록을 모두 확인한다.
 const result=await p.evaluate(async({prefix,target,full,subj})=>{
  const seen=[],stored=k=>JSON.parse(localStorage.getItem(prefix+k)),pick=s=>document.querySelector(s)
  let id='',batch=0
  const fail=msg=>{throw Error(id+' '+msg)}
  const ok=(v,msg)=>{if(!v)fail(msg)}
  const wait=async(check,name)=>{
   let t=performance.now(),v
   while(!(v=check())){
    if(performance.now()-t>6000)fail('대기 실패 '+name+' '+stored('book:page')+' '+pick('.sn-reader')?.innerText?.slice(0,132))
    await new Promise(r=>setTimeout(r,3))
   }
   return v
  }
  const action=(s,re)=>[...document.querySelectorAll(s+' button')].find(x=>re.test(x.innerText))
  function checkWidth(kind){
   const boxes=[document.documentElement,pick('main'),pick('.sn-reader'),...document.querySelectorAll('.sn-drill,.sn-drill :is(h3,p,button,.sn-diff,.sn-drill-result,.sn-finish,[role=status],.sn-why)')]
   const bad=boxes.filter(el=>el?.clientWidth&&el.scrollWidth>el.clientWidth+2)
   if(bad.length)fail(kind+' 넘침 '+JSON.stringify(bad.slice(0,4).map(el=>[el.className,el.clientWidth,el.scrollWidth,el.innerText?.slice(0,100)])))
  }
  for(let i=0;i<Object.keys(target).length;i++){
   const read=await wait(()=>/^read:/.test(stored('book:page'))&&action('.sn-reader',/빈칸과 표현 바꾸기/),'본문')
   id=stored('book:page').slice(5)
   ok(target[id]&&!seen.includes(id), '다른 과목 또는 중복')
   seen.push(id)
   const unit=target[id],state=()=>stored('book:recall:'+id)
   read.click()
   const checks=[]
   for(let run=0;run<2;run++){
    let first
    for(let index=0;index<2;index++){
     await wait(()=>stored('book:page')==='drill:'+id&&state()?.choices.length===index&&pick('.sn-drill .sn-picks button'),'선택지'+index)
     const {order,flip,round}=state()
     ok(round===run+1,'재시도 횟수')
     const opts=[...document.querySelectorAll('.sn-drill .sn-picks button')]
     const q=pick('.sn-drill h3').innerText.trim()
     const right=Number(index?flip:order)
     const selected=run?right:1-right
     const match=unit[index].match(/^(.*?)\[([^/\]]+)\/([^\]]+)\](.*)$/)
     ok(opts.length===2&&q,'질문·보기')
     if(index){
      ok(opts[0].innerText.includes('맞아요')&&opts[1].innerText.includes('틀려요'),'판단 선택지')
      checks.push(flip)
     }else{
      ok(q.includes('(')&&opts[right].innerText.startsWith(match[2])&&opts[1-right].innerText.startsWith(match[3]),'정답·오답 표시')
     }
     checkWidth('시작 '+index)
     opts[selected].click()
     const diff=await wait(()=>pick('.sn-drill .sn-diff'),'교정')
     const correct=pick('.sn-drill-result').dataset.correct==='true'
     const msg=pick('.sn-drill-result+[role=status]').textContent
     const reason=diff.querySelector('.sn-why p').textContent
     const bad=diff.querySelector('del'),good=diff.querySelector('ins')
     ok(correct===!!run&&msg.startsWith(run?'정답':'다시 확인'),'내 선택 판정')
     ok(bad.textContent.startsWith(match[3])&&good.textContent.startsWith(match[2]),'교정 내용')
     ok(diff.querySelectorAll('b')[0].textContent.includes('틀려요')&&diff.innerText.includes('맞는 문장'),'문장 표지')
     ok(reason===unit[index?2:3]&&reason.length>=13&&reason!==first,'이유 내용 '+reason)
     if(index){
      ok(msg.includes(flip?'방금 본 문장은 틀렸어요':'방금 본 문장은 맞아요'),'원문 판정')
      ok((flip?bad:good).closest('p').innerText.trim()===q,'풀이의 문장 일치')
     }else first=reason
     checkWidth('교정 '+index)
     await wait(()=>state().choices[index]===selected,'저장')
     batch++
     if(!index){
      action('.sn-drill',/표현을 바꿔/).click()
     }else{
      const key='mk-course-'+id
      ok(pick('.sn-finish')?.innerText.includes(run?'2 / 2':'0 / 2'),'점수')
      const review=await wait(()=>stored('review')?.[key],'복습')
      ok((review.step>0)===!!run,'복습 단계 '+JSON.stringify(review))
      if(!run)action('.sn-drill',/다시 도전/).click()
     }
    }
   }
   ok(checks[0]!==checks[1],'교차 출제')
   if((!full&&seen.length>=3)||seen.length===Object.keys(target).length)break
   const next=action('.sn-drill',/다음 단원으로/)
   ok(next,'이어 가기')
   next.click()
  }
  return {seen,batch}
 },{prefix,target,full,subj})
 assert.equal(result.batch,result.seen.length*4)
 if(full)assert.deepEqual(result.seen.sort(),Object.keys(target).sort())
 if(shots){
  await p.locator('.sn-diff').scrollIntoViewIfNeeded()
  await p.locator('.sn-drill').screenshot({path:resolve(shots,'drill-'+subj+'.png')})
 }
 assert.deepEqual(failures,[])
 assert.deepEqual(sent,[])
 console.log('PASS',track,subj,width,result.seen.length,'단원',result.batch,'답안 확인')
 await ctx.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
   for(const course of courses)for(const subj of course[1]){
    if(process.env.DRILL_PART&&!process.env.DRILL_PART.includes(subj))continue
    await test(browser,course,subj)
   }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
