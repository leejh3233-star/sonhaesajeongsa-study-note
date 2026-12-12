// node scripts/qa/questions.cjs [시험지 디렉터리] — 앱 빌드와 로컬 PDF만 사용한다.
const assert = require('node:assert/strict')
const {createHash} = require('node:crypto')
const fs = require('node:fs')
const http = require('node:http')
const path = require('node:path')
const {chromium} = require('playwright')
const regions = require('../../src/examRegions.json')
const dist = path.resolve(__dirname, '../../dist')
const sheets = path.resolve(process.argv[2] || path.join(__dirname, '../../../work/sheets'))
const files = new Map()
const fetched = []
for (const [id, sheet] of Object.entries(regions)) {
  const pdf = fs.readFileSync(path.join(sheets, id + '.pdf'))
  assert.equal(createHash('sha256').update(pdf).digest('hex'), sheet.sha, id)
  files.set(sheet.sha, {id, pdf})
}
const mime = {
  '.js':'text/javascript', '.mjs':'text/javascript', '.css':'text/css',
  '.html':'text/html', '.png':'image/png', '.webmanifest':'application/manifest+json'
}
function serve(req, res) {
  const url = new URL(req.url, 'http://127.0.0.1')
  if (url.pathname === '/api/paper') {
    const sheet = files.get(url.searchParams.get('id'))
    if (sheet) {
      fetched.push(sheet.id)
      res.writeHead(200, {'Content-Type':'application/pdf', 'Cache-Control':'no-store'})
      return res.end(sheet.pdf)
    }
  }
  const file = path.join(dist, url.pathname === '/' ? '/index.html' : url.pathname)
  if (!file.startsWith(dist + path.sep) || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) {
    res.writeHead(404)
    return res.end()
  }
  res.writeHead(200, {'Content-Type':mime[path.extname(file)] || 'text/plain'})
  res.end(fs.readFileSync(file))
}

async function verify(browser, home, width) {
  const mobile = width === 320
  const context = await browser.newContext({
    viewport:{width, height:mobile ? 710 : 900}, locale:'ko-KR',
    isMobile:mobile, hasTouch:mobile, colorScheme:mobile ? 'light' : 'dark'
  })
  const errors = []
  const start = fetched.length
  try {
    await context.route('**/*', route => {
      const url = new URL(route.request().url())
      if (url.origin === home || ['data:', 'blob:'].includes(url.protocol)) return route.continue()
      errors.push('external request')
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(8500)
    page.on('pageerror', e => errors.push(e.message))
    if (mobile) await page.addInitScript(() => {
      localStorage.setItem('sonhae-study:reading:v1', JSON.stringify({size:2, gap:2}))
    })
    const btn = name => page.getByRole('button', {name, exact:typeof name === 'string'})
    const click = name => btn(name).click()
    const fit = async label => {
      const extra = await page.evaluate(() => {
        const root = document.querySelector('[data-generated-space-root]')
        return Math.max(...[root, ...document.querySelectorAll('.q-view, .q-words, .q-tools, .q-controls')]
          .map(el => el.scrollWidth - el.clientWidth))
      })
      assert(extra <= 1, width + 'px ' + label + ' overflow ' + extra)
    }
    const question = async (n, text) => {
      const article = page.getByRole('article', {name:n+'번 문제 본문', exact:true})
      await article.waitFor()
      assert.equal(await page.locator('.q-view:visible').count(), 1)
      const pdf = page.getByRole('link', {name:'시험지 PDF 열기 ↗', exact:true})
      assert.match(await pdf.getAttribute('href'), /^https:.*\.pdf/i)
      assert.equal(await pdf.getAttribute('target'), '_blank')
      if (text) {
        const words = await article.locator('.q-words').innerText()
        assert(words.replace(/\s/g, '').includes(text), n + '번 지문 확인')
      }
      await fit(n + '번')
    }
    const image = async count => {
      const painted = page.locator('.q-frame canvas[data-painted="true"]')
      await painted.nth(count-1).waitFor()
      assert.equal(await painted.count(), count)
      const hashes = await painted.evaluateAll(async list => Promise.all(list.map(async canvas => {
        const data = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
        let ink = 0
        for (let i=0;i<data.length;i+=4) if (data[i]<150 && data[i+3]>100) ink++
        if (ink<500) throw Error('문제 원본에 글자가 없음')
        return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', data))).join('.')
      })))
      await fit('원본')
      return hashes
    }
    const zoom = async () => {
      const frame = page.locator('.q-frame')
      await click('문제 확대')
      assert(await frame.evaluate(el => el.scrollWidth > el.clientWidth * 1.3))
      await fit('확대')
      await click('화면 폭에 맞추기')
      assert(await frame.evaluate(el => el.scrollWidth <= el.clientWidth + 1))
    }
    const offlineReload = async () => {
      await page.waitForFunction(() => !!navigator.serviceWorker.controller)
      await context.setOffline(true)
      await page.reload()
      const reachable = await page.evaluate(() => fetch('/offline-probe', {cache:'no-store'}).then(() => true, () => false))
      assert.equal(reachable, false, '온라인 경로 차단')
    }
    const first = async (year, subject) => {
      await page.getByLabel('시험 연도', {exact:true}).selectOption(String(year))
      await page.getByLabel('시험 과목', {exact:true}).selectOption(subject)
      await click('한 문제씩 풀기')
    }
    const second = async (track, subject) => {
      await click(track+' 2차')
      await page.waitForFunction(name => document.querySelector('.switcher button[aria-pressed=true]')?.textContent === name, track+' 2차')
      await click('기출')
      await page.getByRole('group', {name:'기출 과목'}).getByRole('button', {name:subject, exact:true}).click()
      await page.getByLabel('한 문제씩 풀 연도').selectOption('2026')
      await click('한 문제씩 풀기')
    }

    await page.goto(home + '/#' + encodeURIComponent('공통'))
    await click('기출')
    await fit('시험 선택')
    assert.equal(fetched.length, start)
    await first(2026, '보험업법')
    await question(1, '보험업법상용어의정의')
    assert.deepEqual(await page.locator('.q-option').evaluateAll(lines => lines.map(p => p.textContent[0])), [...'①②③④'])
    await click('원본 보기')
    await image(1)
    await zoom()
    await click('글자 보기')
    await question(1, '보험업법상용어의정의')
    const option = page.getByRole('group', {name:'1번 답 선택'}).getByRole('button').nth(1)
    await option.click()
    await click('다음 문제 →')
    await question(2, '보험업의허가')
    await offlineReload()
    await question(2, '보험업의허가')
    await click('← 이전 문제')
    await question(1, '보험업법상용어의정의')
    assert.equal(await option.getAttribute('aria-pressed'), 'true')
    await click('답안표')
    assert.equal(await page.getByRole('group', {name:'시험 문제 번호'}).getByRole('button').count(), 40)
    await click('시험 마치기')
    await page.getByText(/채점 결과 · 40문항/).waitFor()
    await click('← 시험 선택')
    await first(2025, '손해사정이론')
    await page.locator('.q-error').waitFor()
    await context.setOffline(false)
    await click('다시 불러오기')
    await question(1)
    await click('답안표')
    await click(/^26번 문제/)
    await question(26)
    const a = await image(2)
    await click('다음 문제 →')
    await question(27)
    const b = await image(2)
    assert.equal(a[0], b[0], '26·27번 공통 조건')
    assert.notEqual(a[1], b[1], '26·27번 개별 문제')
    await click('← 시험 선택')
    await first(2024, '보험업법')
    await question(1)
    await image(1)
    await zoom()
    assert.equal(await btn('글자 보기').count(), 0)
    await page.getByRole('group', {name:'1번 답 선택'}).getByRole('button').first().click()
    await click('답안표')
    await click('시험 마치기')
    await page.getByText(/채점 결과 · 40문항 중 0개 정답/).waitFor()
    await page.getByText(/오답 1 · 미응답 39/).waitFor()
    await click('← 시험 선택')
    await first(2018, '손해사정이론')
    await question(1)
    for (const [n,mark] of [[9,'①'],[27,'④']]) {
      await click('답안표')
      await click(new RegExp('^'+n+'번 문제'))
      await question(n)
      await page.getByRole('group',{name:n+'번 답 선택',exact:true}).getByRole('button',{name:mark}).click()
    }
    await click('답안표')
    await click('시험 마치기')
    await page.getByText(/채점 결과 · 39문항 중 1개 정답/).waitFor()
    await offlineReload()
    await page.getByText(/오답 0 · 미응답 38 · 채점 제외 1/).waitFor()
    await btn(/^9번 문제 · ① 전항 인정 · 채점 제외/).waitFor()
    await click(/^27번 문제 · ④ 정답/)
    await question(27)
    await page.getByText(/내 답 ④ · 정답 ②·③·④/).waitFor()
    await fit('복수 정답')
    await context.setOffline(false)
    console.log(width, 'PASS 1차 글자·원본·공통 조건·저장·복수 정답·전항 인정·오프라인')

    await second('신체', '의학이론')
    await question(1, '대퇴골골절')
    const field = page.locator('#paper-answer')
    const marker = '자동 검사 ' + width
    await field.fill(marker)
    await click('다음 문제 →')
    await question(2, '무릎')
    assert.equal(await field.inputValue(), '')
    await field.fill(marker+'B')
    await click('← 이전 문제')
    await question(1, '대퇴골골절')
    await offlineReload()
    await question(1, '대퇴골골절')
    assert.equal(await field.inputValue(), marker)
    await click('다음 문제 →')
    await question(2, '무릎')
    assert.equal(await field.inputValue(), marker+'B')
    await context.setOffline(false)
    await second('재물', '회계원리')
    await question(1)
    await page.getByText('공통 조건', {exact:true}).waitFor()
    await image(2)
    await zoom()
    await second('차량', '대물·차량')
    await question(1, '대위권')
    await click('다음 문제 →')
    await question(2)
    await image(1)
    await offlineReload()
    await question(2)
    await image(1)
    const expected = ['1-보험업법-2026','1-손해사정이론-2025','1-보험업법-2024','1-손해사정이론-2018','2-의학이론-2026','2-회계원리-2026','2-대물·차량-2026']
    assert.deepEqual(fetched.slice(start), expected)
    const cached = await page.evaluate(async () => {
      const entries = await (await caches.open('study-paper-files-v1')).keys()
      return entries.map(entry => new URL(entry.url).searchParams.get('id'))
    })
    assert.deepEqual(cached.sort(), expected.map(id => regions[id].sha).sort())
    assert.deepEqual(errors, [])
    console.log(width, 'PASS 2차 신체·재물·차량, 문항별 저장, 시험지 7개 캐시 및 오프라인 재실행')
  } finally { await context.close() }
}

async function main() {
  const server = http.createServer(serve)
  await new Promise(done => server.listen(0,'127.0.0.1',done))
  let browser
  try {
    browser = await chromium.launch({executablePath:process.env.CHROME_BIN || '/tmp/chromium',
      args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
    const home = 'http://127.0.0.1:' + server.address().port
    console.log('검증한 시험지', files.size)
    for (const width of [320,1280]) await verify(browser, home, width)
  } finally {
    await browser?.close()
    server.close()
  }
}
main().catch(error => {console.error(error);process.exitCode=1})
