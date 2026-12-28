'use strict';
const scope=new URL(self.registration.scope),prefix='archive-v3:'+scope.pathname+':',SHELL=prefix+'shell-video-caption-1';
const FILES=['./','index.html','app.js','cloud.js','cloud-config.js','style.css','color-lab.css','color-lab.js','shape-lab.css','shape-lab.js','material-lab.js','material-lab.css','anatomy-lab.js','anatomy-lab.css','hand-lab-rebuilt.js','hand-gallery-rebuilt.js','hand-lab.css','perspective-lab.js','perspective-lab.css','mech-lab.css','mech-lab.js','muscle-lab.css','muscle-lab.js','muscle-data.js','muscle-explorer.js','muscle-explorer.css','compact-labs.js','head-model.js','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','apple-touch-icon.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 let c=await caches.open(SHELL),index=new URL('index.html',scope).href,html=await fetch(index,{cache:'reload'});
 if(!html.ok)throw Error('Cannot cache app');
 // Cache the exact script/style URLs referenced by this release, including version queries.
 const text=await html.clone().text(),versioned=new Map();
 for(const m of text.matchAll(/(?:src|href)\s*=\s*["']([^"']+)["']/gi)){let u=new URL(m[1],scope);if(u.origin===scope.origin&&u.search&&FILES.includes(new URL(u.pathname,scope.origin).href))versioned.set(u.href,u.href)}
 await c.put(index,html);
 for(const path of new Set([...FILES,...versioned.keys()])){if(path===index)continue;let r=await fetch(path,{cache:'reload'});if(!r.ok)throw Error('Cannot cache app');await c.put(path,r)}
 await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{let u=new URL(e.request.url);if(u.origin!==scope.origin||e.request.method!=='GET'||!u.pathname.startsWith(scope.pathname))return;let path=u.pathname.slice(scope.pathname.length);
 if(path.startsWith('offline-media/')){let parts=path.split('/'),name=decodeURIComponent(parts[1]||'');if(!name.startsWith(prefix+'archive-snapshot-')||!/^[-a-f0-9]{36}$/.test(parts[2]||'')||!['original','thumb'].includes(parts[3]))return;e.respondWith((async()=>{let c=await caches.open(name);return await c.match(new URL('offline-cache-media/'+parts[2]+'/'+parts[3],scope).href)||new Response('Not downloaded',{status:404})})());return}
 let clean=new URL(u.pathname,scope.origin).href;if(FILES.includes(clean)||path==='hand-construction-model.js'||path==='hand-model-data.js'||path==='hand-reference-data.js'||path==='muscle-references.json'||path==='muscle-model-motion.bin'||/^shape-(loomis|eye-primary|eye-secondary|eye-detailed)\.js$/.test(path))e.respondWith((async()=>{let c=await caches.open(SHELL),key=(path===''||path==='index.html')?clean:u.href;try{let r=await fetch(e.request);if(r.ok){await c.put(key,r.clone());return r}}catch{}return await c.match(key)||new Response('Offline app not installed for this version',{status:503})})());
});
