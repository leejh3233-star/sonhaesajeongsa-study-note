// 배포 폴더에는 별도 사본이나 검수 파일을 넣지 않는다.
import fs from 'node:fs'
const target=process.argv[2]||'공부노트.html'
let shell=fs.readFileSync('dist/index.html','utf8')
shell=shell.replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/g,'')
 .replace(/<link rel="stylesheet" crossorigin href="(.*?)">/,(_,p)=>'<style>'+fs.readFileSync('dist'+p,'utf8')+'</style>')
 .replace(/<script type="module" crossorigin src="(.*?)"><\/script>/,(_,p)=>'<script type="module">'+fs.readFileSync('dist'+p,'utf8').replaceAll('</script','<\\/script')+'</script>')
if(!shell.includes('<style>')||!shell.includes('<script type="module">')||/src="\/assets\//.test(shell))throw Error("단일 파일에 넣지 못한 코드가 있습니다.")
fs.writeFileSync(target,shell)
