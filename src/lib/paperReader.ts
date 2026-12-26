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

// 공개 시험지의 등록 해시로만 확인한다. 사용자가 학습 도구에 올린 자료와 분리한다.
export async function checkSheet(sheet:Sheet,prepare=false):Promise<'ready'|'missing'|'failed'|'unsupported'>{
  const {sha}=sheet
  try{
    if(localFile){
      if(!document.getElementById('paper-'+sha)?.textContent)return 'missing'
      await readBytes(sha)
      return 'ready'
    }
    if(!('caches' in window))return 'unsupported'
    const cache=await caches.open(cacheName)
    if(prepare)await readBytes(sha)
    // 저장 공간이 부족하면 읽기만 성공할 수 있으므로 캐시에서 다시 읽는다.
    const hit=await cache.match(fileUrl(sha))
    if(!hit)return prepare?'failed':'missing'
    await verify(await hit.arrayBuffer(),sha)
    return 'ready'
  }catch{return 'failed'}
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

// 본문 검색은 이미 받은 등록 시험지만 읽는다. 풀이 화면의 current 문서와 사용자가 올린 파일은 건드리지 않는다.
export async function savedCopy(sheet:Sheet){
 const {sha}=sheet
 const embedded=document.getElementById('paper-'+sha)?.textContent
 let data:ArrayBuffer|undefined
 if(embedded)data=Uint8Array.from(atob(embedded),x=>x.charCodeAt(0)).buffer
 else if(!localFile&&'caches' in window){
  const existing=await caches.match(fileUrl(sha),{cacheName})
  if(existing)data=await existing.arrayBuffer()
 }
 if(!data)return
 const bytes=await verify(data,sha)
 const pdf=await engine()
 const book=await pdf.getDocument({data:bytes,isEvalSupported:false,isOffscreenCanvasSupported:false}).promise
 if(book.numPages===sheet.pages)return book
 await book.destroy()
 throw Error('different')
}
