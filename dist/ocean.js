/* A single continuous reef, portrayed by progressively fuller photographic scenes. */
const oceanBg='photos/ocean-reef-5x3-empty.webp',oceanAtlas='photos/ocean-fish-atlas.png';
realImage(oceanBg);
const oceanRects=[[37,109,448,313],[526,135,482,278],[1039,95,470,353],[36,635,469,265],[528,641,488,258],[1035,628,487,271]];
// Foreground schools are bigger/warmer; distant shoals appear blue and smaller.
// The first fish appears in the center before other schools populate the reef.
const oceanSchools=[
 // Long shoals in the distance, a few pairs nearer the reef. Each has
 // its own shape, depth and heading, rather than identical round clusters.
 [405,135,4,.52,310,44,.13], [462,245,4,.60,280,59,-.13],
 [650,184,1,.76,200,55,.12], [330,312,0,.81,205,63,-.14],
 [175,368,2,.92,110,52,-.09], [760,385,3,1.02,103,44,.09]
];
const oceanSequence=[0,1,2,3,4,5,0,1,2,3,0,1,2,3,0,1,0,1,0,1];
const oceanOffsets=[0,0,0,0,0,0];
const oceanMembers=Array.from({length:365},(_,i)=>{let g=oceanSequence[i%oceanSequence.length];return [g,oceanOffsets[g]++]});
const oceanFront=[[450,272,0,1],[630,182,1,.86],[220,211,2,.92],[620,344,3,1.06],[270,347,4,.94],[440,120,4,.67]];
let oceanIdle=0,oceanPoseList=[],oceanTime=0;
const oceanClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function oceanRand(i,k){let z=Math.sin((i+1)*127.1+(k+3)*311.7)*43758.5453123;return z-Math.floor(z)}
function oceanPose(i,n,sp,time=0){
 const [g,j]=oceanMembers[i], [cx,cy,kind,depth0,rx,ry,slope]=oceanSchools[g];
 const individual=i*.917,phase=g*.92+time*.23,dir=g%2?1:-1;
 const angle=j*2.399963229728653+g*.7,rad=Math.sqrt(j/Math.max(1,oceanOffsets[g]-1));
 let px=Math.cos(angle)*rx*rad,py=Math.sin(angle)*ry*rad;
 // Slightly irregular edges, density, and swimming heights are deterministic.
 px+=(oceanRand(i,4)-.5)*23;py+=(oceanRand(i,6)-.5)*18;
 let x=cx+px+Math.sin(phase)*26*dir+Math.sin(individual+time*.82)*6;
 let y=cy+py+slope*px+Math.cos(phase*.86)*8+Math.sin(individual*.7+time*.58)*5;
 let depth=depth0*(.84+oceanRand(i,5)*.27), species=kind;
 // The first handful of memories stay in the foreground, individually visible.
 const front=i<oceanFront.length;
 if(front){const [fx,fy,fkind,fd]=oceanFront[i];x=fx+Math.sin(phase)*24*dir;y=fy+Math.cos(phase*.86)*13;depth=fd;species=fkind}
 const scale=front?Math.max(.60,1/Math.pow(1+Math.max(0,n-1)*.045,.23)):Math.max(.26,1/Math.pow(1+Math.max(0,n-1)*.10,.43));
 let w=(68+oceanRand(i,2)*24)*depth*scale*(sp?1.43:1);
 if(n<=4)w*=1.1;
 const chosen=sp?5:species,rect=oceanRects[chosen],h=w*rect[3]/rect[2];
 const face=(Math.cos(phase)>=0?1:-1)*dir,turn=Math.max(.56,Math.min(1,Math.abs(Math.cos(phase))*3.2));
 const wag=Math.sin(time*5.3+individual)*.032;
 x=oceanClamp(x,w*.7,900-w*.7);y=oceanClamp(y,55+h*.5,452-h*.5);
 return {i,x,y,w,h,rect,depth,face,turn,wag,angle:Math.sin(phase+individual*.23)*.085,sp};
}
function oceanDrawFish(ctx,atlas,p,alpha=1){
 const {x,y,w,h,rect,face,turn,wag,angle,depth}=p;
 ctx.save();ctx.translate(x,y);ctx.rotate(angle*face);ctx.scale(-face*(turn+wag),1);ctx.globalAlpha=alpha*(.58+.38*Math.min(1,depth));
 // No shadows or hard outlines in open water. Distant fish are less saturated.
 if(depth<.92)ctx.filter=`saturate(${.48+depth*.48}) brightness(${.80+depth*.19})`; 
 // A subtle tail swish, with body pivot fixed, to avoid a cardboard glide.
 const [sx,sy,sw,sh]=rect;
 const body=.74,tailW=w*(1-body),bodyW=w*body;
 ctx.drawImage(atlas,sx,sy,sw*body,sh,-w/2,-h/2,bodyW,h);
 ctx.translate(-w/2+bodyW,0);ctx.transform(1,wag*1.9,0,1,0,0);
 ctx.drawImage(atlas,sx+sw*body,sy,sw*(1-body),sh,0,-h/2,tailW*(1+wag*2),h);
 ctx.restore();
}
function renderOcean(canvas,n,preview=false,design=null,specials=null,days=null,time=null){
 const ctx=canvas.getContext('2d');
 ctx.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);
 ctx.clearRect(0,0,900,540);
 fillPaint(canvas,'ocean',n,specials,-1,time);
}
function oceanStopIdle(){if(oceanIdle)cancelAnimationFrame(oceanIdle);oceanIdle=0}
function oceanStartIdle(){
 oceanStopIdle();if(theme().id!=='ocean'||activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches||!records.length)return;
 const canvas=$('scene'),sp=specialIndices(),n=records.length,start=performance.now()-oceanTime*1000;let last=0;
 function tick(now){if(theme().id!=='ocean'||activePage!=='home'||animFrame){oceanIdle=0;return}
 if(!document.hidden&&!document.querySelector('dialog[open]')&&now-last>80){
  last=now;renderOcean(canvas,n,false,prefs.design,sp,null,(now-start)/1000)}
 oceanIdle=requestAnimationFrame(tick)}
 oceanIdle=requestAnimationFrame(tick)
}
function animateOceanArrival(){
 oceanStopIdle();if(theme().id!=='ocean'||activePage!=='home')return;
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));
 const idx=list.findIndex(r=>r.date===selected);if(idx<0)return;
 return animatePhotoArrival('ocean',list,idx);
}
function oceanClick(e){
 if(theme().id==='ocean'&&records.length)showPage('memories');
}
