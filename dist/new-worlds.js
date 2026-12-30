/* Composed collections, with one stable, individually selectable object per memory.
   Crafts use a deliberately tactile, monochromatic art direction rather than
   pasted photo cutouts. All coordinates live in the same logical 900×540 view. */
const NEW_WORLDS=new Set(['fireflies','beads','embroidery','mosaic','garland','puzzle']);
let artDifficult=new Set();
const craftPts={};
const CRAFT_W=900,CRAFT_H=540;
function newSeed(i){let n=Math.imul(i+137,2654435761)>>>0;return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}}
function craftGrad(c,x,y,x2,y2,stops){let g=c.createLinearGradient(x,y,x2,y2);for(const [t,v] of stops)g.addColorStop(t,v);return g}
function craftCircle(c,x,y,r,fill){c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function craftGlow(c,x,y,r,col,alpha){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+col+','+alpha+')');g.addColorStop(.22,'rgba('+col+','+alpha*.35+')');g.addColorStop(1,'rgba('+col+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
let clothTexture;
function craftCloth(c,dark=false){
 c.fillStyle=craftGrad(c,10,0,880,540,dark?[[0,'#263a32'],[.45,'#43584a'],[1,'#202d27']]:[[0,'#f4ecdd'],[.55,'#ded1bb'],[1,'#c5b59d']]);c.fillRect(0,0,900,540);
 if(!clothTexture){const cv=document.createElement('canvas');cv.width=cv.height=128;const a=cv.getContext('2d'),r=newSeed(15);for(let y=0;y<128;y++)for(let x=0;x<128;x++){let light=r()>.52;a.fillStyle=light?'rgba(255,255,255,'+(r()*.12)+')':'rgba(55,43,31,'+(r()*.10)+')';a.fillRect(x,y,1,1)}for(let x=0;x<128;x+=4){a.fillStyle='#8c77551c';a.fillRect(x,0,1,128)}for(let y=0;y<128;y+=4){a.fillStyle='#fff7e235';a.fillRect(0,y,128,1)}clothTexture=cv}
 c.fillStyle=c.createPattern(clothTexture,'repeat');c.fillRect(0,0,900,540);let vign=c.createRadialGradient(420,230,150,450,270,540);vign.addColorStop(0,'transparent');vign.addColorStop(1,'#30251442');c.fillStyle=vign;c.fillRect(0,0,900,540)
}
function resamplePath(path,n){const accum=[0];for(let i=1;i<path.length;i++)accum.push(accum.at(-1)+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));const total=accum.at(-1),out=[];let k=1;for(let i=0;i<n;i++){const v=(i+.5)/n*total;while(accum[k]<v&&k<accum.length-1)k++;const f=(v-accum[k-1])/(accum[k]-accum[k-1]);const a=path[k-1],b=path[k];out.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,Math.atan2(b[1]-a[1],b[0]-a[0])])}return out}
// A long single strand loosely coiled on the beading table. The unfilled
// portion never looks like beads: only the actually threaded segment is shown.
const beadPath=Array.from({length:2401},(_,i)=>{const t=i/2400,a=1.15+t*Math.PI*2*3.23,rx=135+247*t,ry=72+151*t;return[450+rx*Math.cos(a),270+ry*Math.sin(a)]});
craftPts.beads=resamplePath(beadPath,365);
// Stable independent samples in the photographed jar's interior. Use a single
// independent random stream, not correlated angle/radius increments (spirals).
function fireRandom(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let x=Math.imul(t^(t>>>15),t|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296}}
const fireRng=fireRandom(20270115);
const firePts=[[490,252,.91,.35,0,1.0]];
function fireJarHalfWidth(y){
 // The 1260x756 photograph, scaled to the 900x540 scene.
 if(y<146)return 98;
 if(y<199)return 98+(y-146)*.72;
 if(y>404)return 136-(y-404)*.78;
 return 136
}
for(let i=1;i<365;i++){
 let chosen=null, target=i<30?22:i<100?13.5:8.45;
 for(let pass=0;!chosen&&pass<8;pass++){
  for(let trial=0;trial<4500;trial++){
   const y=132+fireRng()*314,w=fireJarHalfWidth(y),x=450+(fireRng()*2-1)*w;
   if(firePts.every(p=>Math.hypot(x-p[0],y-p[1])>=target)){
    chosen=[x,y,fireRng(),(fireRng()-.5)*2.5,fireRng()*Math.PI*2,3.5+fireRng()*3.5];break
   }
  }
  target*=.90;
 }
 if(!chosen)throw Error('Firefly placement capacity');
 firePts.push(chosen);
}
craftPts.fireflies=firePts;


// Light positions follow the increasing width of the actual photographed fir.
// Each tier sweeps gently across its branches rather than forming straight rows.
const treeTiers=[
 [70,25,12],[94,53,14],[119,69,16],[145,87,18],[172,105,20],
 [199,122,23],[226,139,24],[253,154,25],[280,168,28],[307,180,29],
 [334,190,31],[361,203,33],[388,213,34],[415,225,29],[442,232,29]
]; // 365 bulbs
const garlandPts=[];
for(let row=0;row<treeTiers.length;row++){const [y,w,n]=treeTiers[row];let seq=[];for(let i=0;i<n;i++){let t=(i+.5)/n,z=2*t-1,r=newSeed(row*83+i);seq.push([450+w*z+(r()-.5)*6,y+7*Math.sin(t*Math.PI)+5*Math.sin(t*3*Math.PI+row*.85)+(r()-.5)*18,row])}if(row%2)seq.reverse();garlandPts.push(...seq)}
// Wind from top to bottom, a new bulb at a time.
craftPts.garland=garlandPts;

// 365 individual satin stitches: a central botanical sprig surrounded by
// symmetric wreath leaves. Stitches are grouped into leaves, not random dots.
const stitchPts=[];
function addStitch(x,y,x2,y2){stitchPts.push([(x+x2)/2,(y+y2)/2,x,y,x2,y2])}
for(let i=0;i<29;i++){let a=-Math.PI/2+i*.21666,b=a+.21666;addStitch(450+178*Math.cos(a),270+178*Math.sin(a),450+178*Math.cos(b),270+178*Math.sin(b))}
for(let branch=0;branch<24;branch++){const a=-Math.PI/2+branch*Math.PI/12,side=branch%2?1:-1,baseX=450+178*Math.cos(a),baseY=270+178*Math.sin(a),angle=a+(side===1?.97:Math.PI-.97),ux=Math.cos(angle),uy=Math.sin(angle),nx=-uy,ny=ux;for(let k=0;k<14;k++){let t=(k+.5)/14,len=(side===1?42:63)*t,w=13*Math.sin(Math.PI*t);let x=baseX+ux*len,y=baseY+uy*len;addStitch(x-nx*w,y-ny*w,x+nx*w,y+ny*w)}}
craftPts.embroidery=stitchPts; // 29 + 24 × 14 = 365
// A hand-laid circular ceramic mosaic. The tesserae have physical joints,
// slightly irregular edges, a geometric rosette and a border of warm gold.
const MOSAIC_CX=439,MOSAIC_CY=265;
const mosaicPts=[[MOSAIC_CX,MOSAIC_CY,0,0,0,15,0]];
const ringCounts=[8,16,24,32,40,48,56,64,76];
let mi=1;
ringCounts.forEach((num,i)=>{const inner=15+i*25,outer=inner+25,mid=(inner+outer)/2;for(let k=0;k<num;k++){let a=(k+.5)/num*2*Math.PI-Math.PI/2,half=Math.PI/num; mosaicPts.push([MOSAIC_CX+mid*Math.cos(a),MOSAIC_CY+mid*Math.sin(a),a-half,a+half,inner,outer,i+1,mi++])}});
craftPts.mosaic=mosaicPts; // 1 + sum(rings) = 365

// A true interlocking puzzle: adjoining pieces share the same physical cut.
// Four corner pieces are each divided in two to make exactly 365 pieces.
const PUZ_COL=19,PUZ_ROW=19,PX=145,PY=48,PW=31.95,PH=22.25;
const puzzlePieces=[];
function puzzlePoint(x,y){return [PX+x*PW,PY+y*PH]}
function puzzleEdgeKey(a,b){return a[0]!==b[0]?[Math.min(a[0],b[0]),a[1],1]:[a[0],Math.min(a[1],b[1]),2]}
function puzzleEdge(path,a,b){const [x,y]=puzzlePoint(...a),[xx,yy]=puzzlePoint(...b),dx=xx-x,dy=yy-y,len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;let sign;
 const sameX=a[0]===b[0],sameY=a[1]===b[1],outer=(sameX&&(a[0]===0||a[0]===19))||(sameY&&(a[1]===0||a[1]===19));
 if(outer){path.lineTo(xx,yy);return}
 const reversed=a[0]>b[0]||(sameX&&a[1]>b[1]),key=puzzleEdgeKey(a,b),r=newSeed(key[0]*3701+key[1]*71+key[2]*907),depth=5.0;sign=(r()>.5?1:-1)*(reversed?-1:1);
 const at=(t,z=0)=>[x+dx*t+nx*z*sign,y+dy*t+ny*z*sign];
 path.lineTo(...at(.34));path.bezierCurveTo(...at(.47,0),...at(.31,depth),...at(.5,depth));path.bezierCurveTo(...at(.69,depth),...at(.53,0),...at(.66));path.lineTo(xx,yy)
}
for(let row=0;row<19;row++)for(let col=0;col<19;col++){const a=[col,row],b=[col+1,row],d=[col,row+1],e=[col+1,row+1];const corner=(row===0||row===18)&&(col===0||col===18);
 const shapes=corner?((row===col)?[[a,b,e],[a,e,d]]:[[a,b,d],[b,e,d]]):[[a,b,e,d]];
 for(const shape of shapes){const path=new Path2D();path.moveTo(...puzzlePoint(...shape[0]));for(let k=0;k<shape.length;k++)puzzleEdge(path,shape[k],shape[(k+1)%shape.length]);path.closePath();const cx=shape.reduce((s,p)=>s+p[0],0)/shape.length,cy=shape.reduce((s,p)=>s+p[1],0)/shape.length;puzzlePieces.push([PX+cx*PW,PY+cy*PH,path,row,col])}
}
// Build an interlocked, contiguous cluster from the left edge of the landscape.
craftPts.puzzle=puzzlePieces.sort((a,b)=>Math.hypot((a[0]-PX)*.73,a[1]-270)-Math.hypot((b[0]-PX)*.73,b[1]-270)||a[1]-b[1]);
function craftTrace(c,arr){c.beginPath();arr.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.stroke()}
function bead(c,x,y,r,angle,quiet,sp,i){const rr=r*(quiet?.85:sp?1.12:1);c.save();c.translate(x,y);c.rotate(angle);c.shadowColor='#061326b0';c.shadowBlur=3.3;c.shadowOffsetY=2.1;
 const g=c.createRadialGradient(-rr*.35,-rr*.48,.2,0,0,rr*1.3);g.addColorStop(0,'#fffbe9');g.addColorStop(.19,'#e3d5af');g.addColorStop(.55,'#c2a66b');g.addColorStop(.87,'#997d50');g.addColorStop(1,'#5e4c2d');c.fillStyle=g;c.beginPath();c.ellipse(0,0,rr*.83,rr,0,0,Math.PI*2);c.fill();c.shadowColor='transparent';c.strokeStyle='#ffeac0ba';c.lineWidth=.7;c.beginPath();c.ellipse(-rr*.1,-rr*.05,rr*.59,rr*.82,0,Math.PI*1.02,Math.PI*1.83);c.stroke();c.fillStyle='#725a3f';c.beginPath();c.ellipse(-rr*.55,0,rr*.17,rr*.36,0,0,Math.PI*2);c.fill();c.restore()}
function mosaicTile(c,p,i,special){let [x,y,a,b,inner,outer,ring]=p;const rand=newSeed(i*293+11);let angle=(a+b)/2;
 let color;if(!ring)color='#c4a16a';else if(ring===9)color='#295b56';else if(ring===8)color='#c9a871';else if(ring===7)color='#6e9784';else{const star=Math.cos(angle*8);color=(ring<=3||ring<=5+star*1.6)?(ring%2?'#477a70':'#6f9b8a'):(star>0?'#c19b66':'#e3d8b9')}
 if(special)color='#d8bd80';let light=mixHex(color,'#fff7dc',.15+rand()*.11),dark=mixHex(color,'#172e2b',.16+rand()*.12);
 c.save();c.fillStyle=craftGrad(c,x-9,y-12,x+9,y+12,[[0,light],[.44,color],[1,dark]]);c.strokeStyle='#f9e9bd76';c.lineWidth=.65;c.shadowColor='#4c423438';c.shadowOffsetY=1.35;c.shadowBlur=2;
 c.beginPath();if(!ring){c.arc(x,y,13.7,0,Math.PI*2)}else{let gap=1.05/((inner+outer)/2);c.arc(MOSAIC_CX,MOSAIC_CY,outer-1.1,a+gap,b-gap);c.arc(MOSAIC_CX,MOSAIC_CY,inner+1.1,b-gap,a+gap,true);c.closePath()}c.fill();c.shadowColor='transparent';c.stroke();c.restore()
}
function craftView(id,n){if(n===0||n>=100||!['beads','mosaic','puzzle'].includes(id))return [1,450,270];const pts=craftPts[id].slice(0,n),minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));const maxZoom=id==='beads'?2.55:id==='puzzle'?2.05:1.8,zoom=Math.max(1,Math.min(1+(maxZoom-1)*(1-n/100),788/Math.max(1,maxX-minX+120),440/Math.max(1,maxY-minY+90))),halfW=450/zoom,halfH=270/zoom;
 return [zoom,Math.max(halfW,Math.min(900-halfW,(minX+maxX)/2)),Math.max(halfH,Math.min(540-halfH,(minY+maxY)/2))]}
// The empty photo is constant for every count; the supplied RGBA insect is
// visible in the foreground at small counts. Every light corresponds to one record.
function paintFireflyJar(c,pts,n,specials,arriving,fade,seconds=0){
 const im=realImage('photos/firefly-jar-evening.jpg'),sprite=realImage('photos/firefly-sprite.png');
 if(im)c.drawImage(im,0,0,900,540);else{c.fillStyle='#283535';c.fillRect(0,0,900,540)}
 if(!n)return;
 const fullness=Math.sqrt(n/365);
 // Subtle reflected illumination on the existing glass and the table.
 c.save();c.globalCompositeOperation='screen';
 c.translate(451,457);c.scale(1,.23);craftGlow(c,0,0,147,'246,172,54',.15*fullness);c.restore();
 const soft=1-Math.min(1,(n-1)/150), early=1-Math.min(1,(n-1)/45);
 // Paint distant subjects first; nearer insects stay sharp and warm.
 const order=Array.from({length:n},(_,i)=>i).sort((a,b)=>pts[a][2]-pts[b][2]);
 for(const i of order){
   const [x0,y0,z,angle,phase,period]=pts[i],special=specials.has(i),isNew=i===arriving;
   const flicker=.88+.12*Math.sin(seconds*2*Math.PI/(period||5)+phase);
   const x=x0+(seconds?Math.sin(seconds*.43+phase)*1.25:0),y=y0+(seconds?Math.sin(seconds*.32+phase+1.4)*1.4:0);
   const opacity=(isNew?fade:1),factor=.60+.62*z;
   // The first insect can be clearly seen. The wings become less pronounced
   // with density and distance; 365 separate luminous points remain legible.
   const detail=sprite&&((n<=45&&z>.23)|| (n<=100&&z>.78) || (z>.96&&i%5===0));
   let r=(.98+1.75*z)*(1+.55*soft)*(special?1.40:1);
   if(n===1)r=3.5;
   c.save();c.globalAlpha=opacity;
   if(detail){
      const width=(n===1?92:14+53*early+15*soft)*factor*(special?1.18:1);
      c.translate(x,y);c.rotate(angle*.72);if(i%2)c.scale(-1,1);
      // Pivot at the glowing abdomen, not the centre of the square image.
      c.globalAlpha=opacity*(.70+.30*z);
      c.drawImage(sprite,-width*.415,-width*.618,width,width);
      c.restore();c.save();c.globalAlpha=opacity;
   }
   c.globalCompositeOperation='screen';
   const radius=r*(n===1?5.3:n<35?3.8:3.0);
   craftGlow(c,x,y,radius,'255,203,72',(.54+.24*z)*flicker);
   craftGlow(c,x,y,r*1.85,'255,225,102',(.44+.21*z)*flicker);
   // Very small hot core; small variations in colour and focus suggest depth.
   craftCircle(c,x,y,r*.61,z>.65?'#fff1bb':'#f9d475');
   if(z>.4)craftCircle(c,x-.16,y-.15,r*.31,'#fff9d9');
   c.restore();
 }
}
function renderNewWorld(canvas,id,n,specials=new Set(),difficults=new Set(),arriving=-1,fade=1,seconds=0){
 const c=canvas.getContext('2d');c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);const pts=craftPts[id];n=Math.max(0,Math.min(365,n));specials=specials||new Set();difficults=difficults||new Set();const [zoom,cx,cy]=craftView(id,n);c.translate(450,270);c.scale(zoom,zoom);c.translate(-cx,-cy);
 if(id==='fireflies'){
   paintFireflyJar(c,pts,n,specials,arriving,fade,seconds);
 }else if(id==='beads'){
   const im=realImage('photos/beads.jpg');if(im)c.drawImage(im,0,0,900,540);else craftCloth(c,true);
   if(n){const segment=pts.slice(0,n);c.strokeStyle='#91795c';c.lineWidth=1.55;craftTrace(c,segment);c.strokeStyle='#efcf8a88';c.lineWidth=.65;craftTrace(c,segment);
   const [x,y,a]=pts[n-1];c.save();c.strokeStyle='#c5ad77ba';c.lineWidth=1.7;c.beginPath();if(n===365){c.translate(x+9*Math.cos(a),y+9*Math.sin(a));c.rotate(a);c.ellipse(0,0,5.6,3.3,0,0,Math.PI*2)}else{c.moveTo(x,y);c.bezierCurveTo(x+18*Math.cos(a),y+18*Math.sin(a),x+40*Math.cos(a)+8,y+40*Math.sin(a)-10,x+50*Math.cos(a),y+50*Math.sin(a))}c.stroke();c.restore();
   let [bx,by,ba]=pts[0];c.save();c.translate(bx-10*Math.cos(ba),by-10*Math.sin(ba));c.rotate(ba);c.strokeStyle='#cfa968';c.lineWidth=2.8;c.beginPath();c.ellipse(0,0,6,3.8,0,0,Math.PI*2);c.stroke();c.restore();
   for(let i=0;i<n;i++){const [x,y,a]=pts[i];c.save();c.globalAlpha=i===arriving?fade:1;bead(c,x,y,5.7,a,difficults.has(i),specials.has(i),i);c.restore()}}
 }else if(id==='embroidery'){
   craftCloth(c);c.save();c.shadowColor='#42331f66';c.shadowBlur=18;c.shadowOffsetY=11;craftCircle(c,450,270,239,'#b79a70');c.restore();
   let ring=c.createRadialGradient(440,250,218,450,270,240);ring.addColorStop(0,'#8f6b44');ring.addColorStop(.24,'#e6cda1');ring.addColorStop(.6,'#cba477');ring.addColorStop(.85,'#efdab6');ring.addColorStop(1,'#9d794e');craftCircle(c,450,270,239,ring);craftCircle(c,450,270,222,'#eee5d2');
   c.save();c.beginPath();c.arc(450,270,221,0,Math.PI*2);c.clip();c.fillStyle=c.createPattern(clothTexture,'repeat');c.fillRect(210,30,480,480);
   c.strokeStyle='#8b927237';c.lineWidth=.8;for(let i=0;i<pts.length;i++){const p=pts[i];c.beginPath();c.moveTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.stroke()}
   for(let i=0;i<n;i++){const p=pts[i],quiet=difficults.has(i);c.save();c.globalAlpha=i===arriving?fade:1;c.lineCap='round';c.lineWidth=quiet?1.2:specials.has(i)?3.5:2.6;c.strokeStyle=quiet?'#aeb5a0':i<29?'#627b60':'#527b63';c.shadowColor='#4b594222';c.shadowOffsetY=1.1;c.beginPath();c.moveTo(p[2],p[3]);c.lineTo(p[4],p[5]);c.stroke();c.shadowOffsetY=0;c.lineWidth=.65;c.strokeStyle='#d1dfb995';c.beginPath();c.moveTo(p[2],p[3]-.65);c.lineTo(p[4],p[5]-.65);c.stroke();c.restore()}c.restore();
   c.fillStyle='#b69365';c.fillRect(435,23,30,8);c.fillStyle='#795b40';c.fillRect(441,12,18,11)
 }else if(id==='mosaic'){
   const im=realImage('photos/mosaic-base.png');if(im){c.drawImage(im,0,0,900,540)}else{craftCloth(c,true);c.save();c.shadowColor='#342b235f';c.shadowBlur=19;c.shadowOffsetY=11;craftCircle(c,MOSAIC_CX,MOSAIC_CY,247,'#aa8e68');c.restore();craftCircle(c,MOSAIC_CX,MOSAIC_CY,245,'#e7dccc')}
   for(let i=0;i<n;i++){c.save();c.globalAlpha=i===arriving?fade:1;mosaicTile(c,pts[i],i,specials.has(i));c.restore()}
 }else if(id==='garland'){
   const im=realImage('photos/garland-tree.png');if(im)c.drawImage(im,0,0,900,540);else{c.fillStyle='#21382b';c.fillRect(0,0,900,540)}
   for(let i=0;i<n;i++){let [x,y,row]=pts[i],r=newSeed(i*39+6),sp=specials.has(i),size=(i===0?2.6:1.3+r()*1.12)*(sp?1.4:1),alpha=i===arriving?fade:1;c.save();c.globalAlpha=alpha;c.globalCompositeOperation='screen';craftGlow(c,x,y,size*(n<10?9:5.7),'255,191,80',sp?.91:.66+r()*.18);craftGlow(c,x,y,size*2.5,'255,210,115',.83);craftCircle(c,x,y,size*.82,'#ffdf8e');craftCircle(c,x-.35,y-.45,size*.49,'#fff5d4');c.restore()}
 }else if(id==='puzzle'){
   const bg=realImage('photos/puzzle.jpg');if(bg)c.drawImage(bg,0,0,900,540);else craftCloth(c);const art=realImage('photos/puzzle-art.jpg');
   for(let i=0;i<n;i++){let [x,y,path]=pts[i];c.save();c.globalAlpha=i===arriving?fade:1;const dx=i===arriving?(450-x)*(1-fade):0,dy=i===arriving?(15-y)*(1-fade):0;c.translate(dx,dy);c.shadowColor='#24190980';c.shadowBlur=2.4;c.shadowOffsetY=1.5;c.fillStyle='#9d8665';c.fill(path);c.shadowColor='transparent';
      c.save();c.clip(path);if(art)c.drawImage(art,PX,PY,PW*19,PH*19);else{c.fillStyle='#afc1ad';c.fillRect(PX,PY,PW*19,PH*19)}c.restore();
      c.strokeStyle=specials.has(i)?'#e9ce83':'#29292173';c.lineWidth=specials.has(i)?1.4:.7;c.stroke(path);c.restore()}

 }
}
let fireflyRAF=0;
function stopFireflyIdle(){if(fireflyRAF)cancelAnimationFrame(fireflyRAF);fireflyRAF=0}
function startFireflyIdle(){
 stopFireflyIdle();
 if(theme().id!=='fireflies'||activePage!=='home'||!records.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),sp=specialIndices(list),canvas=$('scene'),start=performance.now();
 let last=0;
 function frame(now){
   if(activePage!=='home'||theme().id!=='fireflies'||animFrame){fireflyRAF=0;return}
   if(!document.hidden&&!document.querySelector('dialog[open]')&&now-last>(list.length>150?125:85)){
    last=now;renderNewWorld(canvas,'fireflies',list.length,sp,new Set(),-1,1,(now-start)/1000);
   }
   fireflyRAF=requestAnimationFrame(frame);
 }
 fireflyRAF=requestAnimationFrame(frame);
}
function animateNewWorld(){stopFireflyIdle();if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;cancelAnimationFrame(animFrame);let list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected),t0=performance.now(),id=theme().id;function frame(now){if(theme().id!==id||activePage!=='home')return;let f=Math.min(1,(now-t0)/850);renderNewWorld($('scene'),id,list.length,specialIndices(list),difficultIndices(list),idx,1-Math.pow(1-f,3));if(f<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}}animFrame=requestAnimationFrame(frame)}
function newWorldClick(e){const id=theme().id;if(!NEW_WORLDS.has(id)||!records.length)return;let rect=$('scene').getBoundingClientRect(),[zoom,cx,cy]=craftView(id,records.length),x=((e.clientX-rect.left)*900/rect.width-450)/zoom+cx,y=((e.clientY-rect.top)*540/rect.height-270)/zoom+cy,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),best=-1,dist=24;for(let i=0;i<list.length;i++){let p=craftPts[id][i],d=Math.hypot(x-p[0],y-p[1]);if(d<dist){dist=d;best=i}}if(id==='puzzle'){const ctx=$('scene').getContext('2d');ctx.save();ctx.resetTransform();for(let i=list.length-1;i>=0;i--){if(ctx.isPointInPath(craftPts.puzzle[i][2],x,y)){best=i;break}}ctx.restore()}if(best>=0)openMemory(list[best])}
