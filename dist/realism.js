/* Photographic worlds: original, locally bundled scenes and physical collectibles. */
const REAL_WORLDS={stars:'photos/sky.jpg',sea:'photos/sea.jpg',jar:'photos/jar.jpg',basket:'photos/basket.jpg',yarn:'photos/basket.jpg',garden:'photos/garden.jpg',tree:'photos/tree.jpg',chest:'photos/chest.jpg',corks:'photos/corks.jpg',mountain:'photos/mountain.jpg'};
const REAL_SPRITES={jar:'scroll',chest:'scroll',basket:'pinecone',yarn:'yarn',garden:'flower',tree:'leaf',corks:'cork',mountain:'pebble',bucket:'scroll',crate:'orange'};
const realImages=new Map();
let realRefresh=0;
function realImage(src){if(!realImages.has(src)){let im=new Image();im.onload=()=>{clearTimeout(realRefresh);realRefresh=setTimeout(()=>{if(typeof ready!=='undefined'&&ready){drawWorld();if($('worldDialog').open){refreshWorldChoices();renderDesignPreview()}if($('growthDialog').open)growthRender($('growthRange').value);if($('shareDialog').open)scheduleShare()}},100)};im.src=src;realImages.set(src,im)}let im=realImages.get(src);return im.complete&&im.naturalWidth?im:null}
// Images load on demand via realImage().
function realSceneReady(id,d){return !!(REAL_WORLDS[id]&&realImage(REAL_WORLDS[id])&&(!d?.photo||['stars','sea','garden','mountain','tree'].includes(id)))}
function realPointSet(seed,x,y,w,h){let rng=artRand(seed),out=[];for(let i=0;i<365;i++){let best=null,score=-1;for(let j=0;j<5;j++){let point=[x+rng()*w,y+rng()*h],score2=out.length?Math.min(...out.map(p=>(p[0]-point[0])**2+(p[1]-point[1])**2)):1;if(score2>score){score=score2;best=point}}out.push(best)}return out}
// Keep each date anchored in the open sky of the uncropped 4:5 landscape.
const realStarPoints=(()=>{
 const rng=artRand(185263),out=[[216,139]];
 const clusters=[[104,87],[307,110],[215,284],[105,319]];
 for(let i=1;i<365;i++){
   let best=null,score=-1;
   const cluster=i>=10&&i%3===0;
   for(let j=0;j<70;j++){
     let x=9+rng()*414,y=10+rng()*389;
     // Most stars fill the whole sky. A minority fall in broad, irregular
     // patches of higher density, never in a rigid grid or narrow stripe.
     if(cluster){
       const q=clusters[(Math.floor(i/3)+Math.floor(rng()*3))%clusters.length];
       x=q[0]+(rng()+rng()-1)*120;y=q[1]+(rng()+rng()-1)*115;
     }
     if(x<9||x>423||y<10||y>399||(x<145&&y<44))continue;
     const min=Math.min(...out.map(q=>(q[0]-x)**2+(q[1]-y)**2));
     if(min>score){best=[x,y];score=min}
     if(i>=10&&min>20)break;
     if(i<10&&min>1400)break;
   }
   if(!best){
     for(let j=0;j<300;j++){
       let p=[9+rng()*414,10+rng()*389];if(p[0]<145&&p[1]<44)continue;
       const min=Math.min(...out.map(q=>(q[0]-p[0])**2+(q[1]-p[1])**2));
       if(min>score){best=p;score=min}
     }
   }
   out.push(best);
 }
 return out.map(([x,y])=>[x*900/432,y]);
})();
const realSeaPoints=realPointSet(7337,25,218,850,235);
function realPosition(id,i,n,d){if(PREMIUM_WORLDS.has(id))return premiumPosition(id,i,n);if(NEXT_REAL_IDS.has(id))return nextRealPosition(id,i,n,d);n=Math.max(1,n);let day=Math.max(1,Math.min(365,artDays[i]||i+1)),r=artRand((Math.imul(day,0x9e3779b1)^0xb5297a4d)>>>0),jitter=r(),x,y,w,h,cols,rows,row,ct,col;
if(id==='stars'){let p=realStarPoints[day-1],s=artSpecials.has(i)?2.9+r()*.7:1.05+Math.pow(r(),1.8)*1.6;return[p[0],p[1],s,0,0]}
if(id==='sea'){let p=realSeaPoints[day-1],s=3+r()*4+(p[1]-218)/80;return[p[0],p[1],s,0,0]}
if(id==='garden'){let y=273+r()*235,x=35+r()*830,h=(45+r()*43)*(.65+(y-273)/270)*(n>180?.72:1);return[x,y,h*.65,h,0]}
if(id==='tree'){let a=r()*2*Math.PI,rr=Math.sqrt(r()),x=450+Math.cos(a)*rr*296,y=209+Math.sin(a)*rr*144;let s=15+r()*12;return[x,y,s*1.22,s,(r()-.5)*4]}
if(id==='mountain'){cols=n>180?28:n>80?21:n>20?13:6;w=570/cols;let k=i;row=0;while(k>=Math.max(3,cols-row*2)){k-=Math.max(3,cols-row*2);row++}ct=Math.min(Math.max(3,cols-row*2),n-i+k);x=450+(k-(ct-1)/2)*w+(r()-.5)*w*.38;h=w*.67;y=468-row*Math.min(h*.78,212/Math.max(1,Math.ceil(n/cols)*2))+(r()-.5)*h*.4;return[x,y,w*(.82+r()*.31),h,(r()-.5)*.8]}
if(id==='jar'||id==='corks'){let span=id==='jar'?276:224,mid=id==='jar'?450:450,base=id==='jar'?460:463,depth=id==='jar'?336:365;cols=n>180?14:n>90?12:n>28?9:n>8?6:3;w=span/cols;rows=Math.ceil(n/cols);row=Math.floor(i/cols);ct=Math.min(cols,n-row*cols);x=mid+(i%cols-(ct-1)/2)*w+(r()-.5)*w*.33+(row%2?.12*w:-.12*w);h=Math.min(w*.57,depth/rows);y=base-(row+.5)*h+(r()-.5)*h*.34;return[x,y,w*(.86+r()*.24),h*(.83+r()*.25),(r()-.5)*.8]}
let span=id==='chest'?390:430,mid=id==='chest'?450:450,base=id==='chest'?340:275,depth=id==='chest'?84:108;cols=n>200?27:n>90?21:n>32?14:n>8?8:4;w=span/cols;rows=Math.ceil(n/cols);row=Math.floor(i/cols);ct=Math.min(cols,n-row*cols);x=mid+(i%cols-(ct-1)/2)*w+(r()-.5)*w*.34;h=Math.min(w*.78,depth/rows);y=base-(row+.5)*h+(r()-.5)*h*.4;return[x,y,w*(.9+r()*.23),Math.max(h*.96,w*.75),(r()-.5)*1.3]}
function realGlow(c,x,y,r,col,strength=1){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'be');g.addColorStop(.12,col+'74');g.addColorStop(.35,col+'27');g.addColorStop(1,col+'00');c.save();c.globalAlpha*=strength;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore()}
function realStar(c,x,y,r,i,d){let sp=artSpecials.has(i),col=sp?'#ffca72':artHex(d?.accent,i%5===0?'#bcd9ff':'#e9efff');c.save();c.globalCompositeOperation='screen';realGlow(c,x,y,r*(sp?6:3.9),col,sp?1:.6);let g=c.createRadialGradient(x,y,0,x,y,r*1.35);g.addColorStop(0,'#ffffff');g.addColorStop(.18,'#ffffff');g.addColorStop(.48,col+'bb');g.addColorStop(1,col+'00');artEllipse(c,x,y,r*1.35,r*1.35,g);if(sp||i%17===0){let len=r*(sp?3.9:2.6);for(let a of [0,Math.PI/2]){c.save();c.translate(x,y);c.rotate(a);let ray=c.createLinearGradient(-len,0,len,0);ray.addColorStop(0,col+'00');ray.addColorStop(.5,col+'c9');ray.addColorStop(1,col+'00');c.fillStyle=ray;c.fillRect(-len,-.42,len*2,.84);c.restore()}}c.restore()}
function realRipple(c,x,y,r,i,d){let sp=artSpecials.has(i),co=sp?'#ffdc8f':artHex(d?.accent,'#bdeaff');c.save();c.globalCompositeOperation='screen';realGlow(c,x,y,r*2,co,.45);artEllipse(c,x,y,r*1.35,r*.28,null,co+'99',Math.max(.65,r*.13),-.08);artEllipse(c,x,y-.9,r*.53,r*.16,co+'c9');artEllipse(c,x,y-1.2,r*.15,r*.12,'#ffffffcc');c.restore()}
function drawRealItem(c,id,x,y,w,h,col,i,angle=0,d=null){if(NEXT_REAL_IDS.has(id))return drawNextRealItem(c,id,x,y,w,h,col,i,angle,d);if(id==='stars'){realStar(c,x,y,w,i,d);return}if(id==='sea'){realRipple(c,x,y,w,i,d);return}
let src=REAL_SPRITES[id],im=src&&realImage('photos/'+src+'.png'),sp=artSpecials.has(i);c.save();c.translate(x,y);c.rotate(angle||0);if(sp){realGlow(c,0,id==='garden'?-h*.73:0,Math.max(w,h)*.83,'#ffc96b',.8)}
if(im){let iw,ih;if(id==='garden'){ih=h;iw=ih*im.naturalWidth/im.naturalHeight}else{iw=w;ih=iw*im.naturalHeight/im.naturalWidth;if(id==='jar'||id==='chest'||id==='corks'||id==='bucket')ih=Math.min(ih,Math.max(4,h*1.15));else if(id==='mountain')ih=Math.min(ih,h*1.1);else if(['basket','yarn'].includes(id))ih=Math.min(ih,h*1.1)}if(id==='yarn'){let hue=[0,34,89,151,216,285][i%6];c.filter='hue-rotate('+hue+'deg) saturate(.84)'}else if(id==='tree'){c.filter='hue-rotate('+((i%7-3)*8)+'deg)'}else if(sp)c.filter='brightness(1.17) saturate(1.12)';c.drawImage(im,-iw/2,id==='garden'?-ih:-ih/2,iw,ih);c.filter='none';if(sp&&id!=='garden'){realStar(c,iw*.29,-ih*.31,Math.max(1.2,Math.min(3,iw*.11)),i,d)}}else if(id==='tree')artLeaf(c,0,0,w,0,col);else if(id==='mountain')artStone(c,0,0,w*.5,h*.5,col,i);else if(id==='corks')artCork(c,0,0,w,h,col);else if(id==='crate')drawExtraItem(c,id,0,0,w,h,col,i,0,d);else if(id==='garden')artFlower(c,0,0,h,col,i);else artPaper(c,0,0,w,h,col);c.restore()}
function realCover(c,im){let s=Math.max(900/im.naturalWidth,540/im.naturalHeight);c.drawImage(im,(900-im.naturalWidth*s)/2,(540-im.naturalHeight*s)/2,im.naturalWidth*s,im.naturalHeight*s)}
function renderRealScene(c,id,n,d){if(!realSceneReady(id,d))return false;if(id==='postcards')return renderPostcardBoxScene(c,n,d);if(PREMIUM_WORLDS.has(id))return renderPremiumScene(c,id,n,d);if(NEXT_REAL_IDS.has(id))return renderNextRealScene(c,id,n,d);
const im=d?.photo?getBg(d.photo):null;realCover(c,im||realImage(REAL_WORLDS[id]));if(d?.a||d?.b){c.save();c.globalCompositeOperation='soft-light';c.globalAlpha=.29;const g=c.createLinearGradient(0,0,900,540);g.addColorStop(0,artHex(d.a,'#ffffff'));g.addColorStop(1,artHex(d.b,'#ffffff'));c.fillStyle=g;c.fillRect(0,0,900,540);c.restore()}
let positions=Array.from({length:n},(_,i)=>({i,p:artPosition(id,i,n)}));if(id==='garden')positions.sort((a,b)=>a.p[1]-b.p[1]);else if(['basket','yarn','chest','jar','corks','mountain'].includes(id))positions.sort((a,b)=>b.p[1]-a.p[1]);
c.save();if(id==='jar'||id==='corks'){c.beginPath();c.roundRect(id==='jar'?309:338,42,id==='jar'?300:225,429,27);c.clip()}else if(id==='basket'||id==='yarn'){c.beginPath();c.ellipse(450,222,218,72,0,0,Math.PI*2);c.clip()}else if(id==='chest'){c.beginPath();c.moveTo(255,261);c.lineTo(642,261);c.lineTo(676,352);c.lineTo(224,352);c.closePath();c.clip()}for(let {i,p:[x,y,w,h,a]} of positions)drawRealItem(c,id,x,y,w,h,artCollectColor(id,i,d),i,a,d);c.restore();
if(n&&['jar','corks'].includes(id)){c.save();let x=id==='jar'?326:345,w=id==='jar'?282:218;c.beginPath();c.roundRect(x,70,w,398,25);c.clip();let g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#ffffff00');g.addColorStop(.07,'#ffffff40');g.addColorStop(.12,'#ffffff00');g.addColorStop(.82,'#ffffff00');g.addColorStop(.91,'#ffffff22');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x,70,w,398);c.restore()}return true}
