/* Continuous, physical collections. A saved entry has a stable, deterministic place.
   Photographic scene and collectible textures are bundled locally. */
const CRAFT_WORLDS=new Set(['mountain','trail','beads','basket','yarn','bucket','corks','bricks','blocks','stickers','garden']);
const craftRand=(day,i)=>artRand((Math.imul(day||i+1,0x9e3779b1)^0x7a0b331d)>>>0);
const craftSpecial=(specials,days,preview,i)=>specials?.has(i)||(!days&&preview&&i%29===4);
const craftHeapConfig={
 basket:{cx:450,base:252,rx:183,ry:26,rise:104,source:'pinecone',maxW:37,minW:28,front:289},
 yarn:{cx:493,base:224,rx:198,ry:28,rise:102,source:'yarn',maxW:41,minW:32,front:262},
 bucket:{cx:484,base:124,rx:160,ry:14,rise:81,source:'scroll',maxW:33,minW:24,front:146}
};
const heapSizes=[18,22,29,35,42,46,48,44,38,32,26,21];
function craftPilePoint(id,i,day){
 const cfg=craftHeapConfig[id],r=craftRand(day,i);
 let level=0,k=i;while(level<heapSizes.length-1&&k>=heapSizes[level])k-=heapSizes[level++];
 const num=heapSizes[level],t=level/(heapSizes.length-1),spread=Math.min(1,.30+level*.18)*(1-.42*Math.pow(t,4)),rad=Math.sqrt((k+.65)/num),a=k*2.39996323+level*.76;
 const x=cfg.cx+Math.cos(a)*rad*cfg.rx*spread+(r()-.5)*8;
 const y=cfg.base-t*cfg.rise+Math.sin(a)*rad*cfg.ry*spread+(r()-.5)*7;
 const w=(cfg.minW+(cfg.maxW-cfg.minW)*r())*(1-.10*t);
 return {i,x,y,w,h:w,angle:(r()-.5)*(id==='yarn'?.85:2.3),level,variant:Math.floor(r()*7)};
}
const cairnRows=[12,18,24,28,28,28,27,26,25,24,23,22,20,18,16,13,10,7,5,3];
function craftMountainPoint(i,day){
 let row=0,k=i;while(row<cairnRows.length-1&&k>=cairnRows[row])k-=cairnRows[row++];
 const r=craftRand(day,i),len=cairnRows[row],off=k===0?0:(k%2?1:-1)*Math.ceil(k/2);
 const w=24+r()*6-row*.18,h=w*(.63+r()*.12);
 return {i,x:450+off*19+(row%2?5:-5)+(r()-.5)*9,y:456-row*10.5+(r()-.5)*7,w,h,angle:(r()-.5)*1.7,level:row,variant:Math.floor(r()*4)};
}
// Stone path follows the ground and narrows naturally into the distance.
// Every brick occupies a fixed place; not a completed road hidden underneath.
function pathSection(t){
 const y=523-336*(1-Math.pow(1-t,1.8)),x=449-135*Math.sin(t*Math.PI*1.35)+42*t,half=188*Math.pow(1-t,1.08)+21;
 return {x,y,half};
}
const pathOrder=[2,3,1,4,0,5];
function craftPathPoint(i,day){
 const row=Math.floor(i/6),col=pathOrder[i%6],t0=row/61,t1=(row+1)/61,a=pathSection(t0),b=pathSection(t1),r=craftRand(day,i),u=col/6,v=(col+1)/6;
 const gap=.35,quad=[[a.x-a.half+u*a.half*2+gap,a.y-.6],[a.x-a.half+v*a.half*2-gap,a.y-.6],[b.x-b.half+v*b.half*2-gap,b.y+.6],[b.x-b.half+u*b.half*2+gap,b.y+.6]];
 const x=quad.reduce((sum,p)=>sum+p[0],0)/4,y=(a.y+b.y)/2,w=(a.half+b.half)/6,h=Math.max(2,a.y-b.y);
 return {i,x,y,w,h,quad,variant:r()};
}
// An actual continuous necklace, laid in loose elliptical coils. Resample by arc length.
const beadCurve=(()=>{
 let pts=[],total=0,prev=null;
 for(let j=0;j<=4500;j++){
   const t=j/4500,theta=-.60+t*Math.PI*2*3.45,rx=375-281*t,ry=205-160*t;
   const x=448+rx*Math.cos(theta),y=277+ry*Math.sin(theta);
   if(prev)total+=Math.hypot(x-prev.x,y-prev.y);const p={x,y,len:total};pts.push(p);prev=p;
 }
 let out=[],q=0;
 for(let i=0;i<365;i++){let d=total*i/364;while(q<pts.length-2&&pts[q+1].len<d)q++;let a=pts[q],b=pts[q+1],f=(d-a.len)/Math.max(.01,b.len-a.len);out.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f})}
 return {pts:out,spacing:total/364};
})();
function craftBeadPoint(i,day){
 const p=beadCurve.pts[i],r=craftRand(day,i),w=Math.max(9.5,Math.min(16,beadCurve.spacing*1.02))*(.88+r()*.20);
 return {i,...p,w,h:w,angle:r()*6.28,variant:Math.floor(r()*6)};
}
// Fill the glass from the narrow bottom to its broad shoulder.
const corkRows=(()=>{let out=[],total=0;for(let row=0;row<38&&total<365;row++){let y=454-row*10.4,half=y>310?47+(454-y)*.46:y>160?113:Math.max(59,113-(160-y)*.7);const count=Math.min(365-total,Math.max(5,Math.floor(half*2/18)));out.push({y,half,count});total+=count}return out})();
function craftCorkPoint(i,day){
 let row=0,k=i;while(row<corkRows.length-1&&k>=corkRows[row].count)k-=corkRows[row++].count;
 const p=corkRows[row],r=craftRand(day,i),off=k===0?0:(k%2?1:-1)*Math.ceil(k/2),step=p.half*2/Math.max(1,p.count);
 const w=19+r()*6,h=w*.60;
 return {i,x:450+off*step+(r()-.5)*5,y:p.y+(r()-.5)*7,w,h,angle:(r()-.5)*2.1,level:row,variant:Math.floor(r()*5)};
}
// Locked geometry: walls visibly build upward without resizing old bricks.
function craftWallPoint(id,i,day){
 const r=craftRand(day,i),cols=id==='bricks'?25:25,row=Math.floor(i/cols),col=i%cols,span=id==='bricks'?813:755,step=span/cols,h=id==='bricks'?14.6:16.0,base=id==='bricks'?310:380;
 return {i,x:450-span/2+(col+.5)*step+(row%2?step*.14:0),y:base-(row+.5)*h,w:step*.97,h:h*1.01,angle:0,level:row,variant:Math.floor(r()*6)};
}
function craftStickerPoint(i,day){
 const cols=23,row=Math.floor(i/cols),col=i%cols,r=craftRand(day,i),w=30.8,h=22.8;
 return {i,x:91+(col+.5)*31.1+(r()-.5)*3,y:67+(row+.5)*23.2+(r()-.5)*3,w,h,angle:(r()-.5)*.10,variant:Math.floor(r()*6)};
}
// Meandering meadow, with larger flowers in the foreground and a natural seed pattern.
const gardenLocations=(()=>{
 let p=[],rng=artRand(128521);
 for(let row=0,y=306;y<515;row++){
   let depth=(y-270)/245,spacing=22+depth*23;
   for(let x=36+(row%2)*spacing*.5;x<865;x+=spacing){
     let xx=x+(rng()-.5)*spacing*.75,yy=y+(rng()-.5)*(9+depth*7),priority=Math.hypot((xx-441)*.90,(yy-453)*1.9)+(rng()-.5)*130;
     p.push({x:xx,y:yy,priority,depth})
   }
   y+=10+depth*7;
 }
 p.sort((a,b)=>a.priority-b.priority);
 // Fill further open ground with wildflowers in the intermixed second layer.
 if(p.length<365){let more=realPointSet(813419,34,285,831,224);for(let i=0;p.length<365;i++){let [x,y]=more[i];p.push({x,y,priority:1000+i,depth:(y-270)/245})}}
 return p.slice(0,365);
})();
function craftGardenPoint(i,day){
 const p=gardenLocations[i],r=craftRand(day,i),h=(26+31*p.depth)*(0.75+r()*.4);
 return {i,x:p.x,y:p.y,w:h*.69,h,angle:(r()-.5)*.24,variant:Math.floor(r()*7)};
}
function craftPoint(id,i,day){
 if(craftHeapConfig[id])return craftPilePoint(id,i,day);
 if(id==='mountain')return craftMountainPoint(i,day);if(id==='trail')return craftPathPoint(i,day);if(id==='beads')return craftBeadPoint(i,day);if(id==='corks')return craftCorkPoint(i,day);if(id==='stickers')return craftStickerPoint(i,day);if(id==='garden')return craftGardenPoint(i,day);return craftWallPoint(id,i,day)
}
function craftShade(c,x,y,w,h,alpha=.40){
 c.save();c.translate(x,y);c.scale(1,Math.max(.10,h/w));const g=c.createRadialGradient(0,0,0,0,0,w);g.addColorStop(0,'rgba(17,18,15,'+alpha+')');g.addColorStop(1,'#11120f00');c.fillStyle=g;c.beginPath();c.arc(0,0,w,0,Math.PI*2);c.fill();c.restore()
}
function craftPathStone(c,p,sp,opacity=1){
 const quad=p.quad; c.save();c.globalAlpha=opacity;
 c.beginPath();quad.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
 c.shadowColor='#17201299';c.shadowBlur=2;c.shadowOffsetY=1.1;
 const shade=sp?['#d7ba7a','#af8a49']:p.variant<.3?['#a7a08a','#776e5f']:p.variant<.7?['#c3ae8f','#8e7b65']:['#9d9b87','#747462'];
 const g=c.createLinearGradient(p.x,p.y-p.h/2,p.x,p.y+p.h/2);g.addColorStop(0,shade[0]);g.addColorStop(1,shade[1]);c.fillStyle=g;c.fill();c.shadowBlur=0;c.strokeStyle='#534b396b';c.lineWidth=.55;c.stroke();
 // Existing stone photograph supplies grain and imperfections.
 const im=realImage('photos/paver.png');if(im){c.save();c.clip();c.globalAlpha*=.44;c.drawImage(im,p.x-p.w*.65,p.y-p.h*.65,p.w*1.30,p.h*1.3);c.restore()}
 c.restore();
}
const yarnTints=[0,34,79,143,205,267,318],beadTints=[0,34,90,148,206,270];
function craftItem(c,id,p,sp,alpha=1,scale=1){
 if(id==='trail'){craftPathStone(c,p,sp,alpha);return}
 const material=craftHeapConfig[id]?.source||({mountain:'pebble',beads:'bead',corks:'cork',bricks:'brick',blocks:'block',stickers:'sticker',garden:'flower'})[id],im=realImage('photos/'+material+'.png');
 if(!im)return;
 const w=p.w*scale*(sp&&['basket','yarn','bucket','beads','mountain','corks','garden'].includes(id)?1.16:1),h=id==='garden'?p.h*scale:w*im.naturalHeight/im.naturalWidth;
 const exactH=['bricks','blocks','stickers'].includes(id)?p.h*scale:h;
 c.save();c.globalAlpha*=alpha;
 if(id==='garden'){
   craftShade(c,p.x,p.y,w*.66,4,.32);c.translate(p.x,p.y);c.rotate(p.angle||0);
   c.filter=sp?'sepia(.40) saturate(1.4) brightness(1.2)':'brightness('+(0.88+p.variant*.035)+') saturate(.82)';
   c.drawImage(im,-w/2,-exactH,w,exactH);
   if(sp)premiumSpark(c,w*.12,-exactH*.77,2.3,.56,'#fce6a1');
   c.restore();return
 }
 craftShade(c,p.x,p.y+exactH*.33,w*.58,Math.min(9,exactH*.25),id==='beads'?.62:.35);
 c.translate(p.x,p.y);c.rotate(p.angle||0);
 if(id==='yarn')c.filter='hue-rotate('+yarnTints[p.variant%7]+'deg) saturate(.68) brightness('+(1.47+p.variant*.048)+')';
 else if(id==='beads')c.filter='hue-rotate('+beadTints[p.variant%6]+'deg) saturate(.78) brightness(1.12)';
 else if(id==='blocks')c.filter='hue-rotate('+[0,28,78,135,195,247][p.variant%6]+'deg) saturate(.8)';
 else if(id==='stickers')c.filter='hue-rotate('+[0,28,75,132,188,249][p.variant%6]+'deg) saturate(.72)';
 else if(id==='mountain'||id==='corks'||id==='basket')c.filter='brightness('+(sp?1.18:.86+p.variant*.045)+') saturate('+(sp?1.1:.76)+')';
 else if(id==='bucket')c.filter=sp?'sepia(.3) brightness(1.12)':'brightness('+(1+(p.variant%3)*.035)+')';
 if(sp&&['bricks','blocks','stickers'].includes(id))c.filter='sepia(.35) saturate(1.6) brightness(1.20)';
 c.drawImage(im,-w/2,-exactH/2,w,exactH);c.filter='none';
 if(sp&&id!=='garden')premiumSpark(c,w*.19,-exactH*.22,Math.min(3.4,w*.12),.77,'#ffe3a0');
 c.restore()
}
function craftThread(c,points,n){
 if(n<=0||!points.length)return;
 const end=points[Math.min(n-1,points.length-1)],start=points[0];c.save();c.strokeStyle='#d1b479';c.lineWidth=1.7;c.shadowBlur=3;c.shadowColor='#050e21';c.beginPath();c.moveTo(817,87);c.quadraticCurveTo(813,110,start.x,start.y);
 for(let i=0;i<n;i++)c.lineTo(points[i].x,points[i].y);
 if(n>1){let prev=points[n-2],dx=end.x-prev.x,dy=end.y-prev.y,dist=Math.hypot(dx,dy)||1;c.quadraticCurveTo(end.x+dx*1.6,end.y+dy*1.5,end.x+dx/dist*20,end.y+dy/dist*20)}
 c.stroke();c.restore()
}
function renderCraftWorld(canvas,id,n,preview,design,specials,days,omit=-1,addition=null){
 const bg=realImage(REAL_WORLDS[id]);if(!bg)return renderArtScene(canvas,id,n,preview,design,specials,days);
 n=Math.min(365,Math.max(0,n));const c=canvas.getContext('2d');c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);realCover(c,bg);
 let points=Array.from({length:n},(_,i)=>craftPoint(id,i,days?.[i]));
 if(id==='beads')craftThread(c,points,Math.max(0,omit===n-1?n-1:n));
 if(id==='corks'){
   c.save();c.beginPath();c.moveTo(365,93);c.quadraticCurveTo(322,164,328,236);c.bezierCurveTo(338,310,394,386,404,454);c.quadraticCurveTo(450,470,496,454);c.bezierCurveTo(509,386,561,310,571,236);c.quadraticCurveTo(578,164,535,93);c.closePath();c.clip();
 }
 if(craftHeapConfig[id]){
   const cfg=craftHeapConfig[id];c.save();c.beginPath();c.rect(cfg.cx-cfg.rx-35,Math.max(0,cfg.base-cfg.rise-42),cfg.rx*2+70,cfg.front-(cfg.base-cfg.rise-42));c.clip();
   points.sort((a,b)=>a.level-b.level||a.y-b.y);
 }else if(['mountain','garden','trail'].includes(id))points.sort((a,b)=>a.y-b.y);
 else if(id==='corks')points.sort((a,b)=>a.level-b.level||a.y-b.y);
 for(const p of points)if(p.i!==omit)craftItem(c,id,p,craftSpecial(specials,days,preview,p.i));
 if(craftHeapConfig[id]||id==='corks')c.restore();
 if(id==='corks'&&n){const g=c.createLinearGradient(342,0,569,0);g.addColorStop(0,'#f9eee800');g.addColorStop(.08,'#fff4db36');g.addColorStop(.17,'#fff4db00');g.addColorStop(.82,'#fff4db00');g.addColorStop(.93,'#fff4db24');g.addColorStop(1,'#fff4db00');c.fillStyle=g;c.fillRect(342,115,227,342)}
 if(addition){
   const p=craftPoint(id,addition.i,days?.[addition.i]),t=addition.t,sp=craftSpecial(specials,days,preview,addition.i),e=t*t*(3-2*t);
   if(id==='trail'){craftItem(c,id,p,sp,e,1);if(t>.25)premiumSpark(c,p.x,p.y,3,Math.sin(Math.PI*t),'#fff0c2')}
   else if(id==='garden'){craftItem(c,id,p,sp,Math.min(1,e*1.5),Math.max(.08,e))}
   else if(id==='beads'){const start=beadCurve.pts[Math.max(0,addition.i-1)];craftItem(c,id,{...p,x:start.x+(p.x-start.x)*e,y:start.y-35*Math.sin(Math.PI*e)+(p.y-start.y)*e},sp,e,1)}
   else {let sy=25+(p.y-25)*e,xx=p.x+(450-p.x)*(1-e);craftItem(c,id,{...p,x:xx,y:sy,angle:(p.angle||0)*e},sp,Math.min(1,t*4),1.10-.1*e)}
 }
}
function animateCraftWorld(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
 const id=theme().id,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected);if(idx<0)return;
 cancelAnimationFrame(animFrame);const days=memoryDays(list),specials=specialIndices(list),canvas=$('scene'),start=performance.now();
 function frame(now){if(theme().id!==id||activePage!=='home'){animFrame=0;return}const t=Math.min(1,(now-start)/1100);renderCraftWorld(canvas,id,list.length,false,prefs.design,specials,days,idx,{i:idx,t});if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}}
 animFrame=requestAnimationFrame(frame)
}
function craftSceneClick(e){
 const id=theme().id;if(NEW_WORLDS.has(id)||!CRAFT_WORLDS.has(id)||!records.length)return;
 const rect=$('scene').getBoundingClientRect(),x=(e.clientX-rect.left)*900/rect.width,y=(e.clientY-rect.top)*540/rect.height,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),days=memoryDays(list);
 let best=-1,dist=1.0;
 for(let i=0;i<list.length;i++){let p=craftPoint(id,i,days[i]),dy=(y-p.y)+(id==='garden'?p.h*.56:0),d=Math.hypot((x-p.x)/Math.max(9,p.w*.68),dy/Math.max(8,p.h*.75));if(d<dist){best=i;dist=d}}
 if(best>=0)openMemory(list[best])
}
