/* Complete photographic states for glass jars and the living coral reef.
   The rendered stage is symbolic; the independent journal count is exact. */
const photoWorldIds=new Set(['jar','jarbow','ocean']);
const oceanEmptySrc='photos/ocean-reef-5x3-empty.webp';
const photoWorldSources={
 jar:{empty:'photos/jar-365-empty-5x3.webp'},
 jarbow:{main:'photos/jarbow-photo-main.webp',early:'photos/jarbow-photo-early.webp',middle:'photos/jarbow-photo-middle.webp'},
 ocean:{empty:oceanEmptySrc,main:'photos/ocean-photo-main.webp',early:'photos/ocean-photo-early.webp',middle:'photos/ocean-photo-middle.webp'}
};
const jarPhotoStages=[
 [0,'early',0,0],[1,'main',0,.02],[2,'early',1,.055],[3,'early',2,.09],
 [6,'early',3,.17],[12,'main',1,.27],[30,'middle',0,.33],
 [70,'middle',1,.42],[120,'main',2,.52],[180,'middle',2,.65],
 [270,'middle',3,.82],[365,'main',3,.96]
];
const oceanPhotoStages=[
 [0,'empty',0,0],[1,'main',0,0],[2,'early',1,0],[4,'early',2,0],
 [8,'main',1,0],[25,'early',3,0],[45,'middle',0,0],[80,'middle',1,0],
 [125,'main',2,0],[205,'middle',2,0],[290,'middle',3,0],[365,'main',3,0]
];
function photoWorldStage(id,n){
 n=Math.max(0,Math.min(365,Math.floor(n)||0));
 const stages=id==='ocean'?oceanPhotoStages:jarPhotoStages;
 let stage=stages[0];
 for(const s of stages){if(s[0]>n)break;stage=s}
 return stage
}
function photoWorldSource(id,stage){return photoWorldSources[id][stage[1]]}
function photoWorldWarmth(c,id,amount,time=0){
 if(amount<=0)return;
 c.save();c.globalCompositeOperation='screen';
 if(id==='ocean'){
   const x=450+Math.sin(time*.43)*55;
   const g=c.createRadialGradient(x,38,4,x,38,480);
   g.addColorStop(0,'rgba(164,237,255,'+(amount*.7)+')');g.addColorStop(.37,'rgba(164,237,255,'+(amount*.20)+')');g.addColorStop(1,'rgba(164,237,255,0)');
   c.fillStyle=g;c.fillRect(0,0,900,540);
 }else{
   const g=c.createRadialGradient(470,270,10,470,270,240);
   g.addColorStop(0,'rgba(255,226,174,'+amount+')');g.addColorStop(1,'rgba(255,226,174,0)');
   c.fillStyle=g;c.fillRect(0,0,900,540)
 }
 c.restore()
}
/* The jar: the photograph of an empty jar, filled with paper scrolls tied with twine.
   Every memory owns a fixed slot in the pile, so a scroll never changes its place. */
const jarPerLayer=14,jarScrollSrc='photos/scroll.png';
const jarLayerY=layer=>684-layer*10.6;
const jarSlots=Array.from({length:365},(_,i)=>{
 const r=artRand((Math.imul(i+1,0x9e3779b1)^0x51f15e)>>>0),layer=Math.floor(i/jarPerLayer),k=(i%jarPerLayer)*5%jarPerLayer;
 if(i===0)return{x:752,y:682,a:-.1,w:132,s:1,tone:0,flip:0,z:0,front:1};
 const u=(k+.5)/jarPerLayer*2-1,back=k%2,front=back?r()*.4:.6+r()*.4,half=(layer<2?66:layer>23?62:80)*(back?1.1:1);
 // Scrolls behind lie higher, smaller and in the shade; some point towards the viewer.
 return{x:750+u*half+(r()-.5)*34*(1-u*u*.6),y:jarLayerY(layer)+(back?-12:6)+(r()-.5)*20-(layer<3?u*u*12:0),a:(r()<.5?-1:1)*(r()<.22?.75+r()*.45:.06+r()*.5),w:(back?112:128)+r()*12,s:r()<.35?.62+r()*.2:.86+r()*.14,tone:Math.floor(r()*4),flip:r()<.5?1:0,z:layer*.34+front*6,front}
});
const jarOrder=jarSlots.map((_,i)=>i).sort((a,b)=>jarSlots[a].z-jarSlots[b].z);
// One kind of paper in daylight, each sheet a little different.
const JAR_TONES=['#fffaf0','#fbf1e0','#fffdf8','#f6e9d4'];
const jarSprites=new Map();
function jarScroll(p,special){
 const depth=p.front>.5?0:1,key=(special?'gold':p.tone)+':'+depth;if(jarSprites.has(key))return jarSprites.get(key);
 const im=realImage(jarScrollSrc);if(!im)return null;
 const W=300,H=Math.round(W*im.naturalHeight/im.naturalWidth),pad=30,t=document.createElement('canvas'),s=document.createElement('canvas');t.width=W;t.height=H;
 const c=t.getContext('2d');c.drawImage(im,0,0,W,H);
 c.globalCompositeOperation='soft-light';c.fillStyle='rgba(255,255,255,.62)';c.fillRect(0,0,W,H);
 if(!special){c.globalCompositeOperation='saturation';c.fillStyle='rgba(140,128,112,.3)';c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='screen';c.fillStyle='rgba(60,56,50,.5)';c.fillRect(0,0,W,H);
 c.globalCompositeOperation='multiply';c.fillStyle=special?'#ffeab8':JAR_TONES[p.tone];c.fillRect(0,0,W,H);
 // Daylight from above, shade underneath.
 const g=c.createLinearGradient(0,H*.15,0,H*.95);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(252,247,240,1)');g.addColorStop(1,'rgba(196,178,158,1)');c.fillStyle=g;c.fillRect(0,0,W,H);
 if(depth){c.fillStyle='rgb(222,208,192)';c.fillRect(0,0,W,H)}
 c.globalCompositeOperation='destination-in';c.drawImage(im,0,0,W,H);
 s.width=W+pad*2;s.height=H+pad*2;const o=s.getContext('2d');o.shadowColor='rgba(38,24,12,.72)';o.shadowBlur=26;o.shadowOffsetY=9;o.drawImage(t,pad,pad);
 const out={s,k:s.width/W,ratio:s.height/s.width};jarSprites.set(key,out);return out
}
function jarDrawScroll(c,p,special,x=p.x,y=p.y,a=p.a,w=p.w){
 const q=jarScroll(p,special);if(!q)return;const W=w*q.k;
 c.save();c.translate(x,y);c.rotate(a);c.scale(p.flip?-p.s:p.s,1);c.drawImage(q.s,-W/2,-W*q.ratio/2,W,W*q.ratio);c.restore()
}
const JAR_ZOOM=1.2,JAR_MID=312;
function jarCloser(c){c.translate(450,270);c.scale(JAR_ZOOM,JAR_ZOOM);c.translate(-450,-JAR_MID)}
// The pile is drawn once for every count, so a falling scroll stays smooth.
let jarPiles=[];
function jarPile(n,specials){
 const key=n+':'+[...specials].filter(i=>i<n).join();let hit=jarPiles.find(p=>p.key===key);if(hit)return hit.s;
 if(!realImage(jarScrollSrc))return null;
 const s=document.createElement('canvas');s.width=640;s.height=840;const c=s.getContext('2d');c.scale(2,2);c.translate(-590,-320);
 for(const i of jarOrder)if(i<n)jarDrawScroll(c,jarSlots[i],specials.has(i));
 const g=c.createLinearGradient(606,0,900,0);for(const [t,a] of [[0,.36],[.14,0],[.86,0],[1,.36]])g.addColorStop(t,'rgba(60,45,30,'+a+')');
 c.globalCompositeOperation='source-atop';c.fillStyle=g;c.fillRect(590,320,320,420);
 jarPiles=[...jarPiles.slice(-2),{key,s}];return s
}
function renderJarScene(c,n,specials=specialIndices()){
 n=Math.max(0,Math.min(365,Math.floor(n)||0));
 const empty=realImage(photoWorldSources.jar.empty);
 realImage(jarScrollSrc); // ready before the first memory falls
 c.save();jarCloser(c);c.scale(.6,.6);
 if(empty)c.drawImage(empty,0,0,1500,900);else{c.fillStyle='#b9aea2';c.fillRect(0,0,1500,900)}
 const pile=n&&empty&&jarPile(n,specials);
 if(pile){
  c.save();c.beginPath();c.moveTo(642,340);c.lineTo(866,340);c.lineTo(868,384);c.quadraticCurveTo(899,398,899,440);
  c.lineTo(896,640);c.quadraticCurveTo(892,722,750,728);c.quadraticCurveTo(616,722,610,640);
  c.lineTo(607,440);c.quadraticCurveTo(607,398,640,384);c.closePath();c.clip();
  c.drawImage(pile,590,320,320,420);
  // The glass keeps its reflections over the paper.
  c.globalAlpha=.13;c.drawImage(empty,0,0,1500,900);c.globalAlpha=1;
  c.restore();
  // The twine hangs outside the glass, so restore it over the scrolls.
  c.save();c.beginPath();c.moveTo(600,330);c.lineTo(925,330);c.lineTo(925,372);c.lineTo(880,388);c.lineTo(818,384);
  c.quadraticCurveTo(872,420,911,505);c.lineTo(904,508);c.quadraticCurveTo(862,424,800,384);c.lineTo(600,376);c.closePath();c.clip();
  c.drawImage(empty,0,0,1500,900);c.restore()
 }
 c.restore();return true
}
function renderPhotoWorldScene(c,id,n,time=null,specials){
 if(id==='jar')return renderJarScene(c,n,specials);
 const stage=photoWorldStage(id,n),im=realImage(photoWorldSource(id,stage));
 // The next photographs and the falling scroll must be ready before the next memory.
 if(im){Object.values(photoWorldSources[id]).forEach(realImage);if(id!=='ocean')realImage(photoRollSrc)}
 if(!im){
   // A passed photo never falls back to the old pasted sprites.
   const fallback=realImage(id==='ocean'?oceanBg:REAL_WORLDS[id]);
   if(fallback)realCover(c,fallback);else{c.fillStyle=id==='ocean'?'#086880':'#d4c2aa';c.fillRect(0,0,900,540)}
   return true
 }
 if(stage[1]==='empty'){
  c.drawImage(im,0,0,900,540);
  if(time!==null)photoWorldWarmth(c,id,.015+.022*(.5+.5*Math.sin(time*.7)),time);
  return true
 }
 const w=im.naturalWidth/2,h=im.naturalHeight/2,col=stage[2]%2,row=Math.floor(stage[2]/2);
 // Remove the tiny contact-sheet edge without changing the photographed subject.
 c.drawImage(im,col*w+2,row*h+2,w-4,h-4,0,0,900,540);
 if(id==='ocean'&&time!==null)photoWorldWarmth(c,id,.015+.022*(.5+.5*Math.sin(time*.7)),time);
 return true
}
const photoRollSrc='photos/animation-paper-roll.webp';
function animatePhotoArrival(id,list,idx){
 premiumStopIdle();oceanStopIdle();cancelAnimationFrame(animFrame);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){drawWorld();return true}
 const canvas=$('scene'),c=canvas.getContext('2d'),n=list.length,start=performance.now();
 const jar=id!=='ocean',duration=jar?1900:950,stage=photoWorldStage(id,n-1),special=!!list[idx]?.special,
  slot=jarSlots[Math.max(0,Math.min(365,n)-1)],roll=id==='jar'?jarScroll({...slot,front:1},special)?.s:jar?realImage(photoRollSrc):null;
 const changed=id==='jar'||photoWorldStage(id,n)!==stage;
 const target=id==='jar'?slot.y*.6:435-(435-139)*stage[3];
 function frame(now){
   if(activePage!=='home'||theme().id!==id){animFrame=0;return}
   const t=Math.min(1,(now-start)/duration);
   c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);
   c.clearRect(0,0,900,540);
   renderPhotoWorldScene(c,id,n-1);
   const reveal=premiumEase(Math.max(0,Math.min(1,(t-(jar ? .65 : .16))/(jar ? .35 : .84))));
   if(changed){c.save();c.globalAlpha=reveal;renderPhotoWorldScene(c,id,n);c.restore()}
   if(jar&&roll&&t<.89){
     const drop=Math.min(1,t/.75),fall=drop*drop,settle=Math.max(0,Math.min(1,(t-.67)/.22));
     const y=-24+(target+24)*fall;
     const x=id==='jar'?450+(slot.x*.6-450)*fall*fall+Math.sin(drop*Math.PI)*6:450+Math.sin(drop*Math.PI)*11;
     const width=id==='jar'?slot.w*.6*360/300:110,height=width*(roll.naturalHeight||roll.height)/(roll.naturalWidth||roll.width);
     // The bow is in front of the paper during its fall, not behind it.
     const bowOpacity=(id==='jarbow'&&y>36&&y<140)||(id==='jar'&&y>194&&y<234)?0:1;
     c.save();if(id==='jar')jarCloser(c);c.globalAlpha=Math.min(1,t*10)*(1-settle)*bowOpacity*(y<120?1:.92);
     c.translate(x,y);c.rotate(id==='jar'?slot.a*fall+(1-fall)*.46:(1-fall)*.46-.12);
     if(id==='jar'&&slot.flip)c.scale(-1,1);c.drawImage(roll,-width/2,-height/2,width,height);c.restore();
   }
   const flash=Math.sin(Math.PI*t)*(list[idx]?.special ? .17 : .08);
   photoWorldWarmth(c,id,flash,t);
   if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);return true
}
