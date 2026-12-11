const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
const run=async()=>{
 const dir='dist'
 const server=http.createServer((req,res)=>{const fname=path.join(dir,req.url==='/'?'index.html':req.url.split('?')[0]);if(!fname.startsWith(dir+'/')||!fs.existsSync(fname)||!fs.statSync(fname).isFile()){res.writeHead(404);res.end();return}
 const mime={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.webmanifest':'application/manifest+json'}
 res.setHeader('Content-Type',mime[path.extname(fname)]||'text/plain');res.end(fs.readFileSync(fname))})
 await new Promise(done=>server.listen(0,'127.0.0.1',done))
 const b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/tmp/chromium',args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']})
 const errors=[]
 try{const ctx=await b.newContext({viewport:{width:360,height:730},isMobile:true,hasTouch:true,locale:'ko-KR'})
 const p=await ctx.newPage();p.setDefaultTimeout(4500);p.on('pageerror',e=>errors.push(e.message));
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'}).first()
 const tap=async name=>{await btn(name).tap();await p.waitForTimeout(80)}
 await p.addInitScript(()=>{const prefix='sonhae-study:v1:';if(!localStorage.getItem(prefix+'store:progress'))localStorage.setItem(prefix+'store:progress',JSON.stringify([{termKey:'cheongyak',status:'know',correct:1,wrong:0},{termKey:'auto-daein1',status:'learning',correct:0,wrong:1}]))})
 await p.goto('http://127.0.0.1:'+server.address().port+'/');await btn('5문제 시작').waitFor()
 await p.evaluate(()=>navigator.serviceWorker.ready.then(r=>r.scope))
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller)
 console.log('cache',await p.evaluate(async()=>{const c=await caches.open((await caches.keys())[0]);return (await c.keys()).map(r=>new URL(r.url).pathname)}))
 await ctx.setOffline(true);await p.reload();await btn('5문제 시작').waitFor();console.log('offline launch pass')
 const tracks=['신체','재물','차량','공통'];const names=['신체 2차','재물 2차','차량 2차','1차 공통']
 for(let i=0;i<4;i++){
 if(i){await tap(names[i]);await p.waitForFunction(name=>document.querySelector('.switcher button[aria-pressed=true]')?.textContent===name,names[i])}
 if(i!==3){
 await tap(/목차 게임/);await tap('세 문제 시작');await tap('일시정지');await p.reload();await tap('이어서 풀기')
 for(let j=0;j<3;j++){await tap('보기 펼치기');await tap(/^1[^차]/);await tap(j===2?'결과 보기':'다음 문제')}
 assert((await p.locator('body').innerText()).includes('첫 도전'));console.log('outline',names[i],'passed')
 }
 await tap('더보기');await tap(/문장 · 사진 풀기/);const str=['글래스고 혼수척도','선입선출법','대물배상','화재보험'][i]
 await p.getByLabel("풀어 볼 문장").fill(str+'과 그에 따른 지급요건을 설명하시오.')
 await p.locator('[aria-label="찾은 용어"] article').first().waitFor()
 const results=await p.locator('[aria-label="찾은 용어"] h3').allInnerTexts();assert(results.some(x=>x.includes(str)));if(i===3)assert(!results.includes("재보험"));console.log('lexicon',results)
 await tap('오늘');await tap('5문제 시작');await tap('정답 보기');await tap('알아요')
 const val=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),'sonhae-study:v2:'+tracks[i]+':review')
 assert.equal(Object.keys(val).length,1)
 }
 const migration=await p.evaluate(()=>['sonhae-study:v1:','sonhae-study:v2:공통:','sonhae-study:v2:신체:'].map(pre=>JSON.parse(localStorage.getItem(pre+'store:progress')).map(r=>r.termKey)))
 assert.equal(migration[0].length,2);assert(migration[1].includes('cheongyak')&&!migration[1].includes('auto-daein1'));assert(!migration[2].includes('cheongyak')&&migration[2].includes('auto-daein1'));console.log('PASS copy');assert.deepEqual(errors,[])
 }finally{await b.close();server.close()}}
run().catch(e=>{console.error(e);process.exitCode=1})
