/* Four fine-art worlds. Original photographic backgrounds and local, real-time effects. */
const PREMIUM_WORLDS = new Set(['jar','jarbow','stars','jewels','aquarium']);
Object.assign(REAL_WORLDS, {
  jar:'photos/memory-jar-empty-5x3.webp', jarbow:'photos/premium-jar.jpg', stars:'photos/gemini-night-lake.webp',
  jewels:'photos/jewels-golden-chest.png', aquarium:'photos/premium-aquarium.jpg'
});
// Photographs are loaded when their world is displayed.
const premiumIsJar=id=>id==='jar'||id==='jarbow';
const premiumClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const premiumEase=t=>t*t*(3-2*t);

// Complete photographic scenes: the gems, velvet, reflections and shadows
// are rendered together. Stages illustrate accumulated memories, not an
// individual count of exposed stones (the diary counter is exact).
const jewelStageSheets={
  early:'photos/jewels-stages-early.webp',
  main:'photos/jewels-stages-main.webp',
  middle:'photos/jewels-stages-middle.webp',
  week1:'photos/jewels-stages-first-week.webp',
  week2:'photos/jewels-stages-second-week.webp'
};
const jewelStages=[
  [0,'early',0],[1,'main',0],[2,'early',1],[3,'early',2],
  [4,'week1',0],[5,'early',3],[6,'week1',1],[7,'week1',2],[8,'week1',3],
  [9,'week2',0],[11,'week2',1],[12,'week2',2],[15,'week2',3],
  [20,'middle',0],[40,'middle',1],
  [70,'main',2],[120,'middle',2],[220,'middle',3],[365,'main',3]
];
// Complete chest stages are loaded on demand.
function jewelStage(n){
  n=Math.max(0,Math.min(365,Math.floor(n)||0));
  if(n===365)return jewelStages.at(-1);
  // Keep the empty and first states exact, and use the lower achieved
  // stage afterwards so a full chest is a genuine end-of-year milestone.
  let result=jewelStages[0];
  for(const stage of jewelStages){if(stage[0]>n)break;result=stage}
  return result;
}
function renderJewelPhoto(c,n){
  const stage=jewelStage(n),im=realImage(jewelStageSheets[stage[1]]);
  if(!im){
    // Never fall back to pasted gemstone sprites while photos load.
    const fallback=realImage(REAL_WORLDS.jewels);
    if(fallback)realCover(c,fallback);
    else{c.fillStyle='#38241d';c.fillRect(0,0,900,540)}
    return true;
  }
  const w=im.naturalWidth/2,h=im.naturalHeight/2,col=stage[2]%2,row=Math.floor(stage[2]/2);
  c.drawImage(im,col*w,row*h,w,h,0,0,900,540);
  return true;
}
function animateJewelPhoto(list,idx){
  premiumStopIdle();cancelAnimationFrame(animFrame);
  const canvas=$('scene'),c=canvas.getContext('2d'),n=list.length;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){drawWorld();return true}
  const start=performance.now(),duration=900,changed=jewelStage(n)!==jewelStage(n-1);
  function frame(now){
    if(activePage!=='home'||theme().id!=='jewels'){animFrame=0;return}
    const t=Math.min(1,(now-start)/duration);
    c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);
    c.clearRect(0,0,900,540);
    if(changed){
      renderJewelPhoto(c,n-1);
      c.save();c.globalAlpha=premiumEase(Math.min(1,t*1.8));renderJewelPhoto(c,n);c.restore();
    }else renderJewelPhoto(c,n);
    // A restrained warm flash acknowledges every save without fabricating
    // a floating stone or a misleading individual hit target.
    const glow=Math.sin(Math.PI*t)*.09*(list[idx]?.special?1.8:1);
    if(glow>0){c.save();c.globalCompositeOperation='screen';let g=c.createRadialGradient(485,285,20,485,285,235);g.addColorStop(0,'rgba(255,213,153,'+glow+')');g.addColorStop(1,'rgba(255,213,153,0)');c.fillStyle=g;c.fillRect(0,0,900,540);c.restore()}
    if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
  }
  animFrame=requestAnimationFrame(frame);return true;
}

// Stable, layered packing in the actual trapezoid of the velvet tray.
const premiumGemSheet='photos/jewels-oblique-sheet.png';
// Legacy sprite is not preloaded; all jewel views use the full-scene photographs.
const premiumGemRects=[[29,73,299,248],[384,86,302,241],[742,82,316,257],[1115,73,293,264],[35,404,266,261],[368,405,305,239],[737,416,306,246],[1100,409,320,265],[26,754,282,263],[375,775,308,242],[748,751,281,270],[1098,758,315,249]];
// The chest is a deep 3/4-view vessel. Project the floor coordinates
// into its photographed opening; higher layers rise onto a natural mound.
const premiumJewelLayerSize=53;
const premiumJewelPoints=(()=>{
  const rng=artRand(88013),pts=[],layers=[];
  const A=[216,279],B=[562,244],C=[707,285],D=[334,325];
  function project(u,v,z){
    const x=A[0]+(B[0]-A[0])*u+(D[0]-A[0])*v+((C[0]-D[0])-(B[0]-A[0]))*u*v;
    const y=A[1]+(B[1]-A[1])*u+(D[1]-A[1])*v+((C[1]-D[1])-(B[1]-A[1]))*u*v;
    return[x,y-z];
  }
  for(let i=0;i<365;i++){
    const layer=Math.floor(i/premiumJewelLayerSize),j=i%premiumJewelLayerSize;
    const l=layers[layer]||(layers[layer]=[]);
    const spanU=Math.min(.93,.35+Math.sqrt((j+1)/premiumJewelLayerSize)*.62)*(1-layer*.054);
    const spanV=Math.min(.9,.44+Math.sqrt((j+1)/premiumJewelLayerSize)*.52)*(1-layer*.049);
    let best=[.54,.34],scoreBest=-1;
    if(i>0)for(let k=0;k<28;k++){
      const u=.5+(rng()-.5)*spanU,v=.49+(rng()-.5)*spanV;
      const score=l.length?Math.min(...l.map(p=>((p[0]-u)*2.8)**2+(p[1]-v)**2)):1;
      if(score>scoreBest){scoreBest=score;best=[u,v]}
    }
    l.push(best);
    // Initial small collection rests partially below the rim. Upper levels
    // are slightly raised towards the centre, as on a pile of loose gems.
    const center=1-Math.abs(best[0]-.5)*1.65;
    const z=-6+layer*(8.3+center*5.6);
    const p=project(best[0],best[1],z);
    if(i<6)p[1]+=14-i*1.5;
    pts.push([p[0],p[1],layer,best[1]]);
  }
  return pts;
})();
function premiumJewelRect(i){
  const r=realRandom(i); const k=artSpecials.has(i)?(r()<.55?4:10):Math.floor(r()*premiumGemRects.length);
  return premiumGemRects[k];
}
function premiumDrawGem(c,p,i,opts={}){
  const [x,y,w,h,a]=p,sp=artSpecials.has(i),im=realImage(premiumGemSheet),r=premiumJewelRect(i);
  if(!im)return false;
  const ih=w*r[3]/r[2]*.82;
  // Separate contact shadow on the velvet, then the physical stone.
  c.save();c.globalAlpha*=opts.alpha??1;
  c.translate(x,y);c.rotate(a||0);
  const sh=c.createRadialGradient(0,ih*.33,0,0,ih*.33,w*.61);
  sh.addColorStop(0,'#1d0805cc');sh.addColorStop(.52,'#1d08057a');sh.addColorStop(1,'#1d080500');
  c.save();c.translate(0,ih*.24);c.scale(1,.43);c.translate(0,-ih*.24);c.fillStyle=sh;c.beginPath();c.arc(0,ih*.33,w*.61,0,Math.PI*2);c.fill();c.restore();
  c.shadowColor='#260c07ae';c.shadowBlur=Math.max(1.3,w*.075);c.shadowOffsetX=w*.045;c.shadowOffsetY=w*.095;
  c.drawImage(im,...r,-w/2,-ih/2,w,ih);c.restore();
  if(sp)premiumSpark(c,x+w*.18,y-ih*.23,Math.min(4.2,w*.13),.72,'#fff0cd');
  return true;
}
const premiumFishPoints=realPointSet(117942,158,93,584,275);
function premiumPosition(id,i,n){
  const r=realRandom(i),day=realSeqDay(i);
  if(id==='stars'){
    const [x,y]=realStarPoints[day-1];
    // Greater variation in apparent magnitude, with only a few bright stars.
    const s=i===0?3.55:i<4?1.76+r()*.5:.68+Math.pow(r(),3.0)*1.66;
    return[x,y,artSpecials.has(i)?Math.max(2.05,s*1.10):s,0,0];
  }
  if(id==='jarbow'){const [x,y,w,h,a]=premiumPosition('jar',i,n);return[x,50+y*.94,w,h,a]}
  if(id==='jar'){
    // Four depth rows of seven rolls in each layer, packed bottom to top.
    // Logical coordinates match the original 5:3 glass photograph.
    if(i===0)return[450,433,66,35,-.18];
    const layer=Math.floor(i/28),k=i%28,depth=Math.floor(k/7),col=k%7;
    const offsets=[0,-1,1,-2,2,-3,3];
    const u=offsets[(col+(layer%3===1?2:layer%3===2?1:0))%7];
    const step=34.5*(1-.013*layer),x=450+u*step+(r()-.5)*13+(depth%2?5:-5);
    const bowl=(1-Math.pow(Math.abs(u)/3.5,2))*5;
    const y=435-depth*9.3-layer*21.4+bowl+(r()-.5)*10+Math.max(0,layer-9)*Math.abs(u)*1.1;
    const rollW=i<5?48:40+r()*8;
    return[premiumClamp(x,336,564),y,rollW,rollW*.54,(r()-.5)*1.9];
  }
  if(id==='jewels'){
    const [x,y,layer,v]=premiumJewelPoints[i]||premiumJewelPoints[364];
    const perspective=.87+v*.26;
    const size=(i===0?54:i<6?47:i<16?38:layer<2?30:layer<5?32:38)*perspective*(.87+r()*.30);
    return[x,y,size,size*.76,(r()-.5)*1.19];
  }
  const centers=[[330,151],[540,103],[675,174],[427,231],[594,254],[236,259],[710,305],[326,326],[484,331],[594,382],[398,402]],group=i%11,k=Math.floor(i/11),ctr=centers[group%centers.length],angle=k*2.39996323,rad=Math.sqrt(k/34),x=ctr[0]+Math.cos(angle)*rad*78+(r()-.5)*9,y=ctr[1]+Math.sin(angle)*rad*38+Math.cos(angle)*rad*13*(group%2?1:-1),size=(i<5?47:i<11?34:i<30?26:12+r()*10)*(0.88+r()*.24);
  return[x,y,size,size*.64,(r()-.5)*.08];
}
function premiumSpark(c,x,y,r,alpha=1,col='#fff2d1'){
  c.save();c.globalCompositeOperation='screen';c.globalAlpha*=alpha;
  realGlow(c,x,y,r*3.2,col,.82);
  let len=r*2.4;
  for(let a of [0,Math.PI/2]){
    c.save();c.translate(x,y);c.rotate(a);
    const g=c.createLinearGradient(-len,0,len,0);g.addColorStop(0,col+'00');g.addColorStop(.5,'#ffffff');g.addColorStop(1,col+'00');
    c.fillStyle=g;c.fillRect(-len,-Math.max(.35,r*.08),len*2,Math.max(.7,r*.16));c.restore()
  }
  artEllipse(c,x,y,Math.max(.45,r*.25),Math.max(.45,r*.25),'#ffffff');c.restore()
}
// Crisp astrophotography star rendering (v64): pinpoint cores, power-law brightness, restrained halo.
function premiumStarSpark(c,x,y,r,alpha=1,col='#e8efff'){
  c.save();c.translate(x,y);c.globalCompositeOperation='screen';
  c.globalAlpha*=alpha;
  realGlow(c,0,0,r*3.6,col,.48);
  realGlow(c,0,0,r*.9,'#ffffff',.72);
  c.restore()
}
function premiumNightStar(c,x,y,r,i){
  const quiet=artDifficult.has(i),sp=artSpecials.has(i)&&!quiet,day=realSeqDay(i),tone=(day*73)%17;
  const hero=(i===0||i===19||i===64||i===128||i===211||i===297)&&!quiet;
  const bright=hero||sp||(day%19===0);
  const mid=!bright&&(day%5===0);
  const col=hero?'#f5f7ff':sp?'#ffe8c8':tone===0?'#ffe8c8':tone<5?'#cadeff':'#f2f6ff';
  const alt=Math.max(.38,Math.min(1,1-.55*Math.pow(Math.max(0,y)/380,2.4)));
  const pr=quiet?.95:hero?2.7:bright?2:mid?1.55:1.2;const near=i<45?1.55:1;
  c.save();c.translate(x,y);c.scale(near,near);c.globalCompositeOperation='screen';
  c.globalAlpha*=alt*(quiet?.55:1);
  // Subtle tight optical halo only for brighter stars.
  if(hero||bright){
    realGlow(c,0,0,pr*(hero?5.2:3.2),col,hero?.52:.30);
    realGlow(c,0,0,pr*1.9,col,hero?.65:.40);
  }else if(mid){
    realGlow(c,0,0,pr*2.8,col,.3);
  }else realGlow(c,0,0,pr*2.6,col,.24);
  // Razor-sharp tiny pinpoint core.
  artEllipse(c,0,0,pr*(hero?1.0:bright?.9:.78),pr*(hero?1.0:bright?.9:.78),hero||bright?'#ffffff':'#f6f9ffe6');
  // Hair-thin diffraction rays ONLY on the 6 hero stars.
  if(hero){
    const len=pr*6.5;
    for(const a of [0,Math.PI/2]){
      c.save();c.rotate(a);const ray=c.createLinearGradient(-len,0,len,0);
      ray.addColorStop(0,col+'00');ray.addColorStop(.5,col+'70');ray.addColorStop(1,col+'00');
      c.fillStyle=ray;c.fillRect(-len,-.22,len*2,.44);c.restore()
    }
  }
  c.restore();
  // Ultra-subtle water reflection glint for hero stars only.
  if(hero){
    const ry=468+(380-Math.min(380,y))*.14;
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=.24;
    artEllipse(c,x,ry,pr*3.2,.45,col+'cc');
    c.restore();
  }
}
function premiumItem(c,id,p,i,opts={}){
  let [x,y,w,h,a]=p;const sp=artSpecials.has(i),qu=realRandom(i);
  if(id==='stars'){
    premiumNightStar(c,x,y,w,i);return
  }
  if(id==='jewels'&&premiumDrawGem(c,p,i,opts))return;
  const key=premiumIsJar(id)?'scroll':realSpriteFor(id,i),im=realImage('photos/'+key+'.png');
  if(!im)return;
  let ih=w*im.naturalHeight/im.naturalWidth;
  c.save();c.translate(x,y);c.rotate(a||0);c.globalAlpha*=opts.alpha??1;
  if(id==='aquarium'){
    const orig=key==='guppy'?1:-1,dir=opts.direction??((i%11)%2?1:-1);
    c.scale(dir*orig*(opts.squash??1),1);
    c.filter='saturate(.95) brightness('+(.91+qu()*.14)+')';
  }else{
    c.shadowColor=premiumIsJar(id)?'#55351c70':'#000611ca';c.shadowBlur=Math.max(1,w*.095);c.shadowOffsetY=Math.max(1,w*.065);
    if(premiumIsJar(id)){
      const tint=Math.floor(qu()*6);
      const tones=['brightness(1.09) saturate(.72)','sepia(.55) hue-rotate(317deg) saturate(.62) brightness(1.06)','sepia(.62) hue-rotate(54deg) saturate(.56) brightness(1.04)','sepia(.55) hue-rotate(197deg) saturate(.48) brightness(1.06)','sepia(.55) hue-rotate(132deg) saturate(.45) brightness(1.03)','sepia(.3) saturate(.85) brightness(.96)'];
      let tone=sp?'sepia(.72) saturate(1.55) brightness(1.05)':tones[tint];
      c.filter=tone;
    }else c.filter=sp?'brightness(1.24) saturate(1.16)':'brightness(1.13)';
  }
  c.drawImage(im,-w/2,-ih/2,w,ih);c.restore();
  if(sp&&id==='jewels')premiumSpark(c,x+w*.17,y-ih*.22,Math.min(4.1,w*.20),.92);
  if(sp&&premiumIsJar(id))premiumSpark(c,x+w*.23,y-ih*.20,Math.min(3,w*.12),.65);
  if(sp&&id==='aquarium')premiumSpark(c,x+w*.12,y-ih*.26,Math.min(3.2,w*.07),.56,'#ffe6a4');
}
function premiumFishPose(p,i,t){
  const r=realRandom(i),phase=(i%11)*1.47+(r()-.5)*.55,speed=.25+((i%11)%3)*.035,swim=phase+t*speed,amp=12+r()*9;
  const dir=Math.cos(swim)>=0?1:-1;
  return{p:[p[0]+amp*Math.sin(swim),p[1]+(3+r()*5)*Math.sin(swim*1.53+phase),p[2],p[3],.045*Math.sin(swim*1.6)],
    direction:dir,squash:Math.max(.24,Math.pow(Math.abs(Math.cos(swim)),.28))*(.95+.05*Math.sin(t*5.2+phase))}
}
function premiumWater(c,t){
  c.save();c.globalCompositeOperation='screen';
  for(let k=0;k<4;k++){let x=325+k*108+Math.sin(t*.38+k)*22,g=c.createLinearGradient(x,0,x-160,315);
    g.addColorStop(0,'#a3faec13');g.addColorStop(1,'#b3ffda00');c.fillStyle=g;c.beginPath();c.moveTo(x-16,0);c.lineTo(x+18,0);c.lineTo(x-134,350);c.lineTo(x-191,350);c.closePath();c.fill()}
  for(let k=0;k<11;k++){let y=515-((t*19+k*47)%530),x=72+(k%3)*16+Math.sin(y*.022+k)*8,r=1.2+(k%4)*.56;c.strokeStyle='#c2f3db54';c.lineWidth=.6;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()}
  c.restore();
}
function renderPremiumScene(c,id,n,d,time=null,omit=-1){
  if(id==='jewels')return renderJewelPhoto(c,Math.max(0,n-(omit>=0?1:0)));
  if(premiumIsJar(id))return renderPhotoWorldScene(c,id,Math.max(0,n-(omit>=0?1:0)));
  const image=realImage(REAL_WORLDS[id]);if(!image)return false;
  if(id==='stars')c.drawImage(image,0,0,900,540);else realCover(c,image);
  let items=Array.from({length:n},(_,i)=>({i,p:artPosition(id,i,n)})).filter(q=>q.i!==omit);
  if(id==='aquarium'){
    if(time!==null)premiumWater(c,time);
    items.sort((a,b)=>a.p[2]-b.p[2]);
    c.save();c.beginPath();c.rect(9,14,882,498);c.clip();
    for(const q of items){const pose=time!==null?premiumFishPose(q.p,q.i,time):{p:q.p};premiumItem(c,id,pose.p,q.i,pose)}
    c.restore();return true
  }
  if(premiumIsJar(id))items.sort((a,b)=>Math.floor(a.i/28)-Math.floor(b.i/28)||a.p[1]-b.p[1]);
  if(id==='jewels')items.sort((a,b)=>(Math.floor(a.i/premiumJewelLayerSize)-Math.floor(b.i/premiumJewelLayerSize))||a.p[1]-b.p[1]);
  c.save();
  if(id==='jarbow'){
    // Leave the satin bow and its tails in front of the glass.
    c.beginPath();c.moveTo(342,146);c.bezierCurveTo(298,166,297,202,302,339);c.lineTo(304,447);
    c.quadraticCurveTo(311,479,450,482);c.quadraticCurveTo(589,479,595,447);c.lineTo(595,218);c.quadraticCurveTo(595,169,557,146);c.closePath();c.clip();
  }else if(id==='jar'){
    c.beginPath();c.moveTo(347,113);c.lineTo(553,113);c.lineTo(553,146);
    c.bezierCurveTo(578,155,587,177,587,198);c.lineTo(587,426);
    c.quadraticCurveTo(582,453,450,462);c.quadraticCurveTo(318,453,313,426);
    c.lineTo(313,198);c.bezierCurveTo(313,177,322,155,347,146);c.closePath();c.clip();
  }else if(id==='jewels'){
    // Foreground rim stays in front of loose stones. The pile is free to
    // rise above it, while the carved outer walls remain untouched.
    c.beginPath();c.moveTo(207,278);c.lineTo(205,180);c.lineTo(380,135);c.lineTo(595,144);c.lineTo(716,282);c.lineTo(334,325);c.closePath();c.clip();
  }
  for(const q of items)premiumItem(c,id,q.p,q.i);
  c.restore();
  if(premiumIsJar(id)&&n){
    // Glass highlights pass across the pile, so the rolls look behind the glass.
    const g=c.createLinearGradient(313,0,587,0);g.addColorStop(0,'#ffffff00');g.addColorStop(.055,'#fff8e022');g.addColorStop(.12,'#ffffff00');g.addColorStop(.9,'#ffffff00');g.addColorStop(.955,'#fff8e022');g.addColorStop(1,'#ffffff00');
    c.save();c.fillStyle=g;c.fillRect(313,165,274,277);c.restore();
  }
  return true
}
let premiumRAF=0,premiumBase=null;
function premiumStopIdle(){if(premiumRAF)cancelAnimationFrame(premiumRAF);premiumRAF=0}
function premiumList(id){return [...records].sort((a,b)=>a.date.localeCompare(b.date))}
function premiumWithState(list,fn){
  const old=[artSpecials,artDays,artDesign,artDifficult];artDifficult=difficultIndices(list);artSpecials=specialIndices(list);artDays=memoryDays(list);artDesign=cleanWorldDesign(theme().id,prefs.design);
  try{return fn()}finally{[artSpecials,artDays,artDesign,artDifficult]=old}
}
function premiumStartIdle(){
  premiumStopIdle();
  const id=theme().id;if(!['stars','aquarium'].includes(id)||activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches||!realSceneReady(id,prefs.design))return;
  const list=premiumList(id);if(!list.length)return;
  const canvas=$('scene'),ctx=canvas.getContext('2d');
  premiumBase=document.createElement('canvas');premiumBase.width=canvas.width;premiumBase.height=canvas.height;premiumBase.getContext('2d').drawImage(canvas,0,0);
  let last=0,start=performance.now();
  function frame(now){
    if(activePage!=='home'||theme().id!==id||animFrame){premiumRAF=0;return}
    if(!document.hidden&&!document.querySelector('dialog[open]')&&now-last>(list.length>160?85:50)){
      last=now;const time=(now-start)/1000;
      premiumWithState(list,()=>{
        ctx.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);ctx.clearRect(0,0,900,540);
        if(id==='aquarium')renderPremiumScene(ctx,id,list.length,prefs.design,time);
        else{
          ctx.drawImage(premiumBase,0,0,900,540);
          // Only a handful sparkle at once; the saved objects stay exactly where they are.
          for(let i=0;i<list.length;i++){
            const phase=(time*.18+(i*0.61803398875))%1,flash=Math.pow(Math.max(0,Math.sin(phase*Math.PI*2)),24);
            if(artDifficult.has(i)||flash<.06||(id==='jewels'&&(i%3!==0||i<list.length-65)))continue;
            let [x,y,w]=artPosition(id,i,list.length);if(id==='jewels'){x+=w*.15;y-=w*.19}
            if(id==='stars'){if(w<1.3||i%5!==0)continue;premiumStarSpark(ctx,x,y,w*.65,flash*.34,'#dbe8ff');}else premiumSpark(ctx,x,y,Math.min(4.2,w*.17),flash*.75,'#fff0c2');
          }
        }
      });
    }
    premiumRAF=requestAnimationFrame(frame);
  }
  premiumRAF=requestAnimationFrame(frame)
}
function premiumAnimateAddition(){
  const id=theme().id;
  if(!PREMIUM_WORLDS.has(id)||(!premiumIsJar(id)&&!realSceneReady(id,prefs.design)))return false;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return true;
  const list=premiumList(id),idx=list.findIndex(r=>r.date===selected);if(idx<0)return false;
  if(id==='jewels')return animateJewelPhoto(list,idx);
  if(premiumIsJar(id))return animatePhotoArrival(id,list,idx);
  premiumStopIdle();cancelAnimationFrame(animFrame);
  const canvas=$('scene'),c=canvas.getContext('2d'),base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
  let target;premiumWithState(list,()=>{const b=base.getContext('2d');b.setTransform(base.width/900,0,0,base.height/540,0,0);renderPremiumScene(b,id,list.length,prefs.design,null,idx);target=artPosition(id,idx,list.length)});
  const duration=premiumIsJar(id)?1800:id==='stars'?2200:id==='jewels'?1450:1650,start=performance.now();
  function frame(now){
    if(activePage!=='home'||theme().id!==id){animFrame=0;return}
    const t=Math.min(1,(now-start)/duration);
    premiumWithState(list,()=>{
      c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);c.drawImage(base,0,0,900,540);
      let [x,y,w,h,a]=target;
      if(id==='stars'){
        let e=premiumEase(Math.min(1,t*1.7));c.save();c.globalAlpha=e;premiumItem(c,id,[x,y,w*(1+.65*Math.sin(Math.PI*e)),h,a],idx);c.restore();
        if(!artDifficult.has(idx))premiumStarSpark(c,x,y,w*(.75+1.65*Math.sin(Math.PI*t)),Math.sin(Math.PI*t),'#d6e6ff')
      }else if(premiumIsJar(id)){
        const roll=premiumEase(Math.min(1,t/.30)),fall=Math.max(0,(t-.30)/.70),e=fall<.82?Math.pow(fall/.82,1.7):1;
        let sy=45+(y-45)*e-(fall>.82?Math.sin((fall-.82)/.18*Math.PI)*8:0),sx=450+(x-450)*e;
        if(t<.30){
          c.save();c.globalAlpha=1-roll;artPaper(c,450,48,104-34*roll,58-27*roll,'#ead8b5',-.12*roll,true);c.restore();
        }
        let sc=1.18-(.18*e);const alpha=id==='jarbow'&&sy>57&&sy<146?.10:sy>91&&sy<112?.56:Math.min(1,roll*1.5);
        premiumItem(c,id,[sx,sy,w*sc,h*sc,a*e],idx,{alpha});
      }else if(id==='jewels'){
        const fall=premiumClamp(t/.77,0,1),e=fall*fall,sy=42+(y-42)*e-(t>.77?Math.sin((t-.77)/.23*Math.PI)*9:0);
        premiumItem(c,id,[450+(x-450)*e,sy,w*(1.2-.2*e),h,a+Math.PI*(1-e)],idx);
        if(t>.65)premiumSpark(c,x,y,w*.34,Math.sin((t-.65)/.35*Math.PI));
      }else{
        let e=premiumEase(t),sx=970+(x-970)*e,sy=y+32*Math.sin(Math.PI*e);
        premiumWater(c,t*2);premiumItem(c,id,[sx,sy,w,h,a],idx,{direction:-1,squash:.93+.07*Math.sin(t*27)});
      }
    });
    if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
  }
  animFrame=requestAnimationFrame(frame);return true
}
