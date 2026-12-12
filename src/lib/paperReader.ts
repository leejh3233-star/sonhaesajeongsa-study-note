import type { PDFDocumentProxy } from "pdfjs-dist";
import viewerUrl from "pdfjs-dist/legacy/build/pdf.min.mjs?url";
import workerUrl from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
import rawIndex from "../examRegions.json";

export type Sheet = {sha: string; pages: number; items: number[][][]; original: number[]};
export const regions: Record<string, Sheet> = rawIndex;
const cacheName = "study-paper-files-v1";
const localFile = location.protocol === "file:";
const fileUrl = (sha: string) => "/api/paper?id=" + sha;
let current: {sha: string; doc: Promise<PDFDocumentProxy>} | undefined;

async function verify(data: ArrayBuffer, sha: string) {
  const digest = await crypto.subtle.digest("SHA-256", data);
  const value = Array.from(new Uint8Array(digest), n => n.toString(16).padStart(2,"0")).join("");
  if (sha !== value) throw Error("different");
  return data;
}

async function readBytes(sha: string, file?: File) {
  const key = fileUrl(sha);
  const cache = !localFile && "caches" in window ? await caches.open(cacheName).catch(()=>null) : null;
  if (!file) {
    const embedded = document.getElementById("paper-" + sha);
    if (embedded?.textContent) {
      return verify(Uint8Array.from(atob(embedded.textContent), x=>x.charCodeAt(0)).buffer,sha);
    }
    const hit = await cache?.match(key).catch(()=>null);
    if (hit) {
      try { return await verify(await hit.arrayBuffer(), sha); }
      catch { await cache?.delete(key).catch(()=>false); }
    }
    if (localFile) throw Error("file");
  }
  if (file && file.size > 1048576) throw Error("different");
  const source = file ?? await fetch(key, {signal: AbortSignal.timeout(20000),credentials:"omit"});
  if (source instanceof Response && !source.ok) throw Error("unavailable");
  const bytes = await verify(await source.arrayBuffer(),sha);
  if (cache) await cache.put(key,new Response(bytes, {headers:{"Content-Type":"application/pdf"}})).catch(()=>{});
  return bytes;
}

type Pdf = typeof import("pdfjs-dist");
let viewer: Promise<Pdf> | undefined;
export function engine() {
  if (!viewer) {
    const load = (url:string) => import(/* @vite-ignore */ url) as Promise<Pdf>;
    viewer = load(viewerUrl).then(module=>{
      module.GlobalWorkerOptions.workerSrc = workerUrl;
      return module;
    }).catch(error=>{viewer=undefined; throw error;});
  }
  return viewer;
}

// 한 시험에서 앞뒤로 이동할 때 파일과 워커를 다시 만들지 않는다.
export function openSheet(sheet: Sheet, file?: File) {
  if (!file && current?.sha === sheet.sha) return current.doc;
  const previous = current;
  const doc = Promise.all([engine(),readBytes(sheet.sha,file)]).then(async ([pdf,data])=>{
    const task = pdf.getDocument({data, isEvalSupported:false, isOffscreenCanvasSupported:false});
    const book = await task.promise;
    if (book.numPages !== sheet.pages) {await book.destroy();throw Error("different");}
    return book;
  });
  current = {sha:sheet.sha, doc};
  doc.catch(()=>{if(current?.doc===doc)current=undefined;});
  previous?.doc.then(book=>book.destroy()).catch(()=>{});
  return doc;
}
