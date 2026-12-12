// 빌드 후 node scripts/qa/essay-display.cjs. 모든 요청은 로컬 파일 또는 가상 첨삭으로 처리한다.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {chromium} = require('playwright')
const dist = path.resolve(__dirname, '../../dist')
const origin = 'http://127.0.0.1:43210'
const button = (p,name)=>p.getByRole('button',{name,exact:true})
const outline = ['Ⅰ. 전제 조건','Ⅱ. 계산 결과']
const feedback = {
  score:7.5,verdict:'모의 첨삭 결과입니다.',strengths:['목차를 구분했습니다.'],
  missing:['적용 조건을 적어 보세요.'],wrong:['단위를 다시 확인하세요.'],
  modelOutline:outline,modelAnswer:'Ⅰ. 전제 조건\n가상의 수치를 적용합니다.단위를 확인합니다.\nⅡ. 계산 결과\n12,000원 − 2,000원 = 10,000원',
  nextDrill:'예시를 다시 써 보세요.'
}

async function typography(nodes,size,gap,essay,label,errors) {
  const values=await nodes.evaluateAll(els=>els.map(el=>{
    const s=getComputedStyle(el)
    return [parseFloat(s.fontSize),parseFloat(s.lineHeight),s.letterSpacing,
      parseFloat(s.wordSpacing),s.wordBreak,el.innerText.slice(0,18)]
  }))
  assert(values.length,label+' 검사할 문구 누락')
  for(const [font,line,letter,word,wrap,text] of values){
    const msg=label+' '+text
    if(font!==size||Math.abs(line-size*gap)>=.02)
      errors.push([msg,font,size,line,Number((size*gap).toFixed(2))])
    assert(['0px','normal'].includes(letter),msg+' 자간 '+letter)
    if(essay){
      assert(Math.abs(word-.045*font)<.01,msg+' 단어 간격 '+word)
      assert.equal(wrap,'keep-all',msg)
    }
  }
}
async function verify(browser,width){
  const mobile=width===320
  const ctx=await browser.newContext({viewport:{width,height:mobile?640:900},
    isMobile:mobile,hasTouch:mobile,locale:'ko-KR',serviceWorkers:'block',reducedMotion:'reduce'})
  const failures=[],calls=[],mismatches=[]
  let track,draft
  ctx.setDefaultTimeout(5500)
  ctx.setDefaultNavigationTimeout(30000)
  try{
    await ctx.route('**/*',async route=>{
      try{
        const req=route.request(),url=new URL(req.url())
        assert.equal(url.origin,origin)
        if(url.pathname==='/api/ai'){
          assert.equal(req.method(),'POST')
          const body=req.postDataJSON()
          assert.equal(body.task,'essay')
          assert(body.prompt.includes(track+'손해사정사')&&body.prompt.includes(draft))
          calls.push(track)
          return route.fulfill({json:{result:feedback}})
        }
        const file=path.join(dist,url.pathname==='/'?'index.html':url.pathname)
        assert(file.startsWith(dist+path.sep)&&fs.statSync(file,{throwIfNoEntry:false})?.isFile(),url.pathname)
        return route.fulfill({path:file})
      }catch(e){failures.push(e.message);return route.abort()}
    })
    await ctx.addInitScript(()=>{
      if(location.protocol!=='http:')return
      localStorage.setItem('sonhae:clock-paused','1')
      localStorage.setItem('sonhae-study:v1:ai-settings',JSON.stringify({provider:'gemini',keys:{gemini:'qa-only-fake'}}))
    })
    const p=await ctx.newPage()
    p.on('pageerror',e=>failures.push(e.message))
    const tracks=['신체','재물','차량']
    for(track of tracks){
      await p.goto('about:blank')
      await p.goto(origin+'/#'+encodeURIComponent(track))
      await p.locator('html[data-course="'+track+'"]').waitFor()
      await button(p,'실전').click()
      const topic=p.locator('.topic-row:visible').first()
      await topic.locator('button[aria-expanded]').click()
      await button(topic,'이 주제로 쓰기').click()
      const input=p.getByLabel('약술 답안 쓰기')
      draft=track+' 화면을 확인하기 위한 가상의 약술 답안입니다. 단위와 계산을 확인합니다.'
      await input.fill(draft)
      await button(p,'AI 첨삭받기').click()
      const history=p.getByRole('region',{name:'약술 첨삭 기록'})
      await history.locator('summary').first().click()
      const model=history.locator('.answerText')
      await model.waitFor()
      assert.deepEqual(await model.locator('.answerHeading').allInnerTexts(),outline)
      assert.deepEqual(await history.locator('ol li').filter({hasText:/^[ⅠⅡ]/}).allInnerTexts(),outline)
      assert.match(await model.innerText(),/적용합니다\. 단위를/)
      assert.equal(await model.locator('.answerMath').count(),1)
      await history.locator('details details > summary').click()
      await history.getByText(draft,{exact:true}).waitFor()
      const group=history.getByRole('group',{name:/첨삭.*글자 크기/})
      for(const [i,level] of ['기본','크게','아주 크게'].entries()){
        const gap=[1.65,1.85,2.1][i],size=18+2*i,label=width+' '+track+' '+level
        await button(p,'글자 크기와 줄 간격 설정').click()
        const dialog=p.getByRole('dialog')
        for(const option of [level,['보통','넉넉하게','아주 넓게'][i]])
          await dialog.getByText(option,{exact:true}).click()
        await button(dialog,'완료').click()
        await typography(topic.locator('li p'),size,gap,false,label,mismatches)
        await typography(input,size,gap,false,label,mismatches)
        for(const [j,font] of ['보통','크게','아주 크게'].entries()){
          const choice=button(group,font)
          await choice.click()
          assert.equal(await choice.getAttribute('aria-pressed'),'true')
          await typography(history.locator('.answerText p, .essayReading li, p.essayReading, .essayReading > p, .essayReading details p'),size+j*2,gap,true,label+' '+font,mismatches)
          const errors=await p.evaluate(()=>Array.from(document.querySelectorAll(
            'html,main,.topic-row li,[aria-label="약술 첨삭 기록"],[aria-label="약술 첨삭 기록"] :is(p,li,summary,button,ol),textarea'
          )).filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+2).map(e=>[e.tagName,e.innerText.slice(0,28)]))
          assert.deepEqual(errors,[],label+' '+font+' 가로 넘침')
        }
      }
      await p.reload()
      await history.locator('summary').first().click()
      assert.equal(await button(group,'아주 크게').getAttribute('aria-pressed'),'true')
      assert.equal(await input.inputValue(),draft)
      await typography(model.locator('p'),26,2.1,true,track+' 복원',mismatches)
      assert.deepEqual(calls,tracks.slice(0,tracks.indexOf(track)+1))
      assert.deepEqual(failures,[])
      const diff=mismatches.filter(([msg])=>msg.includes(track))
      console.log(diff.length?'FAIL':'PASS',width,track,'약술·목차·모의 첨삭 9조합·새로고침 복원')
      if(diff.length)console.error('크기 및 줄 높이의 실측값과 예상값',diff.length,diff.slice(0,6))
    }
    assert.equal(mismatches.length,0,'글자 크기 또는 줄 간격 불일치')
  }catch(e){console.error(width,track,failures);throw e}
  finally{await ctx.close()}
}
;(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--disable-gpu','--disable-background-networking']})
  try{
    const results=await Promise.allSettled([320,1280].map(w=>verify(browser,w)))
    for(const r of results)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
