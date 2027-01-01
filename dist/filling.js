"use strict";
/* The jar with a bow is filled with 365 paper hearts. The jewel chest and the ocean
   are always the real photographs; between two of them each memory uncovers one more
   gem or fish of the next photograph.
   Coordinates are 900x540, the same as the photographs of the empty scenes. */
const FILL_WORLDS=new Set(['jarbow','jewels','ocean']);
const fillRng=seed=>{let s=seed;return()=>(s=s*48271%2147483647)/2147483647};
const fillClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const FILL_PHOTO={jarbow:'photos/jarbow-champagne.webp'};

// The photographed jar stands a little closer than the one the hearts were laid out for.
const jarX=x=>452+(x-452)*1.08,jarY=y=>504-(466-y)*1.076;
const FILL_JARBOW=(()=>{const r=fillRng(41027),per=11;let last=-1;return Array.from({length:365},(_,i)=>{
 const layer=Math.floor(i/per),k=(i%per*4+5)%per,u=(k+.5)/per*2-1,half=layer<2?90:layer>30?92:108,w=(i<6?84:64)+r()*14;let kind=Math.floor(r()*7);if(kind===last)kind=(kind+3)%7;last=kind;
 const x=i?452+u*half+(r()-.5)*12:452,y=(i?424:420)-layer*7.35-(k%2?8:-2)+(r()-.5)*9-(layer<3?u*u*10:0)-(layer>28?(1-u*u)*(layer-28)*2:0);
 return{x:jarX(x),y:jarY(y),w:w*.98,a:(r()-.5)*1.5,flip:r()<.5?1:0,z:-layer+r()*9+(r()<.17?60:0),kind:i?kind:2,note:r()<.3?1:0}
})})();
// Matte paper: blush, pink, rose, coral, red, crimson and burgundy.
const HEART_PAPER=[['#fbeae3','#f0d3ca'],['#f4cfcc','#e6b3b3'],['#e3a3a8','#cf848d'],['#f7ddd5','#eac3ba'],['#b9485a','#9d3246'],['#982a40','#7b1b2f'],['#6f1a2e','#531020']];
function fillHeart(kind,note,special){
 const key='heart'+(special?'gold':kind)+note;if(fillSprites.has(key))return fillSprites.get(key);
 const W=240,H=228,pad=30,s=document.createElement('canvas'),t=document.createElement('canvas');t.width=W;t.height=H;const c=t.getContext('2d'),[a,b]=special?['#f6dfa4','#d9ae5b']:HEART_PAPER[kind],r=fillRng(kind*91+note*17+5);
 c.beginPath();c.moveTo(120,222);c.bezierCurveTo(92,186,8,142,6,74);c.bezierCurveTo(4,26,42,4,72,6);c.bezierCurveTo(98,8,114,26,120,46);c.bezierCurveTo(128,24,146,5,172,5);c.bezierCurveTo(206,5,236,32,234,78);c.bezierCurveTo(231,144,148,188,120,222);c.closePath();
 let g=c.createLinearGradient(30,0,190,H);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fill();c.save();c.clip();
 // Paper fibres, a soft bend and a lighter cut edge.
 for(let i=0;i<2600;i++){c.fillStyle=r()<.5?'rgba(255,255,255,.055)':'rgba(70,10,20,.05)';c.fillRect(r()*W,r()*H,1+r()*2.4,1+r()*1.6)}
 g=c.createLinearGradient(60,30,190,120);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.48,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(60,30,10,.13)');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.lineWidth=3;c.strokeStyle='rgba(255,250,242,.4)';c.stroke();
 if(note&&!special){c.strokeStyle=kind>3?'rgba(255,226,220,.75)':'rgba(92,24,36,.72)';c.lineWidth=4;c.lineCap='round';c.translate(120,92);c.rotate(-.12);c.beginPath();c.moveTo(0,30);c.bezierCurveTo(-34,6,-30,-22,-12,-20);c.bezierCurveTo(-4,-19,0,-12,1,-6);c.bezierCurveTo(6,-22,30,-22,28,-2);c.bezierCurveTo(26,12,10,22,2,31);c.stroke()}
 c.restore();s.width=W+pad*2;s.height=H+pad*2;const o=s.getContext('2d');o.shadowColor='rgba(58,32,18,.42)';o.shadowBlur=17;o.shadowOffsetY=6;o.drawImage(t,pad,pad);
 const out={s,k:s.width/W,ratio:s.height/s.width};fillSprites.set(key,out);return out;
}

const FILL_POINTS={jarbow:FILL_JARBOW};
const FILL_ORDER=Object.fromEntries(Object.entries(FILL_POINTS).map(([id,p])=>[id,p.map((_,i)=>i).sort((a,b)=>p[a].z-p[b].z||p[a].y-p[b].y)]));
const fillSprites=new Map();
function fillDraw(c,id,i,special,o={}){
 const p=FILL_POINTS[id][i],sp=fillHeart(p.kind,p.note,special);
 const size=(o.scale??1)*(special?1.22:1)*p.w*sp.k,x=o.x??p.x,y=o.y??p.y;let sx=1,a=p.a+(o.turn||0);
 if(id==='jarbow'&&p.flip&&!p.note)sx=-1;
 c.save();c.globalAlpha=o.alpha??1;c.translate(x,y);
 if(special){const R=p.w*1.05,g=c.createRadialGradient(0,0,0,0,0,R);g.addColorStop(0,'rgba(255,220,130,.7)');g.addColorStop(1,'rgba(255,220,130,0)');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R)}
 // The photographs are shown a little taller than 900x540.
 c.scale(1,.9);c.rotate(a);c.scale(sx*(o.squash??1),1);
 c.drawImage(sp.s,-size/2,-size*sp.ratio/2,size,size*sp.ratio);c.restore();
}
function fillClip(c){
 c.save();c.transform(1.08,0,0,1.076,452-452*1.08,504-466*1.076);c.beginPath();c.moveTo(326,134);c.lineTo(560,130);c.quadraticCurveTo(600,150,605,205);c.lineTo(604,420);c.quadraticCurveTo(600,454,556,457);c.lineTo(346,457);c.quadraticCurveTo(302,452,299,420);c.lineTo(300,200);c.quadraticCurveTo(303,150,326,134);c.closePath();c.restore();c.clip();
}
function fillEmpty(c,id){
 const im=realImage(FILL_PHOTO[id]);if(!im){c.fillStyle='#d4c2aa';c.fillRect(0,0,900,540);return}
 c.drawImage(im,0,0,900,540);
}
function fillPaint(canvas,id,n,specials=null,skip=-1,time=null){
 const c=canvas.getContext('2d');n=fillClamp(Math.floor(n)||0,0,365);
 c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);c.imageSmoothingQuality='high';
 if(id!=='jarbow'){stepPaint(c,id,n);if(specials)for(const i of specials)if(i<n)stepShine(c,id,i,.5);if(id==='ocean'&&time!==null)photoWorldWarmth(c,id,.015+.022*(.5+.5*Math.sin(time*.7)),time);return}
 fillEmpty(c,id);c.save();fillClip(c);
 for(const i of FILL_ORDER[id])if(i<n&&i!==skip&&i!==n-1)fillDraw(c,id,i,specials?.has(i));
 // The newest heart always lies on top; the next one lets it settle into the pile.
 if(n&&n-1!==skip)fillDraw(c,id,n-1,specials?.has(n-1));
 c.restore();
 if(n){c.save();fillClip(c);c.globalCompositeOperation='soft-light';c.globalAlpha=.5;fillEmpty(c,id);c.restore()}
}
function fillWarm(){}

/* Photographs of the chest and the reef, uncovered piece by piece. */
// Up to JEWEL_LOOSE every gem lies on the velvet by itself; later they form a pile.
const JEWEL_LOOSE=31,JEWEL_STEPS=[...jewelStages.filter(s=>s[0]<=9),[JEWEL_LOOSE,'middle',1],...jewelStages.filter(s=>s[0]>40)];
const stepList=id=>id==='jewels'?JEWEL_STEPS:oceanPhotoStages;
function stepAt(id,n){const l=stepList(id);let i=0;while(i<l.length-1&&l[i+1][0]<=n)i++;return i}
function stepPhoto(c,id,i){
 const [,sheet,cell]=stepList(id)[i],im=realImage((id==='jewels'?jewelStageSheets:photoWorldSources.ocean)[sheet]);if(!im)return false;
 if(sheet==='empty')c.drawImage(im,0,0,900,540);else{const w=im.naturalWidth/2,h=im.naturalHeight/2,p=id==='ocean'?2:0;c.drawImage(im,cell%2*w+p,Math.floor(cell/2)*h+p,w-2*p,h-2*p,0,0,900,540)}
 return true;
}
const stepLabels=new Map(),stepLayers=new Map();
function stepLabel(id,end){
 const key=id+'-'+end;if(stepLabels.has(key))return stepLabels.get(key);
 const im=realImage('photos/steps/'+key+'.png');if(!im)return null;
 const s=document.createElement('canvas');s.width=900;s.height=540;const c=s.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0);
 const d=c.getImageData(0,0,900,540).data,l=new Uint8Array(486000);for(let i=0;i<l.length;i++)l[i]=d[i*4];stepLabels.set(key,l);return l;
}
// The pieces from..to of the next photograph, with soft edges.
function stepLayer(id,next,from,to){
 const key=id+next+':'+from+':'+to;if(stepLayers.has(key))return stepLayers.get(key);
 const labels=stepLabel(id,stepList(id)[next][0]);if(!labels)return null;
 const m=document.createElement('canvas'),o=document.createElement('canvas');for(const x of [m,o]){x.width=900;x.height=540}
 const mc=m.getContext('2d'),im=mc.createImageData(900,540),on=i=>labels[i]>=from&&labels[i]<=to?1:0;
 for(let y=1;y<539;y++)for(let x=1;x<899;x++){const i=y*900+x,v=on(i)*4+(on(i-1)+on(i+1)+on(i-900)+on(i+900))*2+on(i-901)+on(i-899)+on(i+899)+on(i+901);if(v)im.data[i*4+3]=Math.min(255,v*16+15)}
 mc.putImageData(im,0,0);const c=o.getContext('2d');if(!stepPhoto(c,id,next))return null;
 c.globalCompositeOperation='destination-in';c.drawImage(m,0,0);
 if(stepLayers.size>7)stepLayers.delete(stepLayers.keys().next().value);stepLayers.set(key,o);return o;
}
// Which photograph lies below, and how many pieces of the next one are uncovered.
function stepPlace(id,n){const l=stepList(id),i=stepAt(id,n),loose=id==='jewels'&&l[i][0]===9&&n>9;return{i,below:loose?0:i,part:loose?n:n-l[i][0]}}
function stepPaint(c,id,n){
 const {i,below,part}=stepPlace(id,n);
 if(!stepPhoto(c,id,below)){const im=realImage(id==='ocean'?oceanEmptySrc:REAL_WORLDS.jewels);if(im)c.drawImage(im,0,0,900,540);else{c.fillStyle=id==='ocean'?'#086880':'#38241d';c.fillRect(0,0,900,540)}return}
 if(part){const o=stepLayer(id,i+1,1,part);if(o)c.drawImage(o,0,0);else stepPhoto(c,id,i)}
}
function stepShine(c,id,i,light){const [x,y]=STEP_SPOTS[id][i];premiumSpark(c,x,y,id==='ocean'?3:4.5,light,'#ffe9b4')}
function animateSteps(id,n,i,sp){
 const canvas=$('scene'),c=canvas.getContext('2d'),before=document.createElement('canvas'),after=document.createElement('canvas'),start=performance.now(),l=stepList(id),{i:at}=stepPlace(id,n-1),label=at<9&&id==='jewels'?0:id==='jewels'&&at===9?n:n-l[at][0],own=label&&l[at+1]?.[0]-l[at][0]>1?stepLayer(id,at+1,label,label):null,[x,y]=STEP_SPOTS[id][n-1];
 for(const [b,k] of [[before,n-1],[after,n]]){b.width=canvas.width;b.height=canvas.height;fillPaint(b,id,k,sp)}
 function frame(now){
  if(theme().id!==id||activePage!=='home'){animFrame=0;return}
  const ms=now-start,t=Math.min(1,ms/SPARK_DELAY[id]),show=fillClamp((ms-SPARK_DELAY[id]*(own?.86:.35))/600,0,1);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(before,0,0);
  if(show){c.globalAlpha=premiumEase(show);c.drawImage(after,0,0);c.globalAlpha=1}
  if(own&&show<1){ // the very gem or fish of the photograph travels to its place
   c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.save();c.globalAlpha=Math.min(1,t*4)*(1-show);
   const e=id==='ocean'?1-Math.pow(1-t,2.6):t*t,big=1+.9*(1-e);c.translate(x+(id==='ocean'?(x>450?230:-230)*(1-e):0),y+(id==='ocean'?Math.sin(t*6)*10*(1-e):-(y+20)*(1-e)));c.scale(big,big);c.translate(-x,-y);c.drawImage(own,0,0);c.restore();
  }
  if(ms<SPARK_DELAY[id]+650)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);
}

function animateFill(){
 const id=theme().id;if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return drawWorld();
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected);if(i<0||i>364)return;
 oceanStopIdle();premiumStopIdle();cancelAnimationFrame(animFrame);
 const sp=specialIndices(list);if(id!=='jarbow')return i===list.length-1?animateSteps(id,list.length,i,sp):drawWorld();
 const canvas=$('scene'),c=canvas.getContext('2d'),special=sp.has(i),p=FILL_POINTS[id][i],still=document.createElement('canvas'),start=performance.now(),length=SPARK_DELAY[id]+500;
 still.width=canvas.width;still.height=canvas.height;fillPaint(still,id,list.length,sp,i);
 function frame(now){
  if(theme().id!==id||activePage!=='home'){animFrame=0;return}
  const ms=now-start,t=Math.min(1,ms/SPARK_DELAY[id]),rest=fillClamp((ms-SPARK_DELAY[id])/500,0,1),hop=Math.sin(Math.PI*rest)*(1-rest);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(still,0,0);c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);
  {
   const e=t*t,from=-40,big=1+(Math.max(1.3,72/p.w)-1)*(1-e),x=450+(p.x-450)*e,y=from+(p.y-from)*e-hop*16;
   fillDraw(c,id,i,special,{x:x+Math.sin(t*Math.PI)*9,y,scale:big,turn:(1-e)*1.1});
   // The heart slips behind the ribbon, which is tied outside the glass.
   if(y<190){c.save();c.beginPath();for(const [a,b] of [[255,84],[340,56],[650,56],[655,136],[560,128],[500,108],[400,108],[280,136]])c.lineTo(jarX(a),jarY(b));c.closePath();c.clip();fillEmpty(c,id);c.restore()}
  }
  if(ms<length)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);
}
function fillClick(e){
 const id=theme().id;if(!FILL_WORLDS.has(id)||!records.length)return;
 if(id!=='jarbow'){showPage('memories');return}
 const [x,y]=scenePoint(e),list=[...records].sort((a,b)=>a.date.localeCompare(b.date));let hit=-1,near=1.05;
 for(const i of FILL_ORDER[id]){if(i>=list.length)continue;const p=FILL_POINTS[id][i],d=Math.hypot(x*900-p.x,(y*540-p.y)*1.4)/Math.max(17,p.w*.52);if(d<1||d<near){near=Math.min(near,Math.max(1,d));hit=i}}
 if(hit>=0)openMemory(list[hit]);
}

/* A soft burst of light marks the place where the new memory has just appeared. */
const SPARK_DELAY={jar:1420,hourglass:950,jarbow:1300,jewels:1200,ocean:1700,postcards:1250,custom:1300,books:700,eveningTown:500,garland:450,stars:350,sea:500,tree:300,mandala:500,fireflies:350,snowGlobe:300,roseGarden:500};
const SPARK_COLOR={ocean:'190,240,255',stars:'226,236,255',sea:'222,236,255',snowGlobe:'235,247,255',tree:'214,238,130'};
function sceneCover(){const s=$('scene'),r=s.getBoundingClientRect(),k=Math.max(r.width/s.width,r.height/s.height);return{r,k,dx:(r.width-s.width*k)/2,dy:(r.height-s.height*k)/2,w:s.width*k,h:s.height*k}}
function scenePoint(e){const v=sceneCover();return[(e.clientX-v.r.left-v.dx)/v.w,(e.clientY-v.r.top-v.dy)/v.h]}
function arrivalSpots(id,i,n,list){
 const zoomed=([z,cx,cy],x,y,w,h)=>[[.5+(x-cx)*z/w,.5+(y-cy)*z/h]];
 if(STEP_SPOTS[id]){const p=STEP_SPOTS[id][i];return[[p[0]/900,p[1]/540]]}
 if(id==='jarbow'){const p=FILL_JARBOW[i];return[[p.x/900,p.y/540]]}
 if(id==='jar')return zoomed([JAR_ZOOM,450,JAR_MID],...jarRest(i+1),900,540);
 if(id==='roseGarden'){const p=ROSE_LIST[ROSE_EVENTS[i]];return[[p[0]/1500,p[1]/900]]};
 if(id==='eveningTown'||id==='garland')return zoomed(lightView(id,n),...lightCenter(id,i),1500,900);
 if(id==='books'){const b=libraryBooks[i];return zoomed(libraryView(n),b.x+b.w/2,b.bottom-b.h/2,900,540)}
 if(id==='stars'){const p=realStarPoints[fillClamp(memoryDays(list)[i]-1,0,364)];return[[p[0]/900,p[1]/540]]}
 if(id==='sea'){const p=seaPoint(i);return[[p.x/900,p.y/540]]}
 if(id==='tree'){const p=oakTwigPoints[i];return[[p[0]/900,p[1]/540]]}
 if(id==='hourglass'){const p=hourglassSpot(i,n);return[[p[0]/900,p[1]/540]]}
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
