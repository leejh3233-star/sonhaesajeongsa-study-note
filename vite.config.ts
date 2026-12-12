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

export default defineConfig({
  plugins: [react(), tailwindcss(), {
    name:"exam-pdf",
    configureServer(server){server.middlewares.use(pdfMiddleware)},
    configurePreviewServer(server){server.middlewares.use(pdfMiddleware)},
  }, {
    name:"precache-study-assets",apply:"build",
    writeBundle(_,bundle){
      const files=Object.keys(bundle).filter(p=>p.startsWith("assets/")).map(p=>"/"+p)
      const sw=readFileSync("public/sw.js","utf8")
      const id=createHash("sha256").update(sw+JSON.stringify(files)+readFileSync("index.html")+readFileSync("public/manifest.webmanifest")).digest("hex").slice(0,14)
      writeFileSync("dist/sw.js",sw.replace("__BUILD__",id).replace("/*__ASSETS__*/",files.map(f=>","+JSON.stringify(f)).join("")))
    }
  }],
  build: {
    outDir: "dist",
    // 기출·용어 데이터가 커서 번들이 chunk 경고 기준을 넘는다.
    // 코드 스플리팅 대상이 아니라 한 번에 읽는 정적 데이터라 경고를 올린다.
    chunkSizeWarningLimit: 1500,
  },
});
