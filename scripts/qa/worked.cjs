// node scripts/qa/worked.cjs work/270/StudyNote-2.7.0.html [full]
// 내장 시험지가 있는 파일을 새 프로필의 오프라인 환경에서 연다.
// WORKED_PARTS=BCR 등 과목별 실행 가능. 실제 등록·동기화·AI 호출 없이 처리한다.
const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const notes=require('../../src/learn/worked.json')
const opts=require('../../src/learn/optionNotes.json')
const demands=require('../../src/learn/demands.json')
const steps=require('../../src/learn/answerSteps.json')
const full=process.argv[3]==='full',url=pathToFileURL(resolve(process.argv[2])).href
const width=Number(process.env.WORKED_WIDTH)||320
const tracks={공통:'BCR',신체:'MWDA',재물:'KSF',차량:'EV'}
const parts=process.env.WORKED_PARTS||Object.values(tracks).join('')
const all=Object.keys(notes).filter(k=>parts.includes(notes[k][0][0]))
const order=id=>{
 const fields=id.split('-')
 return (50-Number(fields.at(-2).match(/^\d/)?.[0]?fields.at(-2):fields[0]))*100+Number(fields.at(-1))
}
const units=[...new Set(all.map(k=>notes[k][0]))].sort((a,b)=>parts.indexOf(a[0])-parts.indexOf(b[0])||Number(a.slice(1))-Number(b.slice(1)))
const totals={problems:0,focus:0,plans:0,reviews:0,datedEditions:0,additional:0,addedLinks:0,checkedLimits:0,prompts:0,spoken:0,pointLabels:0,options:0,open:0,painted:0,first:0,second:0,ungraded:0,references:0,cautions:0,changed:0,cards:0,past:0,dates:0,periods:0}
const keys=new Set()
async function test(browser,track){
 const ctx=await browser.newContext({viewport:{width,height:862},isMobile:width<600,hasTouch:width<600,locale:'ko-KR',offline:true,
  reducedMotion:'reduce',serviceWorkers:'block',colorScheme:process.env.WORKED_DARK?'dark':'light'})
 const failed=[]
 const p=await ctx.newPage()
 p.setDefaultTimeout(17000)
 p.on('pageerror',e=>failed.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url())||r.method()!=='GET')failed.push(r.url().split('?')[0].slice(0,100))})
 const prefix='sonhae-study:v2:'+track+':'
 await p.addInitScript(key=>{
  localStorage.setItem('sonhae:clock-paused','1')
  localStorage.setItem('sonhae-study:reading:v1',JSON.stringify({size:2,gap:2}))
  localStorage.setItem(key+'tab','"learn"')
 },prefix)
 const here=units.filter(u=>tracks[track].includes(u[0]))
 if(!here.length){await ctx.close();return}
 await p.goto(url+'#'+encodeURIComponent(track))
 await p.locator('.sn-reader').waitFor()
 for(const unit of here){
  const group=all.filter(id=>notes[id][0]===unit).sort((a,b)=>order(a)-order(b))
  await p.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify('paper:'+v)),[prefix+'book:page',group[0]])
  await p.reload()
  const first=track==='공통'
  for(const [index,id]of group.entries()){
   if(!full&&index>1)break
   if(keys.has(id))throw Error('중복 '+id)
   keys.add(id)
   const mode=notes[id][11]
   try{
    await p.waitForFunction(([k,v])=>JSON.parse(localStorage.getItem(k))==='paper:'+v&&document.querySelector('.sn-panel h2'),[prefix+'book:page',id])
    const q=p.locator('.sn-reader .sn-panel')
    await q.locator('.q-view,.q-error').first().waitFor()
    if(first){
     assert.equal(await q.locator('.q-view mark, .q-words mark, .sn-unit-words[open], .qe-help[open]').count(),0,id+' 첫 화면 강조')
     totals.focus++
    }
    if(await q.locator('.q-words').count())await q.getByRole('button',{name:'원본 보기',exact:true}).evaluate(b=>b.click())
    await q.locator('canvas[data-painted=true],.q-error').first().waitFor()
    assert.equal(await q.locator('.q-error').count(),0,'시험지 표시')
    await p.waitForFunction(()=>[...document.querySelectorAll('.sn-panel canvas')].every(c=>c.dataset.painted==='true'))
    const res=await q.evaluate(async(root,[id,first,mode,choices,num,unit,rows,conditions,items])=>{
     const check=(x,t)=>{if(!x)throw Error(id+' '+t)}
     const one=(s,el=root)=>el.querySelector(s)
     const many=(s,el=root)=>[...el.querySelectorAll(s)]
     const btn=s=>many('button').find(b=>b.textContent.includes(s))
     const tap=async el=>{check(el,'button missing');el.click();await Promise.resolve();await Promise.resolve()}
     const fit=(name,el)=>{
      const wide=[el,...many('button,summary,a,h4,b,p,dt,dd,.sn-unit-words,.sn-correction,.sn-panel,.sn-compare,.sn-other,.sn-right,.sn-why,.sn-ribbon,.sn-reading,.sn-quick,.sn-expand,.sn-select-fix,.sn-change,.sn-art,.sn-lesson,.sn-editline',el)]
        .filter(x=>x.clientWidth&&x.scrollWidth>x.clientWidth+2)
      if(wide.length)throw Error(name+' '+wide.slice(0,3).map(x=>[x.tagName,(x.className+'').slice(0,40),x.clientWidth,x.scrollWidth,x.textContent.slice(0,20)].join(' ')).join(' / '))
     }
     check(document.querySelector('main').scrollWidth<=innerWidth+2,'width')
     const pics=many('canvas[data-painted=true]')
     check(pics.length&&pics.every(c=>c.height>=1&&c.width>=1),'PDF')
     const picks=many('[aria-label="연습 보기"] button')
     if(first)check(picks.length===4,'보기 네 개')
     check(!!one('.sn-demand')===!first,'정답을 열기 전 답안 점검')
     if(!first)check(!one('.sn-demand').open,'답안 점검 처음 상태')
     await tap(btn('답안·해설 보기'))
     const lesson=one('.basicLesson')
     check(lesson&&['individual','example'].includes(lesson.dataset.kind),'기본 풀이')
     const review=one('.rc-review')
     check(review?.dataset.review===id&&one('.rc-issue',review),'출처 및 신고')
     check(one('.nr-when')?.dataset.nextReview===id,'날짜 지정')
     const info=one('details',review)
     info.open=true
     if(!first)one('.sr-plan').open=true
     for(let t=0;t<100&&(!one('li',review)||(!first&&!one('.sr-sample')));t++)await new Promise(r=>setTimeout(r,10))
     check(one('li',review)&&review.innerText.includes('검토 범위')&&review.innerText.includes('AI가 작성'),'수정 이력과 검증 범위')
     if(first)check(one('a',review)?.href.startsWith('https://'),'확정답안')
     for(const a of many('[data-law-editions] a',review)){
      const url=new URL(a.href)
      const day=url.searchParams.get('efYd')
      check(url.hostname.endsWith('law.go.kr')&&/^\d{8}$/.test(day)&&a.innerText.replaceAll('.','').includes(day),'시행본 원문 날짜')
      if(day>'20261227')check(a.innerText.includes('시행 예정'),'예정 구분')
     }
     const extra=many('[data-additional] a',review)
     if(extra.length){
      check(extra.length===Number(one('[data-additional]',review).dataset.additional),'보조 출처 수')
      check(new Set(extra.map(a=>a.href)).size===extra.length,'보조 출처 중복')
      for(const a of extra)check(a.href.startsWith('https://')&&a.rel.includes('noopener')&&a.textContent.length>8,'보조 출처')
      check(one('[data-additional]',review).innerText.includes('시험 당시 기준'),'당시 적용 기준 구분')
     }
     const dated=!!one('[data-law-editions]',review)
     const limited=!!one('.rc-warning',review)
     fit('출처',review)
     info.open=false
     if(!first){
      const plan=one('.sr-sample')
      check(plan?.dataset.plan===id&&plan.innerText.includes('공식 답안')&&many('.sr-prompts li',plan).length===rows.length,'물음별 작성 기준')
      check(many('.sr-prompts li p',plan).every(p=>p.innerText.trim().length>2),'작성 단서')
      check(!!one('.sr-flag',plan)===limited,'확인할 조건')
      fit('작성 기준',plan)
      one('.sr-plan').open=false
     }
     check(lesson.innerText.includes('키 없이 보기'),'키 불필요')
     check(one('.sn-listen',lesson),'듣기')
     check(!!one('.sn-change',lesson)===conditions,'풀이 전제 표시')
     check(!!one('.answer-tools option[value=".sn-change"]')===conditions,'전제 바로가기')
     if(conditions)check(one('.sn-change .sn-listen',lesson),'조건 듣기')
     check(many('.sn-path .sn-cell',lesson).length===3,'그림 세 단계')
     check(one('.sn-pocket-slim',lesson),'말하기 연결')
     const words=one('.sn-unit-words',lesson)
     check(words?.dataset.vocab===unit&&many('dd',words).length&&one('.answer-tools option[value=".sn-unit-words"]'),'관련 단원 용어')
     words.open=true
     check(many('.sn-correction',lesson).length===num,'교정 수')
     check(!/undefined|NaN|[�]|Infinity/.test(lesson.innerText),'숫자·텍스트 이상')
     let optionCount=0,spoken=0
     if(first){
      check(one('[data-verdict]',lesson)?.dataset.verdict===mode,'문항 분류')
      const fixes=many('.sn-correction',lesson)
      check(fixes.every(e=>one('.sn-retry p',e)?.innerText&&one('.sn-why p',e)?.innerText&&one('.sn-right p',e)?.innerText),'빈 교정')
      const opened=many('.sn-compare details',lesson)
      opened.forEach(d=>d.open=true)
      const marks='①②③④'
      for(let i=0;i<4;i++){
       await tap(picks[i])
       check(picks[i].getAttribute('aria-pressed')==='true','선택 유지')
       const note=choices?.[i+1],own=one('.sn-other',lesson),correction=one('.sn-correction',lesson)
       if(note){
        optionCount++
        if(mode==='o'){
         const current=one('.sn-select-fix button[aria-pressed=true]',lesson)
         check(current?.textContent===marks[i]&&one('.sn-retry b',lesson)?.textContent.includes('내가 고른'),'선택 오답의 정정')
         check(one('.sn-why p',lesson).innerText.length>3,'틀린 이유')
        }else{
         check(own?.innerText.includes('내가 고른 '+marks[i])&&own.querySelector('.sn-listen'),'내 보기 듣기')
         check(own.compareDocumentPosition(correction)&Node.DOCUMENT_POSITION_FOLLOWING,'내 선택이 먼저')
         check(many('.sn-expand p b',lesson).every(b=>!b.textContent.includes(marks[i])),'내 선택 중복')
        }
       }else check(!own,'정답에 오답 표시')
       fit('보기 '+(i+1),lesson)
      }
     }else{
      check(lesson.innerText.includes('학습용 예시 답안'),'공식 오인 방지')
      check(one('.sn-editline .sn-why p',lesson)?.innerText.length>3,'첨삭 이유')
      check(one('textarea'),'쓰기')
      const checks=one('.sn-demand')
      check(!!rows&&checks&&one('.answer-tools option[value=".sn-demand"]'),'문항 요구사항')
      checks.open=true
      for(let t=0;t<20&&!one('li',checks);t++)await new Promise(r=>setTimeout(r,10))
      const prompts=many('li',checks)
      check(prompts.length===rows.length&&one('.sn-listen',checks),'항목 수와 듣기')
      prompts.forEach((el,i)=>{
       const [,pts,label,each]=rows[i]
       check(many('button',el).length===2&&many('button',el).every(b=>b.getAttribute('aria-pressed')==='false'),'표시 초기화')
       const format=s=>s.replace(/[\s,]/g,'')
       check(format(one('p',el).innerText)===format(label),'점검 문구')
       check((one('.sn-demand-point span',el)?.innerText||'')===(each?'각 '+pts/each+'점 · '+each+'개':pts?pts+'점':''),'세부 배점')
      })
      fit('답안 점검',checks)
      check(items?.length===rows.length,'물음별 예시 수')
      const compact=s=>s.replace(/[\s,]/g,'')
      const practice=()=>one('.sn-answer-part',checks)
      const begin=()=>tap(one('.sn-demand-body>.sn-focus-start',checks))
      await begin()
      for(const [i,row] of rows.entries()){
       const part=practice()
       check(part&&part.dataset.item===String(i),'항목 이동 '+i)
       check(compact(one('h4',part).innerText).endsWith(compact(row[2])),'항목 제목')
       check(!one('.sn-part-answer,.sn-part-clue',part)&&many('.sn-listen',part).length===1,'처음에는 단서와 답 가림')
       fit('문항 읽기',part)
       await tap(one('.sn-part-actions>button',part))
       check(compact(one('.sn-part-clue p',part).innerText)===compact(items[i][1]),'물음별 힌트')
       check(many('.sn-listen',part).length===2,'힌트 듣기')
       fit('단서',part)
       await tap(one('.sn-part-actions button.solid',part))
       const answer=one('.sn-part-answer',part)
       check(one('.answerText',answer)?.innerText.trim()&&one('.sn-listen',answer),'답안 읽기')
       check(!one('.sn-part-why',answer)&&one('.sn-part-explain',answer),'다른 물음 풀이 미리 가림')
       check(!!one('.sn-part-clue',answer)===conditions,'물음별 풀이 조건')
       check(!/undefined|NaN|�|Infinity/.test(answer.innerText),'항목 숫자·텍스트 이상')
       await tap(one('.sn-part-explain',answer))
       check(one('.sn-part-why .answerText',answer)?.innerText.trim()&&one('.sn-part-why .sn-listen',answer),'전체 풀이 듣기')
       fit('풀이 보기',answer)
       if(i+1<rows.length){
        await tap(many('.sn-part-row>button',part).at(-1))
       }else{
        await tap(one('.sn-demand-pick>button:last-child',answer))
        await tap(one('.sn-focus-start',answer))
        check(!one('.sn-part-answer,.sn-part-clue',part),'답 가리기')
        await tap(one('.sn-part-end',part))
        check(many('li',checks).at(-1)?.dataset.mark==='2','다시 확인 저장')
        await begin()
        check(practice()?.dataset.item===String(i),'다시 확인 먼저')
        if(i>0){
         await tap(one('.sn-part-row:not(.sn-part-actions)>button',practice()))
         check(practice()?.dataset.item===String(i-1),'한 물음 뒤로')
        }
        await tap(one('.sn-part-end',practice()))
        await tap(many('li .sn-demand-pick>button:last-child',checks).at(-1))
        check(many('li',checks).every(el=>el.dataset.mark==='0'),'복습 표시 해제')
       }
       spoken++
      }
      checks.open=false
     }
     many('.sn-source',lesson).filter(d=>d.querySelector('a')).forEach(d=>d.open=true)
     const links=many('a',lesson)
     check(links.length&&links.every(a=>a.href.startsWith('https://')),'근거 링크')
     fit('근거',lesson)
     const periods=many('.sn-periods a',lesson)
     const versions=periods.map(a=>{
      const u=new URL(a.href),day=u.searchParams.get('efYd'),seq=u.searchParams.get('lsiSeq')
      check(u.hostname==='www.law.go.kr'&&/^\d{8}$/.test(day)&&/^\d+$/.test(seq)&&a.innerText.includes('시행본')&&a.innerText.includes('제'),'문제 기준일의 시행본')
      check(!a.textContent.includes('undefined'),'사건 날짜와 법령명')
      check(a.closest('.sn-periods')?.querySelector('strong')?.innerText.includes('년'),'기준일')
      const event=a.closest('[data-event-day]').dataset.eventDay
      check(/^\d{8}$/.test(event)&&day<=event,'사건일 뒤의 시행본')
      return event+'-'+day+'-'+seq+'-'+a.textContent
     })
     check(periods.length===new Set(versions).size,'기준일 조문 중복')
     const past=many('.sn-was-law',lesson)
     check(past.every(mark=>/출제 당시 조문 .*현재 삭제|삭제된 조문 확인/.test(mark.innerText)),'구 조문 표지')
     const changes=one('.sn-changebox',lesson)
     let cards=0
     if(changes){
      await tap(one('summary',changes))
      for(let tries=0;!one('.sn-datecard',changes)&&tries<100;tries++)await new Promise(r=>setTimeout(r,10))
      const list=many('.sn-datecard',changes)
      cards=list.length
      check(cards>0&&one('summary',changes).textContent.includes(cards+'건'),'관련 시점')
      for(const card of list){
       card.open=true
       check(one('.sn-listen',card)&&one('.sn-applied,.sn-pending',card)&&many('p',card).length>=2,'시점 대조와 듣기')
       check(one('a',card)&&many('a',card).every(a=>a.href.startsWith('https://')),'개정 근거')
       fit('시점',card)
       card.open=false
      }
      await tap(one('summary',changes))
     }
     const next=btn('다음 기출')
     return {dated,limited,extra:extra.length,optionCount,pics:pics.length,refs:links.length,next:!!next,spoken,cards,past:past.length,periods:periods.length}
    },[id,first,mode,opts[id],mode==='o'?1:notes[id][6].split('\n').length,unit,demands[id],!!notes[id][10],steps[id]])
    if(notes[id][10])totals.cautions++
    totals.prompts+=demands[id]?.length??0
    totals.pointLabels+=demands[id]?.filter(r=>r[1]).length??0
    totals.spoken+=res.spoken
    totals.options+=res.optionCount
    totals.painted+=res.pics
    totals.references+=res.refs
    totals.past+=res.past
    totals.periods+=res.periods
    if(res.periods)totals.dates++
    totals.cards+=res.cards
    if(res.cards)totals.changed++
    totals.reviews++
    if(res.dated)totals.datedEditions++
    if(res.extra)totals.additional++
    totals.addedLinks+=res.extra
    if(res.limited)totals.checkedLimits++
    if(!first)totals.plans++
    totals.open++
    if(mode==='a')totals.ungraded++
    if(first)totals.first++;else totals.second++
    totals.problems++
    assert.equal(res.next,index+1<group.length,id+' 다음 버튼')
    if(res.next&&(full||index===0))await q.getByRole('button',{name:'다음 기출 ›',exact:true}).evaluate(b=>b.click())
   }catch(e){console.error('CHECK',id,await p.locator('.sn-panel h2').first().textContent({timeout:900}).catch(()=>''),failed.slice(0,2));throw e}
  }
  assert.deepEqual(failed,[])
  console.log('OK',unit,totals.problems,totals.options)
 }
 await ctx.close()
}
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true})
 try{
  for(const track of Object.keys(tracks))await test(browser,track)
  if(full){
   assert.equal(keys.size,all.length)
   assert.deepEqual([totals.focus,totals.plans,totals.reviews],[totals.first,totals.second,all.length])
   assert.equal(totals.spoken,totals.prompts)
   if(all.length===2514)assert.deepEqual([totals.datedEditions,totals.checkedLimits,totals.additional,totals.addedLinks],[1573,16,156,173])
   if(all.length===2514)assert.deepEqual([totals.prompts,totals.pointLabels],[1886,712])
   assert.equal(totals.cautions,all.filter(id=>notes[id][10]).length)
   if(all.length===2514)assert.deepEqual([totals.changed,totals.cards,totals.past,totals.dates,totals.periods],[360,479,67,51,86])
   assert.equal(totals.options,all.reduce((n,id)=>n+(opts[id]?.slice(1).filter(Boolean).length||0),0))
  }
  console.log('PASS',width+'px',parts,JSON.stringify(totals))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
