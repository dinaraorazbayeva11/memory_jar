/* Photographic collections with capacity-based pages, and a photograph revealed by puzzle pieces. */
const NEXT_REAL_IDS=new Set(['jar','corks','yarn','bucket','crate','greenhouse','stickers','city','books','garage','stamps','puzzle','bricks','blocks','trail','postcards','calendarstack','beads','jewels','aquarium']);
const MONTHLY_WORLDS=new Set(['crate','garage','stamps']);
const MONTH_NAMES_REAL=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
let worldMonthView='0';
for(const id of NEXT_REAL_IDS)REAL_WORLDS[id]='photos/'+(id==='crate'?'fruit-tray':id)+'.jpg';
Object.assign(REAL_SPRITES,{greenhouse:'pot',stickers:'sticker',city:'house',books:'book',garage:'car',stamps:'stamp',puzzle:'puzzle-piece',bricks:'brick',blocks:'block',trail:'paver',postcards:'postcard',calendarstack:'calendar',beads:'bead',jewels:'ruby',aquarium:'goldfish'});
const FRUIT_SPRITES=['mandarin','apple','pear','lemon','plum','peach','kiwi','grapes','pomegranate'];
const JEWEL_SPRITES=['ruby','sapphire','emerald','citrine','amethyst','diamond'];
const FISH_SPRITES=['goldfish','guppy','tetra'];
// Experimental worlds and their sprites are requested only when displayed.
const fishPositions=realPointSet(19073,110,65,680,365);
function realMonth(day){return new Date(Date.UTC(2027,0,Math.max(1,day||1))).getUTCMonth()}
function realSeqDay(i){return Math.max(1,Math.min(365,artDays[i]||i+1))}
function realRandom(i){return artRand((Math.imul(realSeqDay(i),0x9e3779b1)^0x123a5c77)>>>0)}
function inRows(i,n,left,right,base,depth,cols,ratio=1,angle=.1,jitter=.15){let r=realRandom(i),w=(right-left)/cols,rows=Math.ceil(n/cols),row=Math.floor(i/cols),col=i%cols,count=Math.min(cols,n-row*cols),h=Math.min(w*ratio,depth/Math.max(1,rows)),x=(left+right)/2+(col-(count-1)/2)*w+(r()-.5)*w*jitter,y=base-(row+.5)*h+(r()-.5)*h*.22;return[x,y,w*(.88+r()*.18),h*(.85+r()*.18),(r()-.5)*angle]}
function puzzleGeometry(i){let row,col,k=i;for(row=0;row<19;row++){let cols=row<4?20:19;if(k<cols){col=k;break}k-=cols}let cols=row<4?20:19,w=630/cols,h=431/19;return{x:135+col*w,y:49+row*h,w,h,row,col,cols}}
function nextRealPosition(id,i,n,d){n=Math.max(1,n);let r=realRandom(i),j=r(),x,y,w,h,row,col,cols,rows,base;
if(id==='jar'){return inRows(i,n,275,626,447,298,n>190?15:n>85?12:n>30?8:n>8?5:3,.50,.85,.27)}
if(id==='corks'){return inRows(i,n,355,547,458,268,n>190?11:n>85?9:n>30?7:n>8?5:3,.58,.83,.23)}
if(id==='yarn'){return inRows(i,n,255,710,242,115,n>200?23:n>90?17:n>25?10:n>8?7:4,.75,1.1,.35)}
if(id==='bucket'){return inRows(i,n,303,645,136,68,n>180?25:n>70?16:n>22?10:n>6?6:4,.56,.86,.3)}
if(id==='jewels'){return inRows(i,n,183,715,386,132,n>180?26:n>80?19:n>28?12:n>8?7:4,.86,1.4,.41)}
if(id==='crate'){const row=Math.floor(i/8),order=[3,4,2,5,1,6,0,7],col=order[i%8],span=678-row*38,x=450+(col-3.5)*span/8+(r()-.5)*10,y=402-row*49+(r()-.5)*7,size=(77-row*7)*(.93+r()*.14);return[x,y,size,size*.94,(r()-.5)*.16]}
if(id==='aquarium'){let day=realSeqDay(i),within=new Date(Date.UTC(2027,0,day)).getUTCDate(),p=fishPositions[within-1],size=(n>20?75:n>10?99:120)*(.67+r()*.46);return[p[0],p[1],size,size*.58,(r()-.5)*.14]}
if(id==='greenhouse'||id==='city'){cols=n>200?29:n>90?22:n>35?15:n>10?9:5;rows=Math.ceil(n/cols);row=Math.floor(i/cols);let count=Math.min(cols,n-row*cols);let span=id==='greenhouse'?785:815;w=span/cols;let depth=id==='greenhouse'?170:235;let frac=(row+.5)/Math.max(rows,1);let yy=(id==='greenhouse'?510:514)-frac*depth,scale=.7+.35*(1-frac);return[450+(i%cols-(count-1)/2)*w+(r()-.5)*w*.25,yy+(r()-.5)*Math.min(12,depth/rows*.55),w*.92*scale,w*.98*scale,0]}
if(id==='stickers'){cols=n>200?20:n>90?15:n>36?11:n>9?7:4;rows=Math.ceil(n/cols);let w=725/cols,h=Math.min(w*.9,389/rows);row=Math.floor(i/cols);col=i%cols;return[88+(col+.5)*w+(r()-.5)*w*.11,65+(row+.5)*h+(r()-.5)*h*.12,w*.87,h*.91,(r()-.5)*.18]}
if(id==='books'){let shelf=Math.floor(i/12),col=i%12;w=38+11*r();h=73+r()*22;return[135+col*52,487-shelf*121-h/2,w,h,0]}
if(id==='garage'){let shelf=Math.floor(i/8),col=i%8;return[175+col*84,485-shelf*116-25,74,42,(r()-.5)*.035]}
if(id==='stamps'){let page=i<16?0:1,k=i%16,row=Math.floor(k/4),col=k%4;return[120+page*389+col*87,100+row*103,72,83,(r()-.5)*.045]}
if(id==='bricks'||id==='blocks'){cols=n>200?25:n>100?22:n>45?17:n>13?12:8;let span=id==='bricks'?830:780,w=span/cols;rows=Math.ceil(n/cols);row=Math.floor(i/cols);let count=Math.min(cols,n-row*cols),height=Math.min(w*(id==='blocks'?.58:.39),260/rows);x=450+(i%cols-(count-1)/2)*w+(row%2?.12*w:0);y=(id==='bricks'?303:371)-(row+.5)*height;return[x,y,w*.99,height*1.03,0]}
if(id==='trail'){let [x,y,w,h,a]=storyPos(id,i,n);return[x,y,w*.96,h*.97,a]}
if(id==='puzzle'){let p=puzzleGeometry(PUZZLE_ORDER[i]);return[p.x+p.w/2,p.y+p.h/2,p.w,p.h,0]}
if(id==='postcards'){return[450+(r()-.5)*20,278-i*.22,480,248,(r()-.5)*.055]}
if(id==='calendarstack'){return[475+i*.028,239+i*.10,538,323,0]}
if(id==='beads'){let [x,y,w,h,a]=storyPos(id,i,n);return[x,y,w*.93,h*.93,a]}
return[450,280,36,36,0]}
function realSpriteFor(id,i){const day=realSeqDay(i);if(id==='jewels')return JEWEL_SPRITES[(day*7+Math.floor(day/7))%6];if(id==='aquarium')return artSpecials.has(i)?'goldfish':FISH_SPRITES[1+((i%11)%2)];if(id==='crate'){const m=realMonth(day),arr=[[0,1,0,2],[0,1,3,0],[1,2,3,4],[1,2,5,3],[2,4,5,3],[4,2,1,5],[4,3,6,5],[7,4,1,3],[7,1,2,8],[8,1,2,7],[8,5,0,1],[0,8,0,2]][m];return FRUIT_SPRITES[arr[(day*13+Math.floor(day/7))%arr.length]]}return REAL_SPRITES[id]}
function drawNextRealItem(c,id,x,y,w,h,col,i,angle,d){let src=realSpriteFor(id,i),im=src&&realImage('photos/'+src+'.png'),sp=artSpecials.has(i),r=realRandom(i);if(!im){artPaper(c,x,y,w,h,col,angle);return}
let iw=w,ih=w*im.naturalHeight/im.naturalWidth,alignBottom=false;if(['books','calendarstack','postcards','stamps','stickers','bricks','blocks','trail'].includes(id)){ih=h}else if(['greenhouse','city'].includes(id)){ih=Math.min(h*1.2,iw*im.naturalHeight/im.naturalWidth);alignBottom=true}else if(['jar','corks','bucket','yarn','jewels','crate'].includes(id)){ih=Math.min(ih,Math.max(4,h*1.20))}
c.save();c.translate(x,y);c.rotate(angle||0);if(id==='crate'){const sg=c.createRadialGradient(0,0,0,0,0,iw*.56);sg.addColorStop(0,'#3e201b80');sg.addColorStop(1,'#3e201b00');c.save();c.translate(0,ih*.43);c.scale(1,.24);c.fillStyle=sg;c.beginPath();c.ellipse(0,0,iw*.53,iw*.53,0,0,Math.PI*2);c.fill();c.restore()}if(sp)realGlow(c,0,alignBottom?-ih/2:0,Math.max(iw,ih)*.72,'#ffc96b',.78);
let hue=[0,30,80,148,205,270][i%6];if(['books','garage','blocks','beads','stickers','yarn','stamps'].includes(id))c.filter='hue-rotate('+hue+'deg) saturate(.84)';else if(id==='greenhouse')c.filter='hue-rotate('+[0,-20,35,55][i%4]+'deg)';else if(sp)c.filter='brightness(1.18) saturate(1.13)';
if(!['aquarium','jewels','trail','bricks','blocks','calendarstack','postcards','beads','jar','corks','bucket'].includes(id)){c.shadowColor='#17221d42';c.shadowBlur=Math.max(1,Math.min(4,iw*.055));c.shadowOffsetY=Math.max(1,Math.min(3,iw*.035))}
if(id==='aquarium'&&i%2===0)c.scale(-1,1);c.drawImage(im,-iw/2,alignBottom?-ih:-ih/2,iw,ih);c.filter='none';c.shadowBlur=0;c.shadowOffsetY=0;
if(id==='postcards'||id==='calendarstack'){let dt=ordinalDate(i);c.fillStyle=sp?'#986319':'#5d5144';c.textAlign='center';if(id==='calendarstack'){c.font='500 '+Math.max(12,ih*.30)+'px Georgia';c.fillText(dt.day,0,ih*.10);c.font=Math.max(10,ih*.09)+'px Georgia';c.fillText(dt.month,0,ih*.24);c.font='600 '+Math.max(9,ih*.07)+'px Georgia';c.fillText('2027',0,-ih*.16)}else{c.font='600 '+Math.max(10,ih*.085)+'px Georgia';c.fillText('День '+dt.ordinal,iw*.16,ih*.13)}}
if(sp&&!['calendarstack','postcards'].includes(id))realStar(c,iw*.27,alignBottom?-ih*.76:-ih*.30,Math.max(1.2,Math.min(3.5,iw*.10)),i,d);c.restore()}
function puzzlePath(c,p){let {x,y,w,h,row,col,cols}=p;function edge(x1,y1,x2,y2,sgn){let dx=x2-x1,dy=y2-y1,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len,tab=Math.min(w,h)*.19*sgn;c.lineTo(x1+dx*.36,y1+dy*.36);if(sgn){c.bezierCurveTo(x1+dx*.47+nx*tab,y1+dy*.47+ny*tab,x1+dx*.53+nx*tab,y1+dy*.53+ny*tab,x1+dx*.64,y1+dy*.64)}c.lineTo(x2,y2)}
c.beginPath();c.moveTo(x,y);edge(x,y,x+w,y,row===0||row===4?0:(col+row)%2?1:-1);edge(x+w,y,x+w,y+h,col===cols-1?0:(row+col)%2?1:-1);edge(x+w,y+h,x,y+h,row===18||row===3?0:(col+row+1)%2?-1:1);edge(x,y+h,x,y,col===0?0:(col+row)%2?1:-1);c.closePath()}
const PUZZLE_ORDER=(()=>{let all=Array.from({length:365},(_,i)=>({i,p:puzzleGeometry(i)}));return all.map(({i,p})=>{const border=p.row===0||p.row===18||p.col===0||p.col===p.cols-1,corner=(p.row===0||p.row===18)&&(p.col===0||p.col===p.cols-1),rng=artRand(78441+i*583);
return{i,score:corner?-1000+i*.001:border?-300+rng()*140:Math.hypot((p.x+ p.w/2-450)*.9,p.y+p.h/2-250)+(rng()-.5)*92}}).sort((a,b)=>a.score-b.score).map(q=>q.i)})();
function drawPuzzlePiece(c,i,d,dx=0,dy=0,alpha=1){
 const p=puzzleGeometry(PUZZLE_ORDER[i]),art=realImage('photos/puzzle-art.jpg');c.save();c.translate(dx,dy);c.globalAlpha*=alpha;
 c.save();puzzlePath(c,p);c.clip();if(art)c.drawImage(art,135,49,630,431);else{c.fillStyle=artCollectColor('puzzle',i,d);c.fillRect(p.x-5,p.y-5,p.w+10,p.h+10)}
 if(artSpecials.has(i)){c.fillStyle='#f9d45a33';c.fillRect(p.x-5,p.y-5,p.w+10,p.h+10)}c.restore();
 puzzlePath(c,p);c.strokeStyle=artSpecials.has(i)?'#ffdd78':'#ffffff58';c.lineWidth=artSpecials.has(i)?1.8:.7;c.stroke();c.restore()
}
function renderPuzzle(c,n,d,omit=-1){
 for(let i=0;i<365;i++){let p=puzzleGeometry(i);puzzlePath(c,p);c.fillStyle='#aa8e6c27';c.fill();c.strokeStyle='#523b2c34';c.lineWidth=.55;c.stroke()}
 for(let i=0;i<n;i++)if(i!==omit)drawPuzzlePiece(c,i,d)
}
function animatePuzzleAddition(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
 const canvas=$('scene'),c=canvas.getContext('2d'),list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected),bg=realImage(REAL_WORLDS.puzzle);
 if(i<0||!bg)return;cancelAnimationFrame(animFrame);
 artSpecials=specialIndices(list);artDays=memoryDays(list);const d=cleanWorldDesign('puzzle',prefs.design),p=puzzleGeometry(PUZZLE_ORDER[i]),time=performance.now(),base=document.createElement('canvas');
 base.width=canvas.width;base.height=canvas.height;let ctx=base.getContext('2d');ctx.setTransform(base.width/900,0,0,base.height/540,0,0);realCover(ctx,bg);renderPuzzle(ctx,list.length,d,i);
 function frame(now){if(theme().id!=='puzzle'||activePage!=='home'){animFrame=0;return}const t=Math.min(1,(now-time)/1100),e=t*t*(3-2*t);c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.drawImage(base,0,0,900,540);drawPuzzlePiece(c,i,d,(450-p.x-p.w/2)*(1-e),(18-p.y)*(1-e),Math.min(1,t*5));if(t>.7)premiumSpark(c,p.x+p.w/2,p.y+p.h/2,4,Math.sin((t-.7)/.3*Math.PI));if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}}
 animFrame=requestAnimationFrame(frame)
}
function collectionSceneClick(e){
 const id=theme().id;if(!['jar','hourglass','jarbow','jewels','postcards','mandala'].includes(id)||!records.length)return;
 if(FILL_WORLDS.has(id))return;
 if(id==='hourglass'){const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),hit=hourglassHit(e,list.length);if(hit>=0){openMemory(list[hit]);return}}
 if(id==='jar'||id==='hourglass'){showPage('memories');return}
 const box=$('scene').getBoundingClientRect(),crop=['jar','jarbow','jewels'].includes(id)&&matchMedia('(max-width:760px)').matches,scale=crop?Math.max(box.width/900,box.height/540):0,x=crop?(e.clientX-box.left+(900*scale-box.width)/2)/scale:(e.clientX-box.left)*900/box.width,y=crop?(e.clientY-box.top+(540*scale-box.height)/2)/scale:(e.clientY-box.top)*540/box.height,list=[...records].sort((a,b)=>a.date.localeCompare(b.date));
 if(id==='mandala'){mandalaClick(e);return}
 if(id==='postcards'){postcardSceneClick(e);return}
 if(id==='puzzle'){for(let i=list.length-1;i>=0;i--){const p=puzzleGeometry(PUZZLE_ORDER[i]);if(x>=p.x&&x<p.x+p.w&&y>=p.y&&y<p.y+p.h){openMemory(list[i]);return}}return}
 let best=-1,dist=Infinity;premiumWithState(list,()=>{for(let i=list.length-1;i>=0;i--){const [px,py,w,h]=artPosition(id,i,list.length),d=Math.hypot((x-px)/Math.max(w*.62,7),(y-py)/Math.max(h*.68,6));if(d<.94&&d<dist){best=i;dist=d}}});
 if(best>=0)openMemory(list[best])
}
function renderNextRealScene(c,id,n,d){const bg=realImage(REAL_WORLDS[id]);if(!bg)return false;realCover(c,bg);if(id==='puzzle'){renderPuzzle(c,n,d);return true}
if(id==='beads'&&n){c.save();c.strokeStyle='#d8ae70';c.shadowColor='#131724';c.shadowBlur=3;c.lineWidth=1.2;c.beginPath();let [x,y]=storyPos('beads',0,n);c.moveTo(x-30,y+2);for(let i=0;i<365;i++){let [a,b]=storyPos('beads',i,n);c.lineTo(a,b)}c.stroke();c.restore()}
let positions=Array.from({length:n},(_,i)=>({i,p:artPosition(id,i,n)}));
if(['crate','greenhouse','city','aquarium','yarn','jewels','bucket'].includes(id))positions.sort((a,b)=>a.p[1]-b.p[1]);else if(['jar','corks','bricks','blocks'].includes(id))positions.sort((a,b)=>b.p[1]-a.p[1]);
c.save();
if(id==='jar'){c.beginPath();c.moveTo(322,191);c.quadraticCurveTo(277,228,272,344);c.quadraticCurveTo(271,432,316,467);c.quadraticCurveTo(450,492,584,462);c.quadraticCurveTo(628,428,627,329);c.quadraticCurveTo(620,229,578,191);c.closePath();c.clip()}
else if(id==='corks'){c.beginPath();c.moveTo(365,95);c.quadraticCurveTo(324,158,340,260);c.lineTo(412,457);c.lineTo(493,457);c.lineTo(581,259);c.quadraticCurveTo(596,160,541,95);c.closePath();c.clip()}
else if(id==='yarn'){c.beginPath();c.ellipse(493,190,230,77,0,0,Math.PI*2);c.clip()}
else if(id==='bucket'){c.beginPath();c.ellipse(484,107,197,41,0,0,Math.PI*2);c.clip()}
else if(id==='jewels'){c.beginPath();c.moveTo(220,261);c.lineTo(675,261);c.lineTo(724,398);c.lineTo(171,398);c.closePath();c.clip()}
else if(id==='crate'){c.beginPath();c.moveTo(113,225);c.lineTo(752,225);c.lineTo(811,443);c.lineTo(78,443);c.closePath();c.clip()}
else if(id==='postcards'){c.beginPath();c.rect(86,101,733,255);c.clip()}
for(let {i,p:[x,y,w,h,a]} of positions)drawNextRealItem(c,id,x,y,w,h,artCollectColor(id,i,d),i,a,d);
c.restore();return true}
function cleanWorldDesign(id,design){return id==='custom'?design:design?{...design,a:null,b:null,accent:null,palette:'natural',photo:null,sprite:null}:null}
const COLLECTION_CAPACITY={crate:24,garage:32,stamps:32};
const COLLECTION_NAMES={crate:'Лоток',garage:'Витрина',books:'Стеллаж',stamps:'Разворот'};
function collectionIndex(id,date){const cap=COLLECTION_CAPACITY[id];if(!cap)return 0;const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));let i=list.findIndex(r=>r.date>=date);if(i<0)i=Math.max(0,list.length-1);return Math.floor(i/cap)}
function collectionPage(n,specials,days,cap,index,preview=false){let start=index*cap,end=Math.min(n,start+cap),out={days:[],specials:new Set()};for(let i=start;i<end;i++){out.days.push(days?.[i]||i+1);if(specials?.has(i)||!days&&preview&&i%29===4)out.specials.add(i-start)}return out}
function renderMonthlyWorld(canvas,id,n,preview,design,specials,days){let cap=COLLECTION_CAPACITY[id],last=Math.max(0,Math.ceil(n/cap)-1),index=canvas.id==='scene'?Math.min(last,Math.max(0,+worldMonthView||0)):canvas.id==='growthCanvas'&&typeof growthCollectionPage!=='undefined'?Math.min(last,Math.max(0,growthCollectionPage??last)):last;
let p=collectionPage(n,specials,days,cap,index,preview);return renderArtScene(canvas,id,p.days.length,preview,design,p.specials,p.days)}
function animateMonthlyAddition(){if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;cancelAnimationFrame(animFrame);const id=theme().id,m=collectionIndex(id,selected),cap=COLLECTION_CAPACITY[id],list=[...records].sort((a,b)=>a.date.localeCompare(b.date)).slice(m*cap,(m+1)*cap),idx=list.findIndex(r=>r.date===selected);if(idx<0)return;worldMonthView=String(m);$('worldMonth').value=worldMonthView;const canvas=$('scene'),ctx=canvas.getContext('2d'),base=document.createElement('canvas');base.width=900;base.height=540;let before=list.filter(r=>r.date!==selected),d=cleanWorldDesign(id,prefs.design);renderArtScene(base,id,before.length,false,d,specialIndices(before),memoryDays(before));artSpecials=specialIndices(list);artDays=memoryDays(list);artDesign=d;let target=artPosition(id,idx,list.length),co=artCollectColor(id,idx,d),start=performance.now();function frame(now){let t=Math.min(1,(now-start)/1100),e=t*t*(3-2*t),x=(id==='aquarium'?930:450)+(target[0]-(id==='aquarium'?930:450))*e,y=(id==='aquarium'?target[1]:15)+(target[1]-(id==='aquarium'?target[1]:15))*e;ctx.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);ctx.clearRect(0,0,900,540);ctx.drawImage(base,0,0,900,540);drawRealItem(ctx,id,x,y,target[2],target[3],co,idx,target[4]*e,d);if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}}animFrame=requestAnimationFrame(frame)}
