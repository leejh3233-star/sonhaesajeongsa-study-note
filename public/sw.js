// 빌드 시 캐시 이름과 파일 목록을 완성한다. AI 요청과 외부 링크는 저장하지 않는다.
const CACHE="sonhae-note-v2-__BUILD__"
const CORE=["/","/index.html","/manifest.webmanifest","/icons/icon-192.png","/icons/icon-512.png","/icons/icon-512-maskable.png","/icons/apple-touch-icon.png"/*__ASSETS__*/]
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 await cache.addAll(CORE.map(p=>new Request(p,{cache:"reload"})))
 await self.skipWaiting()
})()))
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>k.startsWith("sonhae-note-")&&k!==CACHE).map(k=>caches.delete(k)))
 await self.clients.claim()
})()))
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url)
 if(req.method!=="GET"||url.origin!==self.location.origin||!CORE.includes(url.pathname))return
 e.respondWith((async()=>{
 const cache=await caches.open(CACHE)
 if(req.mode==="navigate"){
  try{const res=await fetch(req);if(res.ok)return res}catch{}
  return await cache.match("/index.html")||Response.error()
 }
 return await cache.match(url.pathname)||fetch(req)
 })())
})
