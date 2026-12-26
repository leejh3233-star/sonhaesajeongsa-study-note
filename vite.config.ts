import {existsSync,readFileSync,writeFileSync} from "node:fs"
import {createHash} from "node:crypto"
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Connect } from "vite";
import paper from "./api/paper";
import ai from "./api/ai";
import index from "./src/examRegions.json";

const sheets = new Map(Object.entries(index).map(([id,info])=>[info.sha,"work/sheets/"+id+".pdf"]));

const pdfMiddleware: Connect.NextHandleFunction = (req,res,next) => {
  const url=new URL(req.url||"/","http://localhost");
  if(url.pathname==="/api/ai"){
    // 로컬 미리보기에서만 이 앱이 보낸 동일 출처의 POST를 기존 프록시에 연결한다.
    if(req.method!=="POST"||!/^127\.0\.0\.1:\d+$|^localhost:\d+$/.test(req.headers.host||"")||
        req.headers.origin!=="http://"+req.headers.host) { res.writeHead(403).end();return }
    const reply={
      setHeader:res.setHeader.bind(res),
      status(code:number){res.statusCode=code;return reply},
      json(data:unknown){res.setHeader("Content-Type","application/json");res.end(JSON.stringify(data))},
    };
    void ai(req,reply).catch(()=>res.end());return;
  }
  if (url.pathname === "/api/paper") {
    const sha=url.searchParams.get("id") || "";
    const path=sheets.get(sha);
    if (req.method==="GET" && url.searchParams.size===1 && path && existsSync(path)){
      const pdf=readFileSync(path);
      if(createHash("sha256").update(pdf).digest("hex")===sha) {
        res.writeHead(200,{"Content-Type":"application/pdf","X-Content-Type-Options":"nosniff"}).end(pdf);
        return;
      }
    }
    void paper(req,res); return;
  }
  next();
};

export default defineConfig(({mode})=>({
  plugins: [react(), tailwindcss(), {
    name:"exam-pdf",
    configureServer(server){server.middlewares.use(pdfMiddleware)},
    configurePreviewServer(server){server.middlewares.use(pdfMiddleware)},
  }, {
    name:"precache-study-assets",apply:"build",
    writeBundle(_,bundle){
      // 병렬로 완성된 파일의 순서와 운영체제의 줄바꿈이 캐시 버전을 바꾸지 않게 한다.
      const files=Object.keys(bundle).filter(p=>p.startsWith("assets/")).sort().map(p=>"/"+p)
      const source=(file:string)=>readFileSync(file,"utf8").replace(/\r\n?/g,"\n")
      const sw=source("public/sw.js")
      const hash=createHash("sha256").update(sw+JSON.stringify(files)+source("index.html")+source("public/manifest.webmanifest"))
      for(const [,icon] of sw.matchAll(/"(\/icons\/[^"]+)"/g))hash.update(readFileSync("public"+icon))
      const id=hash.digest("hex").slice(0,14)
      writeFileSync("dist/sw.js",sw.replace("__BUILD__",id).replace("/*__ASSETS__*/",files.map(f=>","+JSON.stringify(f)).join("")))
    }
  }],
  build: {
    outDir: "dist",
    // 도판은 해당 화면에서 요청한다. 단일 파일만 그림까지 포함해 인터넷 없이 연다.
    assetsInlineLimit:file=>mode==='portable'&&/\.(?:png|webp)$/.test(file)?true:undefined,
    // 첫 화면에 불필요한 사진 인식 데이터는 요청 시 읽고 오프라인 설치본에는 모두 저장한다.
    // 내용이 그대로인 자료는 앱 화면을 고칠 때에도 기존 URL을 재사용한다.
    rollupOptions:{output:mode==='portable'?{inlineDynamicImports:true}:{
     manualChunks(file:string){
       const id=file.replaceAll('\\','/')
       if(id.includes('/vendor/ocr/lstm-'))return 'ocr-runtime'
       if(/\/vendor\/ocr\/kor-[0-1]\./.test(id))return 'ocr-korean-a'
       if(/\/vendor\/ocr\/kor-[2-4]\./.test(id))return 'ocr-korean-b'
       if(id.endsWith('/learn/worked.json'))return 'solutions'
       if(id.endsWith('/learn/optionNotes.json'))return 'choices'
       if(id.includes('/src/learn/')&&id.endsWith('.json'))return 'textbook'
       if(id.includes('/src/lib/')&&id.endsWith('.json'))return 'review'
       if(/\/src\/(?:papers|examRegions|firstIndex|secondReferences)\.json$/.test(id))return 'questions'
       if(id.includes('/src/')&&id.endsWith('.json'))return 'examples'
       if(id.includes('/node_modules/')&&!id.includes('pdfjs-dist'))return 'vendor'
     }
    }},
    chunkSizeWarningLimit: 1500,
  },
}));
