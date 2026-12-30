/* Real photographic bloom patches, not pasted flower cutouts. Reveal
   a small feathered area of the same garden for each saved memory. */
const BLOOM_BG='photos/blooming-garden/empty-wow.webp';
const BLOOM_FULL='photos/blooming-garden/full-wow.webp';
let bloomMask,bloomLayer;
function bloomCanvas(){const c=document.createElement('canvas');c.width=1500;c.height=900;return c}
function bloomingPatch(c,point,opacity=1){
 const [x,y,x0,y0,x1,y1]=point,w=x1-x0,h=y1-y0;
 const px=(x0+x1)/2,py=(y0+y1)/2;
 // Feather only the local foliage behind the photographed bloom, so the
 // petals retain their original lighting, perspective and contact shadows.
 const rx=Math.max(4,w*.72+2.5),ry=Math.max(4,h*.72+2.5);
 c.save();c.translate(px,py);c.scale(rx,ry);c.globalAlpha=opacity;
 const g=c.createRadialGradient(0,0,.67,0,0,1);
 g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.72,'rgba(255,255,255,.82)');g.addColorStop(1,'rgba(255,255,255,0)');
 c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
function gardenView(n){
 if(!n||n>=50)return [1,450,270];
 const points=gardenBlossomRegions.slice(0,n);
 const minX=Math.min(...points.map(p=>p[2])),maxX=Math.max(...points.map(p=>p[4])),minY=Math.min(...points.map(p=>p[3])),maxY=Math.max(...points.map(p=>p[5]));
 const z=Math.max(1,Math.min(1+2.0*Math.pow(1-n/50,1.4),790/(maxX-minX+130),440/(maxY-minY+100)));
 const hw=450/z,hh=270/z;
 return[z,Math.max(hw,Math.min(900-hw,(minX+maxX)/2)),Math.max(hh,Math.min(540-hh,(minY+maxY)/2))];
}
let gardenSceneView=[1,450,270];
function renderBloomingGarden(canvas,n,specials,arrival=-1,progress=1){
 const c=canvas.getContext('2d'),bg=realImage(BLOOM_BG),full=realImage(BLOOM_FULL);
 n=Math.min(gardenBlossomRegions.length,Math.max(0,Math.floor(n)));
 c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);
 const end=gardenView(n),start=arrival>=0&&n>1?gardenView(n-1):end;
 const view=end.map((v,i)=>start[i]+(v-start[i])*progress),[z,cx,cy]=view;
 if(canvas.id==='scene')gardenSceneView=view;
 c.translate(450,270);c.scale(z,z);c.translate(-cx,-cy);
 if(bg)c.drawImage(bg,0,0,900,540);else{c.fillStyle='#697c43';c.fillRect(0,0,900,540)}
 if(n&&full){
  if(!bloomMask){bloomMask=bloomCanvas();bloomLayer=bloomCanvas()}
  const m=bloomMask.getContext('2d'),l=bloomLayer.getContext('2d');
  m.setTransform(1,0,0,1,0,0);m.clearRect(0,0,1500,900);m.setTransform(1500/900,0,0,900/540,0,0);
  for(let i=0;i<n;i++)bloomingPatch(m,gardenBlossomRegions[i],i===arrival?progress:1);
  l.setTransform(1,0,0,1,0,0);l.globalCompositeOperation='source-over';l.clearRect(0,0,1500,900);l.drawImage(full,0,0,1500,900);
  l.globalCompositeOperation='destination-in';l.drawImage(bloomMask,0,0);l.globalCompositeOperation='source-over';
  c.drawImage(bloomLayer,0,0,900,540);
  const visible=n-(arrival>=0?1-progress:0),finish=Math.max(0,Math.min(1,(visible-304)/61));
  if(finish>0){c.save();c.globalAlpha=finish*finish*(3-2*finish);c.drawImage(full,0,0,900,540);c.restore()}
  if(specials?.size){
   c.save();c.globalCompositeOperation='screen';
   for(const i of specials){if(i>=n||i<0)continue;const [x,y,x0,y0,x1,y1]=gardenBlossomRegions[i],r=Math.max(7,(x1-x0+y1-y0)*.37);
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,224,148,.24)');g.addColorStop(1,'rgba(255,224,148,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)}
   c.restore()
  }
 }
 if(canvas.id==='scene')floraHit=gardenBlossomRegions.slice(0,n).map(([x,y],i)=>({x,y,i}));
}
