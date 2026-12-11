const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),url=require('url');
require('node:fs').mkdirSync('work',{recursive:true});
const href=url.pathToFileURL(path.resolve(process.argv[2]||"공부노트.html")).href;
const run=async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
 const errors=[],overflow=[];let steps=0
 const tracks=['신체','재물','차량','공통'],heads=['신체 2차','재물 2차','차량 2차','1차 공통']
 try{
 const test=async(width,height,idx)=>{
 const ctx=await b.newContext({viewport:{width,height},isMobile:width<600,hasTouch:true,locale:'ko-KR',colorScheme:width===390?'dark':'light',offline:true})
 const p=await ctx.newPage();p.setDefaultTimeout(3500);
 p.on('pageerror',e=>errors.push([width,e.message]));p.on('request',r=>{if(!/^(?:file:|blob:null\/)/.test(r.url()))errors.push([width,'network'])});
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first()
 const check=async(label)=>{
   await p.waitForTimeout(55)
   const v=await p.evaluate(()=>{const root=document.querySelector('[data-generated-space-root]');if(!root)return [-1]; return [root.scrollWidth,root.clientWidth,...Array.from(document.querySelectorAll('main *')).filter(e=>e.getBoundingClientRect().right>innerWidth+2&&e.offsetWidth).slice(0,3).map(e=>[e.tagName,e.textContent.slice(0,20)])]})
   assert(v[0]>0);if(v[0]>v[1]+1)overflow.push([width,String(label),...v]);steps++
 }
 const click=async name=>{await btn(name).tap();await check(name)}
 const track=tracks[idx]
 await p.goto(href+'#'+encodeURIComponent(track));await btn('5문제 시작').waitFor();await check('home');
 await p.screenshot({path:'work/view'+width+'.png'})
 await click("5문제 시작");await click("정답 보기");
 const bb=await btn("몰라요").boundingBox();assert(bb.y+bb.height<=height-66,JSON.stringify(bb))
 await p.screenshot({path:'work/answer'+width+'.png'})
 await click("몰라요");await click("잠깐 쉬기");await click("이어하기");
 const before=await p.locator('.flipNote h2').innerText()
 await p.reload();await btn('정답 보기').waitFor();assert.equal(await p.locator('.flipNote h2').innerText(),before)
 for(let i=0;i<6;i++){await click('정답 보기');await click(i===0?'헷갈려요':'알아요')}
 assert((await p.locator('body').innerText()).includes('처음부터 떠올린 용어 3 / 5'))
 await click("같은 카드 거꾸로 풀기");await click('정답 보기');await click('알아요');await click('잠깐 쉬기')
 await click(/비교 · 단서/);await click('단서 하나씩 시작');await click(/첫 단서/)
 await click("게임");await click("더보기");
 for(const t of [/필수 암기 숫자/,/용어 찾기 쉬운/,/용어 카드 뒤집/,/문장 · 사진 풀기/,/내 용어 추가 나만/,/퀴즈 · 빈칸 약한/]){
  await click(t);if(t.source.startsWith('퀴즈')){await p.getByRole('tab',{name:/빈칸/}).tap();await click('빈칸 퀴즈 시작하기')}
  await click("더보기")
 }
 await click("기출");
 if(track!=='공통'){
  await click(/2026년 · 제49회 1번/);await p.locator('#paper-answer').fill('draft-'+track);await p.waitForTimeout(160)
  await p.reload();assert.equal(await p.locator('#paper-answer').inputValue(),'draft-'+track)
  await click('실전');if(track==='신체')await p.locator('[aria-label="2차 계산 연습"]').waitFor();else await click('계산 연습')
 }else{await click('기출 단어 분석 보기')}
 await click('오늘');await btn('이어하기').waitFor();
 await btn(heads[(idx+1)%4]).tap();await btn('5문제 시작').waitFor()
 assert.equal(await p.locator('.switcher [aria-pressed=true]').innerText(),heads[(idx+1)%4])
 await btn(heads[idx]).tap();await btn('이어하기').waitFor();await click('이어하기')
 assert((await p.locator('.round').innerText()).includes('2 / 5'))
 console.log('PASS',track,width);await ctx.close()
 }
 const res=await Promise.allSettled([[320,600,0],[360,740,1],[390,844,2],[1280,900,3]].map(r=>test(...r)))
 for(const r of res)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
 console.log(JSON.stringify({steps,errors,overflow}));assert.deepEqual(errors,[]);assert.deepEqual(overflow,[])
 }finally{await b.close()}}
run().catch(e=>{console.error(e);process.exitCode=1})
