// Serves the app from the phone and refreshes the copy in the background when there is a network,
// so a new version shows up on the launch after next.
const CACHE='pisaki',FILES=['./','guangna360.json','languo144.json','guangna360-zdjecia.json','languo144-zdjecia.json','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const key=e.request.mode==='navigate'?'./':e.request.url;
 e.respondWith(caches.open(CACHE).then(async c=>{
  const hit=await c.match(key,{ignoreSearch:true});
  const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(hit&&r.ok&&!r.redirected)await c.put(key,r.clone());return r});
  if(!hit)return net;
  e.waitUntil(net.catch(()=>{}));
  return hit;
 }));
});
