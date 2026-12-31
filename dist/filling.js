"use strict";
/* The jar with a bow, the jewel chest and the ocean are filled one object at a
   time: 365 memories are 365 paper hearts, gems or fish, each with a permanent place.
   Coordinates are 900x540, the same as the photographs of the empty scenes. */
const FILL_WORLDS=new Set(['jarbow','jewels','ocean']);
const fillRng=seed=>{let s=seed;return()=>(s=s*48271%2147483647)/2147483647};
const fillClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const FILL_GEMS='photos/jewels-oblique-sheet.png',FILL_FISH='photos/ocean-fish-atlas.png';
const FILL_PHOTO={jarbow:'photos/jarbow-photo-early.webp',jewels:'photos/jewels-stages-early.webp',ocean:'photos/ocean-reef-5x3-empty.webp'};

const FILL_JARBOW=(()=>{const r=fillRng(41027),per=11,pts=[];let last=-1;
 // The share of a new heart that stays in sight among the hearts already there.
 const seen=(x,y,w,z)=>{const over=pts.filter(p=>p.z>z&&Math.hypot(p.x-x,p.y-y)<(p.w+w)*.45);let free=0;for(let k=0;k<48;k++){const a=k*2.4,q=Math.sqrt((k+.5)/48)*w*.44,X=x+Math.cos(a)*q,Y=y+Math.sin(a)*q*.9;if(!over.some(p=>Math.hypot(p.x-X,(p.y-Y)*1.1)<p.w*.43))free++}return free/48};
 for(let i=0;i<365;i++){
  const layer=Math.floor(i/per),k=(i%per*4+5)%per,u=(k+.5)/per*2-1,half=layer<2?90:layer>30?92:108,w=(i<6?84:64)+r()*14;let kind=Math.floor(r()*7);if(kind===last)kind=(kind+3)%7;last=kind;
  let y=(i?424:420)-layer*7.35-(k%2?8:-2)+(r()-.5)*9-(layer<3?u*u*10:0)-(layer>28?(1-u*u)*(layer-28)*2:0);
  let x=i?452+u*half+(r()-.5)*12:452,z=-i*.09,top=seen(x,y,w,z);
  for(let t=0;t<18&&top<.16;t++){const at=452+(r()*2-1)*half,free=seen(at,y,w,z);if(free>top){top=free;x=at}}
  // Some lie lower, right at the glass, and leave the top of the pile open.
  if(top<.13||i>14&&r()<.2){z=70+i*.01;y=Math.min(424,y+20+r()*16)}
  pts.push({x,y,w,a:(r()-.5)*1.5,flip:r()<.5?1:0,z,kind:i?kind:2,note:r()<.3?1:0});
 }return pts})();
// Matte paper: blush, pink, rose, coral, red, crimson and burgundy.
const HEART_PAPER=[['#f8cdcb','#eeb2b3'],['#f3a9ad','#e58d95'],['#ea7f86','#d9626d'],['#ef8f82','#dd6f66'],['#d4404c','#b92b3a'],['#b3202f','#921524'],['#7a1f33','#5c1324']];
function fillHeart(kind,note,special){
 const key='heart'+(special?'gold':kind)+note;if(fillSprites.has(key))return fillSprites.get(key);
 const W=240,H=228,pad=30,s=document.createElement('canvas'),t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d'),[a,b]=special?['#f6dfa4','#d9ae5b']:HEART_PAPER[kind],r=fillRng(kind*91+note*17+5);
 c.beginPath();c.moveTo(120,222);c.bezierCurveTo(92,186,8,142,6,74);c.bezierCurveTo(4,26,42,4,72,6);c.bezierCurveTo(98,8,114,26,120,46);c.bezierCurveTo(128,24,146,5,172,5);c.bezierCurveTo(206,5,236,32,234,78);c.bezierCurveTo(231,144,148,188,120,222);c.closePath();
 let g=c.createLinearGradient(30,0,190,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.save();c.clip();
 // Paper fibres, a soft bend and a lighter cut edge.
 for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.055)':'rgba(70,10,20,.05)';c.fillRect(r()*W,r()*H,1+r()*2.4,1+r()*1.6)}
 g=c.createLinearGradient(60,30,190,120);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.48,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(60,0,12,.17)');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.lineWidth=4;c.strokeStyle='rgba(255,240,236,.34)';c.stroke();
 if(note&&!special){c.strokeStyle=kind>3?'rgba(255,226,220,.75)':'rgba(92,24,36,.72)';c.lineWidth=4;c.lineCap='round';c.translate(120,92);c.rotate(-.12);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-34,6,-30,-22,-12,-20);c.bezierCurveTo(-4,-19,0,-12,1,-6);c.bezierCurveTo(6,-22,30,-22,28,-2);c.bezierCurveTo(26,12,10,22,2,31);c.stroke()}
 c.restore();s.width=W+pad*2;s.height=H+pad*2;const o=s.getContext('2d');o.shadowColor='rgba(62,10,18,.6)';o.shadowBlur=15;o.shadowOffsetY=7;o.drawImage(t,pad,pad);
 const out={s,k:s.width/W,ratio:s.height/s.width};fillSprites.set(key,out);return out;
}

const FILL_JEWELS=(()=>{const r=fillRng(88013),A=[252,262],B=[590,231],C=[700,289],Q=[348,325],layers=[];
 return Array.from({length:365},(_,i)=>{
  const layer=Math.floor(i/52),l=layers[layer]||(layers[layer]=[]),span=1-layer*.05;let best=[.47,.55],top=-1;
  if(i)for(let k=0;k<40;k++){const u=.5+(r()-.5)*(i<10?.8:1)*span,v=.5+(r()-.5)*(i<10?.7:1)*span,near=l.length?Math.min(...l.map(p=>((p[0]-u)*2.6)**2+(p[1]-v)**2)):1;if(near>top){top=near;best=[u,v]}}
  l.push(best);const [u,v]=best,mid=Math.max(0,1-Math.abs(u-.5)*1.7)*(1-Math.abs(v-.5)*.6);
  const x=A[0]+(B[0]-A[0])*u+(Q[0]-A[0])*v+(C[0]-Q[0]-B[0]+A[0])*u*v,y=A[1]+(B[1]-A[1])*u+(Q[1]-A[1])*v+(C[1]-Q[1]-B[1]+A[1])*u*v;
  return{x,y:y-4-layer*(4.5+9.5*mid),w:(i===0?66:i<8?54:i<30?45:33+r()*13)*(.86+v*.25),a:(r()-.5)*1.1,kind:i<14?[7,3,4,2,9,5,1,10,8,3,7,4,2,9][i]:Math.floor(r()*12),z:layer*10+v*9}
 })})();

const FILL_OCEAN=(()=>{const r=fillRng(60417),pts=[];
 // First come the fish next to us, then small groups, then distant shoals.
 const shoals=Array.from({length:14},(_,g)=>({x:110+(g*283)%690,y:74+(g*97)%250,rx:110+r()*70,ry:38+r()*26,dir:110+(g*283)%690>450?1:-1,kind:[1,5,4,1,0,3,5,3,2,0,5,4,1,5][g],slope:(r()-.5)*.3}));
 for(let i=0;i<365;i++){
  const near=i<9,mid=i<60,w=near?[124,108,98,92,86,82,78,74,72][i]:mid?40+r()*18:22+r()*13,g=shoals[i%14];let best=null,top=-1e9;
  for(let k=0;k<(near||mid?120:40);k++){let x,y;
   if(near){x=215+r()*470;y=95+r()*270}else if(mid){x=135+r()*630;y=60+r()*350}else{const a=r()*Math.PI*2,q=Math.sqrt(r());x=g.x+Math.cos(a)*g.rx*q;y=g.y+Math.sin(a)*g.ry*q+Math.cos(a)*g.rx*q*g.slope;if(k>25||x<105||x>795||y<42||y>400){x=105+r()*690;y=45+r()*340}}
   let gap=200;for(const p of pts)gap=Math.min(gap,Math.hypot(p.x-x,(p.y-y)*1.4)-(p.w+w)*(near?.62:mid?.5:p.w>38?.62:.34));
   if(!near&&!mid)gap+=k>25?-7:r()*2;if(gap>top){top=gap;best=[x,y]}}
  if(!i)best=[440,262];
  pts.push({x:fillClamp(best[0],100,800),y:fillClamp(best[1],40,415),w,a:(r()-.5)*.16,kind:near?[2,1,0,3,5,4,2,0,1][i]:mid?Math.floor(r()*6):g.kind,dir:near||mid?(best[0]>590?1:best[0]<310?-1:r()<.5?-1:1):g.dir,far:near?0:mid?1:2,phase:r()*6.28,z:w})
 }return pts})();
const FILL_POINTS={jarbow:FILL_JARBOW,jewels:FILL_JEWELS,ocean:FILL_OCEAN};
const FILL_ORDER=Object.fromEntries(Object.entries(FILL_POINTS).map(([id,p])=>[id,p.map((_,i)=>i).sort((a,b)=>p[a].z-p[b].z||p[a].y-p[b].y)]));
const FILL_FISH_RECTS=[[37,109,448,313],[526,135,482,278],[1039,95,470,353],[36,635,469,265],[528,641,488,258],[1035,628,487,271]];
const FILL_GEM_RECTS=[[29,73,299,248],[384,86,302,241],[742,82,316,257],[1115,73,293,264],[35,404,266,261],[368,405,305,239],[737,416,306,246],[1100,409,320,265],[26,754,282,263],[375,775,308,242],[748,751,281,270],[1098,758,315,249]];

// Objects are prepared once with their shadow and with the light of the photograph.
const fillSprites=new Map();
function fillSprite(key,src,rect,width,paint){
 if(fillSprites.has(key))return fillSprites.get(key);
 const im=realImage(src);if(!im)return null;
 const [x,y,w,h]=rect||[0,0,im.naturalWidth,im.naturalHeight],H=Math.round(width*h/w),pad=Math.round(width*.12),s=document.createElement('canvas'),t=document.createElement('canvas');
 t.width=width;t.height=H;const c=t.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(im,x,y,w,h,0,0,width,H);c.globalCompositeOperation='source-atop';paint?.(c,width,H);
 s.width=width+pad*2;s.height=H+pad*2;const o=s.getContext('2d');if(!key.startsWith('fish')){o.shadowColor='rgba(38,16,6,.72)';o.shadowBlur=width*.07;o.shadowOffsetY=width*.035}
 o.drawImage(t,pad,pad);const out={s,k:s.width/width,ratio:s.height/s.width};fillSprites.set(key,out);return out;
}
function fillItemSprite(id,i,special){
 const p=FILL_POINTS[id][i];
 if(id==='jarbow')return fillHeart(p.kind,p.note,special);
 if(id==='jewels'){const k=special?[4,10][i%2]:p.kind;return fillSprite('gem'+k,FILL_GEMS,FILL_GEM_RECTS[k],150,(c,w,h)=>{c.globalCompositeOperation='color-dodge';c.fillStyle='rgb(96,96,96)';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-atop';const g=c.createRadialGradient(w*.4,h*.32,0,w*.4,h*.32,w*.5);g.addColorStop(0,'rgba(255,255,255,.3)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)})}
 const k=special?5:p.kind,far=special?0:p.far;
 return fillSprite('fish'+k+far,FILL_FISH,FILL_FISH_RECTS[k],far?130:300,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h),a=[.1,.24,.34][far];g.addColorStop(0,'rgba(64,176,206,'+a+')');g.addColorStop(1,'rgba(8,92,130,'+(a+.12)+')');c.fillStyle=g;c.fillRect(0,0,w,h)});
}
function fillDraw(c,id,i,special,o={}){
 const p=FILL_POINTS[id][i],sp=fillItemSprite(id,i,special);if(!sp)return;
 const size=(o.scale??1)*(special?1.22:1)*p.w*sp.k,x=o.x??p.x,y=o.y??p.y;let sx=1,a=p.a+(o.turn||0);
 if(id==='jarbow'&&p.flip&&!p.note)sx=-1;
 if(id==='ocean'){sx=-p.dir;if(o.time!=null)a+=Math.sin(o.time*1.1+p.phase)*.05}
 c.save();c.globalAlpha=o.alpha??1;c.translate(x,y);
 if(special){const R=p.w*1.05,g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(255,220,130,.7)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R)}
 // The photographs are shown a little taller than 900x540.
 c.scale(1,.9);c.rotate(a);c.scale(sx*(o.squash??1),1);
 c.drawImage(sp.s,-size/2,-size*sp.ratio/2,size,size*sp.ratio);c.restore();
}
function fillClip(c,id){
 c.beginPath();
 if(id==='jarbow'){c.moveTo(326,134);c.lineTo(560,130);c.quadraticCurveTo(600,150,605,205);c.lineTo(604,420);c.quadraticCurveTo(600,454,556,457);c.lineTo(346,457);c.quadraticCurveTo(302,452,299,420);c.lineTo(300,200);c.quadraticCurveTo(303,150,326,134)}
 else if(id==='jewels'){c.moveTo(205,0);c.lineTo(760,0);c.lineTo(733,290);c.lineTo(337,342);c.lineTo(224,250)}
 else c.rect(0,0,900,540);
 c.closePath();c.clip();
}
function fillEmpty(c,id){
 const im=realImage(FILL_PHOTO[id]);
 if(!im){c.fillStyle=id==='ocean'?'#086880':id==='jewels'?'#38241d':'#d4c2aa';c.fillRect(0,0,900,540);return false}
 if(id==='ocean')c.drawImage(im,0,0,900,540);else c.drawImage(im,2,2,im.naturalWidth/2-4,im.naturalHeight/2-4,0,0,900,540);
 return true;
}
function fillPaint(canvas,id,n,specials=null,skip=-1,time=null){
 const c=canvas.getContext('2d');n=fillClamp(Math.floor(n)||0,0,365);
 c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);c.imageSmoothingQuality='high';fillEmpty(c,id);
 c.save();fillClip(c,id);
 for(const i of FILL_ORDER[id]){if(i>=n||i===skip)continue;
  if(id==='ocean'&&time!=null){const p=FILL_OCEAN[i],k=p.far===2?.55:1;fillDraw(c,id,i,specials?.has(i),{time,x:p.x+Math.sin(time*.35+p.phase)*13*k*p.dir,y:p.y+Math.sin(time*.62+p.phase*1.7)*5*k,squash:1+Math.sin(time*4.6+p.phase)*.035})}
  else fillDraw(c,id,i,specials?.has(i))}
 c.restore();
 if(id==='jarbow'&&n){c.save();fillClip(c,id);c.globalCompositeOperation='soft-light';c.globalAlpha=.5;fillEmpty(c,id);c.restore()}
}
function fillWarm(){for(const s of [FILL_GEMS,FILL_FISH])realImage(s)}

function animateFill(){
 const id=theme().id;if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return drawWorld();
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected);if(i<0||i>364)return;
 oceanStopIdle();premiumStopIdle();cancelAnimationFrame(animFrame);
 const canvas=$('scene'),c=canvas.getContext('2d'),sp=specialIndices(list),special=sp.has(i),p=FILL_POINTS[id][i],still=document.createElement('canvas'),start=performance.now(),length=SPARK_DELAY[id]+500;
 still.width=canvas.width;still.height=canvas.height;fillPaint(still,id,list.length,sp,i);
 function frame(now){
  if(theme().id!==id||activePage!=='home'){animFrame=0;return}
  const ms=now-start,t=Math.min(1,ms/SPARK_DELAY[id]),rest=fillClamp((ms-SPARK_DELAY[id])/500,0,1),hop=Math.sin(Math.PI*rest)*(1-rest);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(still,0,0);c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);
  if(id==='ocean'){
   const e=1-Math.pow(1-t,2.4),from=p.dir>0?-130:1030,big=1+(Math.max(1.35,74/p.w)-1)*(1-Math.pow(e,3));
   fillDraw(c,id,i,special,{x:from+(p.x-from)*e,y:p.y+Math.sin(e*Math.PI*2)*26*(1-e),scale:big,turn:Math.sin(t*20)*.05*(1-t),squash:1+Math.sin(ms*.018)*.06*(1-t*.6)});
  }else{
   const e=t*t,from=-40,big=1+(Math.max(1.3,72/p.w)-1)*(1-e),x=(id==='jewels'?470:450)+(p.x-(id==='jewels'?470:450))*e,y=from+(p.y-from)*e-hop*16;
   fillDraw(c,id,i,special,{x:x+Math.sin(t*Math.PI)*9,y,scale:big,turn:(1-e)*(id==='jewels'?2.6:1.1)});
   // The heart slips behind the ribbon, which is tied outside the glass.
   if(id==='jarbow'&&y<175){c.save();c.beginPath();c.moveTo(255,84);c.lineTo(340,56);c.lineTo(650,56);c.lineTo(655,136);c.lineTo(560,128);c.lineTo(500,108);c.lineTo(400,108);c.lineTo(280,136);c.closePath();c.clip();fillEmpty(c,id);c.restore()}
  }
  if(ms<length)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);
}
function fillClick(e){
 const id=theme().id;if(!FILL_WORLDS.has(id)||!records.length)return;
 const [x,y]=scenePoint(e),list=[...records].sort((a,b)=>a.date.localeCompare(b.date));let hit=-1,near=1.05;
 for(const i of FILL_ORDER[id]){if(i>=list.length)continue;const p=FILL_POINTS[id][i],d=Math.hypot(x*900-p.x,(y*540-p.y)*1.4)/Math.max(17,p.w*.52);if(d<1||d<near){near=Math.min(near,Math.max(1,d));hit=i}}
 if(hit>=0)openMemory(list[hit]);
}

/* A soft burst of light marks the place where the new memory has just appeared. */
const SPARK_DELAY={jar:1420,jarbow:1300,jewels:1200,ocean:1700,postcards:1250,custom:1300,books:700,eveningTown:500,garland:450,stars:350,sea:500,tree:300,mandala:500,fireflies:350,snowGlobe:300,roseGarden:500};
const SPARK_COLOR={ocean:'190,240,255',stars:'226,236,255',sea:'222,236,255',snowGlobe:'235,247,255',tree:'214,238,130'};
function sceneCover(){const s=$('scene'),r=s.getBoundingClientRect(),k=Math.max(r.width/s.width,r.height/s.height);return{r,k,dx:(r.width-s.width*k)/2,dy:(r.height-s.height*k)/2,w:s.width*k,h:s.height*k}}
function scenePoint(e){const v=sceneCover();return[(e.clientX-v.r.left-v.dx)/v.w,(e.clientY-v.r.top-v.dy)/v.h]}
function arrivalSpots(id,i,n,list){
 const zoomed=([z,cx,cy],x,y,w,h)=>[[.5+(x-cx)*z/w,.5+(y-cy)*z/h]];
 if(FILL_WORLDS.has(id)){const p=FILL_POINTS[id][i];return[[p.x/900,p.y/540]]}
 if(id==='jar')return[[jarSlots[i].x/1500,jarSlots[i].y/900]];
 if(id==='roseGarden')return[[ROSE_BLOOMS[i][0]/1500,ROSE_BLOOMS[i][1]/900]];
 if(id==='eveningTown'||id==='garland')return zoomed(lightView(id,n),...lightCenter(id,i),1500,900);
 if(id==='books'){const b=libraryBooks[i];return zoomed(libraryView(n),b.x+b.w/2,b.bottom-b.h/2,900,540)}
 if(id==='stars'){const p=realStarPoints[fillClamp(memoryDays(list)[i]-1,0,364)];return[[p[0]/900,p[1]/540]]}
 if(id==='sea'){const p=seaPoint(i);return[[p.x/900,p.y/540]]}
 if(id==='tree'){const p=oakTwigPoints[i];return[[p[0]/900,p[1]/540]]}
 if(id==='fireflies'){const p=craftPts.fireflies?.[i]||firePts[i];return[[p[0]/900,p[1]/540]]}
 if(id==='snowGlobe'){const p=snowHitPoints[i];return p?[[((p.x-750)*SNOW_Z+750)/1500,((p.y-SNOW_Y)*SNOW_Z+450)/900]]:[]}
 if(id==='postcards'){const p=postcardPose(i,n);return[[(p.e+p.a*pcW/2+p.c*pcH*.2)/900,(p.f+p.b*pcW/2+p.d*pcH*.2)/540]]}
 if(id==='custom'){const p=puzzleParts()[i];return p?[[p.x/1000,p.y/1000]]:[]}
 if(id==='mandala'){const g=mandalaInk?.groups[i+1]||[],k=Math.min(6,g.length);return Array.from({length:k},(_,j)=>{const q=g[Math.floor((j+.5)*g.length/k)];return[(q%mandalaW)/mandalaW,Math.floor(q/mandalaW)/mandalaH]})}
 return[];
}
function sparkLeaf(c,size,angle,open,tone=['#7fa63a','#b9d65c','#dcec92']){
 c.save();c.rotate(angle);c.scale(open*size,size*(.35+.65*open));
 const g=c.createLinearGradient(0,-.35,1,.35);g.addColorStop(0,tone[0]);g.addColorStop(.55,tone[1]);g.addColorStop(1,tone[2]);c.fillStyle=g;
 c.beginPath();c.moveTo(0,0);for(const [a,b,x,y] of [[.12,-.2,.26,-.17],[.38,-.36,.5,-.2],[.64,-.33,.74,-.14],[.9,-.17,1,0],[.9,.17,.74,.14],[.64,.33,.5,.2],[.38,.36,.26,.17],[.12,.2,0,0]])c.quadraticCurveTo(a,b,x,y);c.fill();
 c.strokeStyle='rgba(74,104,30,.6)';c.lineWidth=.03;c.beginPath();c.moveTo(-.12,0);c.lineTo(.9,0);c.stroke();c.restore();
}
let sparkFrame=0;
function arrivalSparks(){
 cancelAnimationFrame(sparkFrame);document.querySelector('.arrival-sparks')?.remove();
 if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const id=theme().id,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected);if(i<0||i>364||!(id in SPARK_DELAY))return;
 const scene=$('scene'),box=document.createElement('canvas'),q=Math.min(2,devicePixelRatio||1),W=scene.offsetWidth,H=scene.offsetHeight,c=box.getContext('2d');
 box.className='arrival-sparks';box.width=W*q;box.height=H*q;Object.assign(box.style,{left:scene.offsetLeft+'px',top:scene.offsetTop+'px',width:W+'px',height:H+'px'});scene.after(box);
 const rnd=fillRng(i*977+31),bits=Array.from({length:22},(_,j)=>({a:j*2.4+rnd()*.9,d:22+rnd()*46,s:1+rnd()*2.1,t:rnd()*.25,up:8+rnd()*22})),rgb=SPARK_COLOR[id]||'255,221,140',start=performance.now()+SPARK_DELAY[id],life=id==='tree'?2600:1900;
 function frame(now){
  if(theme().id!==id||activePage!=='home'){box.remove();return}
  const t=(now-start)/life;if(t>=1){box.remove();return}
  c.setTransform(q,0,0,q,0,0);c.clearRect(0,0,W,H);
  if(t>0){const v=sceneCover(),spots=arrivalSpots(id,i,list.length,list),many=spots.length>1?.55:1,out=1-Math.pow(1-t,3),light=Math.sin(Math.PI*Math.min(1,t*1.15))*(t<.87?1:0);
   for(const [fx,fy] of spots){c.save();c.translate(v.dx+fx*v.w,v.dy+fy*v.h);
    const glow=(r,a)=>{const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.35,'rgba('+rgb+','+a*.4+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r)};
    glow(46*many,.62*light);
    if(id==='tree'){const open=1-Math.pow(1-Math.min(1,t/.45),3);c.globalAlpha=t>.7?(1-t)/.3:1;for(const [a,s] of [[-.5,30],[-1.75,25],[-2.7,28]])sparkLeaf(c,s,a+(1-open)*.8,open);c.globalAlpha=1}
    if(id==='stars'||id==='snowGlobe'||id==='sea'){for(const [a,l] of [[0,58],[Math.PI/2,id==='sea'?16:58],[Math.PI/4,id==='sea'?0:20],[-Math.PI/4,id==='sea'?0:20]]){if(!l)continue;c.save();c.rotate(a);const L=l*light+1,g=c.createLinearGradient(-L,0,L,0);g.addColorStop(0,'rgba('+rgb+',0)');g.addColorStop(.5,'rgba(255,255,255,'+light+')');g.addColorStop(1,'rgba('+rgb+',0)');c.fillStyle=g;c.beginPath();c.ellipse(0,0,L,1.5,0,0,6.3);c.fill();c.restore()}}
    else if(id!=='ocean'){c.strokeStyle='rgba('+rgb+','+.5*(1-out)+')';c.lineWidth=1.6;c.beginPath();c.arc(0,0,(8+44*out)*many,0,6.3);c.stroke()}
    for(const b of bits.slice(0,many<1?6:22)){const u=fillClamp((t-b.t)/(1-b.t),0,1);if(!u)continue;const o=1-Math.pow(1-u,2.6),x=Math.cos(b.a)*b.d*o*many,y=Math.sin(b.a)*b.d*o*many*.85-b.up*u*(id==='ocean'?2.2:1);
     c.globalAlpha=Math.sin(Math.PI*Math.min(1,u*1.05))*.95;
     if(id==='ocean'){c.strokeStyle='rgba(235,252,255,.9)';c.lineWidth=1;c.beginPath();c.arc(x,y,b.s*1.5,0,6.3);c.stroke()}
     else{const s=b.s*(1.5+.6*Math.sin(u*18+b.a));c.fillStyle='rgba('+rgb+',1)';c.beginPath();c.moveTo(x,y-s*1.7);c.quadraticCurveTo(x,y,x+s*1.7,y);c.quadraticCurveTo(x,y,x,y+s*1.7);c.quadraticCurveTo(x,y,x-s*1.7,y);c.quadraticCurveTo(x,y,x,y-s*1.7);c.fill()}
    }
    c.restore()}
  }
  sparkFrame=requestAnimationFrame(frame);
 }
 sparkFrame=requestAnimationFrame(frame);
}
