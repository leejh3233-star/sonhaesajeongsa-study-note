// node scripts/qa/material-limits.cjs [단일 HTML] · 개인 자료 없이 파일 경계와 저장 여부 확인
const {withBrowser,session,fit}=require('./local-study.cjs')
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const marker='qa-local-'+randomUUID()
const mb=1024*1024
// 문서 객체는 ASCII만 사용한다. 채우기 스트림은 문서 길이를 정확히 맞추기 위한 미사용 객체다.
function makePdf(count,size=0){
 const objects=['<< /Type /Catalog /Pages 2 0 R >>',
  '<< /Type /Pages /Count '+count+' /Kids ['+Array.from({length:count},(_,i)=>i+5+' 0 R').join(' ')+'] >>',
  '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
 const text='BT /F1 15 Tf 10 150 Td ('+marker+') Tj ET'
 objects.push('<< /Length '+text.length+' >>\nstream\n'+text+'\nendstream')
 for(let n=0;n<count;n++)objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 420 290] /Resources << /Font << /F1 3 0 R >> >> /Contents 4 0 R >>')
 let header='%PDF-1.4\n'
 const list=[]
 for(const obj of objects){list.push(header.length);header+=list.length+' 0 obj\n'+obj+'\nendobj\n'}
 function padded(fill){
  const begin=header+(list.length+1)+' 0 obj\n<< /Length '+('00000000'+fill).slice(-8)+' >>\nstream\n'
  const end='\nendstream\nendobj\n'
  const xref='xref\n0 '+(list.length+2)+'\n0000000000 65535 f \n'+[...list,header.length].map(i=>String(i).padStart(10,'0')+' 00000 n \n').join('')
  const tail=end+xref+'trailer\n<< /Size '+(list.length+2)+' /Root 1 0 R >>\nstartxref\n'+String(begin.length+fill+end.length).padStart(10,'0')+'\n%%EOF\n'
  return Buffer.concat([Buffer.from(begin),Buffer.alloc(fill,32),Buffer.from(tail)])
 }
 const base=padded(0)
 return size?padded(size-base.length):base
}
withBrowser(async browser=>{
 const {p,close}=await session(browser,{track:'공통',width:320,tab:'today',offline:true,theme:'dark'})
 const button=name=>p.getByRole('button',{name,exact:true})
 await button('더보기').click()
 await p.getByRole('button',{name:/문장 · 사진 풀기/}).click()
 await button('사진 · PDF 열기').click()
 await p.getByText(/사진과 PDF 원본은 보관하지/).waitFor()
 await p.getByText(/PDF 미리보기와 용어 찾기는 이 기기에서/).waitFor()
 const input=p.getByLabel('공부할 PDF 선택')
 const load=async buffer=>input.setInputFiles({name:marker+'.pdf',mimeType:'application/pdf',buffer})
 await load(Buffer.alloc(0))
 await p.getByText(/빈 파일이 아닌 50MB/).waitFor()
 await load(makePdf(501))
 await p.getByText(/1~500쪽의 PDF/).waitFor()
 // 대용량 파일은 실제 파일 경로로 열어 시험 도구의 전송 용량과 구분한다.
 const doc=makePdf(500,50*mb)
 assert.equal(doc.length,50*mb)
 const {mkdtempSync,writeFileSync,unlinkSync,rmdirSync}=require('node:fs')
 const {join}=require('node:path')
 const dir=mkdtempSync(join('work','study-pdf-'))
 const testPath=join(dir,marker+'.pdf')
 try{
  writeFileSync(testPath,Buffer.concat([doc,Buffer.from(' ')]))
  await input.setInputFiles(testPath)
  await p.getByText(/빈 파일이 아닌 50MB/).waitFor()
  writeFileSync(testPath,doc)
  await input.setInputFiles(testPath)
  await p.getByAltText('1쪽 미리보기').waitFor({timeout:55000})
  const field=p.getByLabel('이동할 쪽')
  for(const v of ['0','501','1.5']){
   await field.fill(v)
   assert(await button('쪽 이동').isDisabled())
  }
  await field.fill('500')
  await button('쪽 이동').click()
  await p.getByAltText('500쪽 미리보기').waitFor()
  assert(await button('다음 쪽').isDisabled())
  await p.getByText(/기기에서 읽은 글자 확인/).click()
  await p.getByText(marker,{exact:true}).waitFor()
  assert(await button('이 쪽 AI 풀이').isDisabled())
  await button('PDF 닫기').click()
 }finally{
  unlinkSync(testPath)
  rmdirSync(dir)
 }
 await p.getByText(/사진에서 글자 읽기 · 기기에서 처리/).click()
 const photo=p.getByLabel('기기에서 읽을 사진 선택')
 const send=buffer=>photo.setInputFiles({name:marker+'.jpg',mimeType:'image/jpeg',buffer})
 await send(Buffer.alloc(20*mb+1))
 await p.getByText(/20MB 이하의 JPG/).waitFor()
 await send(Buffer.from('unreadable photo'))
 await button('한글 읽기').click()
 await p.getByText(/글자를 읽지 못했어요/).first().waitFor({timeout:66000})
 await button('사진 닫기').click()
 await fit(p.locator('main details').filter({hasText:'사진에서 글자 읽기'}),'OCR 안내')
 assert.equal(await p.evaluate(m=>[localStorage,sessionStorage].some(store=>JSON.stringify(store).includes(m)),marker),false)
 await p.reload()
 await button('PDF 선택').waitFor()
 assert.equal(await p.locator('img[alt*="쪽 미리보기"],img[alt*="원본 사진"]').count(),0)
 await close()
 console.log('PASS 오프라인 · 50MiB 500쪽 원본·마지막 쪽, 빈 파일·1바이트 초과·501쪽·손상 사진·20MiB 초과·개인정보 안내·로컬 원문 미보관')
}).catch(e=>{console.error(e);process.exitCode=1})
