/* Interactive coloring of Dinara's original lotus mandala, using the exact
   source outlines and 365 groups of enclosed shapes. */
const mandalaOutlinePath='photos/mandala-lotus-original.webp';
const mandalaMaskPath='photos/mandala-lotus-sections.bin';
let mandalaMask=null,mandalaW=1024,mandalaH=1024,mandalaInk=null,mandalaLoadFailed=false;
realImage(mandalaOutlinePath);
fetch(mandalaMaskPath).then(r=>{if(!r.ok)throw Error('mandala map');return r.arrayBuffer()}).then(bytes=>{
 const v=new Uint16Array(bytes);mandalaW=v[0];mandalaH=v[1];
 if(mandalaW!==1024||mandalaH!==1024)throw Error('mandala dimensions');
 const a=new Uint16Array(mandalaW*mandalaH);let k=0;
 for(let i=2;i+1<v.length;i+=2){a.fill(v[i],k,k+v[i+1]);k+=v[i+1]}
 if(k!==a.length)throw Error('mandala map length');
 mandalaMask=a;mandalaRefresh();
}).catch(()=>{mandalaLoadFailed=true;mandalaRefresh()});
function mandalaRefresh(){
 setTimeout(()=>{if(typeof ready!=='undefined'&&ready){
   if(theme().id==='mandala')drawWorld();
   if($('worldDialog').open){refreshWorldChoices();renderDesignPreview()}
   if($('growthDialog')?.open&&theme().id==='mandala')growthRender($('growthRange').value);
   if($('shareDialog').open&&theme().id==='mandala')scheduleShare();
 }},0)
}
function mandalaHex(s){return [parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)]}
function mandalaTint(r,g,b,tone,luma,strength=1){
 // Dark original strokes do not change; the original paper grain and
 // hatchwork remain visible through the colored pencil / ink.
 const t=Math.pow(Math.max(0,Math.min(1,(luma-88)/145)),.76)*strength;
 const rel=Math.min(1.16,luma/247);
 return [
   Math.round(r+(tone[0]*rel-r)*t),
   Math.round(g+(tone[1]*rel-g)*t),
   Math.round(b+(tone[2]*rel-b)*t)
 ].map(x=>Math.max(0,Math.min(255,x)))
}
function mandalaPrepare(){
 if(mandalaInk)return mandalaInk;
 const im=realImage(mandalaOutlinePath);
 if(!im||!mandalaMask)return null;
 const sheet=document.createElement('canvas');sheet.width=mandalaW;sheet.height=mandalaH;
 const c=sheet.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,mandalaW,mandalaH);
 const original=c.getImageData(0,0,mandalaW,mandalaH),colored=c.createImageData(mandalaW,mandalaH),gold=c.createImageData(mandalaW,mandalaH),out=c.createImageData(mandalaW,mandalaH);
 colored.data.set(original.data);gold.data.set(original.data);out.data.set(original.data);
 const palette=mandalaInkPalette.map(mandalaHex);
 for(let i=0;i<mandalaMask.length;i++){
   const m=mandalaMask[i];if(!m)continue;
   const p=i*4,r=original.data[p],g=original.data[p+1],b=original.data[p+2],l=.299*r+.587*g+.114*b;
   const tone=palette[(m&63)%palette.length],v=mandalaTint(r,g,b,tone,l,.98);
   colored.data.set(v,p);
   // Gold-leaf glints are reserved for the user's special days.
   const x=i%mandalaW,y=Math.floor(i/mandalaW),glint=.5+.5*Math.sin((x+y)*.055);
   const goldTone=[92+Math.round(glint*24),132+Math.round(glint*24),99+Math.round(glint*24)];
   gold.data.set(mandalaTint(r,g,b,goldTone,l,.94),p);
 }
 const base32=new Uint32Array(original.data.buffer),color32=new Uint32Array(colored.data.buffer),gold32=new Uint32Array(gold.data.buffer),out32=new Uint32Array(out.data.buffer);
 const groups=Array.from({length:366},()=>[]);
 for(let i=0;i<mandalaMask.length;i++){const stage=mandalaMask[i]>>6;if(stage)groups[stage].push(i)}
 mandalaInk={sheet,c,original,colored,gold,out,base32,color32,gold32,out32,groups};
 return mandalaInk
}
function mandalaPaint(n,specials,fadeIndex=-1,fade=1,difficults=artDifficult){
 const m=mandalaPrepare();if(!m)return null;
 m.out32.set(m.base32);
 n=Math.min(365,Math.max(0,Math.trunc(n)));
 for(let day=1;day<=n;day++){
   const quiet=difficults?.has(day-1),selected=specials?.has(day-1)&&!quiet, ink=selected?m.gold32:m.color32;const amount=(day===fadeIndex?fade:1)*(quiet?.35:1);
   for(const i of m.groups[day]){
     if(amount<1){
       const a=m.base32[i],b=ink[i],p=i*4;
       m.out.data[p]=Math.round((a&255)*(1-amount)+(b&255)*amount);
       m.out.data[p+1]=Math.round(((a>>>8)&255)*(1-amount)+((b>>>8)&255)*amount);
       m.out.data[p+2]=Math.round(((a>>>16)&255)*(1-amount)+((b>>>16)&255)*amount);
     }else m.out32[i]=ink[i]
   }
 }
 m.c.putImageData(m.out,0,0);return m.sheet
}
function renderMandala(canvas,n,preview,design,specials,days){
 const c=canvas.getContext('2d');c.setTransform(1,0,0,1,0,0);
 const img=mandalaPaint(n,specials)||realImage(mandalaOutlinePath);
 c.clearRect(0,0,canvas.width,canvas.height);
 c.fillStyle='#f7f3e8';c.fillRect(0,0,canvas.width,canvas.height);
 if(img)c.drawImage(img,0,0,canvas.width,canvas.height);
}
function animateMandala(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home'||!mandalaPrepare())return;
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected);if(idx<0)return;
 const canvas=$('scene'),c=canvas.getContext('2d'),sp=specialIndices(list);cancelAnimationFrame(animFrame);
 const start=performance.now();let last=-1;
 function frame(now){
   if(theme().id!=='mandala'||activePage!=='home'){animFrame=0;return}
   const t=Math.min(1,(now-start)/2000),e=1-Math.pow(1-t,3);
   if(now-last>38||t===1){
     const img=mandalaPaint(list.length,sp,idx+1,e,difficultIndices(list));c.setTransform(1,0,0,1,0,0);
     if(img)c.drawImage(img,0,0,canvas.width,canvas.height);last=now
   }
   if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame)
}
function mandalaClick(e){
 if(!mandalaMask||!records.length)return;
 const rect=$('scene').getBoundingClientRect(),x=Math.round((e.clientX-rect.left)*mandalaW/rect.width),y=Math.round((e.clientY-rect.top)*mandalaH/rect.height);
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));
 let best=0,d=Infinity,limit=Math.round(13*mandalaW/rect.width);
 for(let dy=-limit;dy<=limit;dy++)for(let dx=-limit;dx<=limit;dx++){
   const px=x+dx,py=y+dy,ds=dx*dx+dy*dy;if(px<0||py<0||px>=mandalaW||py>=mandalaH||ds>=d)continue;
   const stage=mandalaMask[py*mandalaW+px]>>6;
   if(stage&&stage<=list.length){best=stage;d=ds}
 }
 if(best)openMemory(list[best-1]);
}
