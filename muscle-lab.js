/* Muscle Lab — bundled book references; personal images remain in browser storage. */
window.MuscleLab=(()=>{
let cleanup=null, publicPackPromise=null;const all=window.MuscleStudyData;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ns=()=>`nerinchive-muscle-v1:${typeof Cloud!=='undefined'?Cloud.user()?.id||'local':'preview'}`;
function db(){return new Promise((ok,no)=>{let r=indexedDB.open('NerinchiveMuscleReferences',1);r.onupgradeneeded=()=>r.result.createObjectStore('packs');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
async function storage(mode,value,key=ns()){let d=await db();return new Promise((ok,no)=>{let t=d.transaction('packs',mode==='get'?'readonly':'readwrite'),s=t.objectStore('packs'),r=mode==='get'?s.get(key):mode==='delete'?s.delete(key):s.put(value,key);t.oncomplete=()=>{d.close();ok(r.result)};t.onerror=()=>{d.close();no(t.error)};t.onabort=()=>{d.close();no(t.error)}})}
const needed=new Set(all.flatMap(e=>e.images.map(i=>i.key)));
function validate(p){if(p?.format!=='nerinchive-muscle-v1'||!p.images||typeof p.images!=='object')throw Error('Choose the Nerinchive private reference pack JSON.');let images={};for(let k of needed){let v=p.images[k];if(typeof v!=='string'||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(v))throw Error('Reference pack is incomplete: '+k);images[k]=v}return {format:p.format,revision:p.revision==='3.13.3'?p.revision:'legacy',images}}

// The bundled reference pack is requested only when this lab is opened.
function loadPublicPack(){if(!publicPackPromise){publicPackPromise=fetch(new URL('./muscle-references.json?v=3.13.8-public',document.baseURI)).then(r=>{if(!r.ok)throw Error('Bundled references unavailable ('+r.status+').');return r.json()}).then(validate).catch(e=>{publicPackPromise=null;throw e})}return publicPackPromise}

// Match the artwork viewer: free image canvas, actual pixel scale, compositor-only motion.
function wheelAction(e){
  if(e.ctrlKey||e.metaKey)return 'zoom';
  if(e.shiftKey||e.deltaX)return 'pan';
  if(!e.deltaY)return 'pan';
  if(e.deltaMode!==0)return 'zoom'; // line/page scrolling is normally a wheel
  const dy=Math.abs(e.deltaY),legacy=Math.abs(e.wheelDeltaY??e.wheelDelta??0);
  // Chromium/WebKit usually provide 120-unit detents for physical mouse wheels.
  // Fine/fractional deltas are usually precision touchpad movement.
  if(dy>=40&&Number.isInteger(dy)&&legacy>=120&&legacy%120===0)return 'zoom';
  // Fallback for engines without the legacy detent fields.
  if(!legacy&&dy>=100&&Number.isInteger(dy)&&(dy%100===0||dy%120===0))return 'zoom';
  return 'pan';
}
function setupReferencePane(el,signal){
 const im=el.querySelector('img'),label=el.parentElement.querySelector('[data-ml-scale]'),
 reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const p={scale:1,fit:1,x:0,y:0,ready:false,fitted:true,points:new Map(),last:null,pinch:null,frame:0,draw:null,smooth:false,lastFrame:0};
 function bounds(){const r=el.getBoundingClientRect();return {left:r.left+el.clientLeft,top:r.top+el.clientTop,width:el.clientWidth,height:el.clientHeight}}
 function calculate(){let r=bounds();if(!im.naturalWidth||!r.width||!r.height)return;
  p.fit=Math.min(r.width/im.naturalWidth,r.height/im.naturalHeight,1);
  if(!p.ready){im.style.width=im.naturalWidth+'px';im.style.height=im.naturalHeight+'px';}
  if(p.fitted){p.scale=p.fit;p.x=p.y=0;p.smooth=false}
  p.ready=true;paint();
 }
 function paint(){if(!p.ready||p.frame||signal.aborted)return;p.frame=requestAnimationFrame(t=>{
  p.frame=0;if(!el.isConnected||signal.aborted)return;
  let target={x:p.x,y:p.y,scale:p.scale};
  if(!p.draw||!p.smooth||reduced)p.draw=target;
  else{let dt=p.lastFrame?Math.min(50,t-p.lastFrame):16.7,k=1-Math.exp(-dt/24),d=p.draw;
   d.x+=(target.x-d.x)*k;d.y+=(target.y-d.y)*k;d.scale+=(target.scale-d.scale)*k;
   if(Math.abs(d.x-target.x)<.15&&Math.abs(d.y-target.y)<.15&&Math.abs(d.scale-target.scale)<.0005){p.draw=target;p.smooth=false}}
  p.lastFrame=t;let d=p.draw;
  im.style.transform=`translate3d(${d.x-im.naturalWidth/2}px,${d.y-im.naturalHeight/2}px,0) scale(${d.scale})`;
  im.style.visibility='visible';
  if(label){let text=(d.scale<.1?(d.scale*100).toFixed(1):Math.round(d.scale*100))+'%';if(label.textContent!==text)label.textContent=text}
  if(p.smooth)paint();else p.lastFrame=0;
 })}
 function stopGlide(){if(!p.smooth)return;if(p.draw){p.x=p.draw.x;p.y=p.draw.y;p.scale=p.draw.scale}p.smooth=false;p.lastFrame=0}
 function fit(){if(!p.ready)return;p.smooth=false;p.fitted=true;p.scale=p.fit;p.x=p.y=0;paint()}
 function zoom(f,cx,cy,smooth=false){if(!p.ready||!Number.isFinite(f)||f<=0)return;if(!smooth)stopGlide();
  let r=bounds(),x=(cx??r.left+r.width/2)-r.left-r.width/2,y=(cy??r.top+r.height/2)-r.top-r.height/2,old=p.scale;
  let scale=Math.max(p.fit*.025,Math.min(Math.max(16,p.fit*16),old*f));
  p.fitted=false;p.x=x-(x-p.x)*scale/old;p.y=y-(y-p.y)*scale/old;p.scale=scale;p.smooth=smooth&&!reduced;paint()
 }
 im.addEventListener('load',calculate,{signal});if(im.complete)calculate();
 const observer=new ResizeObserver(calculate);observer.observe(el);
 el.addEventListener('wheel',e=>{
  e.preventDefault();if(!p.ready)return;
  const unit=e.deltaMode,dx=e.deltaX*(unit===1?16:unit===2?el.clientWidth:1),dy=e.deltaY*(unit===1?16:unit===2?el.clientHeight:1);
  if(wheelAction(e)==='zoom'){if(dy){const pinch=e.ctrlKey||e.metaKey;const exponent=pinch?-dy*.014:-dy*.0045;zoom(Math.exp(Math.max(-1.5,Math.min(1.5,exponent))),e.clientX,e.clientY,!pinch)}}
  else if(dx||dy){stopGlide();p.fitted=false;p.x-=(e.shiftKey&&!dx?dy:dx);p.y-=(e.shiftKey&&!dx?0:dy);paint()}
 },{passive:false,signal});
 el.addEventListener('dblclick',e=>{if(e.button!==0||!p.ready)return;if(!p.fitted)fit();else zoom(Math.max(2,1/p.scale),e.clientX,e.clientY)},{signal});
 const pair=()=>{let [a,b]=[...p.points.values()];return {distance:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2}};
 el.addEventListener('pointerdown',e=>{
  if((e.pointerType==='mouse'&&e.button!==0&&e.button!==1)||!p.ready||p.points.size>=2)return;
  e.preventDefault();el.focus({preventScroll:true});stopGlide();el.setPointerCapture(e.pointerId);
  p.points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(p.points.size===1){p.last={x:e.clientX,y:e.clientY};el.classList.add('dragging')}
  else{p.pinch=pair();p.last=null}
 },{signal});
 el.addEventListener('pointermove',e=>{
  if(!p.points.has(e.pointerId))return;p.points.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(p.points.size===2){let next=pair();if(p.pinch){p.x+=next.x-p.pinch.x;p.y+=next.y-p.pinch.y;zoom(Math.max(next.distance,1)/Math.max(p.pinch.distance,1),next.x,next.y)}p.pinch=next}
  else if(p.points.size===1&&p.last){let dx=e.clientX-p.last.x,dy=e.clientY-p.last.y;if(dx||dy){p.fitted=false;p.x+=dx;p.y+=dy;paint()}p.last={x:e.clientX,y:e.clientY}}
 },{signal});
 function end(e){if(!p.points.delete(e.pointerId))return;p.pinch=null;if(!p.points.size){el.classList.remove('dragging');p.last=null}else p.last={...[...p.points.values()][0]}}
 for(let event of ['pointerup','pointercancel','lostpointercapture'])el.addEventListener(event,end,{signal});
 el.addEventListener('contextmenu',e=>{if(p.points.size)e.preventDefault()},{signal});
 el._zoom=v=>{if(!p.ready)return;if(v==='0')fit();else if(v==='1')zoom(1/p.scale);else zoom(v==='+'?1.4:1/1.4)};
 el.addEventListener('keydown',e=>{if(['+','=','-','0','1'].includes(e.key)){e.preventDefault();el._zoom(e.key==='='?'+':e.key)}},{signal});
 signal.addEventListener('abort',()=>{observer.disconnect();if(p.frame)cancelAnimationFrame(p.frame);p.frame=0;for(const id of p.points.keys()){if(el.hasPointerCapture(id))el.releasePointerCapture(id)}p.points.clear();delete el._zoom},{once:true});
}

function mount(host){unmount();let active=true,ac=new AbortController(),sig=ac.signal,pack=null,id=all[0].id,first=0,second=1,compare=false,query='',status='Loading included book references…',openRegions=new Set([all[0].region]);try{id=localStorage.getItem(ns()+':study')||id;if(!all.some(e=>e.id===id))id=all[0].id}catch{}
openRegions.add(all.find(e=>e.id===id).region);
const personalNS=ns()+':personal:', personal=new Map(), pending=new Map();let personalStatus='',busy=false,uploadTarget=id;
function own(study=id){return personal.get(study)||[]}
function references(e){return [...(pack?e.images:[]),...own(e.id)]}
function safeImage(v){return typeof v==='string'&&/^data:image\/(?:png|jpeg|webp|gif|bmp|avif|x-ms-bmp);base64,[A-Za-z0-9+/=]+$/.test(v)}
function loadOwn(study){if(personal.has(study))return Promise.resolve(own(study));if(pending.has(study))return pending.get(study);let task=(async()=>{let items=[];try{let saved=await storage('get',null,personalNS+study);if(Array.isArray(saved))items=saved.filter(m=>m?.custom===true&&typeof m.key==='string'&&typeof m.caption==='string'&&safeImage(m.src))}catch{if(active&&id===study)personalStatus='Browser storage unavailable; added images may not survive a reload.'}personal.set(study,items);pending.delete(study);return items})();pending.set(study,task);return task}
async function saveOwn(study,items){await storage('put',items,personalNS+study);personal.set(study,items)}
function ownStat(message){personalStatus=message;if(active){let el=$('[data-ml-own-status]');if(el)el.textContent=message}}
function readImage(file){return new Promise((ok,no)=>{if(file.size>25*1024*1024){no(Error('Image exceeds 25 MB.'));return}let r=new FileReader();r.onerror=()=>no(Error('Could not read image.'));r.onload=()=>{let src=r.result;if(!safeImage(src)){no(Error('Use PNG, JPEG, WebP, GIF, BMP or AVIF.'));return}let im=new Image();im.onload=()=>ok(src);im.onerror=()=>no(Error('Image could not be decoded.'));im.src=src};r.readAsDataURL(file)})}
async function addImages(files,study=id){if(!active||busy||!files.length)return;busy=true;ownStat('Adding images…');let added=[],errors=[];try{let current=await loadOwn(study);for(const file of files){try{let src=await readImage(file);added.push({custom:true,key:'personal-'+(globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2)),caption:file.name||'Pasted image',src})}catch(e){errors.push((file.name||'Image')+': '+e.message)}}if(added.length){let next=[...current,...added];try{await saveOwn(study,next)}catch(e){personal.set(study,next);errors.push('Could not save to browser storage; images are available for this visit only.')}if(active&&id===study){first=(pack?all.find(e=>e.id===study).images.length:0)+current.length;if(compare&&second===first)second=0;render()}}if(active&&id===study)ownStat((added.length?`${added.length} personal image${added.length===1?'':'s'} added. `:'')+errors.join(' '))}finally{busy=false}}
async function removeOwn(key,study=id){if(busy)return;busy=true;try{let current=await loadOwn(study),item=current.find(m=>m.key===key);if(!item||!confirm('Remove this personal image? Book illustrations will not be changed.'))return;let next=current.filter(m=>m.key!==key);try{await saveOwn(study,next)}catch(e){ownStat('Could not remove the saved image: '+e.message);return}if(active&&id===study){first=0;second=1;render();ownStat('Personal image removed.')}}finally{busy=false}}
function refreshOwn(study){loadOwn(study).then(()=>{if(active&&id===study)render()})}

host.innerHTML=`<div class="ml-root"><header class="ml-head"><div><h1>Muscle Lab</h1><p class="ml-muted">Muscular anatomy for artists · ${all.length} studies · Stonehouse’s Anatomy (2020)</p></div><details class="ml-pack"><summary>Private reference pack</summary><div class="ml-tools"><button data-ml-import>Import / replace reference pack</button><button data-ml-sync>Save to private cloud</button><button data-ml-fetch>Load from private cloud</button><button data-ml-remove>Remove local copy</button></div><input type="file" data-ml-file accept=".json,application/json" hidden><input type="file" data-ml-own-file accept="image/png,image/jpeg,image/webp,image/gif,image/bmp,image/avif" multiple hidden><p class="ml-note" data-ml-status></p><p class="ml-note">The included book references load automatically. These optional controls are a fallback if the bundled file is missing. Personal images are saved separately.</p></details></header><div class="ml-layout"><aside class="ml-menu"><input type="search" placeholder="Find a muscle…" aria-label="Find a muscle" data-ml-search><div data-ml-menu></div></aside><section class="ml-main" data-ml-main></section></div></div>`;
let root=host.querySelector('.ml-root'),$=s=>root.querySelector(s),main=$('[data-ml-main]'),menu=$('[data-ml-menu]'),isCloud=typeof Cloud!=='undefined'&&!!Cloud.user?.()&&typeof Cloud.musclePack==='function';
if(!isCloud){$('[data-ml-sync]').hidden=true;$('[data-ml-fetch]').hidden=true}
let stopExplorer=null,modeTabs=document.createElement('div'),explorerHost=document.createElement('div');modeTabs.className='ml-mode-tabs';modeTabs.innerHTML='<button data-ml-mode="images" aria-pressed="true">Illustrated studies</button><button data-ml-mode="3d" aria-pressed="false">3D Muscle Explorer</button>';explorerHost.className='ml-mode-content';explorerHost.hidden=true;let imageLayout=$('.ml-layout');imageLayout.before(modeTabs);imageLayout.after(explorerHost);
function switchLab(mode){closeOwnMenu();let is3d=mode==='3d';imageLayout.hidden=is3d;explorerHost.hidden=!is3d;for(let b of modeTabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.mlMode===mode));if(is3d&&!stopExplorer){stopExplorer=window.MuscleExplorer.mount(explorerHost,{initialStudy:id,onStudy:x=>{switchLab('images');choose(x)}})}else if(!is3d&&stopExplorer){stopExplorer();stopExplorer=null;render()}}
modeTabs.addEventListener('click',e=>{let b=e.target.closest('[data-ml-mode]');if(b)switchLab(b.dataset.mlMode)},{signal:sig});

function stat(s){status=s;if(active){$('[data-ml-status]').textContent=s;root.querySelector('.ml-pack summary').textContent=pack?.revision==='3.13.3'?'Private reference pack · corrected v3.13.3':pack?'Private reference pack · older edition':'Private reference pack'}}
function persist(){try{localStorage.setItem(ns()+':study',id)}catch{}}
function list(){let filtered=all.filter(e=>(e.name+' '+e.region).toLowerCase().includes(query.toLowerCase()));let regions=[...new Set(filtered.map(e=>e.region))];menu.innerHTML=regions.map(r=>`<details data-region="${esc(r)}" ${query||openRegions.has(r)?'open':''}><summary>${esc(r)}</summary>${filtered.filter(e=>e.region===r).map(e=>`<button data-ml-id="${e.id}" aria-current="${e.id===id?'page':'false'}">${esc(e.name)}</button>`).join('')}</details>`).join('')||'<p>No matching muscles.</p>'}
function focusStudy(x){let b=[...menu.querySelectorAll('[data-ml-id]')].find(b=>b.dataset.mlId===x);if(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}}
menu.addEventListener('keydown',ev=>{if(!['ArrowUp','ArrowDown'].includes(ev.key)||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey||ev.target.closest('input,textarea,select,[contenteditable]'))return;let buttons=[...menu.querySelectorAll('[data-ml-id]')];if(!buttons.length)return;let i=buttons.indexOf(ev.target.closest('[data-ml-id]'));if(i<0)i=buttons.findIndex(b=>b.dataset.mlId===id);let j=i<0?(ev.key==='ArrowDown'?0:buttons.length-1):Math.max(0,Math.min(buttons.length-1,i+(ev.key==='ArrowDown'?1:-1)));ev.preventDefault();ev.stopPropagation();let x=buttons[j].dataset.mlId;if(x!==id)choose(x);focusStudy(x)},{signal:sig});
function choose(x){id=x;first=0;second=1;let e=all.find(e=>e.id===id);if(references(e).length<2)compare=false;personalStatus='';openRegions.add(e.region);persist();list();render();refreshOwn(x)}
let viewControllers=[],renderedStudy=null;
// Preserve the horizontal filmstrip whenever the same study is re-rendered.
function selectReference(index,{reveal=false,focusThumb=false,focusCanvas=null}={}){
 const e=all.find(e=>e.id===id),imgs=references(e);
 if(!imgs.length)return;
 const next=Math.max(0,Math.min(imgs.length-1,index));
 if(next!==first){first=next;render()}
 const strip=main.querySelector('.ml-thumbs'),thumb=strip?.querySelector(`[data-ml-thumb="${first}"]`);
 if(!strip||!thumb)return;
 const saved=strip.scrollLeft;
 if(focusThumb)thumb.focus({preventScroll:true});
 else if(focusCanvas!==null)main.querySelector(`[data-ml-canvas="${focusCanvas}"]`)?.focus({preventScroll:true});
 strip.scrollLeft=saved;
 if(reveal){const b=thumb.getBoundingClientRect(),r=strip.getBoundingClientRect();
  const left=r.left+strip.clientLeft,right=left+strip.clientWidth;
  if(b.left<left)strip.scrollLeft+=b.left-left;
  else if(b.right>right)strip.scrollLeft+=b.right-right;
 }
}
// Horizontal keys change reference pages, independently of the vertical study navigation.
document.addEventListener('keydown',ev=>{
 if(!active||imageLayout.hidden||!ownMenu.hidden||document.querySelector('dialog[open]')||ev.defaultPrevented||!['ArrowLeft','ArrowRight'].includes(ev.key)||ev.ctrlKey||ev.metaKey||ev.altKey||ev.shiftKey)return;
 const t=ev.target;
 if(t.closest?.('input,textarea,select,[contenteditable]')||(!root.contains(t)&&t!==document.body))return;
 if(!references(all.find(e=>e.id===id)).length)return;
 ev.preventDefault();ev.stopPropagation();
 selectReference(first+(ev.key==='ArrowRight'?1:-1),{reveal:true,focusThumb:!!t.closest?.('[data-ml-thumb]'),focusCanvas:t.closest?.('[data-ml-canvas]')?.dataset.mlCanvas??null});
},{signal:sig});
// Only personal images expose the contextual delete action. Keep it outside the
// image panes so opening the menu never rebuilds the viewer or resets its zoom.
const ownMenu=document.createElement('div');ownMenu.className='ml-own-menu';ownMenu.hidden=true;root.append(ownMenu);
let menuTarget=null;
function closeOwnMenu(restore=false){let target=menuTarget;ownMenu.hidden=true;ownMenu.replaceChildren();menuTarget=null;if(restore&&target?.isConnected)target.focus({preventScroll:true})}
function openOwnMenu(target,x,y){let key=target.dataset.mlOwnContext;if(!own().some(m=>m.key===key))return;closeOwnMenu();menuTarget=target;let b=document.createElement('button');b.type='button';b.className='danger';b.dataset.mlOwnRemove=key;b.textContent='Remove personal image';ownMenu.append(b);ownMenu.hidden=false;ownMenu.style.left='0px';ownMenu.style.top='0px';let r=ownMenu.getBoundingClientRect();ownMenu.style.left=Math.max(4,Math.min(x,window.innerWidth-r.width-4))+'px';ownMenu.style.top=Math.max(4,Math.min(y,window.innerHeight-r.height-4))+'px';b.focus({preventScroll:true})}
root.addEventListener('contextmenu',ev=>{let t=ev.target.closest('[data-ml-own-context]');if(!t)return;ev.preventDefault();ev.stopPropagation();let r=t.getBoundingClientRect();openOwnMenu(t,ev.clientX||r.left+12,ev.clientY||r.top+12)},{signal:sig});
root.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&!ownMenu.hidden){ev.preventDefault();ev.stopPropagation();closeOwnMenu(true);return}let t=ev.target.closest('[data-ml-own-context]');if(t&&(ev.key==='ContextMenu'||(ev.shiftKey&&ev.key==='F10'))){ev.preventDefault();let r=t.getBoundingClientRect();openOwnMenu(t,r.left+12,r.top+12)}},{signal:sig});
document.addEventListener('pointerdown',ev=>{if(!ownMenu.hidden&&!ownMenu.contains(ev.target))closeOwnMenu()},{capture:true,signal:sig});
window.addEventListener('resize',()=>closeOwnMenu(),{signal:sig});
window.addEventListener('wheel',()=>closeOwnMenu(),{capture:true,passive:true,signal:sig});
function render(){const oldStrip=main.querySelector('.ml-thumbs');const savedScroll=renderedStudy===id?(oldStrip?.scrollLeft||0):0;renderedStudy=id;closeOwnMenu();for(let a of viewControllers)a.abort();viewControllers=[];let e=all.find(e=>e.id===id),imgs=references(e),has=imgs.length>0;first=Math.max(0,Math.min(first,imgs.length-1));second=Math.max(0,Math.min(second,imgs.length-1));if(imgs.length<2)compare=false;if(compare&&second===first)second=(first+1)%imgs.length;let note='';try{note=localStorage.getItem(ns()+':note:'+id)||''}catch{}
const src=m=>m.custom?m.src:pack.images[m.key], title=m=>m.custom?'Personal · '+m.caption:'PDF page '+m.page+' · '+m.caption;
let viewer=(i,slot)=>`<div class="ml-view"><div class="ml-tools"><button data-ml-zoom="${slot}:-">−</button><span class="ml-scale" data-ml-scale aria-label="Image zoom">Fit</span><button data-ml-zoom="${slot}:+">+</button><button data-ml-zoom="${slot}:0">Fit</button><button data-ml-zoom="${slot}:1" title="Original pixel size">1:1</button><select data-ml-select="${slot}" aria-label="Reference image ${slot+1}">${imgs.map((m,j)=>`<option value="${j}" ${i===j?'selected':''}>${esc(title(m))}</option>`).join('')}</select></div><div class="ml-canvas" tabindex="0" data-ml-canvas="${slot}" ${imgs[i].custom?`data-ml-own-context="${esc(imgs[i].key)}"`:""}><img draggable="false" alt="${esc(e.name)} — ${esc(imgs[i].caption)}" src="${esc(src(imgs[i]))}"></div><p class="ml-caption">${imgs[i].custom?esc(imgs[i].caption)+' · Personal reference.':'Stonehouse’s Anatomy, PDF page '+imgs[i].page+'.'} Mouse wheel / pinch to zoom · Two-finger touchpad scroll or drag to pan · Double-click to fit or zoom. ${imgs[i].custom?'':'Original scan labels remain part of the image.'}</p></div>`;
main.innerHTML=`<div class="ml-top"><div><p class="ml-muted">${esc(e.region)}</p><h2>${esc(e.name)}</h2><p class="ml-muted">Book references: PDF ${[...new Set(e.images.map(m=>m.page))].join(', ')}</p></div><div class="ml-tools"><button data-ml-prev ${all.indexOf(e)===0?'disabled':''}>‹ Previous</button><button data-ml-next ${all.indexOf(e)===all.length-1?'disabled':''}>Next ›</button></div></div><div class="ml-study-layout ${compare&&has?'ml-comparison':''}"><div class="ml-reference-column" data-ml-drop>${has?`<div class="ml-tools"><button data-ml-compare ${imgs.length<2?'disabled':''} aria-pressed="${compare}">${compare?'Single view':'Compare two images'}</button><span class="ml-muted">${imgs.length} references${own().length?` · ${own().length} personal`:""}</span></div><div class="ml-views ${compare?'compare':''}">${viewer(first,0)}${compare?viewer(second,1):''}</div><div class="ml-thumbs">${imgs.map((m,j)=>`<button data-ml-thumb="${j}" ${m.custom?`data-ml-own-context="${esc(m.key)}"`:""} aria-current="${j===first}"><img loading="lazy" src="${esc(src(m))}" alt="${esc(title(m))}"><span title="${esc(title(m))}">${m.custom?esc(m.caption):`p. ${m.page}`}</span></button>`).join('')}</div>`:`<div class="ml-empty"><h3>Private illustrations</h3><p>Import the supplied reference pack to view the selected book illustrations. Your study text and resource links are available without it. You can also add your own images below.</p><button data-ml-import>Import / replace reference pack</button>${isCloud?'<button data-ml-fetch>Load from private cloud</button>':''}</div>`}${has&&!pack?`<p class="ml-note"><button data-ml-import>Import book references</button>${isCloud?' <button data-ml-fetch>Load from private cloud</button>':''}</p>`:''}<div class="ml-personal-tools"><button data-ml-add-own>+ Add images</button><button data-ml-paste-own>Paste image</button><span class="ml-muted">Drop images here or press Ctrl / Cmd + V</span></div><p class="ml-note ml-own-status" data-ml-own-status role="status">${esc(personalStatus)}</p><p class="ml-note ml-personal-help">Personal images are saved for this muscle on this browser, separately from the book pack.</p></div><section class="ml-info"><article class="ml-card"><h3>Structure & attachments</h3><p>${esc(e.shape)}</p></article><article class="ml-card"><h3>Movement & deformation</h3><p>${esc(e.motion)}</p></article><article class="ml-card"><h3>How does this teach me?</h3><p>${esc(e.art)}</p></article><article class="ml-card"><h3>Further study</h3>${e.links.map(l=>`<a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ↗</a>`).join('')}</article><article class="ml-card"><h3>Personal study notes</h3><textarea data-ml-note placeholder="Observations from your drawings…">${esc(note)}</textarea><p class="ml-note" data-ml-note-status>Saved on this browser.</p></article><article class="ml-card"><h3>Source & practice</h3><p>Illustrations: Junghyun Seok, <i>Stonehouse’s Anatomy</i> (2020), PDF page numbers above. Explanations are original study notes, not quotations. Use the images to trace the major shape, then redraw it from memory and compare.</p></article></section></div>`;
const newStrip=main.querySelector('.ml-thumbs');if(newStrip)newStrip.scrollLeft=savedScroll;
for(let el of main.querySelectorAll('[data-ml-canvas]')){let a=new AbortController();viewControllers.push(a);setupReferencePane(el,a.signal)}}
function localSave(p){return storage('put',p)}
async function fetchCloud(){if(!isCloud)return;stat('Loading private cloud references…');try{let p=validate(await (await Cloud.musclePack()).json());if(!active)return;pack=p;first=0;second=1;render();try{await localSave(p);stat('Private cloud references loaded and cached.')}catch{stat('Private cloud references loaded for this visit.')}}catch(e){stat('Private cloud pack not available. Import the pack or follow setup instructions. '+e.message)}}
root.addEventListener('click',async ev=>{let b=ev.target.closest('button');if(!b)return;if(b.dataset.mlId){let x=b.dataset.mlId;choose(x);focusStudy(x);return}if(b.hasAttribute('data-ml-prev')||b.hasAttribute('data-ml-next')){let i=all.findIndex(e=>e.id===id)+(b.hasAttribute('data-ml-next')?1:-1);if(all[i])choose(all[i].id);return}if(b.hasAttribute('data-ml-add-own')){uploadTarget=id;$('[data-ml-own-file]').click();return}if(b.hasAttribute('data-ml-paste-own')){let study=id;try{if(!navigator.clipboard?.read)throw Error('Clipboard unavailable. Press Ctrl / Cmd + V in Muscle Lab, or use Add images.');let items=await navigator.clipboard.read(),files=[];for(const item of items){let type=item.types.find(t=>t.startsWith('image/'));if(type)files.push(await item.getType(type))}if(!files.length)throw Error('No image in clipboard. Copy the image itself, not its link.');await addImages(files,study)}catch(e){if(active&&id===study)ownStat(e.message)}return}if(b.dataset.mlOwnRemove){let key=b.dataset.mlOwnRemove;closeOwnMenu(true);await removeOwn(key);return}if(b.hasAttribute('data-ml-import'))$('[data-ml-file]').click();if(b.hasAttribute('data-ml-compare')){compare=!compare;render()}if(b.dataset.mlThumb!==undefined){selectReference(+b.dataset.mlThumb,{focusThumb:true});return}if(b.dataset.mlZoom){let [slot,v]=b.dataset.mlZoom.split(':');main.querySelector(`[data-ml-canvas="${slot}"]`)?._zoom(v)}if(b.hasAttribute('data-ml-fetch'))await fetchCloud();if(b.hasAttribute('data-ml-sync')){if(!pack){stat('Import the pack first.');return}if(!confirm('Upload these references to your private Supabase storage?'))return;b.disabled=true;stat('Uploading private references…');try{await Cloud.musclePack(new Blob([JSON.stringify(pack)],{type:'application/json'}));stat('Private cloud copy saved.')}catch(e){stat('Upload failed: '+e.message+'. See the private cloud setup instructions.')}finally{b.disabled=false}}if(b.hasAttribute('data-ml-remove')){if(!confirm('Remove the local reference pack? Your cloud copy, if present, is unchanged.'))return;try{await storage('delete')}catch{}pack=null;stat('Local reference pack removed.');render()}},{signal:sig});
root.addEventListener('change',async ev=>{let t=ev.target;if(t.matches('[data-ml-own-file]')){let files=[...t.files],study=uploadTarget;t.value='';await addImages(files,study);return}if(t.matches('[data-ml-file]')){let f=t.files[0];if(!f)return;stat('Reading reference pack…');try{let v=validate(JSON.parse(await f.text()));if(!active)return;pack=v;first=0;second=1;render();try{await localSave(v);stat('Private references saved on this browser.')}catch{stat('Loaded for this visit; browser storage unavailable.')}}catch(e){stat(e.message);root.querySelector('.ml-pack').open=true}finally{t.value=''}}if(t.dataset.mlSelect!==undefined){if(t.dataset.mlSelect==='0')first=+t.value;else second=+t.value;render()}},{signal:sig});
root.addEventListener('input',ev=>{let t=ev.target;if(t.matches('[data-ml-search]')){query=t.value;list()}if(t.matches('[data-ml-note]')){try{localStorage.setItem(ns()+':note:'+id,t.value);$('[data-ml-note-status]').textContent='Saved on this browser.'}catch{$('[data-ml-note-status]').textContent='Browser storage unavailable.'}}},{signal:sig});menu.addEventListener('toggle',ev=>{let r=ev.target.dataset?.region;if(r&&!query){if(ev.target.open)openRegions.add(r);else openRegions.delete(r)}},true);
document.addEventListener('paste',ev=>{if(!active||imageLayout.hidden||ev.target.closest?.('input,textarea,[contenteditable]')||document.querySelector('dialog[open]'))return;let files=[...(ev.clipboardData?.items||[])].filter(x=>x.kind==='file'&&x.type.startsWith('image/')).map(x=>x.getAsFile()).filter(Boolean);if(!files.length)return;ev.preventDefault();addImages(files,id)},{signal:sig});
root.addEventListener('dragover',ev=>{let area=ev.target.closest('[data-ml-drop]');if(!area||![...(ev.dataTransfer?.types||[])].includes('Files'))return;ev.preventDefault();ev.stopPropagation();ev.dataTransfer.dropEffect='copy';area.classList.add('ml-drop-active')},{signal:sig});
root.addEventListener('dragleave',ev=>{let area=ev.target.closest('[data-ml-drop]');if(area&&!area.contains(ev.relatedTarget))area.classList.remove('ml-drop-active')},{signal:sig});
root.addEventListener('drop',ev=>{let area=ev.target.closest('[data-ml-drop]');if(!area)return;ev.preventDefault();ev.stopPropagation();area.classList.remove('ml-drop-active');let files=[...(ev.dataTransfer?.files||[])];if(files.length)addImages(files,id)},{signal:sig});
list();render();stat(status);refreshOwn(id);
(async()=>{let inline=document.getElementById('ml-embedded-pack');try{pack=inline?validate(JSON.parse(inline.textContent)):await loadPublicPack();if(!active)return;stat('Included book references loaded.');$('[data-ml-status]').textContent='All book references included. Personal images remain local.';root.querySelector('.ml-pack').hidden=true;render();return}catch{}try{let v=await storage('get');if(!active)return;if(v){pack=validate(v);stat('Private references loaded from this browser.');render();return}}catch{}if(!active)return;if(isCloud)await fetchCloud();else stat('Import the private reference pack to view illustrations.')})();
cleanup=()=>{active=false;stopExplorer?.();stopExplorer=null;closeOwnMenu();ac.abort();for(let a of viewControllers)a.abort()}}
function unmount(){cleanup?.();cleanup=null}
return {mount,unmount};})();
