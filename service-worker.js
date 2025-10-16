

```js
const CACHE_NAME = 'n4-quiz-cache-v1';
const OFFLINE_URL = 'index.html';


const PRECACHE_ASSETS = [
'/',
'index.html',
'question_bank.js',
'manifest.json',
'icons/icon-192.png',
'icons/icon-512.png'
];


// 安裝階段 — 快取必要資源
self.addEventListener('install', event => {
event.waitUntil(
caches.open(CACHE_NAME)
.then(cache => cache.addAll(PRECACHE_ASSETS))
.then(() => self.skipWaiting())
);
});


// 啟用階段 — 清除舊版本 cache
self.addEventListener('activate', event => {
event.waitUntil(
caches.keys().then(keys => {
return Promise.all(
keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
);
}).then(() => self.clients.claim())
);
});


// 抓取資源策略
self.addEventListener('fetch', event => {
const requestURL = new URL(event.request.url);


// 題庫採 network-first，以便更新內容
if (requestURL.pathname.endsWith('question_bank.js')) {
event.respondWith(
fetch(event.request)
.then(response => {
const copy = response.clone();
caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
return response;
})
.catch(() => caches.match(event.request))
);
return;
}


// 其他資源採 cache-first
event.respondWith(
caches.match(event.request).then(cached => {
return cached || fetch(event.request).then(networkResponse => {
return caches.open(CACHE_NAME).then(cache => {
cache.put(event.request, networkResponse.clone());
return networkResponse;
});
}).catch(() => caches.match(OFFLINE_URL));
})
);
});
```