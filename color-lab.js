/* Nerinchive Color Lab — self-contained, no archive or cloud writes. */
(() => {
'use strict';
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const hex=a=>'#'+a.map(v=>Math.round(clamp(v,0,255)).toString(16).padStart(2,'0')).join('').toUpperCase();
const mix=(a,b,t)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*clamp(t)));
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
const srgb=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055);
const gray=c=>{let [r,g,b]=rgb(c).map(lin),v=srgb(.2126*r+.7152*g+.0722*b);return hex([v,v,v])};
const hsl=(h,s,l)=>{h=(h%360+360)%360;s/=100;l/=100;let a=s*Math.min(l,1-l);return hex([0,8,4].map(n=>{let k=(n+h/30)%12;return 255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))) }))};
const toHsl=c=>{let [r,g,b]=rgb(c).map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2,h=0;if(d){h=max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4;h=(h*60+360)%360}return [Math.round(h),Math.round(d?100*d/(1-Math.abs(2*l-1)):0),Math.round(l*100)]};
const skin={Peach:{base:'#DAB4A0',light:'#EDCEBA',warm:'#CB9080',shadow:'#9C7465',cool:'#A9A19A',fore:'#E2C5A1'},'Pale rose':{base:'#E1B9B1',light:'#F2D8CC',warm:'#CB7D80',shadow:'#99747A',cool:'#A6A0AE',fore:'#E6C4B2'},'Warm tan':{base:'#C59B7D',light:'#E8C39E',warm:'#C27F65',shadow:'#896451',cool:'#A79A89',fore:'#D1AD76'},Golden:{base:'#CDA477',light:'#EBC890',warm:'#BF7956',shadow:'#86603D',cool:'#A49B83',fore:'#D9B36E'},'Deep brown':{base:'#80523D',light:'#A67656',warm:'#9C584B',shadow:'#4E332A',cool:'#70656B',fore:'#96764F'},Olive:{base:'#B8A482',light:'#DED0A6',warm:'#B78269',shadow:'#766C52',cool:'#969B8C',fore:'#C4B38B'}};
const defs=(s)=>`<defs>${s}</defs>`;
const radial=(id,c,opacity=1)=>`<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
const svg=(body,view='0 0 340 295')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${view}" role="img" aria-label="Interactive color study">${body}</svg>`;
// Original low-poly study bust. Geometry in head space (x right, y down, z toward viewer).
// All surfaces use a shared directional-light calculation, not a painted shadow overlay.
const headRows=[
// y, widths from centre to side, front depths; optional y offsets
[-119,[0,9,18,28,37,45,52],[4,3,0,-5,-12,-21,-34]],
[-106,[0,15,32,47,59,69,76],[33,32,28,21,10,-10,-30]],
[-82,[0,18,36,53,68,79,85],[52,51,47,39,25,4,-22]],
[-58,[0,18,36,54,69,80,86],[60,59,55,47,32,10,-20]],
[-39,[0,15,29,43,62,76,84],[61,62,62,59,46,19,-18],[0,0,-1,-6,-1,3,4]],
[-26,[0,12,24,41,59,73,83],[67,59,47,47,43,21,-17],[0,1,4,-5,3,3,0]],
[-19,[0,12,24,41,59,73,82],[71,59,47,51,43,24,-16],[0,1,-2,0,-3,1,0]],
[-9,[0,13,24,41,59,73,81],[77,60,47,48,43,28,-13],[0,-1,-11,-3,-12,-1,1]],
[2,[0,15,27,44,62,74,80],[84,63,57,63,57,31,-9],[0,0,-2,-3,-8,0,0]],
[14,[0,17,29,44,60,72,79],[92,74,56,60,51,29,-5],[0,5,0,1,2,1,0]],
[24,[0,13,26,43,58,70,76],[79,68,52,55,47,25,-1],[0,-2,0,2,3,1,0]],
[34,[0,10,25,40,56,67,72],[70,67,56,51,43,23,1],[0,0,0,1,2,1,0]],
[43,[0,12,29,41,55,63,68],[75,73,62,49,40,22,3],[0,-3,3,0,1,1,0]],
[47,[0,12,29,41,54,62,67],[73,71,62,49,39,22,3],[0,-1,0,0,1,1,0]],
[53,[0,12,29,40,52,61,65],[76,73,62,50,40,21,4],[0,-1,-5,-1,0,0,0]],
[62,[0,13,27,39,50,58,62],[65,63,57,49,40,20,4],[0,0,0,1,0,-2,-2]],
[73,[0,14,26,36,45,52,56],[71,69,62,51,40,21,4],[0,0,0,-1,-3,-5,-7]],
[84,[0,13,25,34,42,49,53],[58,57,51,42,31,16,1],[0,-1,-2,-5,-8,-11,-15]]
];
const headFaces=[];
const point=(r,c,side)=>[headRows[r][1][c]*side,headRows[r][0]+(headRows[r][3]?.[c]||0),headRows[r][2][c]];
const sub3=(a,b)=>a.map((v,i)=>v-b[i]);
const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm3=a=>{let n=Math.hypot(...a)||1;return a.map(v=>v/n)};
const dot3=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function faceAdd(v,region='skin',ao=1){let raw=[0,0,0];for(let i=0;i<v.length;i++){let q=cross3(v[i],v[(i+1)%v.length]);raw=raw.map((a,k)=>a+q[k])}if(Math.hypot(...raw)<.001)return;let n=norm3(raw);headFaces.push({v,n,region,ao})}
function frontRegion(r,c){if(r===5||r===6){if(c===2||c===3)return ['eye',1];if(c===1||c===4)return ['socket',.87]}
if(r===4&&c>=2&&c<=4)return ['socket',.79];if(r===7&&c>=2&&c<=4)return ['socket',.89];if(r===9&&c===0)return ['nose',.83];if(r===9&&c===1)return ['nostril',.58];if(r===10&&c<2)return ['muzzle',.94];if(r===11&&c<2)return ['upperlip',.96];if(r===12&&c<2)return ['mouth',.70];if(r===13&&c<2)return ['lowerlip',1];if(r===14&&c<2)return ['muzzle',.82];if(r>=10&&c<=4)return ['muzzle',1];if(r<=3&&c<5)return ['forehead',1];if((r>=7&&r<=10&&c>=2&&c<=4)||(r>=5&&r<=8&&c===0))return [c===0?'nose':'cheek',1];if(c>=4&&r>=3&&r<=7)return ['temple',1];return ['skin',1]}
for(let side of [-1,1])for(let r=0;r<headRows.length-1;r++)for(let c=0;c<6;c++){let [reg,ao]=frontRegion(r,c),v=[point(r,c,side),point(r,c+1,side),point(r+1,c+1,side),point(r+1,c,side)];if(side<0)v.reverse();faceAdd(v,reg,ao);let f=headFaces[headFaces.length-1];f.r=r;f.c=c;f.side=side}
// Broad forehead facets: merge shading normals across coplanar-ish cells instead of checkerboard strips.
for(let side of [-1,1])for(let cols of [[0,1],[2,3],[4,5]]){let fs=headFaces.filter(f=>f.side===side&&f.r>=1&&f.r<=3&&cols.includes(f.c));let avg=norm3(fs.reduce((a,f)=>a.map((x,i)=>x+f.n[i]),[0,0,0]));fs.forEach(f=>f.n=norm3(f.n.map((x,i)=>x*.22+avg[i]*.78)))}
// Close cranium from temporal edge through back. Broad longitudinal planes.
const backPoint=(r,k)=>{let e=point(r,6,1),a=k*Math.PI/8,w=e[0],depth= r<2?35:r<6?56:r<11?50:Math.max(23,50-(r-10)*3);return [w*Math.cos(a),e[1]+Math.sin(a)*((r>12)?-13:0),e[2]-depth*Math.sin(a)]};
for(let r=0;r<headRows.length-1;r++)for(let k=0;k<8;k++){let v=[backPoint(r,k),backPoint(r,k+1),backPoint(r+1,k+1),backPoint(r+1,k)];faceAdd(v,r<8?'temple':'skin')}
// Top and under-jaw caps.
for(let k=0;k<8;k++){faceAdd([[0,-125,-22],backPoint(0,k+1),backPoint(0,k)],'skin');faceAdd([[0,81,0],backPoint(17,k),backPoint(17,k+1)],'skin')}
for(let side of [-1,1])for(let c=0;c<6;c++){let v=[[0,-125,-22],point(0,c,side),point(0,c+1,side)];if(side===1)v.reverse();faceAdd(v,'skin');let u=[[0,88,3],point(17,c+1,side),point(17,c,side)];if(side===1)u.reverse();faceAdd(u,'muzzle',.8)}
// Neck and pedestal are low-poly elliptical rings.
function ring(y,w,d,z,k){let a=k*Math.PI/8;return [Math.sin(a)*w,y,z+Math.cos(a)*d]}
function rings(rows,region){for(let r=0;r<rows.length-1;r++)for(let k=0;k<16;k++){let v=[ring(...rows[r],k),ring(...rows[r],k+1),ring(...rows[r+1],k+1),ring(...rows[r+1],k)];faceAdd(v,region,r===0&&region==='neck'?.8:1)}}
rings([[49,40,35,-16],[91,34,35,-17],[120,40,38,-13],[135,66,43,-9]],'neck');rings([[135,66,43,-9],[144,70,46,-9],[155,70,46,-9],[160,65,43,-9]],'plinth');
// Ears: raised outer helix, recessed concha and tragus. A pair of actual 3D surfaces.
for(let s of [-1,1]){const ep=(x,y,z)=>[s*x,y,z],o=[[79,-33,-5],[92,-36,-12],[101,-23,-14],[100,-1,-10],[92,16,0],[82,23,7],[77,12,10],[77,-12,6]],inn=[[83,-23,4],[91,-27,1],[94,-18,2],[92,-2,4],[87,9,10],[82,13,14],[81,5,16],[81,-9,13]];for(let k=0;k<8;k++){let j=(k+1)%8,v=[ep(...o[k]),ep(...o[j]),ep(...inn[j]),ep(...inn[k])];if(s<0)v.reverse();faceAdd(v,'ear');let q=[ep(...inn[k]),ep(...inn[j]),ep(84,-5,5)];if(s<0)q.reverse();faceAdd(q,'earwell',.76)}// rear of ear
for(let k=0;k<8;k++){let v=[ep(...o[(k+1)%8]),ep(...o[k]),ep(85,-5,-22)];if(s<0)v.reverse();faceAdd(v,'ear',.93)}}
// Thin raised eyelid rims. Use actual geometry so they rotate with the head.
for(let side of [-1,1])for(let c=2;c<4;c++)for(let r of [5,7]){let a=point(r,c,side),b=point(r,c+1,side);a[2]+=0.55;b[2]+=0.55;let off=r===5?-1.25:1.0;let v=[a,b,[b[0],b[1]+off,b[2]],[a[0],a[1]+off,a[2]]];if((side===1&&off<0)||(side<0&&off>0))v.reverse();faceAdd(v,'lidrim',.82)}
// Pupil/iris geometry fitted to the two eye patches (subtle in color, same clay in value mode).
for(let s of [-1,1])for(let k=0;k<14;k++){let a=k*2*Math.PI/14,b=(k+1)*2*Math.PI/14;let v=[[s*41,-20,50.8],[s*(41+5.2*Math.cos(a)),-20+6.5*Math.sin(a),50.7],[s*(41+5.2*Math.cos(b)),-20+6.5*Math.sin(b),50.7]];if(s<0)v.reverse();faceAdd(v,'iris',1)}
const linearLight=(c,key,fill,k,a)=>{let b=rgb(c).map(lin),l=rgb(key).map(lin),f=rgb(fill).map(lin);return hex(b.map((v,i)=>srgb(clamp(v*(a*f[i]+k*l[i])))))};
function zoneColors(p,o){let z=o.zones||{yellow:.5,red:.55,blue:.35,violet:.45};
// Preserve subtle low settings, with a deliberately exaggerated endpoint for study.
const boost=(c,h,sat,strength)=>{if(!o.vividZones)return c;let l=toHsl(c)[2];return mix(c,hsl(h,sat,l),clamp((strength-.35)/.65)**1.25)};
let fore=boost(p.fore,43,78,z.yellow),warm=boost(p.warm,9,74,z.red),cool=boost(p.cool,211,40,z.blue),violet=boost(mix(p.cool,'#9F819F',.27),278,44,z.violet),m=o.beardMode?mix(p.base,p.cool,(o.beard||0)*.95):mix(p.base,cool,z.blue*(o.vividZones?1:.8));return {skin:p.base,forehead:mix(p.base,fore,z.yellow),cheek:mix(p.base,warm,z.red),nose:mix(p.base,warm,z.red*.88),socket:mix(p.base,violet,z.violet),temple:mix(p.base,violet,z.violet*.65),muzzle:m,upperlip:mix(m,p.warm,.33),lowerlip:mix(m,p.warm,.53),mouth:mix(p.shadow,p.warm,.1),nostril:mix(p.shadow,p.base,.25),ear:mix(p.base,p.warm,z.red*.75),earwell:mix(p.base,p.warm,z.red*.85),neck:mix(p.base,p.cool,z.blue*.42),plinth:'#8C8983',eye:mix(p.light,'#E5DED1',.55),iris:'#5D5347',lidrim:mix(p.shadow,p.base,.22)}}
function planarHead(p,o={}){
 let cols=zoneColors(p,o),yaw=(o.yaw||0)*Math.PI/180,pitch=(o.pitch||0)*Math.PI/180,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const rot=([x,y,z])=>{let u=x*cy+z*sy,w=-x*sy+z*cy;return [u,y*cp-w*sp,y*sp+w*cp]};
 let az=(o.az??-35)*Math.PI/180,el=(o.el??38)*Math.PI/180,L=[Math.sin(az)*Math.cos(el),-Math.sin(el),Math.cos(az)*Math.cos(el)],key=o.key||'#FFFFFF',fill=o.fill||'#FFFFFF',power=o.power??1.0,amb=o.ambient??.28,mode=o.clay?'clay':o.gray?'gray':'skin';
 const colorFor=(f,n)=>{let c=mode==='clay'?f.region==='plinth'?'#B5B2AB':f.region==='lidrim'?'#96938D':f.region==='mouth'?'#A6A39E':'#C5C3BE':cols[f.region]||p.base;let kd=Math.max(0,dot3(n,L)),v=linearLight(c,key,fill,kd*power,amb*f.ao);if(f.region==='eye'&&mode==='skin')v=mix(v,c,.17);return mode==='gray'||mode==='clay'?gray(v):v};
 const faces=headFaces.map(f=>({f,v:f.v.map(rot),n:rot(f.n)})).filter(q=>q.n[2]>.001&&!(mode==='clay'&&q.f.region==='iris')).sort((a,b)=>a.v.reduce((s,v)=>s+v[2],0)/a.v.length-b.v.reduce((s,v)=>s+v[2],0)/b.v.length);
 let proj=v=>[170+v[0]*.92,134+v[1]*.92];
 let polys=faces.map(({f,v,n})=>{let c=colorFor(f,n);if(o.scatter&&['ear','earwell'].includes(f.region)){let t=o.scatter*(f.region==='ear'?1:.45);c=mix(c,o.transmit||'#F46E42',t)}let pts=v.map(a=>proj(a).map(x=>x.toFixed(2)).join(',')).join(' ');let marks='';if(o.beardMode&&o.beard>0&&mode==='skin'&&f.region==='muzzle'&&f.r>=10&&f.v.length===4){for(let j=0;j<4;j++){let u=.17+((j*43+f.r*19+f.c*11)%65)/100,t=.16+((j*29+f.r*13)%65)/100;let a=v[0].map((q,i)=>q*(1-u)+v[1][i]*u),b=v[3].map((q,i)=>q*(1-u)+v[2][i]*u),pt=proj(a.map((q,i)=>q*(1-t)+b[i]*t));marks+=`<path d="M${pt[0].toFixed(1)} ${pt[1].toFixed(1)} l-.5 1.5" stroke="${mix(c,'#382D27',.52)}" opacity="${o.beard*.75}" stroke-width=".6" stroke-linecap="round"/>`}}return `<polygon points="${pts}" fill="${c}" stroke="${c}" stroke-width=".6" stroke-linejoin="round"/>${marks}`}).join('');
 let bg=o.bg||'#C6C3BB';if(mode!=='skin')bg=gray(bg);
 return svg(`<rect width="340" height="295" fill="${bg}"/><ellipse cx="172" cy="280" rx="86" ry="9" fill="#27231F" opacity=".14"/>${polys}<text x="12" y="282" font-size="9" fill="#6B6760">${mode==='clay'?'CLAY / PLANES':mode==='gray'?'GRAYSCALE / VALUES':'SKIN / PLANES'}</text>`);
}
// A subdivided, depth-tested CPU renderer with interpolated normals and local skin color.
// No dependencies or remote assets. Geometry and lighting remain independently adjustable.
const vmean=vs=>vs[0].map((_,k)=>vs.reduce((s,v)=>s+v[k],0)/vs.length);
const lerp3=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
const geomNormal=v=>norm3(v.reduce((a,p,i)=>{let q=cross3(p,v[(i+1)%v.length]);return a.map((x,k)=>x+q[k])},[0,0,0]));
function makeMesh(){
 let points=[],faces=[],ids=new Map();
 const id=(p,g)=>{let k=g+':'+p.map(v=>Math.round(v*1000)).join(',');if(!ids.has(k)){ids.set(k,points.length);points.push({p:p.slice(),flat:p.slice()})}return ids.get(k)};
 for(const f of headFaces){if(['iris','lidrim'].includes(f.region))continue;let g=['ear','earwell'].includes(f.region)?'ear': ['neck','plinth'].includes(f.region)?'base':'head';let ix=f.v.map(p=>id(p,g));if(new Set(ix).size<3)continue;faces.push({ix,root:f,g});}
 for(let pass=0;pass<2;pass++){
  let edges=new Map(),adj=points.map(()=>[]),ve=points.map(()=>[]),cent=faces.map(f=>({p:vmean(f.ix.map(i=>points[i].p)),flat:vmean(f.ix.map(i=>points[i].flat))}));
  const ek=(a,b)=>a<b?a+':'+b:b+':'+a;
  faces.forEach((f,j)=>f.ix.forEach((a,k)=>{adj[a].push(j);let b=f.ix[(k+1)%f.ix.length],key=ek(a,b);if(!edges.has(key)){let e={a,b,fs:[]};edges.set(key,e);ve[a].push(e);ve[b].push(e)}edges.get(key).fs.push(j)}));
  let next=points.map((v,i)=>{let ns=adj[i],es=ve[i];if(!ns.length)return v;let boundary=es.filter(e=>e.fs.length!==2),P=v.p,newP=P;
    if(boundary.length===2)newP=P.map((x,k)=>(6*x+points[boundary[0].a===i?boundary[0].b:boundary[0].a].p[k]+points[boundary[1].a===i?boundary[1].b:boundary[1].a].p[k])/8);
    else if(!boundary.length){let F=vmean(ns.map(j=>cent[j].p)),R=vmean(es.map(e=>vmean([points[e.a].p,points[e.b].p]))),n=ns.length;newP=P.map((x,k)=>(F[k]+2*R[k]+(n-3)*x)/n)}
    // Keep the eyelids, lips and nostrils from shrinking away.
    let detail=ns.some(j=>['eye','mouth','upperlip','lowerlip','nostril'].includes(faces[j].root.region));
    return {p:lerp3(P,newP,detail?.58:.9),flat:v.flat};
  });
  for(let e of edges.values()){let a=points[e.a],b=points[e.b],mid=vmean([a.p,b.p]);let smooth=e.fs.length===2?vmean([a.p,b.p,cent[e.fs[0]].p,cent[e.fs[1]].p]):mid;e.id=next.length;next.push({p:lerp3(mid,smooth,.88),flat:vmean([a.flat,b.flat])})}
  let ci=cent.map(v=>{let i=next.length;next.push(v);return i}),out=[];
  faces.forEach((f,j)=>f.ix.forEach((a,k)=>{let b=f.ix[(k+1)%f.ix.length],z=f.ix[(k+f.ix.length-1)%f.ix.length];out.push({ix:[a,edges.get(ek(a,b)).id,ci[j],edges.get(ek(z,a)).id],root:f.root,g:f.g})}));points=next;faces=out;
 }
 let adj=points.map(()=>[]);faces.forEach((f,j)=>{f.n=geomNormal(f.ix.map(i=>points[i].p));f.ix.forEach(i=>adj[i].push(j))});
 const features=new Set(['eye','plinth']);
 // Smooth broad skin color boundaries, but keep features and pedestal distinct.
 faces.forEach(f=>{f.corners=f.ix.map(i=>{let neighbors=adj[i].map(j=>faces[j]),n=norm3(neighbors.reduce((a,q)=>a.map((v,k)=>v+q.n[k]),[0,0,0]));let sample=neighbors.filter(q=>features.has(f.root.region)?q.root.region===f.root.region:!features.has(q.root.region));if(!sample.length)sample=[f];let weights={};for(let q of sample)weights[q.root.region]=(weights[q.root.region]||0)+1/sample.length;return {n,weights,ao:sample.reduce((a,q)=>a+q.root.ao,0)/sample.length}})});
 return {points,faces};
}
const softMesh=makeMesh();
function renderSoftHead(canvas,p,o={}){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),s=clamp((o.softness??0)/100),mode=o.clay?'clay':o.gray?'gray':'skin',cols=zoneColors(p,o);
 let yaw=(o.yaw||0)*Math.PI/180,pitch=(o.pitch||0)*Math.PI/180,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const rot=([x,y,z])=>{let u=x*cy+z*sy,v=-x*sy+z*cy;return [u,y*cp-v*sp,y*sp+v*cp]};
 let az=(o.az??-35)*Math.PI/180,el=(o.el??38)*Math.PI/180,L=[Math.sin(az)*Math.cos(el),-Math.sin(el),Math.cos(az)*Math.cos(el)],key=rgb(o.key||'#FFFFFF').map(lin),fill=rgb(o.fill||'#FFFFFF').map(lin),power=o.power??1,amb=o.ambient??.28;
 let bg=o.bg||'#C6C3BB';if(mode!=='skin')bg=gray(bg);ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);ctx.fillStyle='#27231F24';ctx.beginPath();ctx.ellipse(w*.506,h*.949,w*.25,h*.029,0,0,Math.PI*2);ctx.fill();
 let im=ctx.getImageData(0,0,w,h),data=im.data,depth=new Float32Array(w*h);depth.fill(-Infinity);
 const project=v=>[w*(.5+v[0]*.00270),h*(134/295+v[1]*.00312),v[2]];
 const local=softMesh.points.map(v=>lerp3(v.flat,v.p,s*.98));const points=local.map(v=>project(rot(v))); 
 const colorBase=reg=>mode==='clay'?reg==='plinth'?'#B5B2AB':'#C5C3BE':cols[reg]||p.base;
 let bases={};for(let reg of Object.keys(cols))bases[reg]=rgb(colorBase(reg)).map(lin);
 function shade(base,n,ao){let kd=Math.max(0,dot3(rot(n),L)),v=base.map((x,k)=>clamp(x*(amb*fill[k]*ao+power*key[k]*kd)));if(mode!=='skin'){let g=.2126*v[0]+.7152*v[1]+.0722*v[2];v=[g,g,g]}return v.map(x=>srgb(x));}
 function tri(a,b,c,ca,cb,cc,eye=null){let det=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);if(Math.abs(det)<1e-5)return;let x0=Math.max(0,Math.floor(Math.min(a[0],b[0],c[0]))),x1=Math.min(w-1,Math.ceil(Math.max(a[0],b[0],c[0]))),y0=Math.max(0,Math.floor(Math.min(a[1],b[1],c[1]))),y1=Math.min(h-1,Math.ceil(Math.max(a[1],b[1],c[1])));let uX=(c[1]-a[1])/det,uY=-(c[0]-a[0])/det,vX=-(b[1]-a[1])/det,vY=(b[0]-a[0])/det;
 for(let y=y0;y<=y1;y++){let u=(x0+.5-a[0])*uX+(y+.5-a[1])*uY,v=(x0+.5-a[0])*vX+(y+.5-a[1])*vY;for(let x=x0;x<=x1;x++,u+=uX,v+=vX){let t=1-u-v;if(u<-.0001||v<-.0001||t<-.0001)continue;let z=t*a[2]+u*b[2]+v*c[2],idx=y*w+x;if(z<=depth[idx])continue;depth[idx]=z;let k=idx*4;let rr=ca[0]*t+cb[0]*u+cc[0]*v,gg=ca[1]*t+cb[1]*u+cc[1]*v,bb=ca[2]*t+cb[2]*u+cc[2]*v;if(eye){let X=Math.abs(eye[0][0]*t+eye[1][0]*u+eye[2][0]*v),Y=eye[0][1]*t+eye[1][1]*u+eye[2][1]*v,ex=(X-40)/17,ey=(Y+21.3)/6.5,alm=Math.pow(Math.abs(ex),1.55)+Math.pow(Math.abs(ey+.12*ex),1.3),a=clamp((1.1-alm)*7),rim=clamp((1.27-alm)*5)*(1-a),iris=Math.hypot((X-40)/5.3,(Y+21.4)/6),target=iris<.46?[44,37,31]:iris<1?[96,87,66]:null,skincol=eye[3],white=eye[4];let m=[rr,gg,bb];for(let j=0;j<3;j++){let outside=m[j]*skincol[j]/Math.max(1,white[j]);let inside=target?m[j]*target[j]/Math.max(1,white[j]):m[j];m[j]=outside*(1-a)+inside*a; m[j]*=1-rim*.3;}if(iris<1&&Math.hypot(X-38.7,Y+23)<1.15)m=m.map(x=>x*.25+190*.75);if(mode==='gray'){let g=.2126*m[0]+.7152*m[1]+.0722*m[2];m=[g,g,g]}[rr,gg,bb]=m;}data[k]=rr;data[k+1]=gg;data[k+2]=bb;data[k+3]=255;}}
 }
 for(let f of softMesh.faces){let r=f.root,base=bases[r.region]||bases.skin,ps=f.ix.map(i=>points[i]);let front=(ps[1][0]-ps[0][0])*(ps[2][1]-ps[0][1])-(ps[1][1]-ps[0][1])*(ps[2][0]-ps[0][0]);if(front<=0)continue;let cs=f.corners.map(v=>{let n=norm3(lerp3(r.n,v.n,Math.sqrt(s)*.99)),blend=[0,0,0];for(let [k,t] of Object.entries(v.weights)){let b=bases[k]||base;for(let j=0;j<3;j++)blend[j]+=b[j]*t}let b=lerp3(base,blend,Math.sqrt(s)*.99);return shade(b,n,r.ao+(v.ao-r.ao)*s*.75)});let eye=(r.region==='eye'&&mode!=='clay')?f.ix.map(i=>local[i]):null,eyeArgs=(a,b,c)=>eye?[eye[a],eye[b],eye[c],rgb(cols.socket),rgb(cols.eye)]:null;tri(ps[0],ps[1],ps[2],cs[0],cs[1],cs[2],eyeArgs(0,1,2));tri(ps[0],ps[2],ps[3],cs[0],cs[2],cs[3],eyeArgs(0,2,3));}
 // Small marks are anchored to the head in 3D and depth-tested against the surface.
 function mark(v,c,r=1){let pt=project(rot(v)),x=Math.round(pt[0]),y=Math.round(pt[1]);for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){let xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=w||yy>=h||dx*dx+dy*dy>r*r)continue;let i=yy*w+xx;if(Math.abs(pt[2]-depth[i])>3.0)continue;let k=i*4;for(let j=0;j<3;j++)data[k+j]=data[k+j]*(1-c[3])+c[j]*c[3]}}
 if(mode==='skin'&&o.beardMode&&o.beard>0){for(let f of softMesh.faces){if(f.root.region!=='muzzle'||f.root.r<10||f.root.r>16)continue;let a=vmean(f.ix.map(i=>lerp3(softMesh.points[i].flat,softMesh.points[i].p,s*.98)));mark(a,[50,40,34,o.beard*.58],1)}}
 ctx.putImageData(im,0,0);ctx.fillStyle=mode==='skin'?'#625D55':'#5D5D5D';ctx.font=`${Math.round(w*.026)}px Arial`;ctx.fillText(mode==='clay'?'CLAY / PLANES':mode==='gray'?'GRAYSCALE / VALUES':'SKIN / PLANES',w*.035,h*.963);
}

// GPU renderer for the supplied sculpture. The local coordinates keep all zone masks attached to the head.
// Canvas software renderer for browsers without WebGL; uses the very same OBJ mesh.
const lightDirection=(az,el)=>{let a=az*Math.PI/180,e=el*Math.PI/180;return [Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]};
const lightDot=(x,y,z,d,spread=0)=>Math.max(0,(x*d[0]+y*d[1]+z*d[2]+spread)/(1+spread));
const lightMode=o=>o.clay?(o.coloredClay&&!o.gray?3:2):o.gray?1:0;
let cpuMesh35;
function cpuData35(){if(cpuMesh35)return cpuMesh35;let m=getImportedMesh(),n=m.p.length/3,weights=new Float32Array(n*9);const sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},bell=(x,y,a,b,r,t)=>Math.exp(-1.6*((x-a)/r)**2-1.6*((y-b)/t)**2);for(let i=0;i<n;i++){let x=Math.abs(m.p[i*3]),y=m.p[i*3+1],z=m.p[i*3+2],front=sm(0,5,z),face=sm(-5.3,-3.7,y)*(1-sm(7.7,9.3,x)),j=i*9;weights[j]=bell(x,y,1,10.6,6.4,4)*front*face;weights[j+1]=bell(x,y,4.6,3.6,3.3,3.3)*front*face;weights[j+2]=bell(x,y,0,3.5,2,2.1)*front;weights[j+3]=Math.max(bell(x,y,3.4,6.6,3.1,1.65)*front*face,bell(x,y,6.5,7.8,2.2,3.1)*sm(-3,4,z)*.65);weights[j+4]=Math.max(bell(x,y,1.8,-1.8,5.7,3.5)*front*face*(1-sm(3,4.5,y)),bell(x,y,1,.9,2.7,1.2)*front*face*.85);weights[j+5]=sm(7.1,8.65,x)*bell(z,y,1,4.3,5.8,5);weights[j+6]=(1-sm(-7,-4.2,y))*sm(-13,-9,y)*sm(-4,4,z);weights[j+7]=bell(x,y,.6,-.4,2.5,.65)*front*face;weights[j+8]=1-sm(-12.6,-12.2,y)}return cpuMesh35={...m,weights}}
function renderImportedCPU(canvas,p,o={}){const ctx=canvas.getContext('2d',{willReadFrequently:true}),w=canvas.width,h=canvas.height,m=cpuData35(),N=m.p.length/3;let colors=zoneColors(p,o),mode=lightMode(o);let bg=mode&&mode!==3?gray(o.bg||'#C6C3BB'):o.bg||'#C6C3BB';ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);let image=ctx.getImageData(0,0,w,h),out=image.data,depth=new Float32Array(w*h);depth.fill(-Infinity);let pos=new Float32Array(N*3),norms=new Float32Array(N*3),base=new Float32Array(N*3),lit=new Float32Array(N*3);let yaw=(o.yaw||0)*Math.PI/180,pitch=(o.pitch||0)*Math.PI/180,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),az=(o.az??-35)*Math.PI/180,el=(o.el??38)*Math.PI/180,L=[Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)],key=rgb(o.key||'#FFFFFF').map(lin),fill=rgb(o.fill||'#FFFFFF').map(lin),amb=o.ambient??.32,pow=o.power??1,soft=clamp((o.softness??0)/100),zoom=clamp(o.zoom??1,.75,3.2),scale=h/37.2*zoom,trans=rgb(o.transmission||'#F36B3E').map(lin),sss=o.sss||0,side=o.sideSign??1;let L2=lightDirection(o.az2??0,o.el2??0),L3=lightDirection(o.az3??0,o.el3??0),key2=rgb(o.key2||'#FFFFFF').map(lin),key3=rgb(o.key3||'#FFFFFF').map(lin),p2=o.power2??0,p3=o.power3??0,spread=o.spread??0;let cs=[colors.forehead,colors.cheek,colors.nose,colors.socket,colors.muzzle,colors.ear,colors.neck,mix(colors.cheek,p.base,.4),'#8C8983'].map(rgb),bc=rgb(p.base);let shade=(i,nx,ny,nz,arr)=>{let d=lightDot(nx,ny,nz,L,spread),d2=p2?p2*lightDot(nx,ny,nz,L2,spread):0,d3=p3?p3*lightDot(nx,ny,nz,L3,spread):0,k=i*3,a=m.weights[i*9+5]*sss*(.35+.65*Math.max(0,nx*side*.75-nz*.66))*1.7,r=base[k]*(amb*fill[0]+pow*key[0]*d+key2[0]*d2+key3[0]*d3)+trans[0]*a,g=base[k+1]*(amb*fill[1]+pow*key[1]*d+key2[1]*d2+key3[1]*d3)+trans[1]*a,b=base[k+2]*(amb*fill[2]+pow*key[2]*d+key2[2]*d2+key3[2]*d3)+trans[2]*a;if(mode&&mode!==3){r=g=b=.2126*r+.7152*g+.0722*b}arr[0]=srgb(clamp(r));arr[1]=srgb(clamp(g));arr[2]=srgb(clamp(b));};let tmp=[0,0,0];for(let i=0;i<N;i++){let k=i*3,x=m.p[k],y=m.p[k+1],z=m.p[k+2],u=x*cy+z*sy,v=-x*sy+z*cy;pos[k]=w*.5+u*scale;pos[k+1]=h*.5-(y*cp+v*sp-5*(1-1/zoom))*scale;pos[k+2]=-y*sp+v*cp;let q=.82*clamp((soft-.18)/.82),nx=m.n[k]*(1-q)+m.sn[k]*q,ny=m.n[k+1]*(1-q)+m.sn[k+1]*q,nz=m.n[k+2]*(1-q)+m.sn[k+2]*q,nlen=Math.hypot(nx,ny,nz)||1;nx/=nlen;ny/=nlen;nz/=nlen;let nu=nx*cy+nz*sy,nv=-nx*sy+nz*cy;norms[k]=nu;norms[k+1]=ny*cp+nv*sp;norms[k+2]=-ny*sp+nv*cp;let j=i*9;for(let c=0;c<3;c++){let val=bc[c];for(let t=0;t<9;t++){let a=m.weights[j+t]*(t===5?.85:t===6?.6:t===7?.57:1);val+=(cs[t][c]-val)*a}if(mode>=2)val=195+(171-195)*m.weights[j+8];if(o.beardMode&&o.beard&&mode===0&&((i*2654435761>>>0)%13)<3)val*=1-m.weights[j+4]*o.beard*.19;base[k+c]=lin(val)}shade(i,norms[k],norms[k+1],norms[k+2],tmp);lit.set(tmp,k)}
let ca=[0,0,0],cb=[0,0,0],cc=[0,0,0];for(let f=0;f<m.i.length;f+=3){let ai=m.i[f],bi=m.i[f+1],ci=m.i[f+2],a=ai*3,b=bi*3,c=ci*3,ax=pos[a],ay=pos[a+1],az=pos[a+2],bx=pos[b],by=pos[b+1],bz=pos[b+2],cx=pos[c],cy=pos[c+1],cz=pos[c+2],dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,det=dx*ey-dy*ex;if(det>=-.0001)continue;let x0=Math.max(0,Math.floor(Math.min(ax,bx,cx))),x1=Math.min(w-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy))),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)));if(x0>x1||y0>y1)continue;let ux=ey/det,uy=-ex/det,vx=-dy/det,vy=dx/det;if(soft<.55){let fx=(dy*(cz-az)-(bz-az)*ey)/-scale,fy=((bz-az)*ex-dx*(cz-az))/scale,fz=-det/(scale*scale),len=Math.hypot(fx,fy,fz)||1;fx/=len;fy/=len;fz/=len;if(fx*norms[a]+fy*norms[a+1]+fz*norms[a+2]<0){fx=-fx;fy=-fy;fz=-fz}for(let [idx,k,arr] of [[ai,a,ca],[bi,b,cb],[ci,c,cc]]){let t=clamp(soft/.55),x=fx*(1-t)+norms[k]*t,y=fy*(1-t)+norms[k+1]*t,z=fz*(1-t)+norms[k+2]*t,l=Math.hypot(x,y,z)||1;shade(idx,x/l,y/l,z/l,arr)}}else{for(let t=0;t<3;t++){ca[t]=lit[a+t];cb[t]=lit[b+t];cc[t]=lit[c+t]}}for(let y=y0;y<=y1;y++){let u=(x0+.5-ax)*ux+(y+.5-ay)*uy,v=(x0+.5-ax)*vx+(y+.5-ay)*vy;for(let x=x0;x<=x1;x++,u+=ux,v+=vx){let t=1-u-v;if(u<-.00001||v<-.00001||t<-.00001)continue;let z=az*t+bz*u+cz*v,i=y*w+x;if(z<=depth[i])continue;depth[i]=z;let k=i*4;out[k]=ca[0]*t+cb[0]*u+cc[0]*v;out[k+1]=ca[1]*t+cb[1]*u+cc[1]*v;out[k+2]=ca[2]*t+cb[2]*u+cc[2]*v;out[k+3]=255}}}ctx.putImageData(image,0,0);canvas.dataset.renderer='uploaded-obj-canvas';canvas.setAttribute('aria-label','User-supplied anatomical head with interactive lighting and skin colors');}

const importedContexts=new WeakMap();let importedMesh;
function getImportedMesh(){if(importedMesh)return importedMesh;let raw=window.NerinchiveHeadMesh;if(!raw)throw Error('Head model asset missing');const decode=(s,T)=>{let b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};return importedMesh={p:decode(raw.positions,Float32Array),n:decode(raw.normals,Float32Array),i:decode(raw.indices,Uint16Array),sn:Float32Array.from(decode(raw.smoothNormals,Int16Array),v=>v/32767)}}
const vs35=`attribute vec3 aP,aN,aSN; uniform float uYaw,uPitch,uAspect,uZoom,uSoft; varying vec3 vP,vN,vView; vec3 rotate(vec3 p){float c=cos(uYaw),s=sin(uYaw),a=cos(uPitch),b=sin(uPitch);vec3 q=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);return vec3(q.x,a*q.y+b*q.z,-b*q.y+a*q.z);} void main(){vP=aP;vN=rotate(normalize(mix(aN,aSN,.82*clamp((uSoft-.18)/.82,0.,1.))));vView=rotate(aP);gl_Position=vec4(vView.x*uZoom/(18.6*uAspect),(vView.y*uZoom-5.*(uZoom-1.))/18.6,-vView.z/30.,1.);}`;
const fs35=`#extension GL_OES_standard_derivatives : enable
precision highp float; varying vec3 vP,vN,vView; uniform vec3 uBase,uFore,uCheek,uNose,uMuzzle,uEye,uEar,uNeck,uKey,uFill,uLight,uTransmission,uKey2,uKey3,uLight2,uLight3;uniform float uSoft,uPower,uAmbient,uMode,uBeard,uSSS,uSide,uPower2,uPower3,uSpread;
float bell(vec2 p,vec2 center,vec2 r){vec2 q=(p-center)/r;return exp(-dot(q,q)*1.6);} vec3 toLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(vec3(.04045),c));}vec3 toRGB(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(vec3(.0031308),c));}
void main(){vec3 n=normalize(vN);vec3 facet=normalize(cross(dFdx(vView),dFdy(vView)));if(dot(facet,n)<0.)facet=-facet;n=normalize(mix(facet,n,clamp(uSoft/.55,0.,1.)));float x=abs(vP.x),y=vP.y,z=vP.z;vec2 q=vec2(x,y);float front=smoothstep(0.,5.,z);float face=smoothstep(-5.3,-3.7,y)*(1.-smoothstep(7.7,9.3,x));float fore=bell(q,vec2(1.,10.6),vec2(6.4,4.0))*front*face;float cheeks=bell(q,vec2(4.6,3.6),vec2(3.3,3.3))*front*face;float nose=bell(q,vec2(0.,3.5),vec2(2.,2.1))*front;float eye=bell(q,vec2(3.4,6.6),vec2(3.1,1.65))*front*face;float temple=bell(q,vec2(6.5,7.8),vec2(2.2,3.1))*smoothstep(-3.,4.,z)*.65;float beard=bell(q,vec2(1.8,-1.8),vec2(5.7,3.5))*front*face*(1.-smoothstep(3.,4.5,y));float upper=bell(q,vec2(1.,.9),vec2(2.7,1.2))*front*face;beard=max(beard,upper*.85);float ear=smoothstep(7.1,8.65,x)*bell(vec2(z,y),vec2(1.,4.3),vec2(5.8,5.));float neck=(1.-smoothstep(-7.,-4.2,y))*smoothstep(-13.,-9.,y)*smoothstep(-4.,4.,z);float lips=bell(q,vec2(0.6,-.4),vec2(2.5,.65))*front*face;float pedestal=1.-smoothstep(-12.6,-12.2,y);
vec3 b=uBase;b=mix(b,uFore,fore);b=mix(b,uCheek,cheeks);b=mix(b,uNose,nose);b=mix(b,uEye,max(eye,temple));b=mix(b,uMuzzle,clamp(beard*.98,0.,1.));b=mix(b,uEar,ear*.85);b=mix(b,uNeck,neck*.6);b=mix(b,mix(uCheek,uBase,.4)*.91,lips*.57);b=mix(b,vec3(.55,.54,.52),pedestal);
if(uBeard>0.&&uMode<.5){vec3 g=floor(vP*19.);float rand=fract(sin(dot(g,vec3(12.9898,78.233,39.425)))*43758.5453);b*=1.-step(.79,rand)*beard*uBeard*.22;}
if(uMode>1.5)b=mix(vec3(.77,.76,.73),vec3(.67,.66,.63),pedestal);
float ndl=max((dot(n,uLight)+uSpread)/(1.+uSpread),0.);float ndl2=max((dot(n,uLight2)+uSpread)/(1.+uSpread),0.);float ndl3=max((dot(n,uLight3)+uSpread)/(1.+uSpread),0.);vec3 color=toLin(b)*(uAmbient*toLin(uFill)+uPower*ndl*toLin(uKey)+uPower2*ndl2*toLin(uKey2)+uPower3*ndl3*toLin(uKey3));
// Approximate transmitted warmth localized at the thin ear, not a physical SSS solver.
float backFace=.35+.65*max(0.,dot(n,vec3(uSide*.75,0.,-.66)));color+=toLin(uTransmission)*ear*uSSS*backFace*1.7;
if(uMode>.5&&uMode<2.5){float g=dot(color,vec3(.2126,.7152,.0722));color=vec3(g);}gl_FragColor=vec4(toRGB(color),1.);}`;
function initImported(canvas){let gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:true,depth:true});if(!gl)throw Error('WebGL unavailable');if(!gl.getExtension('OES_standard_derivatives'))throw Error('WebGL derivatives unavailable');let make=(type,src)=>{let sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};let pr=gl.createProgram();gl.attachShader(pr,make(gl.VERTEX_SHADER,vs35));gl.attachShader(pr,make(gl.FRAGMENT_SHADER,fs35));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);let m=getImportedMesh();for(let [name,data] of [['aP',m.p],['aN',m.n],['aSN',m.sn]]){let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);let a=gl.getAttribLocation(pr,name);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,0,0)}let idx=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,idx);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,m.i,gl.STATIC_DRAW);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);let u={};for(let k of ['Yaw','Pitch','Aspect','Zoom','Base','Fore','Cheek','Nose','Muzzle','Eye','Ear','Neck','Key','Fill','Light','Transmission','Soft','Power','Ambient','Mode','Beard','SSS','Side','Light2','Light3','Key2','Key3','Power2','Power3','Spread'])u[k]=gl.getUniformLocation(pr,'u'+k);let out={gl,pr,u,count:m.i.length};importedContexts.set(canvas,out);return out;}
function renderImportedHead(canvas,p,o={}){if(canvas.dataset.renderer==='uploaded-obj-canvas')return renderImportedCPU(canvas,p,o);try{let {gl,pr,u,count}=importedContexts.get(canvas)||initImported(canvas);if(gl.isContextLost())throw Error('WebGL context lost');gl.useProgram(pr);gl.viewport(0,0,canvas.width,canvas.height);const f=(k,v)=>gl.uniform1f(u[k],v),v=(k,c)=>gl.uniform3fv(u[k],typeof c==='string'?rgb(c).map(x=>x/255):c);let cols=zoneColors(p,o),mode=lightMode(o);let bg=rgb(mode&&mode!==3?gray(o.bg||'#C6C3BB'):o.bg||'#C6C3BB').map(x=>x/255);gl.clearColor(...bg,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);f('Yaw',(o.yaw||0)*Math.PI/180);f('Pitch',(o.pitch||0)*Math.PI/180);f('Aspect',canvas.width/canvas.height);f('Zoom',clamp(o.zoom??1,.75,3.2));f('Soft',clamp((o.softness??0)/100));f('Power',o.power??1.0);f('Ambient',o.ambient??.32);f('Mode',mode);f('Beard',o.beardMode?o.beard||0:0);f('SSS',o.sss||0);f('Side',o.sideSign??1);f('Power2',o.power2??0);f('Power3',o.power3??0);f('Spread',o.spread??0);v('Light2',lightDirection(o.az2??0,o.el2??0));v('Light3',lightDirection(o.az3??0,o.el3??0));v('Key2',o.key2||'#FFFFFF');v('Key3',o.key3||'#FFFFFF');let a=(o.az??-35)*Math.PI/180,e=(o.el??38)*Math.PI/180;v('Light',[Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)]);for(let [k,c] of Object.entries({Base:cols.skin,Fore:cols.forehead,Cheek:cols.cheek,Nose:cols.nose,Muzzle:cols.muzzle,Eye:cols.socket,Ear:cols.ear,Neck:cols.neck,Key:o.key||'#FFFFFF',Fill:o.fill||'#FFFFFF',Transmission:o.transmission||'#F36B3E'}))v(k,c);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,0);canvas.dataset.renderer='uploaded-obj';canvas.setAttribute('aria-label','User-supplied anatomical head, interactive lighting and skin colors');}
catch(err){console.warn('GPU unavailable; using uploaded OBJ in Canvas:',err);let next=canvas.cloneNode();canvas.replaceWith(next);renderImportedCPU(next,p,o);}}

const palettes={Crimson:['#30272B','#594044','#923D38','#BD6455','#D3AD62'],Gold:['#332D26','#57523C','#9C7B38','#C7A75C','#E4CD82'],Blue:['#263341','#3D5050','#4D688C','#6988AD','#D3AD62'],Ivory:['#353638','#666A6B','#B1B4AD','#E2DCCE','#A4473D']};
function character(cs,bg,hair,skinColor){let [dark,mut,base,hi,gold]=cs;return svg(`<rect width="340" height="295" fill="${bg}"/><circle cx="170" cy="145" r="119" fill="none" stroke="#B9A98E"/><circle cx="170" cy="145" r="125" fill="none" stroke="#B9A98E"/><g stroke="${dark}" stroke-width="2.5" stroke-linejoin="round"><path d="M114 105 Q93 15 170 12 Q246 15 226 105 L246 203 H94Z" fill="${base}"/><path d="M117 113 Q105 33 170 23 Q230 33 222 113" fill="${hi}"/><path d="M129 78 Q170 25 211 78 L205 116 Q195 142 170 146 Q145 142 135 116Z" fill="${skinColor}"/><path d="M124 55 L138 22 L156 40 L170 14 L188 40 L203 22 L216 55 L170 49Z" fill="${gold}"/><path d="M126 80 L179 47 L214 86 L206 58 L177 48 L140 62Z" fill="${hair}"/><path d="M134 127 L170 145 L207 127 L228 149 L278 174 L304 276 H248 L229 225 L240 295 H100 L111 225 L92 276 H36 L62 174 L112 149Z" fill="${base}"/><path d="M118 142 L170 156 L222 142 L207 172 L170 186 L133 172Z" fill="${dark}"/><path d="M74 182 L112 167 L88 254 L55 267Z M266 182 L228 167 L252 254 L285 267Z" fill="${mut}"/><path d="M120 160 L136 170 L116 188 L98 177Z M220 160 L204 170 L224 188 L242 177Z" fill="${gold}"/><path d="M137 175 L156 208 L135 224 L123 216 L144 205 L128 183Z M203 175 L184 208 L205 224 L217 216 L196 205 L212 183Z" fill="${mut}"/><path d="M170 167 L181 185 L170 201 L159 185Z" fill="${gold}"/><path d="M163 227 H177 L190 295 H150Z" fill="${mut}"/><path d="M114 218 H226 L221 238 H119Z" fill="${dark}"/><circle cx="170" cy="228" r="12" fill="${gold}"/><circle cx="170" cy="228" r="6" fill="${dark}"/></g><g fill="${dark}"><ellipse cx="153" cy="91" rx="4" ry="3"/><ellipse cx="186" cy="91" rx="4" ry="3"/></g><path d="M159 110 Q170 118 181 110" stroke="${mix(skinColor,'#252525',.55)}" stroke-width="1.5" fill="none"/>`)}

// Vector costume studies based on the three character references.
const characterAssets={"Gothic dress":{"labels":["Dark dress","Ivory blouse & ruffles","Gold trim","Red ribbon & jewel"],"anchors":["#332018","#E4D2B6","#C89953","#9C2635"],"bg":"#E3DFDC"},"Braided character":{"labels":["Red bodice","Blue skirt","Ivory fabric","Shoes & trim"],"anchors":["#923224","#374455","#D9C6A2","#B48D56"],"bg":"#E3DFDC"},"Armored adventurer":{"labels":["Red tunic","Green scarf","Ivory cloth","Helmet & armor"],"anchors":["#B92D22","#676744","#D8C6AE","#66554A"],"bg":"#E3DFDC"}};
const characterKeys=['cloth1','cloth2','cloth3','cloth4'];
const characterPresetPalettes={
  'Gothic dress':{
    Crimson:['#7E3342','#D8B7B2','#C6A07C','#A33B56'],
    Gold:['#B08A42','#2B2527','#E8D7B6','#8F6B2E'],
    Blue:['#425E8C','#C8D6E8','#8AA3C2','#6D547E'],
    Ivory:['#C8B59D','#F1E9DA','#B69070','#8A6472']
  },
  'Braided character':{
    Crimson:['#A64E3D','#734943','#E0C9B8','#B78658'],
    Gold:['#A88A45','#6E5B3F','#E9D9A9','#C39D56'],
    Blue:['#6886A8','#52718A','#E4D5C2','#8EA076'],
    Ivory:['#C3AB80','#8D7A66','#F3E8D3','#C9B07C']
  },
  'Armored adventurer':{
    Crimson:['#B14B46','#5C4B58','#E2D1C2','#8E6B54'],
    Gold:['#A78D4A','#6F6A4C','#E9D8B8','#8B7755'],
    Blue:['#5B7297','#4E6A72','#DAD8CD','#707A87'],
    Ivory:['#C2977A','#78866F','#F1E4D2','#A39588']
  }
};
const characterHair={"Gothic dress":'#D8AA69',"Braided character":'#423331',"Armored adventurer":'#825333',"Original study figure":'#263341'};
const characterSkin={"Gothic dress":'#EAC09E',"Braided character":'#936036',"Armored adventurer":'#E1A17E',"Original study figure":'#C8A68D'};
// Preserve exact original at 100%, vary saturation without changing HSL lightness.
function characterIntensity(c,amount){if(amount===100)return c;let [r,g,b]=rgb(c).map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;if(!d)return c;let h=60*(max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4),sat=100*d/(1-Math.abs(2*l-1));return hsl(h,clamp(sat*amount/100,0,100),l*100)}
function costumeColor(c,s){let col=characterIntensity(c,s.intensity),b=(s.brightness-50)/50;return b===0?col:mix(col,b>0?'#FFFFFF':'#15151A',Math.abs(b)*.65)}
function characterColors(s){return [...characterKeys.map(k=>costumeColor(s[k],s)),characterIntensity(s.hairColor,s.skinIntensity),characterIntensity(s.skinColor||characterSkin[s.character],s.skinIntensity)];}
function applyCharacterPreset(s){const a=characterAssets[s.character];if(!a)return;const presetSets=characterPresetPalettes[s.character];const presetCols=s.palette==='Original'||s.palette==='Custom'?null:presetSets&&presetSets[s.palette];const cols=(s.palette==='Original'||s.palette==='Custom')?a.anchors:(presetCols||[palettes[s.palette][2],palettes[s.palette][0],palettes[s.palette][3],palettes[s.palette][4]]);characterKeys.forEach((k,j)=>s[k]=cols[j]);}
function resetCharacter(s){const a=characterAssets[s.character];Object.assign(s,{harmonyScheme:'None',harmonyHue:0,harmonySkin:false,harmonyBg:false,harmonyOriginal:null,skinColor:characterSkin[s.character],hairColor:characterHair[s.character],coolColor:a?'#354957':'#48626B',intensity:100,skinIntensity:100,linkIntensity:true,brightness:50,gray:false});if(!a){Object.assign(s,{palette:'Blue',cool:true,bg:'#E6E2DA'});return}Object.assign(s,{palette:'Original',cool:false,bg:a.bg});applyCharacterPreset(s)}
// Live palette analysis: hue on the ring, HSV saturation inside, value in the legend.
const characterHarmonyGuides={'None':[],Monochromatic:[0],Analogous:[0,-30,30],Complementary:[0,180],'Split-complementary':[0,150,210],Triadic:[0,120,240],Square:[0,90,180,270],Tetradic:[0,60,180,240]};
const harmonyMod=h=>(h%360+360)%360;
const harmonyPoint=(h,r)=>[140+Math.cos((h-90)*Math.PI/180)*r,140+Math.sin((h-90)*Math.PI/180)*r];
const harmonyXY=(h,r)=>harmonyPoint(h,r).map(n=>n.toFixed(2)).join(' ');
const characterWheelRing=Array.from({length:180},(_,i)=>{let a=i*2,b=a+2.2;return `<path d="M${harmonyXY(a,130)} A130 130 0 0 1 ${harmonyXY(b,130)} L${harmonyXY(b,104)} A104 104 0 0 0 ${harmonyXY(a,104)}Z" fill="${hsl(a,100,50)}"/><path d="M140 140 L${harmonyXY(a,102)} A102 102 0 0 1 ${harmonyXY(b,102)}Z" fill="${hsl(a,100,50)}"/>`}).join('');
function characterHarmonyPanel(){return `<section class="cl-char-harmony" aria-label="Live character color harmony"><h3>Live color harmony</h3><p class="cl-ch-sub">Choose a harmony guide, then drag anywhere on the wheel to spin the white guide lines. Costume colors update live.</p><div class="cl-ch-wheel" tabindex="0" aria-label="Color harmony wheel. Drag the guide to rotate it, or use the arrow keys."></div><div class="cl-ch-key"><span>● Palette color (reference)</span><span>◌ Harmony guide</span></div><div class="cl-ch-legend"></div><div class="cl-ch-options"><label class="cl-check"><input type="checkbox" data-ch="harmonySkin"> Include skin &amp; hair</label><label class="cl-check"><input type="checkbox" data-ch="harmonyBg"> Include background</label><label class="cl-field">Harmony guide<select data-ch="harmonyScheme">${Object.keys(characterHarmonyGuides).map(n=>`<option>${n}</option>`).join('')}</select></label><label class="cl-field">Guide base hue <output data-ch-hue-out>0°</output><input type="range" min="0" max="359" value="0" data-ch="harmonyHue"></label><p class="cl-ch-sub">Dashed white lines: rotatable harmony guide. Solid lines: actual palette relationships. Palette dots are read-only. The guide changes costume hues only, not skin or hair.</p></div></section>`}
function updateCharacterHarmony(panel,s,swatches){const host=panel.querySelector('.cl-char-harmony');if(!host)return;
 let entries=swatches.filter(c=>s.harmonySkin!==false||!['Hair','Skin'].includes(c.n)).map(c=>({n:c.n,c:c.c}));
 if(s.cool&&characterAssets[s.character])entries.push({n:'Costume shadow sample',c:mix(costumeColor(s.cloth1,s),characterIntensity(s.coolColor,s.intensity),.30)});
 if(s.harmonyBg)entries.push({n:'Background',c:s.bg});
 const pts=entries.map((e,i)=>{let [h,sat,v]=toHsv(e.c);return {...e,h,sat,v,i}}), colorful=pts.filter(p=>p.sat>=.04), hues=[...new Set(colorful.map(p=>Math.round(p.h)))].sort((a,b)=>a-b);
 const polygon=(hs,r,stroke,dash)=>hs.length>1?`<${hs.length===2?'polyline':'polygon'} points="${hs.map(h=>harmonyXY(h,r)).join(' ')}" fill="none" stroke="${stroke}" stroke-width="2" stroke-linejoin="round" ${dash?'stroke-dasharray="5 4"':''}/>`:'';
 const guide=(characterHarmonyGuides[s.harmonyScheme||'None']||[]).map(a=>harmonyMod(a+(s.harmonyHue||0))).sort((a,b)=>a-b);
 const markers=pts.map(p=>{let r=p.sat<.04?0:p.sat*96;return `<circle cx="${harmonyPoint(p.h,r)[0]}" cy="${harmonyPoint(p.h,r)[1]}" r="7" fill="${p.c}" stroke="#111" stroke-width="3"><title>${p.n}: ${p.c}</title></circle><circle cx="${harmonyPoint(p.h,r)[0]}" cy="${harmonyPoint(p.h,r)[1]}" r="7" fill="none" stroke="#fff" stroke-width="1.2"/>`}).join('');
 host.querySelector('.cl-ch-wheel').innerHTML=`<svg viewBox="0 0 280 280" role="img" aria-label="Live hue and saturation plot of the character palette"><defs><radialGradient id="cl-char-saturation"><stop offset="0" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient></defs>${characterWheelRing}<circle cx="140" cy="140" r="102" fill="url(#cl-char-saturation)"/><circle cx="140" cy="140" r="103" fill="none" stroke="#20232A" stroke-width="3"/>${polygon(hues,117,'#111',false)}${polygon(hues,117,'#fff',false)}${polygon(guide,85,'#181B20',true)}${polygon(guide,85,'#fff',true)}${guide.map(h=>`<circle cx="${harmonyPoint(h,85)[0]}" cy="${harmonyPoint(h,85)[1]}" r="5.5" fill="none" stroke="#111" stroke-width="3"/><circle cx="${harmonyPoint(h,85)[0]}" cy="${harmonyPoint(h,85)[1]}" r="5.5" fill="none" stroke="#fff" stroke-width="1"/>`).join('')}${colorful.map(p=>`<circle cx="${harmonyPoint(p.h,117)[0]}" cy="${harmonyPoint(p.h,117)[1]}" r="4" fill="${p.c}" stroke="#fff" stroke-width="1.5"/>`).join('')}${markers}</svg>`;
 host.querySelector('.cl-ch-legend').innerHTML=pts.map(p=>`<div class="cl-ch-row" title="${p.n}: ${p.c}"><span class="cl-ch-chip" style="background:${p.c}"></span><span>${p.n}</span><span class="cl-ch-value" style="background:${gray(p.c)}" title="Grayscale value ${Math.round(rgb(gray(p.c))[0]/255*100)}%"></span></div>`).join('');
 for(const el of host.querySelectorAll('[data-ch]')){const k=el.dataset.ch;if(el.type==='checkbox')el.checked=k==='harmonySkin'?s[k]!==false:!!s[k];else el.value=s[k]??(k==='harmonyScheme'?'None':0)}host.querySelector('[data-ch-hue-out]').textContent=(s.harmonyHue||0)+'°';host.querySelector('[data-ch="harmonyHue"]').disabled=!guide.length;host.querySelector('.cl-ch-wheel').classList.toggle('cl-ch-has-guide',!!guide.length);}
function applyCharacterHarmony(s){const offs=characterHarmonyGuides[s.harmonyScheme||'None'];if(!offs?.length)return;const recolor=(c,offset)=>{let [,sat,l]=toHsl(c);return hsl((s.harmonyHue||0)+offset,sat,l)};
 if(characterAssets[s.character])characterKeys.forEach((k,i)=>s[k]=recolor(s[k],offs[i%offs.length]));else {let raw=s.harmonyOriginal||palettes[s.palette]||palettes.Blue;s.harmonyOriginal=raw.map((c,i)=>recolor(c,offs[[0,1,0,0,2][i]%offs.length]));}s.palette='Custom';}

// Individually drawn, layered SVG costume studies. No pixel masks or color matching.
function characterVector(s){
 const a=characterAssets[s.character], ink='#40352F';
 const cols=characterKeys.map(k=>costumeColor(s[k],s));
 const skinTone=c=>{const base=characterSkin[s.character],target=s.skinColor||base;if(target===base)return characterIntensity(c,s.skinIntensity);if(c===base)return characterIntensity(target,s.skinIntensity);let a=rgb(c),b=rgb(base),t=rgb(target);return characterIntensity(hex(a.map((v,i)=>clamp(v-b[i]+t[i],0,255))),s.skinIntensity)}, hairTone=c=>characterIntensity(c,s.skinIntensity);
 const hairBase=hairTone(s.hairColor), hairShadow=(original)=>hairTone(s.hairColor===characterHair[s.character]?original:mix(s.hairColor,'#30272B',.32));
 const hairHighlight=hairTone(mix(s.hairColor,'#FFF4D9',.28));
 const [A,B,C,D]=cols;
 const sh=c=>mix(c,characterIntensity(s.cool?s.coolColor:'#342822',s.intensity),.30), hi=c=>mix(c,characterIntensity('#FFF4D9',s.intensity),.28);
 const p=(d,c,stroke=ink,w=1.65)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const f=(d,c)=>p(d,c,'none',0), line=(d,c=ink,w=1.7)=>p(d,'none',c,w);
 const ell=(x,y,rx,ry,c,stroke='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`;
 const g=(t,x)=>`<g transform="${t}">${x}</g>`;
 // All detail paths are vector regions, with tones derived from the editable palette.
 const soft=(c,t=.15)=>mix(c,characterIntensity('#FFF4D9',s.intensity),t);
 const deep=(c,t=.16)=>mix(c,characterIntensity(s.cool?s.coolColor:'#342822',s.intensity),t);
 function face(skin,shadow,hair,eye){
  const goth=s.character==='Gothic dress',braided=s.character==='Braided character';
  const blush=skinTone(mix(characterSkin[s.character],goth?'#E28D7C':braided?'#A66B4E':'#D86D54',goth?.30:braided?.18:.44));
  const light=skinTone(mix(characterSkin[s.character],'#FFF0D6',.15));
  const mid=skinTone(mix(characterSkin[s.character],braided?'#69432C':'#AD765F',.20));
  const lips=skinTone(mix(characterSkin[s.character],'#A24E43',braided?.32:.48));
  const mouth=braided?'M170 139 Q179 134 193 136 Q188 142 181 145 Q174 145 170 139Z':goth?'M169 139 Q182 134 196 133 Q190 143 180 146 Q173 145 169 139Z':'M169 141 Q181 130 193 140 Q183 149 172 145Z';
  let out=p('M130 87 Q130 42 180 42 Q230 45 231 86 L224 124 Q212 154 180 169 Q149 158 137 132Z',skin)
  +f('M219 79 L230 87 L224 124 Q212 154 180 169 L176 158 Q209 143 216 115Z',shadow)
  +f('M141 86 Q161 64 186 68 L179 96 L166 104 L147 100Z',light)
  +f('M144 111 Q153 117 164 112 L175 122 L159 132 L145 126Z',blush)
  +f('M196 117 Q210 108 219 118 L214 133 Q203 136 192 129Z',blush)
  +f('M166 147 Q179 152 193 146 L187 157 L178 159Z',light)
  +ell(134,112,8,13,skin,ink)+ell(229,110,7,12,skin,ink)
  +f('M131 104 Q139 105 136 115 L132 120 L130 112Z',mid)+f('M229 102 Q235 110 229 119 L226 114Z',mid)
  +line('M132 105 Q138 109 135 117 M230 104 Q225 110 229 115',shadow,1.7)
  +f('M143 96 Q155 86 171 97 L170 104 Q156 96 143 104Z M189 98 Q204 86 219 95 L217 102 Q205 96 189 105Z',mid);
  let eyes=goth?['M141 101 Q153 88 172 101 Q162 114 146 110Z','M188 101 Q204 87 219 94 Q220 105 209 109 Q199 111 188 101Z']:braided?['M142 101 Q156 92 172 102 Q159 112 147 109Z','M189 101 Q205 87 218 96 Q213 110 202 109Z']:['M142 101 Q155 89 172 103 Q159 114 146 110Z','M189 103 Q205 89 219 99 Q212 113 199 111Z'];
  let ir=goth?7.2:braided?6:6.9;
  out+=p(eyes[0],'#F6E8D9',ink,1.1)+p(eyes[1],'#F6E8D9',ink,1.1);
  for(let [x,y] of [[158,103],[204,goth||braided?100:104]]){
   out+=ell(x,y,ir,7.5,eye,ink,.9)+ell(x,y+1,ir*.7,5.5,mix(eye,'#F5B984',.22))+ell(x,y-1,3.1,5.1,ink)+ell(x-2,y-3,2,2.2,'#FFF9EE')+ell(x+3,y+3,.8,.9,'#FFF9EE');
  }
  out+=line(goth?'M141 101 Q153 88 172 101 M188 101 Q204 87 219 94':braided?'M142 101 Q156 92 172 102 M189 101 Q205 87 218 96':'M142 101 Q155 89 172 103 M189 103 Q205 89 219 99',ink,2.6)
  +line(goth?'M142 101 L138 97 M218 95 L222 91 M144 88 Q157 80 171 88 M190 87 Q204 76 218 82':braided?'M142 89 Q153 80 170 88 M190 87 Q205 75 218 83':'M145 88 Q157 81 171 90 M190 90 Q204 82 217 87',hair,goth?2.8:braided?4.6:3.6)
  +line('M146 112 Q157 116 165 111 M197 113 Q208 116 214 110',mid,1.1)
  +f('M181 108 L177 120 L183 123 L188 120 L185 115Z',light)
  +line('M180 111 L176 121 Q178 125 184 125 M185 125 L189 122',shadow,1.35)
  +f('M178 119 Q182 116 185 119 L184 122 L180 122Z',light)
  +p(mouth,lips,ink,.85)+f(goth?'M173 139 Q184 136 192 135 L184 140Z':braided?'M174 139 L189 137 L182 140Z':'M174 140 Q181 135 188 140Z','#F4E7D8')
  +line('M176 149 Q182 151 188 148',mid,1.15);
  if(!goth){let freckles=braided?[[148,120],[153,124],[162,120],[207,119],[212,122]]:[[145,120],[150,125],[155,119],[160,123],[166,118],[171,121],[176,117],[187,118],[193,122],[199,119],[205,125],[211,120],[215,125]];for(let [x,y] of freckles)out+=ell(x,y,braided?.8:.7,braided?.8:.7,mid);}
  return out;
 }
 function braid(d,x,y,scale,base){
  const shade=hairTone(mix(s.hairColor,'#201B1A',.33)), light=hairTone(mix(s.hairColor,'#F2D5AF',.20));
  const id=`cl-braid-${x}-${y}`;let out=p(d,base)+`<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${id})">`;
  for(let i=0;i<9;i++){let yy=y-17+i*18;out+=f(`M${x-19} ${yy} Q${x-5} ${yy+3} ${x+4} ${yy+15} L${x-2} ${yy+20} Q${x-10} ${yy+11} ${x-20} ${yy+10}Z`,light)+f(`M${x+20} ${yy+2} Q${x+7} ${yy+9} ${x-4} ${yy+20} L${x+2} ${yy+24} Q${x+13} ${yy+15} ${x+20} ${yy+13}Z`,shade)+line(`M${x-18} ${yy+2} Q${x-5} ${yy+7} ${x+4} ${yy+15} M${x+18} ${yy+4} Q${x+7} ${yy+13} ${x-5} ${yy+21}`,shade,1.15);}
  return g(`scale(${scale})`,out+'</g>');
 }
 let body='';
 if(s.character==='Gothic dress'){
 const skin=skinTone('#EAC09E'), ss=skinTone('#B77D62'), hair=hairBase, hs=hairShadow('#A4774E');
 body+=p('M115 108 Q91 42 143 22 Q188 4 220 30 Q255 58 250 116 Q245 154 277 195 L235 221 L105 210 Q127 174 115 108Z',hair)+f('M219 35 Q258 80 243 135 L269 189 L233 198 L204 114Z',hs);
 body+=p('M140 169 L117 185 Q94 187 84 214 L65 293 L99 319 L127 280 L137 315 L228 315 L244 279 L262 329 Q289 320 294 295 L274 212 Q267 190 228 181 L210 168Z',B);
 body+=f('M90 216 L104 230 L89 286 L104 298 L90 310 L68 293Z',sh(B))+f('M250 211 Q259 256 268 291 L284 308 L294 294 L274 212Z',sh(B))+line('M113 208 L103 259 M261 220 L277 281',sh(B),3);
 body+=f('M132 188 Q120 213 124 246 L133 264 L139 261 Q132 221 143 191Z',deep(B,.17))+f('M145 199 Q134 229 144 257 L157 270 L161 264 Q144 233 155 207Z',soft(B,.45))+f('M221 197 Q236 224 229 251 L216 270 L209 266 Q226 235 213 208Z',deep(B,.19))+f('M205 209 Q218 240 204 265 L194 272 L191 265 Q207 242 198 217Z',soft(B,.36))+p('M118 187 L128 182 Q124 206 125 230 L119 248 L115 229Z',A,ink,1.15)+p('M237 184 L245 189 L248 222 L241 238 L239 214Z',A,ink,1.15)+line('M124 188 L120 229 M241 190 L244 220',C,1.65);
 body+=f('M117 191 Q111 215 112 239 L122 223 L128 194Z',soft(B,.42))+f('M86 218 L94 226 L79 273 L75 271Z',soft(B,.35))+f('M250 192 L259 201 L275 231 L265 229Z',soft(B,.38))+f('M266 254 L279 283 L278 299 L269 287Z',soft(B,.38))+line('M94 210 L106 203 L101 222 M91 257 L80 270 M88 279 L100 283 M259 233 L268 246 M269 276 L280 284 M278 307 L286 298',deep(B,.35),1.4);
 body+=p('M68 290 Q58 284 53 271 L53 244 Q46 232 49 222 Q43 214 50 206 L56 199 Q61 194 65 200 L72 211 L76 198 Q79 191 85 196 Q90 201 85 214 Q91 223 94 239 Q97 252 91 276 L94 293Z',skin)+f('M53 239 Q65 248 71 267 L74 283 L91 276 L94 293 L68 290 L53 271Z',ss)+p('M75 212 Q73 206 75 195 L75 177 Q76 169 81 170 Q86 170 86 178 L85 205 Q83 213 80 214Z',characterIntensity('#C48B4E',s.intensity),deep(C,.38),1.2)+line('M79 178 L79 195',characterIntensity('#EAC28D',s.intensity),1.4)+p('M55 214 Q61 203 69 207 L78 217 Q82 223 77 226 Q73 229 69 222 L65 218 L59 228',skin,ink,1.3)+line('M54 234 Q61 227 68 231 L76 239 M58 247 Q66 239 72 243 L78 250 M69 254 Q76 251 80 256',ss,1.6)+f('M78 231 Q87 239 87 252 L80 267 L74 247Z',skinTone(mix('#EAC09E','#FFF0D6',.16)))+p('M48 277 L64 270 L78 287 L95 278 L103 296 L94 309 L76 304 L66 316 L49 306Z',B)+line('M57 282 L64 301 M80 289 L85 303',sh(B));
 body+=f('M55 286 L62 281 L69 298 L65 307Z M82 290 L94 284 L96 297 L89 301Z',soft(B,.35))+line('M51 300 Q57 306 65 308 M72 304 Q77 311 83 303 M89 305 L96 301',deep(B,.30),1.1);
 body+=p('M148 280 Q180 291 212 280 L227 325 L262 401 L286 456 Q239 479 180 476 Q119 480 70 453 L103 397 L137 325Z',A)+f('M148 320 L126 425 L111 452 L150 468 L185 331Z',sh(A))+f('M212 322 L234 414 L259 456 L233 464 L198 335Z',hi(A))+p('M78 450 Q176 484 278 450 L289 473 L277 489 L260 480 L247 493 L224 484 L207 495 L183 486 L160 495 L143 485 L119 492 L104 481 L86 486 L66 474Z',B)+line('M79 450 Q176 484 278 450',C,5);
 body+=f('M131 377 L145 372 L130 434 L120 443Z M194 370 L207 364 L231 432 L215 446Z',deep(A,.28))+line('M113 415 Q101 437 95 449 M158 383 L153 451 M195 407 L198 460 M233 414 L252 450',deep(A,.38),1.25)+line('M86 461 L82 475 M108 468 L104 482 M132 472 L128 487 M156 476 L157 489 M181 478 L183 488 M206 475 L207 488 M231 469 L232 480 M255 463 L260 478',deep(B,.32),1.35);
 body+=p('M132 273 Q155 282 180 275 Q205 282 228 273 L224 315 L239 347 L181 363 L124 347 L137 312Z',A)+f('M136 283 L154 290 L150 343 L128 347 L137 312Z',hi(A))+line('M132 275 Q155 286 180 276 Q205 286 228 275 M124 347 L181 363 L239 347 M180 278 L181 362',C,4);
 for(let y of [301,329])body+=line(`M176 ${y} Q158 ${y-15} 148 ${y-5} Q151 ${y+7} 176 ${y} Q159 ${y+14} 151 ${y+5} M185 ${y} Q203 ${y-15} 213 ${y-5} Q210 ${y+7} 185 ${y} Q202 ${y+14} 210 ${y+5}`,C,2.8);
 body+=line('M145 285 Q149 312 141 338 M218 286 Q213 318 225 339',deep(A,.42),1.7)+line('M182 282 L183 356',soft(C,.25),1.1);
 for(let y of [301,329]){for(let x of [151,210])body+=ell(x,y,2.2,2.2,soft(C,.28),deep(C,.3),.6);body+=ell(180,y,2.5,3.4,soft(C,.3),deep(C,.25),.7)+line(`M173 ${y} Q165 ${y-6} 161 ${y} M188 ${y} Q195 ${y+6} 201 ${y}`,C,1.1);}
 for(let k=0;k<10;k++)body+=line(`M${134+k*4.7} ${349+k*1.25} l1 -3`,soft(C,.32),.7);
 body+=p('M127 347 L180 363 L237 347 L253 371 L228 381 L207 378 L183 385 L158 379 L136 382 L109 370Z',B)+line('M125 351 L119 368 M147 358 L141 376 M207 358 L216 376 M232 352 L244 367',sh(B),2);
 body+=p('M161 143 L158 174 L180 192 L204 174 L201 144Z',skin)+f('M158 158 L180 169 L203 157 L204 174 L180 192 L158 174Z',ss)+p('M148 166 L180 181 L211 166 L212 191 L202 203 L211 214 L199 224 L205 237 L188 249 L177 242 L164 250 L155 234 L161 224 L148 211 L158 198 L149 190Z',B)+line('M150 180 L180 191 L210 180 M161 207 L174 214 L163 228 M200 207 L187 214 L198 228',sh(B),2)+p('M156 184 L180 194 L204 184 L202 190 L180 200 L158 190Z',D)+p('M176 199 L165 238 L169 241 L183 202 L190 242 L195 240 L185 198Z',D)+ell(181,196,12,15,C,ink)+ell(181,196,8,11,D,ink)+ell(178,191,2,4,hi(D));
 body+=f('M156 206 L164 211 L160 222 L170 227 L164 239 L176 243 L170 234 L174 223 L168 216Z',deep(B,.25))+line('M156 193 L164 197 M198 193 L204 198 M173 231 L177 237 M195 216 L200 222',deep(B,.35),1.15)+ell(181,196,5.3,8,D)+ell(178,191,2.1,3.2,soft(D,.45))+ell(184,201,1.8,2.4,soft(D,.23));
 body+=face(skin,ss,hs,'#9C2635');
 body+=p('M124 89 Q117 39 151 27 Q194 10 222 38 Q246 58 237 97 Q220 79 207 56 Q204 83 178 98 L181 65 Q161 91 132 110Z',hair)+f('M127 79 Q140 37 176 30 L151 65 L133 95Z',hairHighlight)+line('M134 64 Q159 29 198 35 Q220 40 232 65',A,7)+line('M134 69 Q159 34 198 40 Q220 45 232 70',B,2.8)+line('M164 52 Q151 82 140 94 M191 49 Q193 72 180 88 M217 57 L231 83',hs,1.7);
 body+=line('M128 75 Q137 46 159 35 M145 78 Q155 61 161 47 M171 55 Q168 76 157 94 M204 43 Q222 64 232 86',hairHighlight,1.7)+f('M181 37 Q194 33 205 42 L211 55 L201 48Z',hairHighlight)+line('M137 66 Q159 43 181 40 M190 40 Q216 45 228 62',deep(C,.1),.9);
 body+=p('M127 94 Q132 150 154 184 Q165 214 150 252 Q128 238 138 215 Q141 190 122 163 Q105 130 117 96Z',hair)+f('M126 119 Q127 161 146 191 Q153 213 145 234 L150 252 Q165 218 154 184 Q134 148 127 94Z',hs)+p('M230 90 Q246 132 224 172 Q212 190 218 227 Q194 213 204 182 Q228 141 221 110Z',hair)+line('M126 138 Q131 172 145 188 M232 115 Q232 149 215 181',hairHighlight,3);
 body+=f('M120 108 Q122 144 136 164 L144 177 Q128 166 122 153Z',hairHighlight)+line('M120 106 Q123 148 141 174 M137 182 Q153 210 145 235 M231 101 Q239 130 225 158 M220 165 Q207 185 211 207',hairShadow('#A4774E'),1.1)+line('M129 115 Q134 148 147 166 M226 118 Q232 139 219 155',hairHighlight,1.4);
 }else if(s.character==='Braided character'){
 const skin=skinTone('#936036'),ss=skinTone('#623F29'),hair=hairBase;
 body+=p('M117 96 Q108 41 149 23 Q194 4 226 36 Q247 62 244 110 L267 238 L94 238Z',hair);
 body+=p('M137 173 Q104 173 89 202 L56 278 Q48 302 73 321 L111 307 L137 264 L217 267 L250 310 L286 293 L263 207 Q250 181 220 173Z',C)+f('M91 205 L83 273 L66 290 L73 310 L103 302 L125 253Z',sh(C))+f('M259 207 L250 265 L278 289 L286 293Z',sh(C))+line('M68 271 Q91 278 105 293 M245 270 Q263 267 278 281',sh(C),3);
 body+=f('M104 188 L95 208 L92 245 L102 229 L113 198Z',soft(C,.35))+f('M65 279 Q83 281 101 298 L95 302 L77 294Z',soft(C,.38))+f('M242 187 L253 202 L268 230 L255 219Z',soft(C,.34))+line('M100 230 Q91 249 90 260 M67 267 Q82 265 101 281 M70 296 L83 303 M256 245 Q263 259 273 264 M252 280 Q270 277 282 286',deep(C,.30),1.5);
 body+=p('M134 170 L151 165 L180 194 L209 165 L225 173 L234 263 L256 300 L216 322 L106 310 L125 267Z',A)+f('M126 252 L166 267 L231 250 L234 263 L256 300 L216 322 L106 310 L125 267Z',sh(A))+line('M137 176 L180 203 L223 176 M123 276 Q176 290 235 270',D,3)+line('M177 281 Q158 273 164 290 Q173 297 181 282 Q191 268 198 281 Q192 290 181 282 L187 303',D,2.4);
 body+=f('M142 185 L155 195 L146 225 L140 245 L129 254Z',soft(A,.18))+f('M152 238 Q177 248 207 231 L228 220 L225 237 Q193 262 161 258Z',deep(A,.25))+line('M137 227 Q155 235 165 231 M151 260 Q184 273 218 251 M128 282 L154 293 M203 286 L227 278',deep(A,.40),1.3)+line('M141 181 L134 212 M220 181 L229 223',soft(D,.13),2.1);
 // Seated skirt silhouette and separate legs.
 body+=p('M125 300 Q177 285 212 315 Q241 271 269 278 Q304 286 310 327 L331 407 L304 430 L226 423 L182 449 L77 438 Q44 429 52 401 L75 347Z',B)+f('M126 315 Q99 355 88 414 L64 425 L52 401 L75 347Z',sh(B))+f('M214 316 Q250 291 273 293 L241 384 L208 415 L181 420Z',hi(B))+line('M120 324 L101 385 M260 306 Q239 358 227 387',sh(B),3);
 body+=f('M83 349 L99 333 L85 374 L70 404 L62 410Z',soft(B,.21))+f('M146 319 Q181 310 201 321 L187 338 L150 345Z',soft(B,.20))+f('M273 288 Q296 296 304 320 L293 316 L284 302Z',soft(B,.26))+line('M77 377 Q65 399 62 411 M105 344 L92 385 M151 326 Q173 333 187 344 M211 354 L203 390 M231 393 L221 416 M279 355 L296 400',deep(B,.40),1.7);
 body+=p('M87 388 Q122 370 167 391 L208 416 L187 438 L120 431 L83 422Z',C)+p('M251 310 Q281 287 302 311 L308 334 L279 350 L248 337Z',C)+f('M96 392 L115 424 L84 422Z',sh(C));
 body+=p('M268 326 Q292 310 307 335 L320 399 Q328 427 349 446 Q359 455 351 465 L337 469 L311 455 L293 441 L286 414 L258 359 Q250 338 268 326Z',skin)+f('M258 352 L284 410 L291 438 L311 455 L337 469 L345 464 L318 441 L307 412 L285 350Z',ss)+line('M335 453 L349 461 M331 458 L342 465',ss);
 body+=f('M268 335 L281 325 L294 342 L289 355 L279 353Z',skinTone(mix('#936036','#FFF0D6',.12)))+line('M283 365 Q294 395 300 421 M310 437 L324 446',skinTone('#795033'),1.2);
 body+=p('M104 405 Q127 391 154 403 L200 429 L251 443 Q267 446 276 465 Q280 477 269 482 L255 481 L241 470 L180 456 L123 444 Q99 432 104 405Z',skin)+f('M106 421 Q131 434 181 446 L249 465 L269 482 L255 481 L241 470 L180 456 L123 444Z',ss)+line('M258 468 L269 476 M251 469 L260 479',ss);
 body+=f('M118 409 Q137 402 157 412 L190 430 L177 434 L144 422Z',skinTone(mix('#936036','#FFF0D6',.10)))+line('M118 425 Q139 433 154 435 M244 452 Q254 458 256 466',skinTone('#795033'),1.05);
 body+=p('M74 292 Q101 280 117 302 L166 333 Q184 339 195 357 L191 369 L181 372 L168 357 L123 343 L91 326 Q73 318 74 292Z',skin)+f('M80 316 L123 337 L168 351 L181 372 L168 357 L123 343 L91 326Z',ss)+p('M259 289 Q281 290 284 311 L270 354 L251 380 L235 394 L221 391 L218 381 L233 365 L242 331Z',skin)+f('M275 302 L270 354 L251 380 L235 394 L229 391 L249 364Z',ss)+line('M177 348 L190 362 M171 352 L183 366 M231 374 L222 386 M238 377 L229 390',ss,1.7);
 body+=p('M75 458 Q79 441 100 442 Q115 445 122 459 L138 478 Q135 491 105 493 Q77 490 69 479Z',D)+p('M121 459 Q132 444 150 450 L175 466 Q190 478 182 487 Q159 496 135 486 L119 477Z',D)+ell(101,456,15,8,sh(D),ink)+ell(144,461,15,8,sh(D),ink)+line('M82 471 L117 477 M135 473 L167 479',hi(D),3);
 body+=line('M80 465 Q93 471 117 469 M129 469 Q145 477 173 475 M72 479 Q95 488 133 481 M121 480 Q148 490 180 481',deep(D,.34),1.2)+line('M84 461 L115 465 M87 465 L111 460 M131 466 L155 471 M137 472 L155 465',soft(D,.38),1.5)+f('M78 474 L87 467 L103 473 L96 481Z M130 476 L140 471 L158 477 L150 483Z',soft(D,.22));
 body+=p('M162 145 L157 175 L180 197 L207 175 L201 145Z',skin)+f('M157 163 L180 173 L205 161 L207 175 L180 197Z',ss)+line('M151 172 L180 199 L210 172',C,5)+face(skin,ss,hair,'#879348');
 body+=p('M124 91 Q117 46 146 32 Q183 12 214 36 Q235 48 239 89 L217 67 L200 48 Q175 77 132 95Z',hair)+line('M131 76 Q167 58 190 34 M143 81 Q177 66 202 44',hairHighlight,2.2)+p('M112 78 Q100 62 112 43 L128 35 L136 20 L153 25 L167 13 L182 19 L199 15 L212 27 L230 29 L232 45 L244 53 L247 70 L238 83 L228 61 Q207 36 180 34 Q140 34 125 75Z',C)+line('M111 60 Q125 33 154 28 Q188 15 225 45 L239 69',hi(C),4);
 body+=line('M115 50 Q119 45 124 47 Q128 49 130 42 M139 29 Q142 34 147 32 Q151 29 153 26 M170 20 Q174 27 179 25 Q184 23 185 20 M202 22 Q204 30 211 31 M229 36 Q224 44 232 48 M242 56 Q235 61 240 68',deep(C,.36),1.6)+line('M131 71 Q149 53 168 46 M155 76 Q175 61 189 53 M203 42 Q218 56 228 78',hairTone(mix(s.hairColor,'#F2D5AF',.12)),1.6);
 body+=braid('M129 86 Q119 136 132 175 L125 252 Q119 271 106 258 Q103 230 110 185 L111 117Z',120,117,1,hair)+braid('M220 75 Q241 107 239 151 L248 239 Q245 265 230 254 L217 181 L219 119Z',231,115,1,hair);
 }else{
 const skin=skinTone('#E1A17E'),ss=skinTone('#A86957'),hair=hairBase,hs=hairShadow('#563922');
 body+=p('M116 112 Q102 66 145 45 Q191 23 225 54 Q253 82 242 139 L267 222 L101 222Z',hair);
 body+=p('M122 185 L89 197 L48 230 L67 290 L54 455 L306 455 L293 290 L312 229 L263 197 L228 185Z',D)+f('M57 260 L86 278 L81 372 L68 451 L54 455 L67 290Z',sh(D))+f('M283 279 L302 261 L293 290 L306 455 L282 455Z',sh(D))+line('M61 330 L83 342 M57 380 L79 391 M283 342 L298 333 M282 392 L301 381',hi(D),3);
 body+=f('M66 299 L81 307 L79 326 L65 322Z M62 350 L77 356 L73 377 L59 372Z M282 303 L294 296 L293 324 L283 329Z M282 355 L299 347 L301 370 L284 380Z',soft(D,.31))+line('M64 315 L81 323 M61 365 L76 374 M283 321 L295 315 M283 370 L299 364 M62 414 L76 422 M283 418 L302 409',deep(D,.43),1.5);
 body+=p('M50 231 L89 197 L132 189 L161 254 L181 455 L96 455 L89 300 L69 294Z',A)+f('M73 238 L99 256 L104 307 L93 336 L89 300 L69 294Z',sh(A))+f('M129 273 L161 254 L181 455 L145 455Z',sh(A));
 body+=f('M56 231 L85 211 L106 204 L84 235 L72 250Z',soft(A,.23))+f('M99 284 L114 275 L129 295 L121 314Z M105 356 L133 337 L132 358 L115 380Z',deep(A,.22))+line('M79 223 L90 244 M100 258 L113 279 M108 312 L132 329 M110 373 L123 405 M151 393 L166 437',deep(A,.40),1.6);
 body+=p('M228 185 L263 197 L311 230 L290 290 L270 302 L263 455 L181 455 L179 294Z',C)+f('M246 251 L270 302 L263 455 L239 455 L243 345 L216 317Z',sh(C))+line('M267 217 L280 242 L290 290 M199 345 L191 430',sh(C),2.5);
 body+=f('M248 197 L261 202 L292 226 L270 223 L258 212Z M193 286 L210 274 L237 260 L227 283 L209 300Z M206 352 L219 341 L212 385 L199 413Z',soft(C,.40))+line('M252 217 L264 241 M235 271 L247 292 M200 309 L222 298 M216 386 L208 425 M246 412 L255 439',deep(C,.34),1.5);
 body+=p('M159 145 L157 176 L180 195 L206 176 L201 144Z',skin)+f('M157 160 L180 172 L203 160 L206 176 L180 195Z',ss)+p('M139 166 L180 182 L222 166 L239 185 L258 207 L238 238 L183 277 L132 242 L101 207 L122 183Z',B)+f('M122 183 L180 199 L239 185 L229 213 L183 235 L131 212Z',sh(B))+f('M133 239 L182 255 L225 230 L183 277Z',hi(B))+line('M122 202 Q172 230 224 205 M145 240 L180 253 L212 239',sh(B),2);
 body+=f('M124 187 Q154 200 180 199 L170 211 L144 208Z M185 230 L222 215 L229 223 L211 241 L190 248Z',soft(B,.22))+line('M130 195 Q148 211 161 215 M176 219 Q188 223 209 212 M146 228 L167 244 M185 253 L194 245',deep(B,.40),1.5);
 body+=p('M87 326 Q177 308 274 329 L273 349 Q182 328 90 350Z',characterIntensity('#77533D',s.intensity))+p('M95 390 L257 359 L265 380 L99 412Z',characterIntensity('#77533D',s.intensity))+ell(181,338,14,15,D,ink,2)+ell(181,338,8,9,characterIntensity('#77533D',s.intensity),ink)+p('M181 351 L194 347 L206 454 L190 454Z',characterIntensity('#77533D',s.intensity))+ell(241,397,12,12,D,ink,2)+line('M99 335 Q184 318 265 339 M108 399 L251 371',characterIntensity('#AD8761',s.intensity),2);
 for(let x=105;x<260;x+=13){let y=335-10*Math.sin((x-90)/183*Math.PI);body+=line(`M${x} ${y} l4 0`,characterIntensity('#C59C74',s.intensity),.85);}
 for(let x=112;x<247;x+=16)body+=ell(x,397-(x-112)*.19,1.2,1.2,characterIntensity('#C59C74',s.intensity));
 body+=line('M171 335 Q176 324 184 326 M235 390 Q244 386 249 394',hi(D),1.5)+line('M189 363 L199 445',characterIntensity('#AD8761',s.intensity),1.3);
 body+=face(skin,ss,hs,'#906333');
 body+=p('M125 94 Q125 49 161 44 Q215 32 235 86 L219 100 L204 71 L197 92 L183 74 L171 92 L159 76 L136 99Z',hair)+line('M142 65 L150 85 M175 58 L182 77 M210 60 L223 85',hs,2.5);
 body+=braid('M126 104 Q115 149 124 175 L100 252 Q94 271 104 289 L119 276 L140 204 L144 145Z',125,130,1,hair)+braid('M233 100 Q251 146 242 180 L262 242 L254 288 L239 277 L223 205 L217 142Z',237,133,1,hair);
 body+=p('M110 238 L120 244 L116 254 L103 249Z',C,ink,1.1)+p('M109 250 Q93 245 90 257 L103 262 L111 253 L118 265 L125 259 Q123 249 109 250Z',C,ink,1.1)+line('M109 254 L99 277 M113 254 L119 274',C,3)+p('M246 242 L256 240 L259 250 L250 253Z',A,ink,1)+p('M251 252 L245 274 L253 280 L260 252 L267 274 L273 270 L259 248Z',A,ink,1);
 body+=g('translate(0 -25)',p('M112 85 Q111 35 151 17 Q198 -1 230 36 L250 69 L269 66 Q296 68 305 79 Q288 101 244 113 L111 122 Q70 127 54 115 Q64 103 112 85Z',D)+f('M120 80 Q129 35 161 24 L177 75Z',hi(D))+f('M185 18 Q223 29 247 70 L194 77Z',sh(D))+p('M55 115 Q110 86 177 74 Q249 63 305 79 Q280 105 242 113 L112 122 Q73 128 55 115Z',D)+line('M61 113 Q169 77 294 80',hi(D),4)+line('M177 74 L165 22 M118 83 L248 70',hi(D),2));
 body+=g('translate(0 -25)',f('M125 68 L138 43 L157 31 L162 45 L153 56 L140 58 L135 68Z',soft(D,.38))+f('M188 28 L205 38 L225 55 L213 57 L198 48Z',soft(D,.28))+line('M127 79 Q144 72 171 69 M191 66 Q220 59 239 64',deep(D,.28),1.3)+line('M67 116 Q168 91 291 82',deep(D,.42),1.5)+line('M121 86 Q171 70 244 70',soft(D,.40),1.3));
 body+=p('M123 88 Q124 170 151 194 L181 204 L178 212 Q131 206 116 167 L111 95Z',C)+p('M238 85 Q237 170 211 194 L181 204 L184 212 Q231 206 245 164 L250 89Z',C)+p('M181 203 Q166 197 158 215 L167 223 L181 208 Q195 230 203 218 Q199 204 181 203Z',C)+line('M181 207 L175 227 M184 208 L193 229',sh(C),2);
 body+=line('M119 108 Q119 165 143 191 M242 108 Q240 167 217 191',deep(C,.29),1.4)+line('M124 106 Q125 151 137 175 M235 109 Q233 151 223 174',soft(C,.44),2.2)+line('M165 214 L170 211 M194 213 L198 218',deep(C,.25),1.1);
 }
 const view=s.character==='Armored adventurer'?'28 -25 305 485':'20 0 340 500';
 const [vx,vy,vw,vh]=view.split(' ').map(Number);
 return svg(`<rect x="${vx}" y="${vy}" width="${vw}" height="${vh}" fill="${s.bg}"/>${body}`,view);
}
function paintCharacter(stage,s){stage.innerHTML=characterVector(s);if(s.gray)stage.querySelector('svg').style.filter='grayscale(1)';}


const atmos={
 Daylight:{bg:'#D3DEE3',key:'#F8E8C8',fill:'#A5BCE0',az:-28,el:42,power:95,ambient:30,secondOn:true,az2:58,el2:18,power2:52,key2:'#A7C9F3',thirdOn:true,az3:-160,el3:-12,power3:18,key3:'#FFF1D4',spread:18},
 Overcast:{bg:'#B6C2CA',key:'#DAE4EF',fill:'#B0B8C9',az:-18,el:48,power:68,ambient:52,secondOn:true,az2:38,el2:30,power2:38,key2:'#C8D3E2',thirdOn:true,az3:-165,el3:-18,power3:14,key3:'#E5D3BE',spread:42},
 Sunset:{bg:'#A77D88',key:'#FFAB64',fill:'#7884B4',az:52,el:16,power:132,ambient:18,secondOn:true,az2:-68,el2:12,power2:82,key2:'#6B88D8',thirdOn:true,az3:2,el3:-10,power3:28,key3:'#FF5E4A',spread:10},
 Moonlight:{bg:'#25354D',key:'#9DBCE4',fill:'#4A5377',az:-46,el:36,power:96,ambient:14,secondOn:true,az2:70,el2:8,power2:42,key2:'#6E86B8',thirdOn:true,az3:160,el3:-14,power3:12,key3:'#B9A8E8',spread:8},
 'Indoor warm':{bg:'#6D5647',key:'#FFD19A',fill:'#9A8278',az:36,el:28,power:118,ambient:22,secondOn:true,az2:-62,el2:16,power2:44,key2:'#9EB7D8',thirdOn:true,az3:148,el3:-8,power3:18,key3:'#F58A54',spread:16},
 'Forest shade':{bg:'#536C5D',key:'#D5E3AE',fill:'#8EA98D',az:20,el:44,power:88,ambient:28,secondOn:true,az2:-55,el2:22,power2:64,key2:'#8FC0E8',thirdOn:true,az3:132,el3:-16,power3:22,key3:'#7E9F54',spread:24}
};
const atmosphereBase={az:-35,el:38,power:75,ambient:55,mainOn:true,secondOn:false,az2:70,el2:18,power2:85,key2:'#408BE5',thirdOn:false,az3:150,el3:25,power3:45,key3:'#FF7864',spread:0};
Object.assign(atmos,{
 'Blue & gold split':{bg:'#554C56',key:'#FFD260',fill:'#9C3F45',az:72,el:20,power:155,ambient:20,secondOn:true,az2:-72,el2:13,power2:105,key2:'#309BFA',thirdOn:true,az3:0,el3:-18,power3:23,key3:'#FF3C32'},
 'Neon magenta / cyan':{bg:'#302840',key:'#FF4C9D',fill:'#463453',az:64,el:30,power:135,ambient:15,secondOn:true,az2:-65,el2:8,power2:115,key2:'#22D9F1',thirdOn:false},
 'Warm rim / cool key':{bg:'#343E50',key:'#A9D7FF',fill:'#7D8CB4',az:-40,el:35,power:110,ambient:20,secondOn:true,az2:135,el2:18,power2:170,key2:'#FF9F42',thirdOn:false},
 'Single hard light':{bg:'#34343B',key:'#FFFFFF',fill:'#FFFFFF',az:65,el:25,power:120,ambient:8},
 'Soft studio':{bg:'#8B8584',key:'#FFE7D4',fill:'#C2D5E8',az:-30,el:40,power:85,ambient:35,secondOn:true,az2:45,el2:20,power2:40,key2:'#C8DEFF',spread:35}
});
const atmosphereDefault='Blue & gold split';
const atmosphereSettings=name=>({...atmosphereBase,...atmos[name]});
const atmosphereOptions=s=>({...s,coloredClay:true,power:s.mainOn?s.power/100*1.35:0,power2:s.secondOn?s.power2/100*1.35:0,power3:s.thirdOn?s.power3/100*1.35:0,ambient:s.ambient/100*.85,spread:s.spread/100*.65});
const atmosLamps=[{id:'1',name:'Main',on:'mainOn',az:'az',el:'el',color:'key',power:'power'},{id:'2',name:'Second',on:'secondOn',az:'az2',el:'el2',color:'key2',power:'power2'},{id:'3',name:'Accent',on:'thirdOn',az:'az3',el:'el3',color:'key3',power:'power3'}];
function atmospherePanel(){return `<section class="cl-atmos-map"><div class="cl-atmos-top"><h3>Light direction</h3><span>Drag a light to move it</span></div><div class="cl-atmos-pad" role="group" aria-label="Drag lights: horizontal angle and elevation"><svg viewBox="0 0 320 138" aria-hidden="true"><rect x="18" y="12" width="284" height="108" rx="4" fill="#272B32" stroke="#727986"/><path d="M18 39H302 M18 66H302 M18 93H302 M89 12V120 M160 12V120 M231 12V120" stroke="#68717D" stroke-opacity=".65" stroke-dasharray="3 4"/><path d="M160 12V120 M18 66H302" stroke="#A2A8B2" stroke-opacity=".65"/><text x="160" y="9" text-anchor="middle">Above</text><text x="160" y="136" text-anchor="middle">Below</text><text x="18" y="132" text-anchor="start">Back</text><text x="89" y="132" text-anchor="middle">Left</text><text x="231" y="132" text-anchor="middle">Right</text><text x="302" y="132" text-anchor="end">Back</text><text x="160" y="62" text-anchor="middle">Front</text></svg>${atmosLamps.map(l=>`<button type="button" class="cl-atmos-marker" data-lamp="${l.id}" aria-label="Move ${l.name} light" title="Drag ${l.name} light">${l.id}</button>`).join('')}</div><div class="cl-atmos-key">${atmosLamps.map(l=>`<span data-lamp-key="${l.id}"><i></i>${l.id} ${l.name}</span>`).join('')}</div><p class="cl-atmos-note">Angles are relative to the viewer. Drag the head separately to inspect different planes.</p></section>`}
function updateAtmosphereMap(panel,s){for(const l of atmosLamps){const b=panel.querySelector(`[data-lamp="${l.id}"]`),k=panel.querySelector(`[data-lamp-key="${l.id}"]`);b.style.left=((18+(s[l.az]+180)/360*284)/320*100)+'%';b.style.top=((12+(90-s[l.el])/180*108)/138*100)+'%';b.style.background=s[l.color];b.style.color=rgb(gray(s[l.color]))[0]>135?'#171B20':'#fff';b.classList.toggle('cl-atmos-off',!s[l.on]);b.setAttribute('aria-label',`${l.name} light, ${s[l.az]}° horizontal, ${s[l.el]}° elevation${s[l.on]?'':' (off)'}`);k.querySelector('i').style.background=s[l.color];k.style.opacity=s[l.on]?1:.45;}}
function atmosphereSwatches(s,p){const o=atmosphereOptions(s),base=rgb(s.clay?'#C4C2BA':p.base).map(lin),amb=rgb(s.fill).map(lin),ls=atmosLamps.map(l=>({dir:lightDirection(s[l.az],s[l.el]),c:rgb(s[l.color]).map(lin),p:s[l.on]?s[l.power]/100*1.35:0}));const sample=n=>hex(base.map((b,i)=>srgb(clamp(b*(amb[i]*o.ambient+ls.reduce((sum,l)=>sum+l.c[i]*l.p*lightDot(...n,l.dir,o.spread),0))))));return sw(['Left-facing','Front-facing','Right-facing','Upward-facing','Downward-facing','Ambient only'],[[-.94,0,.342],[0,0,1],[.94,0,.342],[0,1,0],[0,-1,0]].map(sample).concat(hex(base.map((b,i)=>srgb(clamp(b*amb[i]*o.ambient))))),s.gray)}

function lit(p,key,fill,power,ambient){return {...p,base:mix(p.base,key,power*.2),light:mix(p.light,key,power*.5),shadow:mix(mix(p.shadow,'#27212D',(1-ambient)*.38),fill,ambient*.42),cool:mix(p.cool,fill,ambient*.5),warm:mix(p.warm,key,power*.1)}}
// Artist-directed color contrast: independent hue, chroma and relative luminance.
// Seven independently editable color regions. Custom presets use the approved refined v3 design.
const contrastPresets={
 "Vast-dream": [
  "#FE5897",
  "#FF7397",
  "#FE86B5",
  "#514656",
  "#604CC0",
  "#B051AD",
  "#FF859D"
 ],
 "Fish bowl": [
  "#F8174F",
  "#EF6984",
  "#FFB446",
  "#25292A",
  "#274658",
  "#85343B",
  "#FB7F7D"
 ],
 "Coral-eve": [
  "#E66687",
  "#F0A8B4",
  "#FEC96B",
  "#33626A",
  "#BB4CC2",
  "#CC51AB",
  "#F2A8A7"
 ],
 "Claw-machine": [
  "#54AFA6",
  "#65EB7C",
  "#D2FE57",
  "#862761",
  "#C35293",
  "#B76299",
  "#B8F249"
 ],
 "Alarm": [
  "#F12524",
  "#FA2A2A",
  "#F94F4F",
  "#662624",
  "#903032",
  "#AE0606",
  "#FC2C2A"
 ],
 "Beach-umbrella": [
  "#D06368",
  "#45DEDC",
  "#8DF6FA",
  "#66587C",
  "#1E8594",
  "#617982",
  "#4FE8E6"
 ],
 "Not-quite": [
  "#FF6EB1",
  "#E2B0BB",
  "#DAFCFD",
  "#EB0291",
  "#FF1AA1",
  "#FF36A4",
  "#CFD3C5"
 ],
 "City-morning": [
  "#D14522",
  "#CC7854",
  "#C6B1AC",
  "#593630",
  "#D72907",
  "#D6442A",
  "#CA805D"
 ],
 "Tape": [
  "#DB80E0",
  "#CCA1CF",
  "#BEB9C0",
  "#835CD3",
  "#A576BE",
  "#B37CB6",
  "#C8B1CE"
 ],
 "Neon-moon": [
  "#DCA7C3",
  "#EDB8A6",
  "#FEC68B",
  "#632ED6",
  "#A38674",
  "#FB8967",
  "#F4C2AB"
 ],
 "Slim-Jim": [
  "#A8E971",
  "#ABF0B1",
  "#B0F7EF",
  "#39B652",
  "#A6E654",
  "#C4E599",
  "#A9F1B1"
 ],
 "Left sock": [
  "#049CDD",
  "#EF85E7",
  "#D3E09B",
  "#035747",
  "#016362",
  "#037D95",
  "#F0A9E1"
 ],
 "Boring": [
  "#FA91EF",
  "#DFC7B3",
  "#C3FF79",
  "#C2668F",
  "#FE6FA3",
  "#FF7EDA",
  "#D3E592"
 ],
 "Gamer": [
  "#6C9CE2",
  "#94C7A9",
  "#C3F68F",
  "#000000",
  "#21AE84",
  "#2FB29D",
  "#B1EB74"
 ],
 "Moldy-peach": [
  "#FF4687",
  "#FF806F",
  "#FFB680",
  "#8A000E",
  "#DC0D46",
  "#F12B6C",
  "#FC8F66"
 ],
 "Push-pop": [
  "#D2662D",
  "#EBD5C6",
  "#FF5657",
  "#0B235E",
  "#0D3B70",
  "#1D5376",
  "#EDCCBE"
 ],
 "Boogie": [
  "#375E49",
  "#67942A",
  "#C4D87C",
  "#35032D",
  "#5B2F4C",
  "#5C3A53",
  "#87AD2C"
 ],
 "Scary-mermaid": [
  "#3948D8",
  "#873F9C",
  "#EE4A49",
  "#151B7A",
  "#1E2DA6",
  "#3948D8",
  "#D53359"
 ],
 "Right-sock": [
  "#493674",
  "#DF1414",
  "#E7F366",
  "#372219",
  "#44312A",
  "#134393",
  "#EF2016"
 ],
 "Rocket": [
  "#9D5981",
  "#EF724B",
  "#E0AD85",
  "#12257A",
  "#1E3ABD",
  "#3749CB",
  "#F19C70"
 ],
 "Ocean / lavender": [
  "#33AFAF",
  "#C0EFFF",
  "#E0F7FF",
  "#A1A2C2",
  "#87A5BD",
  "#F58CC9",
  "#FAC0E1"
 ],
 "Coral / teal": [
  "#F75268",
  "#FFD3AB",
  "#FFE9D5",
  "#268D91",
  "#587F87",
  "#A8EFDD",
  "#CFF6EC"
 ],
 "Amber / blue": [
  "#F28D32",
  "#FFE8A4",
  "#FFF4D2",
  "#325CA7",
  "#60688B",
  "#5AD8F0",
  "#A4EAF7"
 ],
 "Candy pink": [
  "#F543A5",
  "#FAD1E7",
  "#FCE8F3",
  "#8D5CB9",
  "#A656B4",
  "#42CBED",
  "#97E2F5"
 ],
 "Lime / violet": [
  "#A5C93C",
  "#E2FFA1",
  "#F0FFD0",
  "#735093",
  "#7F6D7E",
  "#F5A1D7",
  "#FACBE9"
 ],
 "Red / slate": [
  "#F22B35",
  "#FFAF86",
  "#FFD7C2",
  "#776F87",
  "#955F73",
  "#ADEA7B",
  "#D2F3B6"
 ],
 "Muted jade": [
  "#6CA49A",
  "#C3D7A8",
  "#E1EBD4",
  "#5369A3",
  "#5977A1",
  "#D2A6AE",
  "#E6CED2"
 ],
 "Golden porcelain": [
  "#D6AF64",
  "#FFF1CD",
  "#FFF8E6",
  "#9C927E",
  "#AA9978",
  "#B6D1D1",
  "#D7E6E6"
 ]
};
const contrastKeys=["base", "highlight", "extraHighlight", "shade", "formShadow", "bounceLight2", "bounceHighlight"];
const contrastLabels=["Main plane", "Highlight", "Extra highlight", "Shadow", "Bounce light / Form shadow", "Bounce light #2", "Bounce highlight"];
const contrastDefault='Left sock';
const contrastNeutral={contrast:100,mid:50,chroma:100,variation:100,edge:100,glint:100,mode:'Expressive palette'};
const luma=c=>{let [r,g,b]=rgb(c).map(lin);return .2126*r+.7152*g+.0722*b};
const displayValue=c=>srgb(luma(c))/2.55;
function contrastColor(h,s,v){if(v<=0)return '#000000';if(v>=100)return '#FFFFFF';let target=lin(v*2.55),lo=0,hi=100;for(let j=0;j<20;j++){let m=(lo+hi)/2;if(luma(hsl(h,s,m))<target)lo=m;else hi=m}return hsl(h,s,(lo+hi)/2)}
const orbPaths=["M177 53 Q200 94 186 133 Q166 183 110 190 L82 175 L113 166 Q156 140 164 100Z", "M169 116 L179 133 Q176 145 153 161 L147 153 Q161 138 169 116Z", "M146 155 L152 148 L159 156 L150 164Z", "M23 68 Q48 18 99 19 Q145 20 155 61 Q172 108 141 132 Q111 160 75 150 Q35 149 22 115 Q15 92 23 68Z", "M47 66 Q58 43 85 40 Q113 37 122 63 Q135 92 112 107 Q96 117 68 114 Q42 108 42 87Z", "M69 61 Q76 53 84 57 Q91 64 83 71 Q73 77 68 69Z"];
function contrastOrb(cs,id){const order=[4,5,6,0,1,2];return `<defs><clipPath id="${id}"><circle cx="100" cy="100" r="91"/></clipPath></defs><g clip-path="url(#${id})"><circle cx="100" cy="100" r="91" fill="${cs[3]}"/>${orbPaths.map((p,i)=>`<path d="${p}" fill="${cs[order[i]]}"/>`).join('')}</g>`}
function miniContrastOrb(cs,i){return `<svg class="cl-mini-orb" viewBox="0 0 200 200" aria-hidden="true">${contrastOrb(cs,'cl-preset-orb-'+i)}</svg>`}
function contrastStudy(s){
 const source=contrastKeys.map(k=>s[k]),baseH=toHsl(source[0])[0];
 const value=source.map(displayValue),center=value.reduce((a,b)=>a+b,0)/value.length;
 const values=value.map(v=>clamp(center+(v-center)*s.contrast/100+(s.mid-50),0,100));
 const hueMix=(a,b,t)=>(a+(((b-a+540)%360)-180)*t+360)%360;
 const colors=source.map((c,i)=>{let [h,sat]=toHsl(c);const hNeutral=s.mode==='Expressive palette'&&s.variation===100;const hue=hNeutral?h:s.mode==='Same hue'?baseH:hueMix(baseH,h,s.variation/100);const saturation=sat*s.chroma/100;
  if(hNeutral&&s.chroma===100&&s.mid===50&&s.contrast===100)return c;
  if(s.chroma===100&&hNeutral&&Math.abs(values[i]-value[i])<1e-7)return c;
  return contrastColor(hue,saturation,values[i]);});
 // Strength controls blend toward the neighboring region, without altering the source palette.
 if(s.glint!==100){colors[2]=mix(colors[1],colors[2],s.glint/100);colors[6]=mix(colors[5],colors[6],s.glint/100)}
 if(s.edge!==100){colors[5]=mix(colors[4],colors[5],s.edge/100);colors[6]=mix(colors[4],colors[6],s.edge/100)}
 const mono=colors.map(gray),bg=s.bg,fg=luma(bg)>.37?'#35383B':'#F4F2EF';
 function shape(x,y,cs,id){let [b,h,e,d,f,r,g]=cs;return s.form==='Cube'?`<g transform="translate(${x} ${y})" stroke-linejoin="round"><path d="M-66 -37 L6 -63 68 -32 -4 -3Z" fill="${h}"/><path d="M-66 -37 -4 -3 -4 74 -66 38Z" fill="${b}"/><path d="M-4 -3 68 -32 68 43 -4 74Z" fill="${d}"/><path d="M10 27 L62 2 62 40 10 62Z" fill="${f}"/><path d="M43 18 L55 12 55 34 43 40Z" fill="${r}"/><path d="M45 33 L51 30 51 35 45 38Z" fill="${g}"/><path d="M-39 -36 -17 -44 -9 -40 -31 -31Z" fill="${e}"/></g>`:`<g transform="translate(${x-80} ${y-80}) scale(.8)">${contrastOrb(cs,id)}</g>`}
 const label=(x,y,t,size=12)=>`<text x="${x}" y="${y}" text-anchor="middle" fill="${fg}" font-size="${size}" font-family="system-ui,sans-serif">${t}</text>`;
 const spread=Math.round(Math.max(...colors.map(displayValue))-Math.min(...colors.map(displayValue)));
 let art=`<rect width="600" height="272" fill="${bg}"/>${label(100,27,'VALUE ONLY')}${label(300,27,s.gray?'COLOR STUDY (GRAY)':'COLOR STUDY')}${label(500,27,'GRAYSCALE CHECK')}${shape(100,119,mono,'cl-value-orb')}${shape(300,119,s.gray?mono:colors,'cl-color-orb')}${shape(500,119,mono,'cl-gray-orb')}${label(100,220,'No hue or chroma',11)}${label(300,220,'Artist-selected color',11)}${label(500,220,'Same rendered colors',11)}${label(300,250,'All regions: '+spread+' / 100 gray-level spread',12)}`;
 return {html:svg(art,'0 0 600 272'),colors:sw(contrastLabels,colors,s.gray)};
}

const names=['Muzzle & Beard Shadow Lab','Skin Color Zone Lab','Character Palette Lab','Color Harmony Wheel','Skin Lighting Simulator','Relative Color Temperature Simulator','Edge Control Simulator','Atmospheric Lighting Simulator','Subsurface Scattering Demonstration','Hue, Chroma & Value Contrast Lab'];
const descriptions=['Explore how reduced chroma and stubble change the lower face.','Compare the yellowish base, reddish cheeks and cooler zones across complexions.','Try different palettes on three detailed vector characters and the original study figure.','Build hue relationships and copy palettes for character design.','Move the main light and vary its color, strength and ambient fill.','See how an identical color changes appearance beside different colors.','Compare hard, soft and lost edges without changing the underlying form.','Place up to three independent colored lights around the head and study how they mix across facial planes.','Explore the warm transmitted-light effect in thin tissue such as ears.','Study painterly color variation with simplified spheres and cubes, separate from value contrast.'];
const group=['Skin & complexion','Skin & complexion','Color theory','Color theory','Lighting','Color theory','Painting technique','Lighting','Skin & complexion','Color theory'];
const lessons=[["Dark facial hair remains visible as short stubble and hair beneath the skin after shaving. Dense, dark hair can make the upper lip, chin and jaw look gray, olive or blue-gray; lighter or sparse hair usually creates a subtler effect.", "The muzzle can also look cool simply because it is less red or less chromatic than the cheeks. A muted brown often works better than literal blue on golden or deep skin.", "Keep the underlying complexion and facial values. Smooth, hairless skin does not need a beard-shaped gray zone."], ["<strong>Yellow / golden:</strong> Often the natural complexion or a less rosy forehead. Melanin and carotenoids contribute golden or yellow-brown tones; differences in skin thickness and visible blood coloration can make this warmth more apparent. The forehead is not always yellow.", "<strong>Red / pink:</strong> Hemoglobin in small blood vessels contributes warmth, particularly around the cheeks, nose, ears and lips. Flushing increases blood flow near the surface; its visibility varies with pigmentation.", "<strong>Blue / blue-gray:</strong> Dark stubble and hair shafts in follicles can mute the upper lip, chin and jaw. Reduced redness, low chroma and cool reflected light can also create coolness without literal blue pigment. Hairless skin needs no beard-shaped zone.", "<strong>Purple / violet-gray:</strong> Thin eyelid skin can reveal the influence of underlying vessels and the orbicularis oculi muscle. Eye-socket hollows and turning temple planes can add shadows; natural pigmentation also matters. These regions may instead be pink or brown.", "<strong>Painting tip:</strong> Zones vary with anatomy, complexion and lighting, not fixed bands. Control hue, value and chroma separately; a muted brown can look cool without being blue or darker."], ["A dominant hue establishes the overall character of a palette; supporting colors provide variety, and smaller accents attract attention. Unequal color proportions often create a clearer visual hierarchy.", "Value separates major shapes and materials, while chroma controls how vivid or subdued they feel. Muted shadows can make richer colors stand out. Enable Introduce cooler, muted shadows and choose the introduced shadow color to explore how a shared tint changes the costume. The tint blends with the local colors rather than replacing them, and follows the costume intensity slider. Ivory depends more on high value than high saturation.", "Surrounding colors change how a palette is perceived. Compare warm and cool backgrounds and repeat selected colors to unify the design. <strong>Reading the live wheel:</strong> The ring shows the actual costume hues and connects them in hue order, like the triangle and box studies. The inner dots show saturation and their fill shows the actual color. Gray samples have no meaningful hue. The guide is a separate geometric reference; apply it to the costume to compare schemes while keeping skin and hair unchanged. Near-neutral colors and different values help establish hierarchy; a perfect geometric shape is not required for a successful palette. <strong>Intensity study:</strong> 0% removes chroma, 100% retains the original palette, and up to 200% boosts saturation until the display color reaches its limit. The costume and skin/hair sliders can be adjusted independently or linked. Try muted clothes with vivid skin and hair, or vivid clothes with subdued skin and hair. The three illustrated examples preserve their original shading; individual costume regions can be recolored independently. Use Original or Reset study to restore the artwork. Grayscale reveals the value hierarchy. The recoloring masks are approximate and may leave small details unchanged."], ["<strong>Monochromatic:</strong> One hue with different values and chromas. Useful for a unified, restrained mood; use light and dark variations to separate skin, fabric and armor.", "<strong>Analogous:</strong> Neighboring hues, such as yellow, orange and red. Creates gentle transitions and a shared temperature. Useful for natural skin palettes, warm costumes and atmospheric lighting.", "<strong>Complementary:</strong> Two opposite hues, such as orange and blue. Creates strong color contrast. Use one as the dominant color and the other for accents, cool shadows or focal points.", "<strong>Split-complementary:</strong> One hue and the two neighbors of its opposite. Offers contrast with more variety than a complementary pair; useful for adding secondary costume colors without losing unity.", "<strong>Triadic:</strong> Three evenly spaced hues (120° apart). Can feel lively and balanced. Use one dominant hue, a supporting color and a smaller accent to prevent competition.", "<strong>Square:</strong> Four evenly spaced hues (90° apart), forming two complementary pairs. Useful for colorful character designs; mute some hues and reserve strong chroma for important details.", "<strong>Tetradic / rectangular:</strong> Two complementary pairs with unequal spacing. Creates a versatile warm–cool palette for complex costumes and environments. Group related colors and keep one pair dominant.", "<strong>Painting tip:</strong> Harmony is a starting point, not a rule. Vary hue, value, chroma and color proportions independently. This RGB/HSL wheel differs from traditional RYB and Munsell; HSL lightness is not perceptual value."], ["Skin color combines local complexion with illumination. Planes facing the main light generally receive more light; turning planes become halftones, and planes facing away receive less direct illumination.", "Ambient and reflected light influence shadows. Warm light can make shadows appear relatively cool, but shadows are not automatically blue. Surface highlights may reflect the light color more strongly than the skin color.", "Keep the light and shadow value groups distinct. Use subtle hue and chroma changes to describe form without losing the underlying complexion."], ["A color can appear warmer, cooler, brighter or duller depending on its surroundings. This is simultaneous contrast: the center samples can be identical even when they look different.", "A muted brown or gray beside warm orange skin may appear surprisingly cool. The same color beside blue may look warm.", "Judge a color within the whole painting, not just in isolation. Compare its hue, value and chroma separately before changing it."], ["Hard edges create clear boundaries and can emphasize a focal point, a sharp change of plane or a cast shadow. Soft edges suggest gradual transitions, rounded forms or diffuse illumination.", "Lost edges occur when adjacent values and colors become similar enough that the boundary nearly disappears.", "Vary edge sharpness deliberately. Preserve strong edges where they clarify form and soften less important transitions to guide attention."], ["The environment influences both the color of direct light and the light filling shadows. Warm sunset light may create golden highlights with relatively cool shadows; overcast skies often produce softer, quieter contrasts. Forest light can introduce muted green reflected color.", "Atmospheric color can suggest time of day, weather and mood even on a white background. Cool palettes may feel calm or distant; warm palettes may feel intimate or energetic, depending on context.", "Try the blue & gold split setup: warm and cool directional lights meet on the turning planes, while a weaker red accent colors the transition. In neutral clay mode, the local surface is nearly neutral but colored illumination remains visible; grayscale removes hue from the result. Drag each numbered light on the direction map, or use its angle and elevation sliders. Light spread approximates softer directional shading, not real cast-shadow penumbrae. The swatches estimate lighting on differently oriented planes; they are not sampled pixels. The renderer mixes light in linear RGB on the existing 3D mesh, without AI or ray-traced occlusion. Keep the skin identity recognizable beneath the lighting."], ["Subsurface scattering occurs when light enters skin, scatters within the tissue and emerges at another point. Pigments and blood absorb wavelengths differently; transmitted light through skin often looks red or orange.", "Thin areas such as ears, fingertips and nostril edges can glow when strongly backlit. Thicker tissue transmits less light. The effect depends on light direction, intensity, tissue thickness and complexion.", "This warmth differs from a surface highlight or red blush. Use it selectively, especially near thin backlit edges. The diagrams and color response are educational approximations, not optical measurements."]];
lessons.push([
"<strong>Value, hue and chroma are different:</strong> Value is how light or dark a color reads; hue is its color family; chroma is its intensity relative to a neutral gray. A vivid blue and a muted orange can be nearly the same value. The grayscale check removes the hue and chroma so you can inspect the actual light-dark structure. This lab uses relative luminance as a practical digital approximation, not a literal Munsell measurement.",
"<strong>Same-hue chroma contrast:</strong> The first cube reference shows that varying intensity within one hue creates richness without changing the color family. A muted teal beside a vivid teal can feel comparatively warmer or cooler depending on the surroundings, but saturation alone is not inherently warm or cool. Try Same hue, raise chroma, then reduce value contrast.",
"<strong>Hue contrast at low value contrast:</strong> The second row of cubes and the pastel character show how yellow-green, turquoise and violet-blue can distinguish planes even when their grayscale values are close. This can create soft, luminous color while preserving a quiet value structure. Reduce the value spread to zero and compare the colored and grayscale forms; notice which plane boundaries disappear.",
"<strong>Why artists use unexpected shadows:</strong> A shadow receives less direct light, but may still receive ambient light and reflected color from nearby surfaces. Blue, violet, green or gray can also be a deliberate artistic choice that separates planes or controls mood. A cool shadow is not a universal rule: light, material and environment determine physically plausible colors.",
"<strong>Color hierarchy:</strong> The reference spheres combine a dominant color, a contrasting light or shadow, and smaller rim or highlight accents. Keep large masses unified and reserve strong accents for selected edges. A strong complementary hue can make a muted neighboring color look more vivid; it does not have to be brighter to attract attention.",
"<strong>Painting exercise:</strong> Start with a cube and one hue. Change the chroma before adding a second hue. Then switch to an expressive palette, lower value contrast, and toggle grayscale. Restore just enough value separation for the form to read at the size you intend to paint. Use the bounce-light and highlight strength sliders sparingly. Selecting a preset resets the color adjustments to neutral so the seven supplied HEX values are displayed exactly. Value contrast at 100% and overall value at 50% preserve the original palette. Move the sliders to experiment; reselect a preset to restore its colors. If the hue bar seems to turn a color brown, the picker is usually preserving a darker value and lower brightness from the square—brown is essentially a dark orange family, not a broken hue slider. These are stylized paint studies, not a physically based light simulation."
]);
const range=(name,label,val,min=0,max=100,unit='%')=>({type:'range',name,label,val,min,max,unit});
const select=(name,label,val,opts)=>({type:'select',name,label,val,opts});
const check=(name,label,val)=>({type:'check',name,label,val});
const color=(name,label,val)=>({type:'color',name,label,val});
const cskin=(v='Peach',opts=Object.keys(skin))=>select('skin','Underlying complexion',v,opts);
const viewControls=[range('softness','Normal smoothing',0),check('clay','Clay plane study',false)];
const lights=[range('az','Light horizontal angle',-35,-150,150,'°'),range('el','Light height',38,-90,85,'°')];
const lightColors=(key='#FFFFFF',fill='#FFFFFF')=>[color('key','Main light color',key),color('fill','Ambient light color',fill)];
const controls=[
[cskin('Peach',['Peach','Warm tan','Deep brown']),range('beard','Beard-zone intensity',65),...viewControls,...lights,...lightColors(),check('gray','View grayscale values',false)],
[cskin('Warm tan',['Pale rose','Warm tan','Golden','Deep brown']),range('zone','All color zones — master',65),range('yellow','Yellow / golden forehead',65),range('red','Red / cheek & nose warmth',65),range('blue','Blue / gray muzzle & jaw',65),range('violet','Violet / gray eyes & temples',65),select('temp','Lighting temperature','Neutral',['Warm','Neutral','Cool','Custom']),...viewControls,...lights,...lightColors(),check('gray','View grayscale values',false)],
[select('character','Character example','Gothic dress',[...Object.keys(characterAssets),'Original study figure']),select('palette','Dominant color palette','Original',['Original',...Object.keys(palettes),'Custom']),...characterKeys.map((k,j)=>color(k,characterAssets['Gothic dress'].labels[j],characterAssets['Gothic dress'].anchors[j])),color('hairColor','Hair color',characterHair['Gothic dress']),color('skinColor','Skin color',characterSkin['Gothic dress']),range('intensity','Color intensity (costume)',100,0,200),range('skinIntensity','Skin & hair color intensity',100,0,200),check('linkIntensity','Link both intensity sliders',true),range('brightness','Costume brightness',50),check('cool','Introduce cooler, muted shadows',false),color('coolColor','Introduced shadow color','#354957'),color('bg','Preview background color','#E3DFDC'),check('gray','View grayscale values',false)],
[select('scheme','Color harmony','Complementary',['Monochromatic','Analogous','Complementary','Split-complementary','Triadic','Square','Tetradic']),range('hue','Base hue',25,0,359,'°'),range('sat','Saturation',48),range('light','Lightness',55,5,95)],
[cskin(),...viewControls,...lights,color('key','Main light color','#FFE4BD'),color('fill','Ambient light color','#A7BBD8'),range('power','Main light strength',70),range('ambient','Ambient fill',40),check('gray','View grayscale values',false)],
[color('sample','Center color','#C3A99C'),color('surround','Surrounding color','#CB7967'),select('preset','Quick surround','Red',['Red','Blue','Olive','Gray','Custom'])],
[color('base','Object color','#BC8870'),color('bg','Background color','#DAD4C8'),range('soft','Edge softness',35),range('lost','Lost-edge strength',35),check('gray','View grayscale values',false)],
[cskin('Warm tan'),select('env','Lighting setup',atmosphereDefault,[atmosphereDefault,...Object.keys(atmos).filter(n=>n!==atmosphereDefault),'Custom']),check('clay','Neutral clay (keeps colored light)',true),range('softness','Normal smoothing',0),check('mainOn','1 · Main light',true),color('key','Main light color',atmos[atmosphereDefault].key),range('power','Main strength',155,0,200),range('az','Main horizontal angle',72,-180,180,'°'),range('el','Main elevation',20,-90,90,'°'),check('secondOn','2 · Second light',true),color('key2','Second light color','#309BFA'),range('power2','Second strength',105,0,200),range('az2','Second horizontal angle',-72,-180,180,'°'),range('el2','Second elevation',13,-90,90,'°'),check('thirdOn','3 · Accent light',true),color('key3','Accent light color','#FF3C32'),range('power3','Accent strength',23,0,200),range('az3','Accent horizontal angle',0,-180,180,'°'),range('el3','Accent elevation',-18,-90,90,'°'),color('fill','Ambient light color',atmos[atmosphereDefault].fill),range('ambient','Ambient strength',20),range('spread','Light spread',0),color('bg','Background color',atmos[atmosphereDefault].bg),check('gray','View grayscale values',false)],
[cskin('Peach'),select('tissue','Tissue example','Head (ear)',['Head (ear)','Ear','Finger']),...lightColors('#FFFFFF','#E4DBD4'),range('softness','Normal smoothing',0),range('back','Backlight intensity',70),range('thick','Tissue thickness',35),range('side','Backlight angle',155,0,180,'°'),color('light','Light color','#FFE0B1'),check('diagram','Show light path',true)],
[select('form','Study form','Sphere',['Sphere','Cube']),select('mode','Color approach','Expressive palette',['Same hue','Expressive palette']),select('preset','Palette preset',contrastDefault,[...Object.keys(contrastPresets),'Custom']),range('contrast','Value contrast',100,0,200),range('mid','Overall value',50),range('chroma','Chroma strength',100),range('variation','Hue variation',100),...contrastKeys.map((k,i)=>color(k,contrastLabels[i],contrastPresets[contrastDefault][i])),range('edge','Bounce light #2 strength',100),range('glint','Extra / bounce highlight strength',100),color('bg','Background','#FFFFFF'),check('gray','View grayscale values',false)]
];
const defaults=controls.map((cs,i)=>({...Object.fromEntries(cs.map(c=>[c.name,c.val])),...([0,1,4,7,8].includes(i)?{yaw:i===8?42:0,pitch:0,zoom:1}:{})}));
const states=defaults.map(x=>({...x,disabled:{}}));if(states[2])resetCharacter(states[2]);let active=0;
const zoneKeys=['yellow','red','blue','violet'];
const zoneSwitch=(i,k)=>i===1&&(k==='zone'||zoneKeys.includes(k));
const isOn=(s,k)=>!s.disabled[k];
// Off bypasses the effect without discarding the user's stored slider value.
// Direction/thickness use their neutral starting configuration; zero lightness would be black.
const offValue=(c)=>({az:c.val,el:c.val,side:c.val,thick:c.val,hue:c.val,light:50,brightness:50}[c.name]??0);
function effective(i,s){let q={...s};for(const c of controls[i])if(c.type==='range'&&zoneSwitch(i,c.name)&&!isOn(s,c.name))q[c.name]=offValue(c);return q}
function setEnabled(s,keys,on){for(const k of keys)s.disabled[k]=!on}
function groupToggle(key,label){return `<div class="cl-toggle-group"><label><input type="checkbox" data-group-toggle="${key}" role="switch" checked><span>${label}</span><small data-group-status="${key}">On</small></label></div>`}
function rangeEditor(c,v,id,s){return `<div class="cl-field cl-range-field" data-range-field="${c.name}"><div class="cl-range-head"><label for="${id}">${c.label}</label><output for="${id}">${v}${c.unit}</output><label class="cl-switch" title="Enable or bypass ${c.label}"><input type="checkbox" role="switch" data-range-toggle="${c.name}" aria-label="Enable ${c.label}" ${isOn(s,c.name)?'checked':''}><span aria-hidden="true">${isOn(s,c.name)?'On':'Off'}</span></label></div><input id="${id}" name="${c.name}" type="range" min="${c.min}" max="${c.max}" value="${v}" ${isOn(s,c.name)?'':'disabled'}></div>`}
function syncGroup(panel,key,keys,s){const el=panel.querySelector(`[data-group-toggle="${key}"]`);if(!el)return;const count=keys.filter(k=>isOn(s,k)).length;el.checked=count===keys.length;el.indeterminate=count>0&&count<keys.length;el.setAttribute('aria-checked',el.indeterminate?'mixed':String(el.checked));panel.querySelector(`[data-group-status="${key}"]`).textContent=count===keys.length?'On':count===0?'Off':`${count}/${keys.length} on`}

const sw=(names,cs,grayMode=false)=>names.map((n,i)=>({n,c:cs[i],show:grayMode?gray(cs[i]):cs[i]}));
function harmony(s){const offs={Monochromatic:[0,0,0,0],Complementary:[0,180],Analogous:[-30,0,30],Triadic:[0,120,240],'Split-complementary':[0,150,210],Square:[0,90,180,270],Tetradic:[0,60,180,240]}[s.scheme],hs=offs.map(a=>(s.hue+a+360)%360),cs=hs.map((h,i)=>hsl(h,s.sat,s.scheme==='Monochromatic'?clamp(s.light+(i-1.5)*17,5,95):s.light)),pt=(a,r)=>[150+r*Math.cos((a-90)*Math.PI/180),150+r*Math.sin((a-90)*Math.PI/180)];let ring=Array.from({length:120},(_,i)=>{let a=i*3;return `<path d="M${pt(a,138).join(' ')} A138 138 0 0 1 ${pt(a+3,138).join(' ')} L${pt(a+3,91).join(' ')} A91 91 0 0 0 ${pt(a,91).join(' ')}Z" fill="${hsl(a,s.sat,s.light)}"/>`}).join('');return {html:svg(`<rect width="300" height="300" fill="#E6E2DA"/>${ring}${s.scheme==='Monochromatic'?'':`<polygon points="${hs.map(a=>pt(a,114).join(',')).join(' ')}" stroke="#3C3834" stroke-width="1.5" fill="none"/>`}${(s.scheme==='Monochromatic'?[s.hue]:hs).map((a,i)=>`<circle cx="${pt(a,114)[0]}" cy="${pt(a,114)[1]}" r="8" fill="${cs[i]}" stroke="white" stroke-width="3"/><circle cx="${pt(a,114)[0]}" cy="${pt(a,114)[1]}" r="10" fill="none" stroke="#333"/>`).join('')}${cs.map((c,i)=>`<rect x="${150-cs.length*16+i*32}" y="125" width="31" height="50" rx="3" fill="${c}"/>`).join('')}<text x="150" y="192" fill="#524B43" text-anchor="middle" font-size="10">Drag on the wheel</text>`,'0 0 300 300'),colors:sw(cs.map((_,i)=>`Color ${i+1}`),cs)}}
function scatteringStudy(p,s){
 // Illustrative attenuation curve: strength × angle × thickness, not calibrated optics.
 const angle=s.side*Math.PI/180,behind=Math.max(0,-Math.cos(angle)),edge=Math.sin(angle)*.35;
 const amount=s.back/100*(behind+edge)*(1-s.thick/100*.9),tone=mix('#EE462A',s.light,.22),rim=mix(p.light,tone,amount*.95),trans=mix(p.base,tone,amount),dark=mix(p.shadow,'#49362D',.20);
 const ear=(x,on)=>{let glow=on?amount:0,outer=mix(p.base,tone,glow),inner=mix(p.shadow,tone,glow*.8),edgec=mix(p.light,tone,glow*.95);return `<g transform="translate(${x} 0)"><path d="M16 150 Q4 105 25 67 Q44 35 75 37 L86 57 L87 138 L101 168 L23 168Z" fill="${dark}"/><path d="M27 151 Q14 113 32 74 Q50 45 76 48 L82 72 L72 135 L88 168 L30 168Z" fill="${p.base}"/><path d="M67 83 Q69 51 93 49 Q115 47 120 69 Q126 87 111 110 L98 134 Q91 144 79 135 Q68 131 71 115 L63 108Z" fill="${outer}" stroke="${dark}" stroke-width="1.4"/><path d="M73 86 Q76 59 94 58 Q112 56 111 76 Q109 89 99 99 L92 116 Q90 127 82 127" fill="none" stroke="${edgec}" stroke-width="7" stroke-linecap="round"/><path d="M81 92 Q86 73 98 74 Q109 75 101 89 L91 101 L91 114 Q80 120 76 109Z" fill="${inner}"/><path d="M78 100 Q90 91 96 89 M82 113 Q92 111 96 101" stroke="${mix(p.base,tone,glow*.55)}" stroke-width="4.5" stroke-linecap="round" fill="none"/><path d="M72 101 Q81 96 84 104 Q86 111 78 114 L72 111Z" fill="${mix(p.light,tone,glow*.6)}"/><path d="M79 130 Q89 137 96 127" stroke="${edgec}" stroke-width="4" fill="none" stroke-linecap="round"/>${on&&s.diagram?`<path d="M${135-Math.cos(angle)*12} ${48-Math.sin(angle)*8} L109 63 L93 79" stroke="${s.light}" stroke-width="2" fill="none" stroke-dasharray="4 3" marker-end="url(#ssArrow)"/><circle cx="${135-Math.cos(angle)*12}" cy="${48-Math.sin(angle)*8}" r="8" fill="${s.light}" opacity="${.25+s.back/133}"/>`:''}</g>`};
 const finger=(x,on)=>{let t=on?amount:0,light=mix(p.light,tone,t*.93),mid=mix(p.base,tone,t*.7);return `<g transform="translate(${x} 0)"><defs><linearGradient id="ssFinger${on?'On':'Off'}" x1="0" x2="1"><stop stop-color="${p.shadow}"/><stop offset=".40" stop-color="${mid}"/><stop offset=".80" stop-color="${light}"/><stop offset="1" stop-color="${mix(p.base,tone,t)}"/></linearGradient></defs><path d="M51 166 L49 105 L53 58 Q54 39 69 38 Q85 38 88 55 L92 104 Q94 130 92 166Z" fill="url(#ssFinger${on?'On':'Off'})" stroke="${dark}" stroke-width="1.4"/><path d="M62 45 Q76 39 82 54 L84 76 Q72 82 60 75 L59 56Z" fill="${mix(p.light,tone,t*.5)}" stroke="${mix(p.shadow,p.base,.4)}"/><path d="M56 103 Q73 109 90 102 M57 107 Q74 113 89 107" stroke="${mix(p.shadow,mid,.25)}" fill="none" stroke-width="1.5"/><path d="M60 134 Q75 138 91 132" stroke="${mix(p.shadow,mid,.42)}" fill="none" stroke-width="1.5"/>${on&&s.diagram?`<circle cx="140" cy="52" r="9" fill="${s.light}" opacity="${.25+s.back/133}"/><path d="M133 57 L89 70" stroke="${s.light}" stroke-width="2" stroke-dasharray="4 3" marker-end="url(#ssArrow)"/>`:''}</g>`};
 const example=s.tissue==='Finger'?finger:ear;
 let width=35+s.thick*.85,left=170-width/2,right=170+width/2;let arrows=s.diagram?`<g font-size="9.5" fill="#E8E5DF"><text x="12" y="219">Incoming light</text><text x="328" y="219" text-anchor="end">Emerging warm light</text><path d="M15 234 H${left-3}" stroke="${s.light}" stroke-width="3" marker-end="url(#ssArrow)"/><path d="M${left} 234 Q${left+width*.25} 224 170 234 T${right} 234" stroke="${mix('#BE5541',tone,.45)}" stroke-width="${1+amount*4}" fill="none" stroke-dasharray="3 2"/><path d="M${right+3} 234 H322" stroke="${rim}" stroke-width="${1+amount*4}" opacity="${.15+amount*.85}" marker-end="url(#ssArrow)"/><text x="170" y="262" text-anchor="middle">Scattering + absorption inside tissue</text></g>`:'';

 return {html:svg(`<defs><marker id="ssArrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0 0 L5 2.5 L0 5Z" fill="#F4D5AE"/></marker><radialGradient id="ssGlow"><stop stop-color="${tone}" stop-opacity="${amount*.8}"/><stop offset="1" stop-color="${tone}" stop-opacity="0"/></radialGradient></defs><rect width="340" height="295" fill="#393B3E"/><rect x="8" y="10" width="158" height="174" rx="5" fill="#555557"/><rect x="174" y="10" width="158" height="174" rx="5" fill="#555557"/><text x="87" y="26" text-anchor="middle" fill="#E8E5DF" font-size="10" font-weight="bold">SURFACE LIGHT ONLY</text><text x="253" y="26" text-anchor="middle" fill="#E8E5DF" font-size="10" font-weight="bold">WITH TRANSMISSION</text>${example(15,false)}${example(181,true)}<text x="170" y="198" fill="#E8E5DF" text-anchor="middle" font-size="11" font-weight="bold">${s.diagram?'Cross-section of tissue':'Relative transmitted light: '+Math.round(amount*100)+'%'}</text>${s.diagram?`<rect x="${170-width/2}" y="222" width="${width}" height="28" rx="6" fill="${p.base}" stroke="${rim}" stroke-width="2"/>${arrows}`:`<rect x="20" y="225" width="300" height="15" rx="5" fill="#626264"/><rect x="20" y="225" width="${300*amount}" height="15" rx="5" fill="${rim}"/>`}<text x="170" y="282" fill="#CECBC5" text-anchor="middle" font-size="9">${behind+edge<.15?'Light is in front — little backlighting':'Thinner tissue and stronger backlight = more transmission'}</text>`),colors:sw(['Base','Cavity','Transmitted color','Warm rim','Source'],[p.base,dark,trans,rim,s.light])};
}

const headPlaceholder=()=>'';
function renderStudy(i,s){let p=skin[s.skin],q,cs;
switch(i){
case 0:{let muzzle=mix(p.base,p.cool,s.beard/100*.95);return {html:headPlaceholder(p,{...s,beardMode:true,beard:s.beard/100,zones:{yellow:.2,red:.6,blue:0,violet:.3}}),colors:sw(['Light','Base','Warmer skin','Muzzle','Shadow'],[p.light,p.base,p.warm,muzzle,p.shadow])}}
case 1:{let zones={yellow:s.yellow/100,red:s.red/100,blue:s.blue/100,violet:s.violet/100},key=s.key,fill=s.fill,c=zoneColors(p,{zones,vividZones:true});return {html:headPlaceholder(p,{...s,zones,key,fill}),colors:sw(['Base','Forehead','Cheeks','Muzzle','Eyes / temples','Light','Shadow'],[p.base,c.forehead,c.cheek,c.muzzle,c.socket,p.light,p.shadow],s.gray||s.clay)}}
case 2:{if(characterAssets[s.character])return {html:'',colors:sw([...characterAssets[s.character].labels,'Hair','Skin'],characterColors(s),s.gray)};cs=(s.harmonyOriginal||palettes[s.palette]||palettes.Blue).map((c,i)=>{let c2=characterIntensity(c,s.intensity);if(s.palette==='Ivory'&&i>=1&&i<=3){const target=['','#D0D6D8','#FAF9F5','#FFFFFF'][i];c2=mix(c2,target,clamp(s.intensity/100))}if(i>=1&&i<=3){let t=(s.brightness-50)/50;c2=mix(c2,t>=0?'#FFFFFF':'#242424',Math.abs(t)*(i===1?.65:.85))}return c2});if(s.cool)cs[1]=mix(cs[1],characterIntensity(s.coolColor,s.intensity),.45);const hair=characterIntensity(s.hairColor,s.skinIntensity),skinColor=characterIntensity(s.skinColor||characterSkin[s.character],s.skinIntensity);return {html:character(cs,s.bg,hair,skinColor),colors:sw(['Deep shadow','Muted shadow','Main','Light','Accent','Hair','Skin'],[...cs,hair,skinColor],s.gray)}}
case 3:return harmony(s);
case 7:return {html:'',colors:atmosphereSwatches(s,p)};
case 4:{let a={bg:i===7?s.bg:'#D8D6D0',key:s.key,fill:s.fill},power=s.power/100*1.35,ambient=s.ambient/100*.85;let c=zoneColors(p,{});return {html:headPlaceholder(p,{...s,key:a.key,fill:a.fill,power,ambient,bg:a.bg}),colors:sw(['Direct light','Base + fill','Warm zone','Ambient note','Deep shade'],[linearLight(p.base,a.key,a.fill,power,ambient),linearLight(p.base,a.key,a.fill,0,ambient),linearLight(c.cheek,a.key,a.fill,power*.6,ambient),linearLight(p.base,a.key,a.fill,0,ambient),linearLight(p.base,a.key,a.fill,0,ambient*.45)],s.gray||s.clay)}}
case 5:return {html:svg(`<rect x="0" y="0" width="166" height="245" rx="8" fill="${s.surround}"/><rect x="174" y="0" width="166" height="245" rx="8" fill="#BDBDBD"/><rect x="42" y="70" width="82" height="95" rx="3" fill="${s.sample}"/><rect x="216" y="70" width="82" height="95" rx="3" fill="${s.sample}"/>`,'0 0 340 245'),colors:sw(['Center (both)','Surround','Neutral'],[s.sample,s.surround,'#BDBDBD'])};
case 6:{let g=s.gray?gray:x=>x,b=g(s.base),bg=g(s.bg),l=mix(b,'#FFFFFF',.34),d=mix(b,'#302B2A',.45),lost=mix(d,bg,s.lost/100);return {html:svg(defs(`<radialGradient id="clball" cx="29%" cy="25%" r="80%"><stop offset="0" stop-color="${l}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${d}"/></radialGradient><filter id="clblur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${s.soft/100*8}"/></filter><linearGradient id="cllost"><stop stop-color="${l}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${lost}"/></linearGradient>`)+`<rect width="340" height="185" fill="${bg}"/><circle cx="59" cy="86" r="42" fill="url(#clball)"/><circle cx="170" cy="86" r="42" fill="url(#clball)" filter="url(#clblur)"/><circle cx="281" cy="86" r="42" fill="url(#cllost)"/>`,'0 0 340 185'),colors:sw(['Light','Base','Dark','Lost edge','Background'],[l,b,d,lost,bg])}}
case 8:return scatteringStudy(p,s);
case 9:return contrastStudy(s);

}}

const hsv=(h,s,v)=>{let f=n=>{let k=(n+h/60)%6;return 255*(v-v*s*Math.max(0,Math.min(k,4-k,1)))};return hex([f(5),f(3),f(1)])};
const toHsv=c=>{let [r,g,b]=rgb(c).map(x=>x/255),v=Math.max(r,g,b),d=v-Math.min(r,g,b),h=d?(v===r?(g-b)/d:v===g?(b-r)/d+2:(r-g)/d+4)*60:0;return [(h+360)%360,v?d/v:0,v]};
function colorEditor(c,v,id){return `<div class="cl-field cl-color-field"><label for="${id}-toggle">${c.label}</label><input id="${id}" name="${c.name}" type="hidden" value="${v}"><details class="cl-picker"><summary id="${id}-toggle"><span class="cl-picker-chip" style="background:${v}"></span><output for="${id}">${v.toUpperCase()}</output><span class="cl-picker-chevron" aria-hidden="true">▾</span></summary><div class="cl-picker-body"><div class="cl-picker-top"><span>Color picker</span><button type="button" class="cl-picker-size" aria-pressed="false">Enlarge</button></div><div class="cl-sv" tabindex="0" role="group" aria-label="Saturation and brightness: arrow keys adjust color"><span class="cl-sv-marker"></span></div><label>Hue<input class="cl-picker-hue" type="range" min="0" max="359" value="0" aria-label="Hue"></label><span class="cl-picker-rgb cl-picker-note">Hue keeps the current saturation and brightness from the square, so very dark oranges can read as brown.</span><div class="cl-picker-values"><label>HEX<input class="cl-picker-hex" type="text" maxlength="7" spellcheck="false" value="${v}"></label><span class="cl-picker-rgb"></span></div></div></details></div>`}
function syncPicker(w,c){if(!w)return;let [h,s,v]=toHsv(c);if(s<.001)h=Number(w.dataset.hue||0);w.dataset.hue=h;w.dataset.sat=s;w.dataset.val=v;w.querySelector('.cl-picker-chip').style.background=c;w.querySelector('.cl-sv').style.setProperty('--picker-hue',`hsl(${h},100%,50%)`);let m=w.querySelector('.cl-sv-marker');m.style.left=(s*100)+'%';m.style.top=((1-v)*100)+'%';w.querySelector('.cl-picker-hue').value=Math.min(359,Math.round(h));let field=w.querySelector('.cl-picker-hex');if(document.activeElement!==field)field.value=c.toUpperCase();let info=w.querySelector('.cl-picker-values .cl-picker-rgb');if(info)info.textContent='RGB '+rgb(c).join(', ')+' · HSV '+Math.round(h)+'° '+Math.round(s*100)+'% '+Math.round(v*100)+'%';}
function wirePicker(w){let hidden=w.querySelector('input[type=hidden]'),sv=w.querySelector('.cl-sv'),hue=w.querySelector('.cl-picker-hue'),field=w.querySelector('.cl-picker-hex'),size=w.querySelector('.cl-picker-size');let current=()=>[Number(w.dataset.hue),Number(w.dataset.sat),Number(w.dataset.val)];function apply(h,s,v){w.dataset.hue=h;hidden.value=hsv(h,s,v);hidden.dispatchEvent(new Event('input',{bubbles:true}));}function point(e){let b=sv.getBoundingClientRect(),[h]=current();apply(h,clamp((e.clientX-b.left)/b.width),1-clamp((e.clientY-b.top)/b.height))}sv.addEventListener('pointerdown',e=>{if(e.button!==0)return;sv.setPointerCapture(e.pointerId);point(e);e.preventDefault()});sv.addEventListener('pointermove',e=>{if(sv.hasPointerCapture(e.pointerId))point(e)});sv.addEventListener('keydown',e=>{let [h,s,v]=current(),step=e.shiftKey?.1:.02;if(e.key==='ArrowLeft')s-=step;else if(e.key==='ArrowRight')s+=step;else if(e.key==='ArrowUp')v+=step;else if(e.key==='ArrowDown')v-=step;else return;e.preventDefault();apply(h,clamp(s),clamp(v))});hue.addEventListener('input',()=>{let [,s,v]=current();apply(Number(hue.value),s,v)});function commit(){let c=field.value.trim();if(/^#?[0-9a-f]{6}$/i.test(c)){hidden.value='#'+c.replace('#','').toUpperCase();hidden.dispatchEvent(new Event('input',{bubbles:true}));field.value=hidden.value}else field.value=hidden.value}field.addEventListener('change',commit);field.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();commit()}});size.onclick=()=>{let big=w.classList.toggle('cl-picker-large');size.textContent=big?'Shrink':'Enlarge';size.setAttribute('aria-pressed',String(big))};syncPicker(w,hidden.value)}

function mount(host){if(host.querySelector('.cl-shell'))return;host.innerHTML=`<section class="cl-shell"><header class="cl-header"><div><div class="cl-kicker">NERINCHIVE / INTERACTIVE STUDIES</div><h1>Color Lab</h1><p class="muted">Explore skin, color relationships, light and painting techniques.</p></div><div class="cl-header-tools"><span class="cl-count">10 STUDIES</span></div></header><div class="cl-layout"><aside class="cl-menu" aria-label="Color Lab studies"></aside><section class="cl-panel" aria-label="Selected study"></section></div></section>`;window.LabDensity?.sync(host);let menu=host.querySelector('.cl-menu'),panel=host.querySelector('.cl-panel');
function open(i){active=i;let s=states[i];menu.innerHTML=[...new Set(group)].map(g=>`<div class="cl-group"><h3>${g}</h3>${names.map((n,j)=>group[j]===g?`<button type="button" data-study="${j}" ${i===j?'aria-current="page"':''}><span>${String(j+1).padStart(2,'0')}</span>${n}</button>`:'').join('')}</div>`).join('');panel.innerHTML=`<div class="cl-panelhead"><div class="cl-kicker">STUDY ${String(i+1).padStart(2,'0')} / ${group[i].toUpperCase()}</div><h2>${names[i]}</h2><p class="muted">${descriptions[i]}</p></div><div class="cl-study ${i===9?'cl-contrast-study':i===2?'cl-character-study':i===7?'cl-atmos-study':''}"><div class="cl-display">${i===2?'<div class="cl-character-compare">':''}<div class="cl-stage ${i===3?'cl-wheel':[0,1,4,7].includes(i)?'cl-head':''}"></div>${i===2?characterHarmonyPanel()+'</div>':''}${[0,1,4,7].includes(i)?'<p class="cl-drag-hint">Drag to rotate or tilt · Scroll or pinch to zoom · Double-click to reset view.</p>':''}${i===8?'<p class="cl-drag-hint cl-sss-hint" hidden>Drag to rotate both heads · Scroll or pinch to zoom · Double-click to reset view. Choose Ear or Finger to view the tissue diagram.</p>':''}${i===6?'<div class="cl-three"><span>Hard edge</span><span>Soft edge</span><span>Lost edge</span></div>':''}${i===5?'<div class="cl-two"><span>Colored surround</span><span>Neutral surround</span></div>':''}<div class="cl-swatches" aria-label="Study palette"></div>${i===9?`<div class="cl-contrast-presets" aria-label="Palette examples">${Object.entries(contrastPresets).map(([name,cs],j)=>`<button type="button" data-contrast-preset="${name}" aria-pressed="${s.preset===name}" title="${name}">${miniContrastOrb(cs,j)}<span>${name}</span></button>`).join('')}</div>`:''}<div class="cl-actions"><button type="button" class="cl-copy-all">Copy palette</button><span class="cl-status" role="status" aria-live="polite"></span></div><section class="cl-lesson" aria-labelledby="cl-lesson-title"><h3 id="cl-lesson-title">What does this teach me?</h3>${lessons[i].map(note=>`<p>${note}</p>`).join('')}</section></div><div class="cl-controls"><div class="cl-controls-head"><h3>Adjust the study</h3><button type="button" class="cl-reset">Reset study</button></div>${i===1?groupToggle('zones','All facial color zones'):''}${i===7?atmospherePanel():''}${controls[i].map(c=>{let v=s[c.name],id='cl-'+c.name;return c.type==='range'?(zoneSwitch(i,c.name)?rangeEditor(c,v,id,s):`<div class="cl-field"><label for="${id}">${c.label}<output for="${id}">${v}${c.unit}</output></label><input id="${id}" name="${c.name}" type="range" min="${c.min}" max="${c.max}" value="${v}"></div>`):c.type==='select'?`<div class="cl-field"><label for="${id}">${c.label}</label><select id="${id}" name="${c.name}">${c.opts.map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select></div>`:c.type==='color'?colorEditor(c,v,id):`<label class="cl-check"><input name="${c.name}" type="checkbox" ${v?'checked':''}> ${c.label}</label>`}).join('')}</div></div>`;
let stage=panel.querySelector('.cl-stage'),swatches=panel.querySelector('.cl-swatches'),status=panel.querySelector('.cl-status'),current;
function refresh(){let raw=states[i],s=effective(i,raw);current=renderStudy(i,s);if(i===8)panel.querySelector('.cl-sss-hint').hidden=s.tissue!=='Head (ear)';if([0,1,4,7].includes(i)){let canvas=stage.querySelector('canvas');if(!canvas){stage.innerHTML='<canvas width="680" height="590" role="img" aria-label="Rotatable facial plane study"></canvas>';canvas=stage.querySelector('canvas')}let p=skin[s.skin],o={...s};if(i===0)Object.assign(o,{beardMode:true,beard:s.beard/100,zones:{yellow:.2,red:.6,blue:0,violet:.3}});if(i===1)Object.assign(o,{zones:{yellow:s.yellow/100,red:s.red/100,blue:s.blue/100,violet:s.violet/100},vividZones:true,key:s.key,fill:s.fill});if(i===4||i===7){let a={bg:i===7?s.bg:'#D8D6D0',key:s.key,fill:s.fill};Object.assign(o,{key:a.key,fill:a.fill,bg:a.bg,power:s.power/100*1.35,ambient:s.ambient/100*.85})}if(i===7){Object.assign(o,atmosphereOptions(s));stage.style.backgroundColor=s.gray?gray(o.bg):o.bg;updateAtmosphereMap(panel,s)}renderImportedHead(canvas,p,o)}else if(i===8&&s.tissue==='Head (ear)'){if(!stage.querySelector('.cl-sss-pair'))stage.innerHTML='<div class="cl-sss-pair"><div><b>Surface light only</b><canvas width="410" height="410"></canvas></div><div><b>With transmitted light</b><canvas width="410" height="410"></canvas></div></div>';let angle=s.side*Math.PI/180,amount=s.back/100*(Math.max(0,-Math.cos(angle))+Math.sin(angle)*.35)*(1-s.thick/100*.9);let opts={yaw:s.yaw,pitch:s.pitch,zoom:s.zoom,softness:s.softness,key:s.key,fill:s.fill,power:.8,ambient:.38,bg:'#626265',az:-35,el:38,transmission:mix('#F04428',s.light,.25),sideSign:s.yaw>=0?-1:1,zones:{yellow:0,red:.2,blue:0,violet:0}};let cv=stage.querySelectorAll('canvas');renderImportedHead(cv[0],skin[s.skin],opts);renderImportedHead(cv[1],skin[s.skin],{...opts,sss:amount});stage.classList.add('cl-head')}else if(i===2&&characterAssets[s.character]){stage.classList.add('cl-character-stage');paintCharacter(stage,s)}else {stage._characterTicket=(stage._characterTicket||0)+1;stage.classList.remove('cl-character-stage');stage.innerHTML=current.html;if(i===2&&s.gray)stage.querySelector('svg')?.style.setProperty('filter','grayscale(1)');if(i===8)stage.classList.remove('cl-head')}if(i===2)updateCharacterHarmony(panel,s,current.colors);swatches.innerHTML=current.colors.map(({n,c,show})=>`<button type="button" data-color="${c}" title="Copy ${n}: ${c}"><span class="cl-chip" style="background:${show}"></span><span>${n}</span><small>${c.toUpperCase()}</small></button>`).join('');for(let c of controls[i]){let el=panel.querySelector(`[name="${c.name}"]`),out=panel.querySelector(`output[for="cl-${c.name}"]`);if(c.type==='check')el.checked=raw[c.name];else if(String(el.value).toLowerCase()!==String(raw[c.name]).toLowerCase())el.value=raw[c.name];if(c.type==='range'&&zoneSwitch(i,c.name)){const on=isOn(raw,c.name),toggle=panel.querySelector(`[data-range-toggle="${c.name}"]`);el.disabled=!on;toggle.checked=on;toggle.nextElementSibling.textContent=on?'On':'Off';el.closest('.cl-range-field').classList.toggle('cl-range-off',!on)}if(i===7){const lamp=atmosLamps.find(l=>[l.az,l.el,l.color,l.power].includes(c.name));if(lamp){let wrap=el.closest('.cl-field,.cl-color-field');if(wrap){wrap.hidden=!s[lamp.on];if(wrap.hidden){const d=wrap.querySelector('details');if(d)d.open=false}}}}if(i===8){let wrap=el.closest('.cl-field,.cl-check');if(wrap)wrap.hidden=(['key','fill','softness'].includes(c.name)&&s.tissue!=='Head (ear)')||(c.name==='diagram'&&s.tissue==='Head (ear)')}if(i===2&&c.name==='coolColor'){let wrap=el.closest('.cl-color-field');wrap.hidden=!s.cool;if(!s.cool)wrap.querySelector('details').open=false}if(i===2&&characterKeys.includes(c.name)){let wrap=el.closest('.cl-color-field'),a=characterAssets[s.character];wrap.hidden=!a;if(a)wrap.querySelector('label').textContent=a.labels[characterKeys.indexOf(c.name)]}if(c.type==='color')syncPicker(el.closest('.cl-color-field'),s[c.name]);if(out)out.textContent=c.type==='range'?(!isOn(raw,c.name)?'Off · '+raw[c.name]+c.unit:i===1&&c.name==='zone'&&zoneKeys.some(k=>isOn(raw,k)&&raw[k]!==raw.zone)?'Mixed':raw[c.name]+c.unit):s[c.name].toUpperCase()}if(i===1)syncGroup(panel,'zones',zoneKeys,raw);if(i===9)panel.querySelectorAll('[data-contrast-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.contrastPreset===raw.preset)))}
panel.querySelectorAll('.cl-color-field').forEach(wirePicker);if(i===2){const ch=panel.querySelector('.cl-char-harmony'),wheel=ch.querySelector('.cl-ch-wheel');let drag=null;
 const hasGuide=()=>!!(characterHarmonyGuides[s.harmonyScheme||'None']||[]).length;
 const rotate=h=>{if(!hasGuide())return;let next=Math.round(harmonyMod(h))%360;if(next===s.harmonyHue)return;s.harmonyHue=next;applyCharacterHarmony(s);refresh()};
 ch.addEventListener('input',e=>{const k=e.target.dataset.ch;if(!k)return;if(k==='harmonyHue'){rotate(Number(e.target.value));return}s[k]=e.target.type==='checkbox'?e.target.checked:e.target.value;if(k==='harmonyScheme'&&hasGuide()){applyCharacterHarmony(s);refresh()}else updateCharacterHarmony(panel,s,current.colors)});
 function coord(e){const svg=wheel.querySelector('svg');if(!svg)return null;const matrix=svg.getScreenCTM();if(!matrix)return null;const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const p=pt.matrixTransform(matrix.inverse()),x=p.x-140,y=p.y-140;return {h:harmonyMod(Math.atan2(y,x)*180/Math.PI+90),r:Math.hypot(x,y)}}
 wheel.addEventListener('pointerdown',e=>{if(e.button!==0||drag||!hasGuide())return;const p=coord(e);if(!p||p.r<8||p.r>140)return;drag={id:e.pointerId,offset:p.h-(s.harmonyHue||0)};wheel.setPointerCapture(e.pointerId);wheel.classList.add('cl-ch-dragging');e.preventDefault()});
 wheel.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const p=coord(e);if(p&&p.r>8)rotate(p.h-drag.offset)});
 function finish(e){if(!drag||drag.id!==e.pointerId)return;drag=null;wheel.classList.remove('cl-ch-dragging')}
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(ev,finish);
 wheel.addEventListener('keydown',e=>{if(!hasGuide()||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;rotate((s.harmonyHue||0)+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*(e.shiftKey?10:1));e.preventDefault()});
 }if(i===7){const pad=panel.querySelector('.cl-atmos-pad');let drag=null,raf=0;
 const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(stage.isConnected)refresh()})};
 const move=e=>{if(!drag)return;const r=pad.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*320,y=(e.clientY-r.top)/r.height*138;s[drag.l.az]=Math.round(clamp((x-18)/284*360-180,-180,180));s[drag.l.el]=Math.round(clamp(90-(y-12)/108*180,-90,90));s.env='Custom';updateAtmosphereMap(panel,s);queue()};
 pad.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-lamp]');if(!b||e.button!==0||drag)return;const l=atmosLamps.find(x=>x.id===b.dataset.lamp);drag={id:e.pointerId,l};s[l.on]=true;pad.setPointerCapture(e.pointerId);pad.classList.add('cl-atmos-drag');e.preventDefault();queue()});
 pad.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)move(e)});
 for(const ev of ['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(ev,e=>{if(drag?.id===e.pointerId){drag=null;pad.classList.remove('cl-atmos-drag')}});
 pad.addEventListener('keydown',e=>{const b=e.target.closest('[data-lamp]');if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;const l=atmosLamps.find(x=>x.id===b.dataset.lamp),d=e.shiftKey?10:1;s[l.on]=true;s[l.az]=clamp(s[l.az]+(e.key==='ArrowRight'?d:e.key==='ArrowLeft'?-d:0),-180,180);s[l.el]=clamp(s[l.el]+(e.key==='ArrowUp'?d:e.key==='ArrowDown'?-d:0),-90,90);s.env='Custom';e.preventDefault();queue()});
 }if(i===9)panel.querySelector('.cl-contrast-presets').addEventListener('click',e=>{const b=e.target.closest('[data-contrast-preset]');if(!b)return;const sel=panel.querySelector('#cl-preset');sel.value=b.dataset.contrastPreset;sel.dispatchEvent(new Event('input',{bubbles:true}))});refresh();panel.querySelector('.cl-controls').addEventListener('input',e=>{let el=e.target;if(el.dataset.rangeToggle){if(zoneSwitch(i,el.dataset.rangeToggle)){setEnabled(s,[el.dataset.rangeToggle],el.checked);refresh()}return}if(el.dataset.groupToggle){if(i===1&&el.dataset.groupToggle==='zones'){setEnabled(s,zoneKeys,el.checked);refresh()}return}let c=controls[i].find(c=>c.name===el.name);if(!c||c.type==='range'&&zoneSwitch(i,c.name)&&!isOn(s,c.name))return;let previous=s[c.name];s[c.name]=c.type==='range'?Number(el.value):c.type==='check'?el.checked:el.value;if(i===2){if(c.name==='character'&&previous!==s.character)resetCharacter(s);else if(c.name==='palette'&&previous!==s.palette&&s.palette!=='Custom'){s.harmonyOriginal=null;applyCharacterPreset(s);}else if(characterKeys.includes(c.name))s.palette='Custom';if(s.linkIntensity){if(c.name==='skinIntensity')s.intensity=s.skinIntensity;else if(c.name==='intensity'||c.name==='linkIntensity')s.skinIntensity=s.intensity}}if(i===1&&c.name==='zone'){for(const k of zoneKeys)if(isOn(s,k))s[k]=s.zone}if(i===1){if(c.name==='temp'&&s.temp!=='Custom'){[s.key,s.fill]={Warm:['#FFE2B7','#B7C6E4'],Neutral:['#FFFFFF','#FFFFFF'],Cool:['#CDDEFF','#E9CDB9']}[s.temp]}else if(['key','fill'].includes(c.name))s.temp='Custom'}if(i===7){if(c.name==='env'&&s.env!=='Custom'&&previous!==s.env)Object.assign(s,atmosphereSettings(s.env));else if(c.name!=='env'&&c.name!=='skin'&&c.name!=='clay'&&c.name!=='gray'&&c.name!=='softness'&&previous!==s[c.name])s.env='Custom'}if(i===9){if(c.name==='preset'&&s.preset!=='Custom'){contrastKeys.forEach((k,j)=>s[k]=contrastPresets[s.preset][j]);Object.assign(s,contrastNeutral);}else if(contrastKeys.includes(c.name)){s.preset='Custom'}}if(i===5){if(c.name==='preset'&&s.preset!=='Custom')s.surround={Red:'#CB7967',Blue:'#8D9EB7',Olive:'#8D9C78',Gray:'#B7B7B7'}[s.preset];if(c.name==='surround')s.preset='Custom'}refresh()});
// input is supported on current Safari and Chromium; change covers older select implementations.
panel.querySelector('.cl-controls').addEventListener('change',e=>{if(e.target.tagName==='SELECT')e.target.dispatchEvent(new Event('input',{bubbles:true}))});
panel.querySelector('.cl-reset').onclick=()=>{if(i===2)resetCharacter(s);else Object.assign(s,defaults[i],{disabled:{}});refresh();status.textContent='Study reset.'};
async function copy(text){try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(text);status.textContent='Copied!'}catch{let t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';panel.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();status.textContent=ok?'Copied!':'Copy unavailable. Select the HEX codes manually.'}}
swatches.onclick=e=>{let b=e.target.closest('[data-color]');if(b)copy(b.dataset.color)};panel.querySelector('.cl-copy-all').onclick=()=>copy(current.colors.map(x=>x.c).join(', '));
if([0,1,4,7,8].includes(i)){
 const pointers=new Map();let raf=0;const enabled=()=>i!==8||s.tissue==='Head (ear)';const queue=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(stage.isConnected)refresh()})};
 const zoomBy=f=>{s.zoom=clamp(s.zoom*f,.75,3.2);queue()};
 const dist=()=>{let [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 stage.addEventListener('pointerdown',e=>{if(e.button!==0||!enabled()||pointers.size>=2)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});stage.setPointerCapture(e.pointerId);stage.classList.add('cl-dragging');e.preventDefault()});
 stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!enabled())return;let prev=pointers.get(e.pointerId),before=pointers.size===2?dist():0;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===2){if(before>1)zoomBy(dist()/before)}else{s.yaw=((s.yaw+(e.clientX-prev.x)*.65+180)%360+360)%360-180;s.pitch=clamp(s.pitch-(e.clientY-prev.y)*.55,-45,45);queue()}});
 for(let event of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(event,e=>{pointers.delete(e.pointerId);if(!pointers.size)stage.classList.remove('cl-dragging')});
 stage.addEventListener('wheel',e=>{if(!enabled())return;e.preventDefault();let delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?stage.clientHeight:1);zoomBy(Math.exp(-clamp(delta,-240,240)*(e.ctrlKey?.012:.0025)))},{passive:false});
 stage.addEventListener('dblclick',e=>{if(!enabled())return;e.preventDefault();Object.assign(s,{yaw:defaults[i].yaw,pitch:defaults[i].pitch,zoom:1});queue()});
}

if(i===3){let drag=false;function hue(e,requireRing){if(!isOn(s,'hue'))return false;let sv=stage.querySelector('svg'),pt=sv.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;let local=pt.matrixTransform(sv.getScreenCTM().inverse()),x=local.x-150,y=local.y-150,r=Math.hypot(x,y);if(requireRing&&(r<80||r>150))return false;if(r<10)return false;s.hue=(Math.round(Math.atan2(y,x)*180/Math.PI+90)+360)%360;refresh();return true}stage.addEventListener('pointerdown',e=>{if(e.button!==0||!hue(e,true))return;drag=true;stage.setPointerCapture(e.pointerId);e.preventDefault()});stage.addEventListener('pointermove',e=>{if(drag)hue(e,false)});for(let ev of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(ev,()=>drag=false)}
}
menu.addEventListener('click',e=>{let b=e.target.closest('[data-study]');if(!b)return;open(Number(b.dataset.study));if(window.innerWidth<=700)panel.scrollIntoView({block:'start',behavior:'smooth'})});open(active);
}
// Dismiss on an actual blank-space press, not on a slider's release/click.
// Keeping the initial pointer target avoids accidental dismissal after a drag.
document.addEventListener('pointerdown',e=>{
 if(e.button!==0)return;const t=e.target;if(!t.closest)return;
 if(t.closest('.cl-field,.cl-check,.cl-toggle-group,button,input,select,textarea,label,summary,a,[role=button],.cl-head,.cl-wheel,.cl-swatches,.cl-lesson,.cl-char-harmony'))return;
 if(t.closest('.cl-stage svg')&&t.tagName.toLowerCase()!=='svg'&&t.tagName.toLowerCase()!=='rect')return;
 document.querySelectorAll('.cl-picker[open]').forEach(p=>p.open=false);
},true);
window.ColorLab={mount};
})();
