const {withBrowser,session,fit}=require('./local-study.cjs')
const assert=require('node:assert/strict')
const full=process.argv.includes('full')
async function verify(browser,width,max,theme){
 const {p,read,shot,close}=await session(browser,{track:'공통',width,max,theme,tab:'exam',entries:{'exam:open-term':'boheomryo',
  'store:exam-attempts':[{questionId:'49-보험업법-1',picked:1,correct:0,attempts:1}]}})
 const view=p.locator('section[aria-label="기출 분해"]')
 const paper=view.locator('.qe-paper')
 const button=(item,name)=>item.getByRole('button',{name,exact:true})
 const nav=paper.locator('.qe-nav')
 const group=name=>view.getByRole('group',{name,exact:true})
 const quiet=button(view,'문제만 보기')
 await quiet.waitFor()
 await button(view,'바로 풀기 ›').click()
 await button(view,'‹ 문제 목록').waitFor()
 await shot(view.locator('.qe-top'),'quiet-'+width)
 await fit(paper,'문제 너비')
 const help=paper.locator('.qe-help')
 // 과거 응답을 불러오며 복습일 영역과 용어 선택란이 함께 렌더링될 때도 하나만 남아야 한다.
 await button(paper,'지난 답과 해설 보기').waitFor()
 assert.equal(await help.count(),1,'저장한 답이 있는 문제의 도움말은 한 개')
 assert.equal(await help.locator('select').count(),1)
 assert.equal(await paper.locator('.qe-option[data-result],.basicLesson').count(),0)
 assert.equal(await paper.locator('mark').count(),0)
 assert.equal(await paper.locator('.qe-choices .qe-option').count(),4)
 assert.ok(!(await help.locator('select').isVisible()))
 assert.ok(!(await view.locator('.first-picker').count()))
 assert.ok(!(await view.locator('.aiExtra').count()))
 await help.locator(':scope > summary').click()
 await help.locator('select').selectOption({index:1})
 await fit(help,'용어 뜻')
 assert.equal(await paper.locator('mark').count(),0)
 const single=button(help,'이 단어만 문제에 표시')
 await single.click()
 assert.equal((await paper.locator('mark').allTextContents()).filter((s,i,a)=>s!==a[0]).length,0)
 assert.ok(await paper.locator('mark').count())
 await button(view,'표시 끄기').press('Enter')
 await p.waitForFunction(()=>!document.querySelector('.qe-paper mark'))
 await single.press('Enter')
 await paper.locator('mark').first().waitFor()
 await help.locator(':scope > summary').click()
 await p.waitForFunction(()=>!document.querySelector('.qe-paper mark'))
 await button(paper,'보기 1번 고르기').click()
 await paper.locator('.basicLesson').waitFor()
 assert.equal(await help.count(),1)
 assert.equal(await help.locator('select').count(),1)
 assert.equal(await paper.locator('[data-result=wrong]').count(),1)
 assert.equal(await paper.locator('[data-result=right]').count(),1)
 assert.equal((await read('store:exam-attempts')).find(t=>t.questionId==='49-보험업법-1').attempts,2)
 assert.ok(await nav.evaluate(n=>n.compareDocumentPosition(document.querySelector('.qe-paper .basicLesson'))&4))
 await button(nav,'다음 문제 →').click()
 await view.locator('[data-exam-question="49-보험업법-2"]').waitFor()
 await p.waitForTimeout(130)
 assert.ok(await view.locator('.qe-top').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<120))
 await p.reload()
 await button(view,'‹ 문제 목록').waitFor()
 assert.equal(await read('exam:current'),'49-보험업법-2')
 assert.equal(await paper.locator('mark').count(),0)
 await button(view,'‹ 문제 목록').click()
 let checked=0,options=0,defaultMarks=0,visibleWordChips=0
 for(const round of [49,48])for(const subject of ['보험업법','보험계약법','손해사정이론']){
  await button(group('회차 고르기'),'제'+round+'회 ('+(round+1977)+')').click()
  await button(group('과목 고르기'),subject).click()
  const maxCount=full?40:3
  await p.waitForFunction(id=>document.querySelector('.qe-paper')?.dataset.examQuestion===id,round+'-'+subject+'-1')
  await quiet.click()
  await button(view,'‹ 문제 목록').waitFor()
  const count=await p.evaluate(async({round,subject,maxCount})=>{
    const wait=async f=>{for(let i=0;i<100&&!f();i++)await new Promise(r=>setTimeout(r,10));if(!f())throw Error('문항 이동')}
    let total=0,marks=0,chips=0
    for(let i=1;i<=maxCount;i++){
     const id=[round,subject,i].join('-')
     await wait(()=>document.querySelector('.qe-paper')?.dataset.examQuestion===id)
     const root=document.querySelector('.qe-paper'),choices=root.querySelectorAll('.qe-option')
     marks+=root.querySelectorAll('mark').length
     const firstInput=root.querySelector('.qe-choices')
     const controls=[...root.querySelectorAll('button:not(.qe-option),a,select,[role=button]')].filter(el=>
      el.checkVisibility()&&el.getClientRects().length&&(el.closest('.qe-choices,.qe-help,.qe-stem')||!!(firstInput.compareDocumentPosition(el)&Node.DOCUMENT_POSITION_PRECEDING)))
     chips+=controls.length
     if(marks||chips||root.querySelector('.qe-help[open]')||root.querySelectorAll('.qe-help').length>1||root.querySelectorAll('.qe-help select').length>1||choices.length!==4)throw Error(id+' 강조 '+marks+' 보기 '+choices.length+' 노출 요소 '+controls.map(el=>el.outerHTML.slice(0,110)).join(' '))
     if(root.querySelector('.qe-option[data-result]'))throw Error(id+' 기존 정오 노출')
     for(const el of [root,...root.querySelectorAll('.qe-stem,.qe-option,.qe-nav button,table,th,td,.qe-help summary')]){
      if(el.clientWidth&&el.scrollWidth>el.clientWidth+3)throw Error(id+' 가로 넘침 '+el.tagName+' '+el.className)
     }
     for(const el of root.querySelectorAll('button.qe-option')){
      const description=document.getElementById(el.getAttribute('aria-describedby'))
      if(!description||!el.contains(description)||!description.textContent.trim())throw Error(id+' 보기 읽기')
     }
     if(root.querySelector('.qe-help')&&root.querySelector('.qe-help').compareDocumentPosition(choices[3])!==Node.DOCUMENT_POSITION_PRECEDING)throw Error(id+' 도움말 위치')
     total+=choices.length
     if(i<maxCount)root.querySelector('.qe-nav button:last-child').click()
    }
    return {total,marks,chips}
  },{round,subject,maxCount})
  checked+=maxCount;options+=count.total;defaultMarks+=count.marks;visibleWordChips+=count.chips
  await button(view,'‹ 문제 목록').click()
  await quiet.waitFor()
 }
 await close()
 console.log({width,theme,checked,options,defaultMarks,visibleWordChips})
}
withBrowser(async browser=>{
 await verify(browser,320,true,'dark')
 await verify(browser,390,false,'light')
 if(full)await verify(browser,768,true,'dark')
 await verify(browser,1280,true,'light')
}).catch(e=>{console.error(e);process.exitCode=1})
