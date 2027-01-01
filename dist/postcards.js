/* A year of dated A6 postcards standing inside one photographic keepsake box. */
const postcardBackground='photos/keepsake-box-final-5x3.webp';
const postcardAtlas='photos/postcard-seasonal-atlas.png';
const postcardPaperRef='photos/postcards-paper-reference.png';
REAL_WORLDS.postcards=postcardBackground;
realImage(postcardBackground);realImage(postcardAtlas);realImage(postcardPaperRef);
const postcardMonths=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const postcardTones=['#8fb8da','#b5a6cf','#a5cf9c','#b8d977','#c69ade','#86b4e0','#ea8a7c','#e8c45e','#dc93b8','#e58e45','#cf6a4a','#7fae94'];
const pcW=420,pcH=270;
function postcardDate(day){const d=new Date(Date.UTC(2027,0,Math.min(365,Math.max(1,day||1))));return{day:d.getUTCDate(),month:d.getUTCMonth()}}
function postcardOrd(rec){return Math.round((Date.parse(rec.date)-Date.UTC(2027,0,1))/86400000)+1}
// The paper grain is taken directly from an unprinted part of the reference
// photograph. The seasonal artwork is applied as ink, with no rectangular mat.
let pcStock=null,pcStockReady=false;const pcPrints=new Map();
function postcardStock(){
 const photo=realImage(postcardPaperRef),ready=!!photo;
 if(pcStock&&pcStockReady===ready)return pcStock;
 const c=document.createElement('canvas');c.width=840;c.height=540;const x=c.getContext('2d');x.scale(2,2);
 const paper=x.createLinearGradient(0,0,420,270);paper.addColorStop(0,'#f8ecd7');paper.addColorStop(1,'#dfcba8');
 x.fillStyle=paper;x.fillRect(0,0,420,270);
 if(photo){
   const sw=photo.naturalWidth/1619,sh=photo.naturalHeight/971;
   // Use blank unprinted cardstock, avoiding the edge and botanical drawing.
   x.drawImage(photo,760*sw,478*sh,224*sw,136*sh,0,0,420,270);
 }
 pcStock=c;pcStockReady=ready;return c;
}
function postcardPrint(month){
 if(pcPrints.has(month))return pcPrints.get(month);
 const art=realImage(postcardAtlas);if(!art)return null;
 const c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d',{willReadFrequently:true});
 const sw=art.naturalWidth/4,sh=art.naturalHeight/3,rx=month%4*sw,ry=Math.floor(month/4)*sh;
 x.drawImage(art,rx+4,ry+4,sw-8,sh-8,0,0,320,320);
 // Keep the print pigments, remove the original pale atlas paper. Pale
 // botanical whites remain translucent, as ink on uncoated cream stock.
 const im=x.getImageData(0,0,320,320),data=im.data;
 for(let i=0;i<data.length;i+=4){
   const r=data[i],g=data[i+1],b=data[i+2];
   const min=Math.min(r,g,b),max=Math.max(r,g,b),dark=1-(r*.25+g*.55+b*.20)/255;
   const alpha=Math.max(0,Math.min(.96,(dark-.045)*2.6+(max-min)/255*.18));
   if(alpha<.02){data[i+3]=0;continue}
   for(let k=0;k<3;k++)data[i+k]=Math.max(0,Math.min(255,255-(255-data[i+k])/alpha));
   data[i+3]=Math.round(alpha*255);
 }
 x.putImageData(im,0,0);pcPrints.set(month,c);return c
}
function postcardFace(c,day,special,detail=true,depth=0){
 const dt=postcardDate(day),rng=artRand(day*271+5017),stock=postcardStock();
 c.save();
 c.beginPath();c.roundRect(0,0,pcW,pcH,1.5);c.clip();
 c.drawImage(stock,0,0,pcW,pcH);
 // Gentle directional daylight; a less illuminated card lies farther back.
 const light=c.createLinearGradient(0,0,pcW,pcH);
 light.addColorStop(0,'#fff9e52b');light.addColorStop(.55,'#f6dec008');light.addColorStop(1,'#7c583118');
 c.fillStyle=light;c.fillRect(0,0,pcW,pcH);
 if(depth){c.fillStyle='rgba(80,58,32,'+Math.min(.17,depth*.12)+')';c.fillRect(0,0,pcW,pcH)}
 // Thin fibrous edge instead of a digital stroke or outline.
 c.fillStyle='#fff8e680';c.fillRect(0,0,pcW,1.35);
 c.fillStyle='#77624448';c.fillRect(pcW-1.4,0,1.4,pcH);
 const art=postcardPrint(dt.month);
 if(art&&detail){
   const k=222+rng()*8,dx=6+(rng()-.5)*5,dy=8+(rng()-.5)*5,wash=c.createRadialGradient(118,120,10,118,120,210);
   wash.addColorStop(0,postcardTones[dt.month]+'66');wash.addColorStop(1,postcardTones[dt.month]+'12');c.fillStyle=wash;c.fillRect(0,0,pcW,pcH);
   c.save();c.globalCompositeOperation='multiply';c.drawImage(art,dx,dy,k,k);c.globalCompositeOperation='source-over';c.globalAlpha=.55;c.drawImage(art,dx,dy,k,k);c.restore();
   c.strokeStyle=postcardTones[dt.month]+'cc';c.lineWidth=2;c.strokeRect(9,9,pcW-18,pcH-18);
 }else{c.fillStyle=postcardTones[dt.month]+'a6';c.fillRect(0,0,pcW,pcH)}
 if(art&&!detail){
   // A small hint of the illustration at the exposed top edge.
   c.save();c.globalAlpha=.8;c.globalCompositeOperation='multiply';
   c.drawImage(art,32+(day%4)*28,5,104,104);c.restore();
 }
 if(detail){
   c.fillStyle='#6a5a48';c.textAlign='center';c.textBaseline='middle';
   c.font='500 58px Georgia, serif';c.fillText(String(dt.day),318,104);c.font='italic 25px Georgia, serif';c.fillText(postcardMonths[dt.month],318,150,160);
   c.fillStyle='#83715a';c.font='17px Georgia, serif';c.fillText('2027',318,182);
   if(special){c.fillStyle='#a07d37';c.font='19px Georgia, serif';c.fillText('✧',318,212)}
 }
 if(special){c.fillStyle='#c6a56b93';c.fillRect(1,1,pcW-2,2.8)}
 c.restore();
}
// Reference geometry: lower, smaller cards rest on the floor and lean
// against the preceding card/back wall, then gradually fill toward the front.
function postcardPose(i,n){
 const u=n<=1?0:i/Math.max(1,n-1);
 const fill=n<=6?(n-1)*.07:.35+.65*Math.pow((n-6)/359,.80);
 const t=Math.min(1,Math.max(0,u*fill)),rng=artRand(651+i*1957);
 const loose=n<=1?0:Math.min(1,26/n),wobble=(rng()-.5)*4*loose;
 const wave=n>30?Math.sin(i/9)*1.8+Math.sin(i/22)*1.1:0;
 const lx=366-74*t+wobble,ly=143+78*t+(rng()-.5)*3*loose+wave;
 const rx=647-54*t+wobble,ry=172+82*t+(rng()-.5)*3*loose+wave;
 const tall=158+26*t,lean=26+12*t;
 return{a:(rx-lx)/pcW,b:(ry-ly)/pcW,c:-lean/pcH,d:tall/pcH,e:lx,f:ly,depth:1-t};
}
function postcardDraw(c,i,n,detail=true,dx=0,dy=0){
 const p=postcardPose(i,n);
 c.save();c.transform(p.a,p.b,p.c,p.d,p.e+dx,p.f+dy);
 // Paper casts a small, warm shadow onto the card behind it.
 // Dense cards cannot each cast a wide opaque shadow: that would make
 // the paper edges look like one dark wooden block. Only the visible
 // foreground face gets a softness shadow; paper-edge glints separate the stack.
 const dense=n>30;
 c.shadowColor=dense?(i===n-1?'#66482545':'transparent'):'#4e351c55';
 c.shadowOffsetX=dense?1.2:1.7;c.shadowOffsetY=dense?2:2.8;c.shadowBlur=dense?3.5:4;
 c.fillStyle='#d4bd98';c.fillRect(0,0,pcW,pcH);
 c.shadowColor='transparent';postcardFace(c,realSeqDay(i),artSpecials.has(i),detail,p.depth);
 if(dense&&i<n-1){
   const v=artRand(919+i*119)();
   // The right edge of each physical sheet catches a narrow highlight.
   c.fillStyle=v>.75?'#f5e7cdab':v>.25?'#bba58672':'#947c5c7a';
   c.fillRect(pcW-1.5,0,1.5,pcH);
   if(i%6===0){c.fillStyle='#ac927060';c.fillRect(0,0,pcW,1.4)}
 }
 c.restore();
}
function postcardForeground(c,bg){
 // Repaint the real fabric front and right side over the bottom of the cards.
 c.save();c.beginPath();c.moveTo(187,311);c.lineTo(594,378);c.lineTo(712,142);c.lineTo(718,142);
 c.lineTo(711,368);c.lineTo(595,483);c.lineTo(192,407);c.closePath();c.clip();realCover(c,bg);c.restore();
}
function renderPostcardBoxScene(c,n,d,omit=-1){
 const bg=realImage(postcardBackground);if(!bg)return false;
 realCover(c,bg);n=Math.max(0,Math.min(365,n));
 if(n){
   // Contact shadow on the box floor, before the paper and the front wall.
   c.save();const g=c.createRadialGradient(430,327,12,430,327,215);g.addColorStop(0,'#69471824');g.addColorStop(1,'#69471800');
   c.translate(0,335);c.scale(1,.23);c.translate(0,-335);c.fillStyle=g;c.fillRect(200,117,440,436);c.restore();
   for(let i=0;i<n;i++)if(i!==omit)postcardDraw(c,i,n,i>=n-3);
   postcardForeground(c,bg);
 }
 return true
}
function postcardCoordinates(e){
 const box=$('scene').getBoundingClientRect(),crop=matchMedia('(max-width:760px)').matches,scale=crop?Math.max(box.width/900,box.height/540):0;
 return crop?[(e.clientX-box.left+(900*scale-box.width)/2)/scale,(e.clientY-box.top+(540*scale-box.height)/2)/scale]:[(e.clientX-box.left)*900/box.width,(e.clientY-box.top)*540/box.height];
}
function postcardSceneClick(e){
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));if(!list.length)return;
 const [x,y]=postcardCoordinates(e);
 if(y>311+(x-187)*67/407&&x>187&&x<594)return;
 if(x>594&&(x-594)*2.0+y>378)return;
 for(let i=list.length-1;i>=0;i--){
   const p=postcardPose(i,list.length),dx=x-p.e,dy=y-p.f,det=p.a*p.d-p.b*p.c;
   const u=(p.d*dx-p.c*dy)/det,v=(p.a*dy-p.b*dx)/det;
   if(u>=0&&u<=pcW&&v>=0&&v<=pcH){openMemory(list[i]);return}
 }
}
function appendPostcardMemory(box,rec){
 const card=document.createElement('canvas');card.width=840;card.height=540;card.className='postcard-detail';card.setAttribute('role','img');card.setAttribute('aria-label','Открытка — '+dateLabel(rec.date)+' 2027');
 const c=card.getContext('2d');c.scale(2,2);postcardFace(c,postcardOrd(rec),rec.special,true);box.append(card);
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),index=list.findIndex(r=>r.date===rec.date);
 if(list.length>1){
   const nav=document.createElement('div');nav.className='postcard-nav';
   const prev=document.createElement('button');prev.type='button';prev.className='quiet-button';prev.textContent='Предыдущая';prev.disabled=index===0;prev.onclick=()=>openMemory(list[index-1]);
   const label=document.createElement('small');label.textContent=(index+1)+' из '+list.length;
   const next=document.createElement('button');next.type='button';next.className='quiet-button';next.textContent='Следующая';next.disabled=index===list.length-1;next.onclick=()=>openMemory(list[index+1]);
   nav.append(prev,label,next);box.append(nav);
 }
}
function animatePostcardAddition(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected),bg=realImage(postcardBackground);
 if(i<0||!bg)return;
 cancelAnimationFrame(animFrame);
 const canvas=$('scene'),c=canvas.getContext('2d'),base=document.createElement('canvas');base.width=canvas.width;base.height=canvas.height;
 const b=base.getContext('2d');b.setTransform(base.width/900,0,0,base.height/540,0,0);
 premiumWithState(list,()=>renderPostcardBoxScene(b,list.length,prefs.design,i));
 const start=performance.now();
 function frame(now){
   if(theme().id!=='postcards'||activePage!=='home'){animFrame=0;return}
   const t=Math.min(1,(now-start)/1700),e=1-Math.pow(1-t,3);
   premiumWithState(list,()=>{
     c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.drawImage(base,0,0,900,540);
     c.save();c.globalAlpha=Math.min(1,t*8);postcardDraw(c,i,list.length,true,36*(1-e),-310*(1-e));c.restore();postcardForeground(c,bg);
   });
   if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame)
}
