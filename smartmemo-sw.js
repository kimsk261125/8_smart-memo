/* 상근이의 스마트메모 오프라인 캐시 v1.6.0 */
const CACHE='sg-smartmemo-offline-v160';
const APP='./index.html';
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([APP])).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('sg-smartmemo-offline-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{
    const res=await fetch(req);
    if(res.ok){const c=await caches.open(CACHE);await c.put(APP,res.clone())}
    return res;
   }catch(e){
    const cached=await caches.match(APP);
    return cached||Response.error();
   }
  })());
  return;
 }
 event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
});
