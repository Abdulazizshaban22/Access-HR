
self.addEventListener('install', (e)=>{
  e.waitUntil(caches.open('axis-cache-v1').then(c=>c.addAll(['/offline'])));
});
self.addEventListener('fetch', (e)=>{
  e.respondWith(fetch(e.request).catch(()=>caches.match('/offline')));
});
