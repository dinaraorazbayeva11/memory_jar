/* A single photographed home library for all 365 days.
   Each real book spine is placed along the perspective of a shelf. */
const LIBRARY_BG='photos/library/room.webp';
const LIBRARY_SPINES=['01_ivory','02_sage','03_terracotta','04_navy','05_ochre','06_slate','07_cream','08_burgundy','09_olive','10_taupe','11_sienna','12_charcoal'].map(s=>'photos/library/'+s+'.png');
const LIBRARY_ALPHA=[[6,18,90,396],[6,6,90,396],[6,26,92,396],[6,6,90,396],[6,18,92,396],[6,27,89,396],[6,17,91,395],[6,6,91,396],[6,22,90,396],[6,33,90,395],[6,23,92,396],[6,5,90,396]];
const LIBRARY_SCALE_X=900/1619,LIBRARY_SCALE_Y=540/971;
// The back edges of the eighteen real wooden shelves in the supplied room.
const LIBRARY_SECTIONS=[
 [[632,272,775,261,82],[799,259,1177,223,83],[1205,220,1431,202,85]],
 [[632,373,775,368,76],[799,365,1177,347,83],[1205,344,1431,334,87]],
 [[632,477,775,476,80],[799,476,1177,473,83],[1205,472,1431,471,87]],
 [[632,580,775,582,84],[799,584,1177,591,87],[1205,592,1431,596,90]],
 [[632,683,775,691,78],[799,694,1177,713,88],[1205,715,1431,728,93]],
 [[632,784,775,797,76],[799,798,1177,830,88],[1205,831,1431,853,95]]
];
function libraryRandom(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
const libraryRng=libraryRandom(20270301),libraryBooks=[];
for(let row=0;row<6;row++){
 const counts=[15,row===5?28:29,17];
 for(const section of [1,0,2]){
  const [px0,py0,px1,py1,clearance]=LIBRARY_SECTIONS[row][section],count=counts[section],weights=Array.from({length:count},()=>.86+libraryRng()*.28),weight=weights.reduce((a,b)=>a+b,0);
  const x0=(px0+2)*LIBRARY_SCALE_X,x1=(px1-2)*LIBRARY_SCALE_X,y0=(py0-2)*LIBRARY_SCALE_Y,y1=(py1-2)*LIBRARY_SCALE_Y,slope=(y1-y0)/(x1-x0);
  let x=x0;
  for(let i=0;i<count;i++){
   const w=(x1-x0)*weights[i]/weight,h=clearance*LIBRARY_SCALE_Y*(.78+libraryRng()*.19),bottom=y0+(x-x0)*slope,asset=Math.floor(libraryRng()*12);
   libraryBooks.push({x,bottom,w,h,slope,asset,row,section,first:i===0,light:.86+libraryRng()*.13});
   x+=w;
  }
 }
}
function libraryView(n){
 if(n<=0||n>=365)return [1,450,270];
 const books=libraryBooks.slice(0,n),xs=books.map(b=>b.x),right=books.map(b=>b.x+b.w),tops=books.map(b=>b.bottom-b.h),bottoms=books.map(b=>b.bottom+b.w*b.slope);
 const minX=Math.min(...xs),maxX=Math.max(...right),minY=Math.min(...tops),maxY=Math.max(...bottoms);
 // The early collection fills the screen, then the frame gradually reveals
 // the entire room rather than shrinking the books immediately.
 const maxZoom=1+4.7*Math.pow(1-n/365,1.7);
 const z=Math.max(1,Math.min(maxZoom,810/(maxX-minX+(n<=6?50:110)),460/(maxY-minY+(n<=6?37:70))));
 const hw=450/z,hh=270/z;
 return[z,Math.max(hw,Math.min(900-hw,(minX+maxX)/2)),Math.max(hh,Math.min(540-hh,(minY+maxY)/2))];
}
function libraryPaint(canvas,n,specials,arriving=-1,progress=1){
 const c=canvas.getContext('2d'),bg=realImage(LIBRARY_BG),target=libraryView(n),start=arriving>=0&&n>1?libraryView(n-1):target;
 const [z,cx,cy]=target.map((v,i)=>start[i]+(v-start[i])*progress);
 c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);
 c.translate(450,270);c.scale(z,z);c.translate(-cx,-cy);
 if(bg)c.drawImage(bg,0,0,900,540);else{c.fillStyle='#62422e';c.fillRect(0,0,900,540)}
 for(let i=0;i<Math.min(n,365);i++){
  const p=libraryBooks[i],im=realImage(LIBRARY_SPINES[p.asset]),special=specials?.has(i);
  if(!im)continue;
  let [sx,sy,ex,ey]=LIBRARY_ALPHA[p.asset],w=p.w*.97,h=p.h*(special?1.06:1),opacity=i===arriving?progress:1;
  c.save();c.globalAlpha=opacity;c.translate(p.x+(p.w-w)/2,p.bottom);c.transform(1,p.slope,0,1,0,0);
  // A narrow contact shadow, real leather/linen spine and page block at the top.
  c.fillStyle='rgba(25,10,5,.35)';c.fillRect(-.2,-h+1,w+1.3,h+.9);
  c.filter='brightness('+Math.min(1.12,p.light*(special?1.17:1))+')';
  if(p.first){c.save();c.filter='brightness(.64)';c.transform(1,-.52,0,1,0,0);c.drawImage(im,sx,sy,ex-sx,ey-sy,-Math.min(3.2,w*.46),-h,Math.min(3.2,w*.46),h);c.restore()}
  c.drawImage(im,sx,sy,ex-sx,ey-sy,0,-h,w,h);
  c.filter='none';
  if(p.row>=3){c.fillStyle='rgba(214,181,128,.74)';c.beginPath();c.moveTo(.4,-h);c.lineTo(w-.3,-h);c.lineTo(w+1.5,-h-2.1);c.lineTo(1.6,-h-2.1);c.closePath();c.fill()}
  if(special){c.fillStyle='rgba(255,218,132,.88)';c.fillRect(w*.18,-h*.76,w*.64,.45)}
  c.restore();
 }
}
function animateLibrary(){
 if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 cancelAnimationFrame(animFrame);const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected),t0=performance.now();if(idx<0)return;
 function frame(now){if(theme().id!=='books'||activePage!=='home'){animFrame=0;return}const t=Math.min(1,(now-t0)/900),e=t*t*(3-2*t);libraryPaint($('scene'),list.length,specialIndices(list),idx,e);if(t<1)animFrame=requestAnimationFrame(frame);else animFrame=0}
 animFrame=requestAnimationFrame(frame)
}
function libraryClick(e){
 if(theme().id!=='books'||!records.length)return;
 const [z,cx,cy]=libraryView(records.length),rect=$('scene').getBoundingClientRect(),x=((e.clientX-rect.left)*900/rect.width-450)/z+cx,y=((e.clientY-rect.top)*540/rect.height-270)/z+cy;
 let best=-1,dist=Infinity;
 for(let i=0;i<records.length&&i<365;i++){const b=libraryBooks[i],dx=x-(b.x+b.w/2),dy=y-(b.bottom-b.h/2),d=Math.abs(dx)*2+Math.abs(dy)*.3;if(Math.abs(dx)<b.w/2+9/z&&y>b.bottom-b.h-7/z&&y<b.bottom+9/z&&d<dist){best=i;dist=d}}
 if(best>=0){const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));openMemory(list[best])}
}
