'use strict';
const CACHE='fft-beta-cache-v1.5-beta.1';
const ROOT=new URL('./',self.registration.scope);
const FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>{
event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('fft-beta-cache-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
const req=event.request,url=new URL(req.url);
if(req.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
if(req.mode==='navigate'){
event.respondWith(caches.open(CACHE).then(cache=>cache.match(FILES[0])).then(hit=>hit||fetch(req)));
} else if(FILES.includes(url.href)){
event.respondWith(caches.open(CACHE).then(cache=>cache.match(req)).then(hit=>hit||fetch(req)));
}
});