/* Real Gemini photographs, aligned in a single scene. Each day reveals
   another small patch of the actual reflected moonlight; never a painted icon. */
const moonSeaFull='photos/gemini-moon-sea-full.webp';
const moonSeaEmpty='photos/gemini-moon-sea-empty.webp';
REAL_WORLDS.sea=moonSeaEmpty;
realImage(moonSeaFull);realImage(moonSeaEmpty);
let moonSeaCache=null;
function moonSeaLayers(){
  const fullIm=realImage(moonSeaFull),emptyIm=realImage(moonSeaEmpty);
  if(!fullIm||!emptyIm)return null;
  if(moonSeaCache)return moonSeaCache;
  const make=()=>{const cv=document.createElement('canvas');cv.width=900;cv.height=540;return cv};
  const base=make(),full=make(),mask=make(),overlay=make();
  const bc=base.getContext('2d',{willReadFrequently:true}),fc=full.getContext('2d',{willReadFrequently:true});
  bc.drawImage(emptyIm,0,0,900,540);fc.drawImage(fullIm,0,0,900,540);
  const bd=bc.getImageData(0,0,900,540).data,fd=fc.getImageData(0,0,900,540).data;
  const lum=(d,p)=>d[p]*.2126+d[p+1]*.7152+d[p+2]*.0722;
  // Only select pixels which genuinely belong to the photographed reflection.
  // The 4:5 central crop (234..666) contains them all.
  const candidates=[];
  for(let y=223;y<=533;y+=3)for(let x=250;x<=650;x+=3){
    const p=(y*900+x)*4,v=lum(fd,p),delta=v-lum(bd,p);
    if(v>57&&delta>24)candidates.push({x,y,v,delta,min:Infinity});
  }
  // Start with one particularly bright, near wave. Further patches naturally
  // spread throughout the path instead of forming a uniform row of dots.
  const first=candidates.filter(p=>p.y>300&&p.y<390&&Math.abs(p.x-450)<52)
    .sort((a,b)=>(b.delta+b.v*.35)-(a.delta+a.v*.35))[0]||{x:450,y:426,v:120,delta:80,min:Infinity};
  const points=[],rng=artRand(732009);
  let chosen=first;
  for(let i=0;i<365;i++){
    const depth=Math.max(0,Math.min(1,(chosen.y-222)/318));
    const w=(i===0?42:20+depth*27)*(i===0?1:.85+rng()*.34);
    const h=(i===0?8:2.7+depth*5.8)*(i===0?1:.86+rng()*.32);
    points.push({x:chosen.x,y:chosen.y,w,h,depth});
    let best=null,score=-1;
    for(const p of candidates){
      const d=((p.x-chosen.x)/1.65)**2+(p.y-chosen.y)**2;
      p.min=Math.min(p.min,d);
      if(i<4&&p.y>425)continue;
      const quality=.65+Math.min(1,p.delta/120)*.6;
      const s=p.min*quality*(.86+rng()*.28);
      if(s>score){best=p;score=s}
    }
    chosen=best||first;
  }
  moonSeaCache={base,full,mask,overlay,points};return moonSeaCache
}
function seaPoint(i){return moonSeaLayers()?.points[Math.max(0,Math.min(364,i))]||{x:450,y:420,w:22,h:7,depth:.5}}
function seaLightMask(c,p,alpha=1){
  c.save();c.translate(p.x,p.y);c.scale(p.w,p.h);c.globalAlpha=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,'#ffffff');g.addColorStop(.31,'#ffffffde');g.addColorStop(.61,'#ffffff80');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function seaGlint(c,p,special,alpha=1){
  // Special memories get a tiny, warm shimmer within an authentic reflection.
  if(!special&&alpha<.01)return;
  const {x,y,depth}=p,w=(special?15:11)+depth*13,h=.95+depth*.95;
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=alpha;
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,special?'#fff5d8d9':'#e7f3ffb0');g.addColorStop(.38,special?'#ffe4ae80':'#cbdcf959');g.addColorStop(1,'#ffffff00');
  c.translate(x,y);c.scale(w,h*2.7);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
}
function renderMoonSea(canvas,n,preview,design,specials,days,lightProgress=n){
  const layers=moonSeaLayers(),c=canvas.getContext('2d');
  c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);
  if(!layers){
    const im=realImage(moonSeaEmpty);
    if(im)c.drawImage(im,0,0,900,540);
    else{c.fillStyle='#10283e';c.fillRect(0,0,900,540)}
    return
  }
  if(!specials&&preview)specials=new Set(Array.from({length:13},(_,i)=>i*29+4));
  c.drawImage(layers.base,0,0);
  lightProgress=Math.max(0,Math.min(365,lightProgress));
  if(!lightProgress)return;
  // The already photographed path emerges continuously, with individual
  // wave crests glowing a little more on the dates that were saved.
  if(lightProgress>=365)c.drawImage(layers.full,0,0);
  else {
    const progress=lightProgress/365;
    const undercoat=Math.pow(progress,.65)*.92;
    c.save();c.globalAlpha=undercoat;
    c.beginPath();c.rect(0,222,900,318);c.clip();c.drawImage(layers.full,0,0);c.restore();
    const m=layers.mask.getContext('2d'),o=layers.overlay.getContext('2d');
    m.clearRect(0,0,900,540);
    for(let i=0;i<Math.ceil(lightProgress);i++){
      const part=Math.min(1,lightProgress-i);
      seaLightMask(m,layers.points[i],part*(i===0 ? .86 : .46+.30*progress))
    }
    o.globalCompositeOperation='source-over';o.clearRect(0,0,900,540);o.drawImage(layers.full,0,0);
    o.globalCompositeOperation='destination-in';o.drawImage(layers.mask,0,0);
    o.globalCompositeOperation='source-over';c.drawImage(layers.overlay,0,0);
    // In the last weeks, smoothly reveal the exact final image.
    const finish=Math.max(0,(lightProgress-318)/47);
    if(finish){c.save();c.globalAlpha=finish*finish;c.drawImage(layers.full,0,0);c.restore()}
  }
  for(let i=0;i<n;i++)if(lightProgress>i)seaGlint(c,seaPoint(i),specials?.has(i),Math.min(1,lightProgress-i)*(specials?.has(i)?.8:(n>=365?0:.6*Math.max(.42,1-n/110))))
}
function animateMoonSea(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
  const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected);
  if(idx<0||!moonSeaLayers())return;cancelAnimationFrame(animFrame);
  const canvas=$('scene'),start=performance.now(),days=memoryDays(list),specials=specialIndices(list),p=seaPoint(idx);
  function frame(now){
    if(theme().id!=='sea'||activePage!=='home'){animFrame=0;return}
    let t=Math.min(1,(now-start)/2200),e=t*t*(3-2*t);
    renderMoonSea(canvas,list.length,false,prefs.design,specials,days,idx===list.length-1?idx+e:list.length);
    const c=canvas.getContext('2d');seaGlint(c,p,specials.has(idx),Math.sin(Math.PI*t)*.9);
    if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
  }
  animFrame=requestAnimationFrame(frame)
}
function moonSeaClick(e){
  if(theme().id!=='sea'||!records.length||!moonSeaLayers())return;
  const box=$('scene').getBoundingClientRect(),scale=Math.max(box.width/900,box.height/540);
  const x=(e.clientX-box.left+(900*scale-box.width)/2)/scale;
  const y=(e.clientY-box.top+(540*scale-box.height)/2)/scale;
  const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));
  let best=-1,dist=19;
  for(let i=0;i<list.length;i++){let p=seaPoint(i),d=Math.hypot((x-p.x)*.68,y-p.y);if(d<dist){best=i;dist=d}}
  if(best>=0)openMemory(list[best])
}
