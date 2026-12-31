/* Hat Click Hero: keeps a copy of the game on this device so it opens with no signal.
   It always asks the website first, so nobody is left on an old version. */
const BOX='hat-click-hero',GAME='./',EXTRA=['icon.png','icon-round.png','app.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(BOX).then(c=>c.add(new Request(GAME,{cache:'no-cache'})).then(()=>Promise.allSettled(EXTRA.map(f=>c.add(f))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(self.clients.claim())});
const keep=(k,r)=>{if(!r||!r.ok||r.type!=='basic'||r.redirected)return Promise.resolve();const copy=r.clone();return caches.open(BOX).then(c=>c.put(k,copy)).catch(()=>{})};
self.addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url),home=new URL(GAME,self.registration.scope);
 if(q.method!=='GET'||u.origin!==home.origin)return;
 if(q.mode==='navigate'){
  if(u.pathname!==home.pathname&&u.pathname!==home.pathname+'index.html')return;
  const live=fetch(home.href,{cache:'no-cache'}).then(async r=>{await keep(GAME,r);return r});
  e.waitUntil(live.catch(()=>{}));
  e.respondWith((async()=>{const old=await caches.match(GAME);if(!old)return live;
   const slow=new Promise(r=>setTimeout(()=>r(old.clone()),4000));
   return Promise.race([live.then(r=>r.ok?r:old).catch(()=>old),slow])})());return}
 if(EXTRA.some(f=>u.pathname===home.pathname+f))e.respondWith(fetch(q).then(r=>{e.waitUntil(keep(q,r));return r}).catch(async()=>await caches.match(q)||Response.error()));
});
