/* Complete photographic states for glass jars and the living coral reef.
   The rendered stage is symbolic; the independent journal count is exact. */
const photoWorldIds=new Set(['jar','jarbow','ocean']);
const oceanEmptySrc='photos/ocean-reef-5x3-empty.webp';
const photoWorldSources={
 jar:{empty:'photos/jar-365-empty-5x3.webp',full:'photos/jar-365-mini-scrolls-v2-5x3.webp'},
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
/* The jar: two pixel-aligned 1500x900 photographs, empty and full. Every memory
   owns a fixed slot in the pile. Buried layers show the full photograph, and the
   newest scrolls on top are cut-outs of the loose scrolls from the same photo. */
const jarPerLayer=14,jarScrollCuts=[
 {cx:624.5,cy:805,angle:.567,path:[[588,788],[592,780],[598,776.5],[604,776.5],[626,789],[656,810.5],[661,816],[660,825],[654,832],[645,834.5],[640,832],[615,815],[589,799]]},
 {cx:589,cy:773,angle:-.285,path:[[537.5,777],[540,774],[583,761],[588,760],[632,748.5],[636,749],[640,757],[639.5,766],[638,769.5],[612,777],[606,775.5],[594,778.5],[590,784],[545,798],[540,794]]}
];
const jarLayerY=layer=>690-layer*11.9;
const jarSlots=Array.from({length:365},(_,i)=>{
 const r=artRand((Math.imul(i+1,0x9e3779b1)^0x51f15e)>>>0),layer=Math.floor(i/jarPerLayer),k=(i%jarPerLayer)*5%jarPerLayer;
 if(i===0)return{x:752,y:694,a:-.2,cut:0};
 const u=(k+.5)/jarPerLayer*2-1,back=k%2,half=layer<2?92:layer>23?98:107;
 return{x:750+u*half+(r()-.5)*10,y:jarLayerY(layer)+(back?-9:7)+(r()-.5)*9-(layer<2?u*u*12:0),a:(r()-.5)*1.7,cut:r()<.5?0:1}
});
let jarScrollSprites=null;
function jarScrolls(full){
 if(jarScrollSprites)return jarScrollSprites;
 return jarScrollSprites=jarScrollCuts.map(({cx,cy,angle,path})=>{
  const s=document.createElement('canvas');s.width=240;s.height=120;const c=s.getContext('2d');
  c.translate(120,60);c.scale(2,2);c.rotate(-angle);c.translate(-cx,-cy);
  c.beginPath();path.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.clip();
  c.drawImage(full,0,0,1500,900);
  // Warm the open-air highlights to match the light inside the glass.
  c.globalCompositeOperation='multiply';c.fillStyle='#fbf2e6';c.fill();
  return s
 })
}
function jarDrawScroll(c,sprite,x,y,a){
 c.save();c.translate(x,y);c.rotate(a);c.shadowColor='rgba(52,33,14,.5)';c.shadowBlur=5;c.shadowOffsetY=2;
 c.drawImage(sprite,-60,-30,120,60);c.restore()
}
const JAR_ZOOM=1.2,JAR_MID=312;
function jarCloser(c){c.translate(450,270);c.scale(JAR_ZOOM,JAR_ZOOM);c.translate(-450,-JAR_MID)}
function renderJarScene(c,n){
 n=Math.max(0,Math.min(365,Math.floor(n)||0));
 const empty=realImage(photoWorldSources.jar.empty),full=realImage(photoWorldSources.jar.full);
 c.save();jarCloser(c);c.scale(.6,.6);
 const base=n===365&&full?full:empty;
 if(base)c.drawImage(base,0,0,1500,900);else{c.fillStyle='#b9aea2';c.fillRect(0,0,1500,900)}
 if(n&&n<365&&empty&&full){
  const layer=Math.floor((n-1)/jarPerLayer),buried=layer-2;
  c.save();c.beginPath();c.moveTo(642,340);c.lineTo(866,340);c.lineTo(868,384);c.quadraticCurveTo(899,398,899,440);
  c.lineTo(896,640);c.quadraticCurveTo(892,722,750,728);c.quadraticCurveTo(616,722,610,640);
  c.lineTo(607,440);c.quadraticCurveTo(607,398,640,384);c.closePath();c.clip();
  if(buried>=0){const y=jarLayerY(buried);c.save();c.beginPath();c.rect(590,y,330,740-y);c.clip();c.drawImage(full,0,0,1500,900);c.restore()}
  const sprites=jarScrolls(full);
  jarSlots.slice(Math.max(0,buried)*jarPerLayer,n).map((p,i)=>({p,l:Math.floor(i/jarPerLayer)})).sort((a,b)=>a.l-b.l||a.p.y-b.p.y)
   .forEach(({p})=>jarDrawScroll(c,sprites[p.cut],p.x,p.y,p.a));
  c.restore();
  // The twine hangs outside the glass, so restore it over the scrolls.
  c.save();c.beginPath();c.moveTo(600,330);c.lineTo(925,330);c.lineTo(925,372);c.lineTo(880,388);c.lineTo(818,384);
  c.quadraticCurveTo(872,420,911,505);c.lineTo(904,508);c.quadraticCurveTo(862,424,800,384);c.lineTo(600,376);c.closePath();c.clip();
  c.drawImage(layer>22?full:empty,0,0,1500,900);c.restore()
 }
 c.restore();return true
}
function renderPhotoWorldScene(c,id,n,time=null){
 if(id==='jar')return renderJarScene(c,n);
 const stage=photoWorldStage(id,n),im=realImage(photoWorldSource(id,stage));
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
realImage(photoRollSrc);
function animatePhotoArrival(id,list,idx){
 premiumStopIdle();oceanStopIdle();cancelAnimationFrame(animFrame);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){drawWorld();return true}
 const canvas=$('scene'),c=canvas.getContext('2d'),n=list.length,start=performance.now();
 const jar=id!=='ocean',duration=jar?1900:950,stage=photoWorldStage(id,n-1),fullJar=id==='jar'?realImage(photoWorldSources.jar.full):null,
  slot=jarSlots[Math.max(0,Math.min(365,n)-1)],roll=id==='jar'?fullJar&&jarScrolls(fullJar)[slot.cut]:jar?realImage(photoRollSrc):null;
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
     const width=id==='jar'?72:110,height=width*(roll.naturalHeight||roll.height)/(roll.naturalWidth||roll.width);
     // The bow is in front of the paper during its fall, not behind it.
     const bowOpacity=(id==='jarbow'&&y>36&&y<140)||(id==='jar'&&y>194&&y<234)?0:1;
     c.save();if(id==='jar')jarCloser(c);c.globalAlpha=Math.min(1,t*10)*(1-settle)*bowOpacity*(y<120?1:.92);
     c.translate(x,y);c.rotate(id==='jar'?slot.a*fall+(1-fall)*.46:(1-fall)*.46-.12);
     c.drawImage(roll,-width/2,-height/2,width,height);c.restore();
   }
   const flash=Math.sin(Math.PI*t)*(list[idx]?.special ? .17 : .08);
   photoWorldWarmth(c,id,flash,t);
   if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);return true
}
