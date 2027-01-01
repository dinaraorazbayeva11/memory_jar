/* The hourglass: 365 golden beads of 2027 wait in the upper glass. Every memory lets one
   through, and in the lower glass, 2028, it becomes a new part of the tree: a branch,
   a ball, a light and, last of all, the star. Each step is its own rendered picture,
   loaded only when it is needed; the room around the hourglass never changes. */
const HOURGLASS_ROOM='photos/hourglass/room.webp';
const hourglassStep=n=>realImage('photos/hourglass/'+String(Math.max(0,Math.min(365,n))).padStart(3,'0')+'.webp');
let hourglassShown=-1;
// The top of the tree and its half width, in the coordinates of the 900x540 picture.
function hourglassTree(n){const k=Math.sqrt(Math.max(1,n)/365);return{top:463-97*1.6*(.26+.74*k),half:97*.84*(.34+.66*k),foot:458}}
// The place on the tree that belongs to memory i when there are n of them.
function hourglassSpot(i,n){const t=hourglassTree(n),u=1-Math.sqrt(1-((i*.618034+.31)%1)*.9),side=Math.sin(i*2.39996+.6)*.78;return[450+side*t.half*(1-u),t.foot-8-(t.foot-t.top)*u*.94]}
function hourglassDraw(c,n,alpha=1){
 const im=hourglassStep(n);if(im)hourglassShown=n;
 const show=im||(hourglassShown>=0&&Math.abs(hourglassShown-n)<4?hourglassStep(hourglassShown):null);
 if(show){c.save();c.globalAlpha=alpha;c.drawImage(show,270,0,360,540);c.restore()}
}
function hourglassPaint(canvas,n,specials,arriving=false){
 const c=canvas.getContext('2d'),room=realImage(HOURGLASS_ROOM);
 c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);c.imageSmoothingQuality='high';
 if(room)c.drawImage(room,0,0,900,540);else{c.fillStyle='#030a1e';c.fillRect(0,0,900,540)}
 hourglassDraw(c,n);
 if(!arriving&&n<365)hourglassStep(n+1);
 // A special day is a small golden sparkle on the tree.
 if(specials)for(const i of specials)if(i<n){const[x,y]=hourglassSpot(i,n);hourglassGlint(c,x,y,7,.95)}
}
function hourglassGlint(c,x,y,r,a){
 c.save();c.translate(x,y);c.globalCompositeOperation='lighter';c.globalAlpha=a;
 const g=c.createRadialGradient(0,0,0,0,0,r*1.6);g.addColorStop(0,'rgba(255,206,104,.75)');g.addColorStop(1,'rgba(255,180,60,0)');c.fillStyle=g;c.fillRect(-r*2,-r*2,r*4,r*4);
 c.fillStyle='#fff0c4';c.beginPath();for(let k=0;k<8;k++){const q=k%2?r*.2:r,w=k*Math.PI/4;c.lineTo(Math.sin(w)*q,Math.cos(w)*q)}c.fill();c.restore()
}
function animateHourglass(){
 if(activePage!=='home'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 cancelAnimationFrame(animFrame);const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),n=Math.min(365,list.length);if(!n)return;
 const before=new Set([...specialIndices(list)].filter(i=>i!==list.findIndex(r=>r.date===selected))),tree=hourglassTree(n),land=n===365?tree.top-14:tree.top+4,t0=performance.now(),s=$('scene');
 hourglassStep(n);
 function frame(now){
  if(theme().id!=='hourglass'||activePage!=='home'){animFrame=0;return}
  const t=Math.min(1,(now-t0)/1800),c=s.getContext('2d'),fall=Math.max(0,Math.min(1,(t-.12)/.4)),grow=Math.max(0,Math.min(1,(t-.5)/.35));
  hourglassPaint(s,n-1,before,true);if(grow)hourglassDraw(c,n,grow*grow*(3-2*grow));
  if(t<.53){
   const y=270+(land-270)*fall*fall;c.save();
   const tail=c.createLinearGradient(0,y-46*fall,0,y);tail.addColorStop(0,'rgba(255,206,110,0)');tail.addColorStop(1,'rgba(255,214,130,.8)');c.fillStyle=tail;c.fillRect(448.6,y-46*fall,2.8,46*fall);
   const g=c.createRadialGradient(448,y-2,.5,450,y,6);g.addColorStop(0,'#fff6d6');g.addColorStop(.45,'#f3bd52');g.addColorStop(1,'#9a5f16');c.shadowColor='rgba(255,196,90,.95)';c.shadowBlur=14;c.fillStyle=g;c.beginPath();c.arc(450,y,5.6,0,7);c.fill();c.restore()
  }else{
   const u=(t-.53)/.47;c.save();c.globalCompositeOperation='lighter';c.globalAlpha=(1-u)*.8;const r=18+70*u,g=c.createRadialGradient(450,land,0,450,land,r);g.addColorStop(0,'rgba(255,224,150,.8)');g.addColorStop(1,'rgba(255,180,60,0)');c.fillStyle=g;c.fillRect(450-r,land-r,r*2,r*2);c.restore();
   for(let k=0;k<12;k++){const a=k*.5236+n,d=(14+(k%4)*13)*Math.sqrt(u);hourglassGlint(c,450+Math.cos(a)*d*1.2,land+Math.sin(a)*d*.7+30*u*u,4.5*(1-u)+.5,(1-u))}
  }
  if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame)
}
