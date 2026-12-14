var CACHE = 'tontine-v2';
var FILES = ['index.html','app.js','manifest.json','icon-412.png','icon-512.png'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(cache){ return cache.addAll(FILES); }));
});
self.addEventListener('fetch', function(e){
  e.respondWith(caches.match(e.request).then(function(r){ return r || fetch(e.request); }));
});
