/* Complete photographic states for glass jars and the living coral reef.
   The rendered stage is symbolic; the independent journal count is exact. */
const photoWorldIds=new Set(['jar','jarbow','ocean']);
const oceanEmptySrc='photos/ocean-reef-5x3-empty.webp';
const photoWorldSources={
 jar:{main:'photos/jar-photo-main.webp',early:'photos/jar-photo-early.webp',middle:'photos/jar-photo-middle.webp'},
 jarbow:{main:'photos/jarbow-photo-main.webp',early:'photos/jarbow-photo-early.webp',middle:'photos/jarbow-photo-middle.webp'},
 ocean:{empty:oceanEmptySrc,main:'photos/ocean-photo-main.webp',early:'photos/ocean-photo-early.webp',middle:'photos/ocean-photo-middle.webp'}
};
const jarPhotoStages=[
 [0,'early',0,0],[1,'main',0,.02],[2,'early',1,.055],[3,'early',2,.09],
 [4,'early',3,.17],[12,'main',1,.27],[28,'middle',0,.33],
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
function renderPhotoWorldScene(c,id,n,time=null){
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
 const jar=id!=='ocean',duration=jar?1900:950,stage=photoWorldStage(id,n-1),roll=jar?realImage(photoRollSrc):null;
 const changed=photoWorldStage(id,n)!==stage;
 const target=435-(435-139)*stage[3];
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
     const x=450+Math.sin(drop*Math.PI)*11;
     const width=id==='jar'?132:110,height=width*(roll.naturalHeight||roll.height)/(roll.naturalWidth||roll.width);
     // The bow is in front of the paper during its fall, not behind it.
     const bowOpacity=id==='jarbow'&&y>36&&y<140?0:1;
     c.save();c.globalAlpha=Math.min(1,t*10)*(1-settle)*bowOpacity*(y<120?1:.92);
     c.translate(x,y);c.rotate((1-fall)*.46-.12);
     c.drawImage(roll,-width/2,-height/2,width,height);c.restore();
   }
   const flash=Math.sin(Math.PI*t)*(list[idx]?.special ? .17 : .08);
   photoWorldWarmth(c,id,flash,t);
   if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);return true
}
