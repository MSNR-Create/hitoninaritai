const CACHE='zombie-colony-v4310-0';
const ASSETS=['./','./index.html','./styles.css','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./icon-180.png','./src/main.js','./src/research.js','./src/occupants.js','./src/flea.js','./src/colonists.js','./src/city.js','./src/production.js','./src/storage.js','./src/catalog.js','./src/facility-effects.js','./src/sprites.js','./src/game-clock.js','./src/surface-economy.js','./src/surface-city.js','./src/demolition.js','./src/finance.js','./src/geometry.js','./src/world.js','./src/render.js','./src/camera.js','./src/simulation.js','./src/agent.js','./src/construction.js','./src/planning.js','./src/resale.js','./src/rentals.js','./src/property.js','./src/placement-interaction.js','./src/colony.js','./src/social.js','./src/persistence.js','./src/event-scenes.js','./src/lot-art.js','./src/audio.js','./src/room-art.js','./src/home-layout.js','./src/infrastructure.js','./src/projects.js','./src/orders.js','./src/guide.js','./src/seasons.js','./src/achievements.js','./src/campaigns.js','./src/town.js','./src/ending.js'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('zombie-colony-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  // v4.3.4: fetch(navigateRequest,{cache}) throws (a navigate-mode Request cannot take an init), so the old code always fell
  // back to the cached page and new versions only appeared after several reloads. Fetch the URL instead.
  event.respondWith(fetch(req.url,{cache:'no-store',credentials:'same-origin'}).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put('./index.html',copy));}return response;}).catch(()=>caches.match('./index.html')));
  return;
 }
 // v2.9.1: always revalidate with the server so a stale HTTP cache never mixes old CSS with new HTML.
 event.respondWith(fetch(req,{cache:'no-cache'}).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(c=>c.put(req,copy));}return response;}).catch(()=>caches.match(req,{ignoreSearch:true})));
});
