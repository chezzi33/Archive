'use strict';
const scope=new URL(self.registration.scope),prefix='archive-v3:'+scope.pathname+':',SHELL=prefix+'shell-3.11.3';
const FILES=['./','index.html','app.js','cloud.js','cloud-config.js','style.css','color-lab.css','color-lab.js','shape-lab.css','shape-lab.js','material-lab.js','material-lab.css','anatomy-lab.js','anatomy-lab.css','compact-labs.js','head-model.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{let c=await caches.open(SHELL);for(let path of FILES){let r=await fetch(path,{cache:'reload'});if(!r.ok)throw Error('Cannot cache app');await c.put(path,r)}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(u.origin!==scope.origin||e.request.method!=='GET'||!u.pathname.startsWith(scope.pathname))return;let path=u.pathname.slice(scope.pathname.length);
 if(path.startsWith('offline-media/')){let parts=path.split('/'),name=decodeURIComponent(parts[1]||'');if(!name.startsWith(prefix+'archive-snapshot-')||!/^[-a-f0-9]{36}$/.test(parts[2]||'')||!['original','thumb'].includes(parts[3]))return;e.respondWith((async()=>{let c=await caches.open(name);return await c.match(new URL('offline-cache-media/'+parts[2]+'/'+parts[3],scope).href)||new Response('Not downloaded',{status:404})})());return}
 let clean=new URL(u.pathname,scope.origin).href;if(FILES.includes(clean))e.respondWith((async()=>{let c=await caches.open(SHELL);try{let r=await fetch(e.request);if(r.ok){await c.put(clean,r.clone());return r}}catch{}return await c.match(clean)||new Response('Offline app not installed',{status:503})})());
});
