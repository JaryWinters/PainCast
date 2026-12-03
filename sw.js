/* PainCast service worker: caches the app shell so the app opens offline.
 * Weather and diary requests (other origins / POSTs) are never cached.
 * Bump CACHE when you change any shipped file. */
const CACHE='paincast-v1';
const SHELL=['./','index.html','manifest.json','css/style.css','css/fonts.css',
  'js/config.js','js/config.local.js','js/settings.js','js/util.js','js/scoring.js','js/weather.js',
  'js/storage/local.js','js/storage/sheets.js','js/storage/index.js','js/forecast.js','js/diary.js',
  'js/settings-ui.js','js/app.js','icons/icon.svg','icons/icon-192.png','icons/icon-512.png',
  'fonts/dm-sans-latin-300-normal.woff2','fonts/dm-sans-latin-400-normal.woff2','fonts/dm-sans-latin-500-normal.woff2',
  'fonts/playfair-display-latin-400-normal.woff2','fonts/playfair-display-latin-400-italic.woff2','fonts/playfair-display-latin-700-normal.woff2'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  // network first (so updates show up), fall back to cache when offline
  e.respondWith(fetch(req).then(res=>{
    if(res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(req,copy));}
    return res;
  }).catch(()=>caches.match(req).then(r=>r||caches.match('index.html'))));
});
