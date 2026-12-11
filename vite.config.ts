import {readFileSync,writeFileSync} from "node:fs"
import {createHash} from "node:crypto"
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, type Connect } from "vite";
import paper from "./api/paper";

const pdfMiddleware: Connect.NextHandleFunction = (req,res,next) => {
  if (req.url?.split("?")[0] === "/api/paper") { void paper(req,res); return; }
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
