// Serves the app from the phone, so it works offline. The page asks for a check when it opens or comes back to the front;
// if any file on the server is different, all of them are replaced together and the page is told, so it can offer a refresh.
const CACHE='pisaki',FILES=['./','guangna360.json','languo144.json','guangna360-zdjecia.json','languo144-zdjecia.json','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
addEventListener('install',e=>e.waitUntil(check().then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 const key=e.request.mode==='navigate'?'./':e.request.url;
 e.respondWith(caches.open(CACHE).then(async c=>await c.match(key,{ignoreSearch:true})??fetch(e.request)));
});
const same=(a,b)=>{const x=new Uint8Array(a),y=new Uint8Array(b);return x.length===y.length&&x.every((v,i)=>v===y[i])};
async function check(){
 const c=await caches.open(CACHE),got=await Promise.all(FILES.map(async f=>{
  const r=await fetch(f,{cache:'no-cache'});if(!r.ok||r.redirected)throw Error(f); // all or nothing: never a mix of versions
  const old=await c.match(f);return{f,r,old,same:!!old&&same(await old.arrayBuffer(),await r.clone().arrayBuffer())}}));
 const fresh=got.filter(g=>!g.same);await Promise.all(fresh.map(g=>c.put(g.f,g.r)));
 if(fresh.some(g=>g.old))for(const w of await clients.matchAll({type:'window',includeUncontrolled:true}))w.postMessage('new-version');
}
let running=null;
addEventListener('message',e=>{if(e.data==='check')e.waitUntil(running??=check().catch(()=>{}).finally(()=>{running=null}))}); // offline: try again next time
