/* Natural photographic growth: no oversized pasted leaves or flower sprites.
   Each entry unveils a small part of a real photographic plant community,
   365 entries reveal the entire mature tree / blooming field. */
const floraBg={garden:BLOOM_BG,tree:'photos/bare-oak-original.webp',tulips:'photos/tulip-plot.webp'};
const floraFull={garden:BLOOM_FULL,tree:'photos/oak-full.webp',tulips:'photos/tulip-plot-atlas.png'};
const floraSpring='photos/oak-budding.webp',floraRich='photos/oak-spring-full.webp';
[...Object.values(floraBg),...Object.values(floraFull),floraSpring,floraRich].forEach(realImage);
const floraClamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const floraW=900,floraH=540;
function floraCanvas(){const c=document.createElement('canvas');c.width=floraW;c.height=floraH;return c}
const floraMask=floraCanvas(),floraPhotoLayer=floraCanvas();
/* One precisely sized planting plot, viewed vertically from above.
   19 rows with 19 bulbs, plus a twentieth bulb in four staggered rows:
   19 × 19 + 4 = exactly 365. No photo clipping or prefilled plants. */
const tulipPlotGrid=(()=>{
 const center=9,order=Array.from({length:19},(_,i)=>i).sort((a,b)=>Math.abs(a-center)-Math.abs(b-center)||a-b);
 const extra=new Set([2,6,12,16]),rows=[];
 const colors=[2,2,5,5,1,1,1,0,0,0,3,3,3,4,4,4,2,5,5];
 const hash=(i,j)=>{const f=Math.sin(i*12.9898+j*78.233+2)*43758.5453;return f-Math.floor(f)};
 for(const row of order){
 const count=extra.has(row)?20:19;
 const columns=Array.from({length:count},(_,j)=>j).sort((a,b)=>Math.abs(a-(count-1)/2)-Math.abs(b-(count-1)/2)||a-b);
 for(const col of columns){
 const x=84+(732/(count-1))*col+(hash(row,col)-.5)*11;
 const y=84+732*row/18+(hash(col,row+37)-.5)*10;
 const angle=(hash(row+41,col)*2-1)*Math.PI;
 const size=61+hash(row+7,col+11)*10;
 rows.push({x,y,angle,size,color:colors[row],variant:Math.floor(hash(row+2,col+19)*2),row,col});
 }}
 // Plant out from a central patch in natural, adjacent rows. The camera
 // follows the actual growing area and reveals the full plot progressively.
 rows.sort((a,b)=>Math.max(Math.abs(a.row-9),Math.abs(a.x-450)/40.66)-Math.max(Math.abs(b.row-9),Math.abs(b.x-450)/40.66)||Math.hypot(a.x-450,a.y-450)-Math.hypot(b.x-450,b.y-450));
 return rows;
})();
let tulipSceneView={left:0,top:0,size:900};
function tulipView(n){
 if(n<=0)return {left:0,top:0,size:900};
 const points=tulipPlotGrid.slice(0,n);
 let edge=0;for(const p of points)edge=Math.max(edge,Math.abs(p.x-450),Math.abs(p.y-450));
 const size=Math.min(900,Math.max(285,2*edge+160,285+615*Math.pow(n/365,.95)));
 return {left:(900-size)/2,top:(900-size)/2,size};
}
let tulipPlotTiles=null;
function tulipTiles(atlas){
 if(tulipPlotTiles)return tulipPlotTiles;
 const c=document.createElement('canvas');c.width=atlas.naturalWidth;c.height=atlas.naturalHeight;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(atlas,0,0);
 const {data}=cx.getImageData(0,0,c.width,c.height),tiles=[];
 for(let r=0;r<3;r++)for(let k=0;k<4;k++){
 const x0=Math.floor(c.width*k/4),x1=Math.floor(c.width*(k+1)/4),y0=Math.floor(c.height*r/3),y1=Math.floor(c.height*(r+1)/3);
 let minX=x1,minY=y1,maxX=x0,maxY=y0;
 for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){
 const at=(y*c.width+x)*4;if(data[at+3]>45){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}
 }
 if(maxX<=minX||maxY<=minY){minX=x0;maxX=x1-1;minY=y0;maxY=y1-1}
 const sw=maxX-minX+1,sh=maxY-minY+1,out=document.createElement('canvas');out.width=112;out.height=112;const o=out.getContext('2d'),scale=Math.min(96/sw,96/sh),w=sw*scale,h=sh*scale;
 // Pre-render a soft, natural contact shadow. Each plant remains exactly
 // one isolated photographed tulip with an intact flower, never a crop
 // from a filled field.
 o.shadowColor='rgba(25,17,10,.25)';o.shadowBlur=3;o.shadowOffsetX=2;o.shadowOffsetY=3;
 o.drawImage(atlas,minX,minY,sw,sh,(112-w)/2,(112-h)/2,w,h);
 tiles.push(out)
 }
 return(tulipPlotTiles=tiles)
}
function renderTulipPlot(canvas,n,preview,specials,arrival,progress){
 const bg=realImage(floraBg.tulips),atlas=realImage(floraFull.tulips);
 const count=Math.min(365,Math.max(0,Math.floor(n))),targetView=tulipView(count),previousView=arrival>=0&&count>1?tulipView(count-1):targetView,view={left:previousView.left+(targetView.left-previousView.left)*progress,top:previousView.top+(targetView.top-previousView.top)*progress,size:previousView.size+(targetView.size-previousView.size)*progress};
 const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);
 const sx=canvas.width/view.size,sy=canvas.height/view.size;
 c.setTransform(sx,0,0,sy,-view.left*sx,-view.top*sy);c.fillStyle='#6c4e37';c.fillRect(0,0,900,900);if(bg)c.drawImage(bg,0,0,900,900);
 if(canvas.id==='scene')tulipSceneView=view;
 if(atlas&&count){
 const tiles=tulipTiles(atlas),items=tulipPlotGrid.slice(0,count).map((p,i)=>({...p,i})).sort((a,b)=>a.y-b.y||a.x-b.x);
 for(const p of items){
 const special=specials?.has(p.i),size=p.size*(special?1.14:1),color=special?(p.color===3?5:3):p.color;
 const tile=tiles[color*2+p.variant],newPlant=p.i===count-1&&arrival>=0&&progress<1;
 const growth=newPlant?Math.max(.015,progress):1;
 c.save();c.translate(p.x,p.y);c.rotate(p.angle);c.scale(growth,growth);c.globalAlpha=newPlant?Math.min(1,progress*1.7):1;
 c.drawImage(tile,-size/2,-size/2,size,size);c.restore()
 }
 }
 if(canvas.id==='scene')floraHit=tulipPlotGrid.slice(0,count).map((p,i)=>({x:p.x,y:p.y,i}));
}
const LEAF_SUMMER=['#3f6b1f','#6d9a34','#93b84c'];
const oakStages=[0,90,180,365];
function floraOakMask(c,n,stage){
 const start=oakStages[stage],end=oakStages[stage+1],t=floraClamp((n-start)/(end-start),0,1);
 c.clearRect(0,0,900,540);
 // Small areas of the real foliage appear among the fine branches. The
 // separate spring photograph makes the middle of the year a real airy crown.
 for(let i=start;i<Math.min(end,Math.ceil(n));i++){
 const frac=floraClamp(n-i,0,1),[x,y,,size]=oakTwigPoints[i];
 const radius=(stage===0?(i<30?31:21)+24*t:23+18*t)*(.9+.12*size)*Math.sqrt(frac);
 if(radius<.5)continue;
 const g=c.createRadialGradient(x,y,Math.max(0,radius*.50),x,y,radius);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(255,255,255,.97)');g.addColorStop(1,'rgba(255,255,255,0)');
 c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius);
 }
 // Near the end of each photographic phase, finish the gaps smoothly.
 const final=stage===0?floraClamp((t-.86)/.14,0,1):floraClamp((t-.72)/.28,0,1);
 if(final>0){c.fillStyle='rgba(255,255,255,'+final*final+')';c.fillRect(0,0,900,540)}
}
function floraComposite(c,photo,mask){
 const l=floraPhotoLayer.getContext('2d');l.setTransform(1,0,0,1,0,0);l.clearRect(0,0,900,540);l.globalCompositeOperation='source-over';realCover(l,photo);l.globalCompositeOperation='destination-in';l.drawImage(mask,0,0);l.globalCompositeOperation='source-over';c.drawImage(floraPhotoLayer,0,0);
}
function floraLocation(id,i){if(id==='tree'){const p=oakTwigPoints[i];return{x:p[0],y:p[1]}}const p=tulipPlotGrid[i];return{x:p.x,y:p.y}}
function floraGlow(c,id,i,scale=1,arrival=false){
 const p=floraLocation(id,i);const r=arrival?13*scale:5.0;
 const g=c.createRadialGradient(p.x,p.y,0,p.x,p.y,r);g.addColorStop(0,arrival?'rgba(255,238,167,.87)':'rgba(255,243,170,.9)');g.addColorStop(.28,'rgba(255,217,123,.62)');g.addColorStop(1,'rgba(255,213,115,0)');
 c.fillStyle=g;c.fillRect(p.x-r,p.y-r,r*2,r*2);
}
let floraHit=[];
function renderFlora(canvas,id,n,preview=false,design=null,specials=null,days=null,time=0,arrival=-1,progress=1){
 n=floraClamp(Number(n)||0,0,365);
 if(id==='garden')return renderBloomingGarden(canvas,n,specials,arrival,progress);
 if(id==='tulips')return renderTulipPlot(canvas,n,preview,specials,arrival,progress);
 let grow=n;
 if(arrival>=0&&progress<1)grow=Math.max(0,n-1+progress);
 const base=realImage(floraBg[id]),full=realImage(floraFull[id]),spring=realImage(floraSpring),rich=realImage(floraRich);
 const c=canvas.getContext('2d');c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);c.fillStyle='#dce8ea';c.fillRect(0,0,900,540);if(base)realCover(c,base);
 if(grow>=365&&full)realCover(c,full);
 else if(grow>0&&full&&spring&&rich){
 const mask=floraMask.getContext('2d');
 if(grow===90)realCover(c,spring);
 else if(grow===180)realCover(c,rich);
 else if(grow<90){floraOakMask(mask,grow,0);floraComposite(c,spring,floraMask)}
 else if(grow<180){realCover(c,spring);floraOakMask(mask,grow,1);floraComposite(c,rich,floraMask)}
 else{realCover(c,rich);floraOakMask(mask,grow,2);floraComposite(c,full,floraMask)}
 }
 // Every memory is also one leaf of its own, on its own twig.
 if(id==='tree')for(let i=0;i<Math.ceil(grow);i++){const p=oakTwigPoints[i],k=Math.min(1,grow-i);c.save();c.translate(p[0],p[1]);sparkLeaf(c,(i<12?22:i<40?17:12)*k,i*2.39996,1,grow>180?LEAF_SUMMER:undefined);c.restore()}
 if(specials&&!preview)for(const i of specials){if(i<grow)floraGlow(c,id,i)}
 if(arrival>=0&&progress>0&&progress<1)floraGlow(c,id,Math.min(364,Math.floor(n)-1),1+Math.sin(progress*Math.PI)*1.4,true);
 if(canvas.id==='scene')floraHit=Array.from({length:Math.floor(n)},(_,i)=>({...floraLocation(id,i),i}));
}
function floraStopIdle(){}
function floraStartIdle(){}
function animateFloraArrival(){
 const id=theme().id;if(!floraBg[id]||activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches||!realImage(floraFull[id]))return;
 cancelAnimationFrame(animFrame);const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected);if(idx<0)return;
 const canvas=$('scene'),sp=specialIndices(list),start=performance.now(),n=list.length;let last=0;
 function frame(now){if(theme().id!==id||activePage!=='home'){animFrame=0;return}const t=Math.min(1,(now-start)/2200),e=t*t*(3-2*t);
 if(now-last>40||t===1){last=now;renderFlora(canvas,id,n,false,prefs.design,sp,null,0,idx,e)}
 if(t<1)animFrame=requestAnimationFrame(frame);else animFrame=0}
 animFrame=requestAnimationFrame(frame)
}
function floraClick(e){
 const id=theme().id;if(!floraBg[id]||!records.length)return;
 const rect=$('scene').getBoundingClientRect(),v=id==='tulips'?tulipSceneView:{left:0,top:0,size:900};let x=v.left+(e.clientX-rect.left)*v.size/rect.width,y=v.top+(e.clientY-rect.top)*(id==='tulips'?v.size:540)/rect.height;if(id==='garden'){const[z,cx,cy]=gardenSceneView;x=((e.clientX-rect.left)*900/rect.width-450)/z+cx;y=((e.clientY-rect.top)*540/rect.height-270)/z+cy;}
 let best=null,score=id==='tulips'?Math.max(20,23*v.size/Math.max(400,rect.width)):32*900/Math.max(400,rect.width);
 for(const p of floraHit){const d=Math.hypot(x-p.x,y-p.y);if(d<score){score=d;best=p}}
 if(best){const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));if(list[best.i])openMemory(list[best.i])}
}
