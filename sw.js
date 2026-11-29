const CACHE='tren-v1';
const FILES=['./','index.html','manifest.webmanifest','apple-touch-icon.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('tren-')&&k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
// Ensin verkko (päivitykset näkyvät), 3 s jälkeen tai ilman nettiä välimuisti
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const net=fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')cache.put(e.request,r.clone());return r});
    e.waitUntil(net.catch(()=>{}));
    try{return await Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))])}
    catch{return await cache.match(e.request,{ignoreSearch:true})||net}
  })());
});
