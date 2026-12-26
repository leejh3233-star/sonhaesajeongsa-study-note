// 빌드 시 캐시 이름과 파일 목록을 완성한다. AI 요청과 외부 링크는 저장하지 않는다.
const CACHE="sonhae-note-v2-__BUILD__"
const CORE=["/","/index.html","/manifest.webmanifest","/icons/icon-192.png","/icons/icon-512.png","/icons/icon-512-maskable.png","/icons/apple-touch-icon.png"/*__ASSETS__*/]
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE)
 // 첫 방문 때 막 내려받은 내용 해시 파일은 HTTP 캐시를 재사용한다.
 // 같은 경로에 내용이 바뀌는 화면과 설치 파일은 매번 다시 확인한다.
 await cache.addAll(CORE.map(p=>new Request(p,{cache:p.startsWith('/assets/')?"force-cache":"reload"})))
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

// 현재 실행 중인 화면과 같은 버전의 모든 학습 파일이 실제로 남아 있는지 확인한다.
self.addEventListener('message',event=>{
 if(event.data?.type!=='check-offline'||!event.ports[0])return
 const reply=value=>event.ports[0].postMessage(value)
 event.waitUntil((async()=>{
  try{
   if(!CORE.includes(event.data.entry))return reply('changed')
   const cache=await caches.open(CACHE)
   const paths=new Set((await cache.keys()).map(r=>new URL(r.url).pathname))
   reply(CORE.every(p=>paths.has(p))?'ready':'missing')
  }catch{reply('missing')}
 })())
})
