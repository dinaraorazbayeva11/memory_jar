/* Fixed-photography worlds. New elements are tied to individual permanent positions. */
const ROSE_ROOT='photos/rose-garden/';
const RD_WORLD_IDS=new Set(['roseGarden','eveningTown','snowGlobe']);
function rdRng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
// The rose under the glass is the heart of the garden. The roses around it are the
// real ones of the same garden photographed in full bloom, with the leaves next to them.
const ROSE_FULL='photos/rose-prince-stage3-full-bloom-5x3.webp',ROSE_SIZES=[0,.66,.84,1],rosePatches=new Map();
function rosePatch(full,x,y,r){
 const key=x+':'+y;if(rosePatches.has(key))return rosePatches.get(key);
 const R=Math.ceil(r*1.5),s=document.createElement('canvas');s.width=s.height=R*4;const c=s.getContext('2d');c.scale(2,2);c.drawImage(full,R-x,R-y,1500,900);
 c.globalCompositeOperation='destination-in';const g=c.createRadialGradient(R,R,0,R,R,R);g.addColorStop(0,'#000');g.addColorStop(.7,'#000');g.addColorStop(.86,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,2*R,2*R);
 const out={s,k:1.5};rosePatches.set(key,out);return out;
}
function roseSteps(n){const l=new Uint8Array(ROSE_LIST.length);for(let i=0;i<n;i++){const j=ROSE_EVENTS[i];l[j]=Math.min(3,l[j]?l[j]+1:j<31?2:1)}return l}
function rosePaint(canvas,n,specials,arriving=-1,progress=1){
 const c=canvas.getContext('2d'),bg=realImage('photos/rose-prince-stage1-empty-bushes-5x3.webp'),full=realImage(ROSE_FULL);n=Math.max(0,Math.min(Math.floor(n),365));
 c.setTransform(canvas.width/1500,0,0,canvas.height/900,0,0);c.clearRect(0,0,1500,900);c.imageSmoothingQuality='high';
 if(bg)c.drawImage(bg,0,0,1500,900);else{c.fillStyle='#1d2b24';c.fillRect(0,0,1500,900)}
 if(!full||!n)return;
 const now=roseSteps(n),last=arriving===n-1?roseSteps(n-1):now,fresh=ROSE_EVENTS[arriving],wave=Math.sin(Math.PI*Math.min(1,progress));
 now.forEach((v,j)=>{if(!v)return;
  const [x,y,r,sx,sy,sr]=ROSE_LIST[j],p=rosePatch(full,sx,sy,sr);let size=ROSE_SIZES[v];if(j===fresh)size=ROSE_SIZES[last[j]]+(size-ROSE_SIZES[last[j]])*progress+.3*wave;
  if(size<.04)return;const w=r*p.k*2*size;c.save();c.globalAlpha=Math.min(1,size*3);c.translate(x,y);if(j%2&&(x!==sx||y!==sy))c.scale(-1,1);c.drawImage(p.s,-w/2,-w/2,w,w);c.restore();
 });
 if(specials)for(const i of specials)if(i<n){const [x,y,r]=ROSE_LIST[ROSE_EVENTS[i]];premiumSpark(c,x+r*.5,y-r*.5,5,.6,'#ffe9b4')}
}
function rdPaint(canvas,id,n,specials,arriving=-1,progress=1){if(id==='roseGarden')return rosePaint(canvas,n,specials,arriving,progress);if(id==='snowGlobe')return snowPaint(canvas,n,specials,arriving,progress,arriving>=0?progress:0);return lightPaint(canvas,id,n,specials,arriving,progress)}
function animateRdWorld(){
 if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(theme().id==='snowGlobe')return snowArrival();
 cancelAnimationFrame(animFrame);const id=theme().id,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected),start=performance.now();if(i<0)return;
 function frame(now){if(activePage!=='home'||theme().id!==id){animFrame=0;return}const t=Math.min(1,(now-start)/2000),ease=t*t*(3-2*t);rdPaint($('scene'),id,list.length,specialIndices(list),i,ease);if(t<1)animFrame=requestAnimationFrame(frame);else animFrame=0}
 animFrame=requestAnimationFrame(frame)
}
function rdWorldClick(e){
 const id=theme().id;if(!RD_WORLD_IDS.has(id)||!records.length)return;
 if(id==='roseGarden'){
  const r=$('scene').getBoundingClientRect(),k=1500/r.width,x=(e.clientX-r.left)*k,y=(e.clientY-r.top)*k,list=[...records].sort((a,b)=>a.date.localeCompare(b.date));let best=-1,near=1;
  for(let i=0;i<list.length&&i<365;i++){const [px,py,size]=ROSE_LIST[ROSE_EVENTS[i]],d=Math.hypot(px-x,py-y)/Math.max(size*1.1,20*k);if(d<=near){near=d;best=i}}
  if(best>=0)openMemory(list[best]);return
 }
 if(id==='eveningTown'){const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),hit=lightHit(id,e,list.length);if(hit>=0)openMemory(list[hit]);return}
 const rect=$('scene').getBoundingClientRect();let x=(e.clientX-rect.left)*1500/rect.width,y=(e.clientY-rect.top)*900/rect.height;if(id==='snowGlobe'){x=(x-750)/SNOW_Z+750;y=(y-450)/SNOW_Z+SNOW_Y}
 const points=(snowHitPoints.length?snowHitPoints:snowPositions.map(p=>snowPose(p,snowClock,snowSpin,0))),list=[...records].sort((a,b)=>a.date.localeCompare(b.date));
 let best=-1,d=Infinity;
 for(let i=0;i<Math.min(list.length,365);i++){
  const p=points[i],px=p.x,py=p.y;
  const v=Math.hypot(px-x,py-y),r=25;
  if(v<r&&v<d){best=i;d=v}
 }
 if(best>=0)openMemory(list[best])
}
/* Snow in a three-dimensional ball. Each record has one selectable
   crystal; supplementary tiny ice dust provides the optical snow effect.
   The motion is an independently seeded rotating volume, never a spiral. */
const SNOW_ROOT='photos/snow-globe/';
const SNOW_Z=1.22,SNOW_Y=480;
const sr=rdRng(27122027);
function snowSeed(isDust=false){
 const h=-.89+sr()*1.73,radial=Math.sqrt(sr())*(isDust?.96:.91),az=sr()*Math.PI*2;
 return {h,radial,az,phase:sr()*Math.PI*2,speed:.12+sr()*.15,drift:.026+sr()*.063,
  r:isDust?.64+sr()*1.25:1.95+Math.pow(sr(),1.9)*3.25,glint:sr(),tilt:sr()*Math.PI*2}
}
const snowPositions=[{h:-.47,radial:.29,az:1.23,phase:0,speed:.13,drift:.039,r:21,glint:1,tilt:0},...Array.from({length:364},()=>snowSeed())];
const snowDust=Array.from({length:620},()=>snowSeed(true));
let snowHitPoints=[],snowFrame=0,snowLast=0,snowDrawAt=0,snowClock=0,snowSpin=0,snowBoost=0,snowNew=null;
function snowPose(p,time,spin,wind=0){
 // Tilt and rising currents vary with depth; the sphere cross-section changes
 // as a flake rises, so the horizontal orbit never escapes the glass.
 const h=Math.max(-.91,Math.min(.87,p.h+p.drift*Math.sin(time*.66+p.phase)-wind*.12*Math.sin(time*1.65+p.phase)));
 const radius=Math.sqrt(Math.max(0,1-h*h))*p.radial;
 const a=p.az+time*p.speed+spin*(.82+p.glint*.27);
 const X=radius*Math.cos(a),Z=radius*Math.sin(a),depth=(Z+1)/2;
 const x=750+207*X,y=413+192*h+5*Z*Math.sin(time*.4+p.phase);
 return {x,y,depth,back:Z<-.13,r:p.r*(.68+depth*.64)};
}
function iceCrystal(c,x,y,r,angle,sp,opacity){
 c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha=opacity;
 c.strokeStyle=sp?'#ffe4a0':'#f5fbff';c.lineWidth=Math.max(.72,r*.105);c.lineCap='round';
 c.beginPath();
 for(let k=0;k<6;k++){
  const a=k*Math.PI/3,co=Math.cos(a),si=Math.sin(a);c.moveTo(0,0);c.lineTo(r*co,r*si);
  for(const d of [.49,.74]){const bx=r*d*co,by=r*d*si;for(const sign of [-1,1]){const t=a+sign*.82;c.moveTo(bx,by);c.lineTo(bx+r*.27*Math.cos(t),by+r*.27*Math.sin(t))}}
 }
 c.stroke();c.restore()
}
function snowOcclusion(q){
 // Approximate silhouette of the house and two trees, only for back-layer
 // particles. Front flakes can pass in front of the miniature naturally.
 if(!q.back)return 1;
 const house=q.x>635&&q.x<860&&q.y>393&&q.y<549;
 const leftTree=q.x>575&&q.x<671&&q.y>336&&q.y<550;
 const rightTree=q.x>812&&q.x<922&&q.y>348&&q.y<550;
 return (house||leftTree||rightTree)? .19:1;
}
function snowPaint(canvas,n,specials,arriving=-1,progress=1,shake=0,timeArg=null,spinArg=null){
 const c=canvas.getContext('2d'),bg=realImage(SNOW_ROOT+'empty.jpg');n=Math.min(365,Math.max(0,Math.floor(n)));
 const live=canvas.id==='scene',time=timeArg??(live?snowClock:0),spin=spinArg??(live?snowSpin:0);
 c.setTransform(canvas.width/1500,0,0,canvas.height/900,0,0);c.clearRect(0,0,1500,900);
 c.translate(750,450);c.scale(SNOW_Z,SNOW_Z);c.translate(-750,-SNOW_Y);
 if(bg)c.drawImage(bg,0,0,1500,900);else{c.fillStyle='#28465e';c.fillRect(0,0,1500,900)}
 c.save();c.beginPath();c.ellipse(750,413,216,204,0,0,Math.PI*2);c.clip();
 // Fine floating ice crystals create depth and atmospheric density. They are
 // decorative, not additional records, and appear only after a saved entry.
 const dustN=Math.min(snowDust.length,n?Math.ceil(8*Math.sqrt(n)+1.65*n):0);
 for(let i=0;i<dustN;i++){
  const p=snowDust[i],q=snowPose(p,time,spin,shake),opacity=(.28+.54*q.depth)*snowOcclusion(q);
  if(opacity<.10)continue;
  c.globalAlpha=opacity;c.fillStyle='#e9f5fd';c.beginPath();c.arc(q.x,q.y,q.r,0,Math.PI*2);c.fill();
 }
 const hits=new Array(n),projected=[];
 for(let i=0;i<n;i++){
  const p=snowPositions[i],q=snowPose(p,time,spin,shake);
  projected.push({i,p,q});hits[i]={x:q.x,y:q.y}
 }
 if(live)snowHitPoints=hits;
 projected.sort((a,b)=>a.q.depth-b.q.depth);
 for(const {i,p,q} of projected){
  const sp=specials?.has(i),fade=i===arriving?progress:1,occ=snowOcclusion(q);
  const hero=i===0?Math.max(10.5,20-n*.115):q.r;
  // Larger close crystals retain their snowflake structure; distant crystals
  // are fine snow grains, with golden highlights reserved for special days.
  const shape=i===0||sp||(i<32&&q.depth>.56)||(i<85&&p.glint>.90&&q.depth>.55);
  const r=hero*(sp?1.30:1),alpha=fade*occ*(shape?.96:.42+.52*q.depth);
  if(alpha<.04)continue;
  if(shape){
   iceCrystal(c,q.x,q.y,r,p.tilt+time*(.08+.12*p.glint),sp,alpha);
   if(sp){c.globalAlpha=alpha*.20;c.fillStyle='#ffda8a';c.beginPath();c.arc(q.x,q.y,r*1.30,0,Math.PI*2);c.fill()}
  }else{
   c.globalAlpha=alpha;
   // A very small defocused halo adds glass depth, not a white disc.
   if(q.depth>.59&&p.glint>.45){c.globalAlpha=alpha*.18;c.fillStyle='#edf8ff';c.beginPath();c.arc(q.x,q.y,r*1.48,0,Math.PI*2);c.fill()}
   c.globalAlpha=alpha;c.fillStyle=q.depth>.58?'#ffffff':'#e4eff5';
   c.beginPath();c.arc(q.x,q.y,r*.77,0,Math.PI*2);c.fill();
  }
 }
 c.restore()
}
function stopSnowIdle(){if(snowFrame)cancelAnimationFrame(snowFrame);snowFrame=0;snowLast=0;snowDrawAt=0}
function startSnowIdle(){
 if(snowFrame||activePage!=='home'||theme().id!=='snowGlobe'||!records.length||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),special=specialIndices(list),canvas=$('scene');
 function frame(now){
  if(activePage!=='home'||theme().id!=='snowGlobe'||document.hidden||matchMedia('(prefers-reduced-motion: reduce)').matches){snowFrame=0;snowLast=0;return}
  const dt=snowLast?Math.min(.09,Math.max(0,(now-snowLast)/1000)):0;snowLast=now;
  const remaining=Math.max(0,snowBoost-now)/4200,wind=Math.min(1,remaining)*Math.min(1,remaining*2);
  snowClock+=dt;snowSpin+=dt*wind*(1.65+1.3*wind);
  if(now-snowDrawAt>=41){
   snowDrawAt=now;
   const fade=snowNew?Math.min(1,(now-snowNew.start)/1800):1,idx=snowNew?snowNew.index:-1;
   snowPaint(canvas,list.length,special,idx,fade,wind,snowClock,snowSpin);
   if(fade>=1)snowNew=null
  }
  snowFrame=requestAnimationFrame(frame)
 }
 snowFrame=requestAnimationFrame(frame)
}
function snowArrival(){
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected);
 if(idx<0)return;stopSnowIdle();snowNew={index:idx,start:performance.now()};
 snowBoost=performance.now()+4200;startSnowIdle()
}
function shakeSnow(){
 if(theme().id!=='snowGlobe'||!records.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 snowBoost=performance.now()+4200;startSnowIdle()
}
