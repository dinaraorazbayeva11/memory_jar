/* Fixed-photography worlds. New elements are tied to individual permanent positions. */
const ROSE_ROOT='photos/rose-garden/',TOWN_ROOT='photos/evening-town/';
const RD_WORLD_IDS=new Set(['roseGarden','eveningTown','snowGlobe']);
function rdRng(seed){let n=seed>>>0;return()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
const rr=rdRng(20270227);
const rosePositions=[{x:750,y:480,glass:true}];
const roseRows=[];
const roseBandCounts=[32,38,38,36,34,32,30,28,25,23,22,16,10]; // 364 flowers outside the cloche
let roseSum=roseBandCounts.reduce((s,n)=>s+n,0);
roseBandCounts[12]+=364-roseSum;
for(let r=0;r<roseBandCounts.length;r++){
 const cy=516+(r/12)*368,count=roseBandCounts[r],rightCount=Math.floor(count/2),leftCount=count-rightCount;
 for(let side=0;side<2;side++){
  const amount=side?rightCount:leftCount,depth=(cy-500)/400;
  const edge=cy<741?600:(610+Math.min(72,(cy-741)*.49));
  const lo=side?1500-edge:0,hi=side?1500:edge;
  const dx=(hi-lo)/amount;
  for(let k=0;k<amount;k++){
   const x=lo+dx*(k+.5)+(rr()-.5)*dx*.86,y=cy+(rr()-.5)*(22+depth*11);
   const size=(26+depth*115)*(.79+rr()*.42);
   const h=size*(1.09+rr()*.14);
   const key=Math.abs(x-750)*.68+Math.abs(y-735)*1.35+rr()*82;
   roseRows.push({x,y,w:size,h,rot:(rr()-.5)*.55,asset:Math.floor(rr()*9),shade:.80+rr()*.16,order:key});
  }
 }
}
roseRows.sort((a,b)=>a.order-b.order);
rosePositions.push(...roseRows);
function rosePaint(canvas,n,specials,arriving=-1,progress=1){
 const c=canvas.getContext('2d');n=Math.max(0,Math.min(n,365));
 c.setTransform(canvas.width/1500,0,0,canvas.height/900,0,0);c.clearRect(0,0,1500,900);
 const empty=realImage(ROSE_ROOT+'empty.jpg'),first=realImage(ROSE_ROOT+'first.jpg');
 if(empty)c.drawImage(empty,0,0,1500,900);else{c.fillStyle='#172a39';c.fillRect(0,0,1500,900)}
 if(n&&first){c.save();c.globalAlpha=arriving===0?progress:1;c.drawImage(first,0,0,1500,900);c.restore()}
 const ordered=rosePositions.slice(1,n).map((p,i)=>({...p,i:i+1})).sort((a,b)=>a.y-b.y);
 for(const p of ordered){
  const im=realImage(ROSE_ROOT+'plants.png');if(!im)continue;
  const q=p.i===arriving?progress:1,sp=specials?.has(p.i),sz=(sp?1.08:1),w=p.w*sz,h=p.h*sz;
  const sw=im.width/3,sh=im.height/3,sx=(p.asset%3)*sw,sy=Math.floor(p.asset/3)*sh;
  c.save();c.globalAlpha=q;
  c.fillStyle='rgba(6,15,10,.24)';c.beginPath();c.ellipse(p.x,p.y-2,w*.32,h*.08,0,0,Math.PI*2);c.fill();
  c.translate(p.x,p.y);c.rotate(p.rot*.40);c.scale((p.asset%2?1:-1)*(.88+.12*q),.80+.20*q);
  c.filter='brightness('+Math.min(1.03,p.shade*(sp?1.13:1))+') saturate(.94)';
  c.drawImage(im,sx,sy,sw,sh,-w*.5,-h,w,h);c.filter='none';c.restore();
 }
}
function townPaint(canvas,n,specials,arriving=-1,progress=1){
 const c=canvas.getContext('2d'),base=realImage(TOWN_ROOT+'empty.jpg'),glow=realImage(TOWN_ROOT+'glow.jpg');
 n=Math.min(365,Math.max(0,n));
 c.setTransform(canvas.width/1500,0,0,canvas.height/900,0,0);c.clearRect(0,0,1500,900);
 if(base)c.drawImage(base,0,0,1500,900);else{c.fillStyle='#1a2d43';c.fillRect(0,0,1500,900)}
 if(!glow)return;
 // Real lit glass from the supplied emitted-light photograph, used at mapped glass coordinates.
 const samples=townSlots.filter(a=>a[4]&&a[3]>=13&&a[2]>=7&&a[0]>90&&a[0]<1200);
 const rng=rdRng(20271231);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<n;i++){
  const [x,y,w,h,known]=townSlots[i],p=i===arriving?progress:1,sp=specials?.has(i);
  const variation=.91+rng()*.09;
  c.globalAlpha=p*((sp||i===0)?1:variation);
  if(known){
   let pad=2;
   c.drawImage(glow,x-w/2-pad,y-h/2-pad,w+2*pad,h+2*pad,x-w/2-pad,y-h/2-pad,w+2*pad,h+2*pad);
  }else{
   const s=samples[i%samples.length],ww=w*.84,hh=h*.91;
   c.drawImage(glow,s[0]-s[2]/2,s[1]-s[3]/2,s[2],s[3],x-ww/2,y-hh/2,ww,hh);
  }
  if(i===arriving||sp||i===0){
   const R=Math.max(w,h)*1.3,g=c.createRadialGradient(x,y,1,x,y,R);
   g.addColorStop(0,'rgba(255,184,90,.25)');g.addColorStop(1,'rgba(255,184,90,0)');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)
  }
 }
 // Very soft fragmented reflections only where there is a line of sight to the lake.
 const bins=new Map();for(let i=0;i<n;i++){const [x,y,w,h]=townSlots[i];if(y<620)continue;const b=Math.round(x/13)*13;bins.set(b,(bins.get(b)||0)+(i===arriving?progress:1)*h/25)}
 const refl=rdRng(91027);
 for(const [x,k] of bins){
  const strength=Math.min(.58,k*.19);
  for(let j=0;j<21;j++){
   const yy=819+j*4.0+refl()*3,ww=(1+refl()*4+j*.13)*Math.min(1.4,.65+k*.22);
   c.globalAlpha=strength*(1-j/24)*(.28+refl()*.72);c.fillStyle='#f7bd78';c.fillRect(x+(refl()-.5)*9-ww/2,yy,ww,.5+refl()*1.2);
  }
 }
 c.restore();
}
function rdPaint(canvas,id,n,specials,arriving=-1,progress=1){if(id==='roseGarden')return rosePaint(canvas,n,specials,arriving,progress);if(id==='snowGlobe')return snowPaint(canvas,n,specials,arriving,progress,arriving>=0?progress:0);return townPaint(canvas,n,specials,arriving,progress)}
function animateRdWorld(){
 if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 if(theme().id==='snowGlobe')return snowArrival();
 cancelAnimationFrame(animFrame);const id=theme().id,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected),start=performance.now();if(i<0)return;
 function frame(now){if(activePage!=='home'||theme().id!==id){animFrame=0;return}const t=Math.min(1,(now-start)/1100),ease=t*t*(3-2*t);rdPaint($('scene'),id,list.length,specialIndices(list),i,ease);if(t<1)animFrame=requestAnimationFrame(frame);else animFrame=0}
 animFrame=requestAnimationFrame(frame)
}
function rdWorldClick(e){
 const id=theme().id;if(!RD_WORLD_IDS.has(id)||!records.length)return;
 const rect=$('scene').getBoundingClientRect();let x=(e.clientX-rect.left)*1500/rect.width,y=(e.clientY-rect.top)*900/rect.height;if(id==='snowGlobe'){x=(x-750)/SNOW_Z+750;y=(y-450)/SNOW_Z+SNOW_Y}
 const points=id==='roseGarden'?rosePositions:id==='snowGlobe'?(snowHitPoints.length?snowHitPoints:snowPositions.map(p=>snowPose(p,snowClock,snowSpin,0))):townSlots,list=[...records].sort((a,b)=>a.date.localeCompare(b.date));
 let best=-1,d=Infinity;
 for(let i=0;i<Math.min(list.length,365);i++){
  const p=points[i],px=id==='roseGarden'||id==='snowGlobe'?p.x:p[0],py=id==='roseGarden'?(p.glass?p.y:p.y-p.h*.68):id==='snowGlobe'?p.y:p[1];
  const v=Math.hypot(px-x,py-y),r=id==='roseGarden'?(p.glass?91:Math.max(25,p.w*.58)):id==='snowGlobe'?25:Math.max(24,p[3]*.8);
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
   const fade=snowNew?Math.min(1,(now-snowNew.start)/1050):1,idx=snowNew?snowNew.index:-1;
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
