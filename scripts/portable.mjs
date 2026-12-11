// PDF 원본을 제공받은 경우 검증한 파일만 개인용 오프라인 HTML에 포함할 수 있다.
import fs from 'node:fs'
import path from 'node:path'
import {createHash} from 'node:crypto'
const target=process.argv[2]||'공부노트.html'
let shell=fs.readFileSync('dist/index.html','utf8')
const inlineViewer=(code)=>code.replace(/"(\/assets\/pdf(?:\.worker)?\.min-[\w-]+\.mjs)"/g,(_,p)=>
  'URL.createObjectURL(new Blob([Uint8Array.from(atob("'+fs.readFileSync('dist'+p).toString('base64')+'"),x=>x.charCodeAt(0))],{type:"text/javascript"}))')
shell=shell.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g,'')
 .replace(/<link rel="stylesheet" crossorigin href="(.*?)">/,(_,p)=>'<style>'+fs.readFileSync('dist'+p,'utf8')+'</style>')
 .replace(/<script type="module" crossorigin src="(.*?)"><\/script>/,(_,p)=>'<script type="module">'+inlineViewer(fs.readFileSync('dist'+p,'utf8')).replaceAll('</script','<\\/script')+'</script>')
if(!shell.includes('<style>')||!shell.includes('<script type="module">')||/src="\/assets\/|["']\/assets\/pdf[^"']*\.mjs/.test(shell))throw Error("단일 파일에 넣지 못한 코드가 있습니다.")
let extras='<script type="text/plain" id="pdfjs-license">'+fs.readFileSync('node_modules/pdfjs-dist/LICENSE','utf8')+'</script>'
if(process.argv[3]){
  const directory=process.argv[3]
  const index=JSON.parse(fs.readFileSync('src/examRegions.json','utf8'))
  for(const [key,doc] of Object.entries(index)){
    const file=path.join(directory,key+'.pdf')
    if(!fs.existsSync(file))continue
    const bytes=fs.readFileSync(file)
    if(createHash('sha256').update(bytes).digest('hex')!==doc.sha)throw Error(key+' 파일 불일치')
    extras+='<script type="application/octet-stream" id="paper-'+doc.sha+'">'+bytes.toString('base64')+'</script>'
  }
}
fs.writeFileSync(target,shell.replace('</body>',()=>extras+'</body>'))
