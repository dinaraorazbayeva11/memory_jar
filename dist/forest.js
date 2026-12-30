/* A connected, mixed woodland in the actual foothill landscape. Original
   transparent tree photographs retain their own proportions and roots. */
const FOREST_LAND='photos/forest-foothill-valley.webp';
const FOREST_TREES=[["01_pine_tall.png", 201, 269, 97.08, 260, 8], ["02_pine_wide.png", 259, 269, 127.95, 256, 10], ["03_spruce_slender.png", 152, 269, 76.0, 259, 12], ["04_spruce_broad.png", 178, 269, 95.05, 256, 18], ["05_birch_slender.png", 166, 267, 81.01, 258, 9], ["06_birch_wide.png", 214, 267, 102.08, 256, 9], ["07_oak_classic.png", 254, 267, 124.97, 250, 8], ["08_oak_lush.png", 274, 267, 133.99, 248, 9], ["09_maple.png", 245, 265, 120.05, 254, 10], ["10_aspen.png", 146, 265, 70.96, 256, 9], ["11_willow.png", 243, 265, 119.07, 252, 10], ["12_alder.png", 212, 265, 103.03, 254, 6]];
REAL_WORLDS.forest=FOREST_LAND;
realImage(FOREST_LAND);
for(const [name] of FOREST_TREES)realImage('photos/forest-species/'+name);
// Trace the real visible river; no tree roots ever sit in the water.
const forestRiver=[[432,243],[497,251],[597,257],[672,267],[611,279],[665,291],[738,301],[757,312],[722,319],[650,336],[655,351],[738,362],[846,383],[900,391]];
function forestDistance(x,y,line){
  let d=Infinity;
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[u,v]=line[i],dx=u-a,dy=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy)));
    d=Math.min(d,Math.hypot(x-a-t*dx,y-b-t*dy));
  }
  return d
}
function forestHeight(y){
  const z=Math.max(0,Math.min(1,(y-219)/307));
  return 6.5+89*Math.pow(z,1.48)
}
function forestSlots(){
  const rng=artRand(8257131),all=[];
  // Irregular overlapping groves occupy different depths, with open meadows
  // in between. Even the very far trees remain inside the phone's safe crop.
  const zones=[
    {count:32,yr:[416,518],groves:[[391,477,98,47],[565,451,70,34]],start:0,span:294},
    {count:86,yr:[338,416],groves:[[324,389,78,32],[505,378,95,39],[595,356,35,24]],start:4,span:321},
    {count:115,yr:[282,338],groves:[[312,309,70,26],[455,317,93,25],[570,298,66,25]],start:14,span:335},
    {count:132,yr:[222,282],groves:[[309,266,57,20],[420,249,94,22],[560,264,73,24]],start:22,span:343}
  ];
  // Anchor the very first memory visibly on the foreground. It is not
  // rescaled or moved later as the collection grows.
  const first={x:407,y:507,h:98,priority:-100,zone:0};
  all.push(first);
  for(let z=0;z<zones.length;z++){
    const zone=zones[z],group=[];
    if(z===0)group.push(first);
    for(let j=group.length;j<zone.count;j++){
      let best=null,score=-Infinity;
      for(let k=0;k<62;k++){
        const g=zone.groves[Math.floor(rng()*zone.groves.length)],ang=rng()*Math.PI*2,rad=Math.sqrt(rng());
        const x=g[0]+Math.cos(ang)*g[2]*rad,y=g[1]+Math.sin(ang)*g[3]*rad;
        if(x<252||x>635||y<zone.yr[0]||y>zone.yr[1])continue;
        const h=forestHeight(y),river=forestDistance(x,y,forestRiver);
        if(river<8+h*.30)continue;
        // Organic spacing, compact in the distance. The largest crowns have
        // more room on the foreground and far crowns may touch.
        let sep=Infinity;
        for(const a of all){
          const dy=(a.y-y)*1.75,dx=a.x-x;
          const d=dx*dx+dy*dy;
          if(d<sep)sep=d;
        }
        const main=Math.hypot((x-407)*.72,(y-490)*.9);
        const spread=(j<6&&z===0?Math.max(0,main-65)*.18:0);
        const value=Math.sqrt(sep)*(0.88+rng()*.24)-spread;
        if(value>score){best={x,y,h,river,zone:z};score=value}
      }
      if(!best){j--;continue}
      best.priority=zone.start+Math.pow(j/zone.count,1.13)*zone.span+(rng()-.5)*5;
      if(z===0&&j<5)best.priority=j*1.7;
      group.push(best);all.push(best);
    }
  }
  return all.sort((a,b)=>a.priority-b.priority)
}
const FOREST_SLOTS=forestSlots();
function forestSpecies(s,r,special,i){
  const near=forestDistance(s.x,s.y,forestRiver)<40+Math.max(0,s.y-290)*.08;
  if(i===0)return special?7:8;
  // Local species suited to each micro-landscape, instead of an alternating
  // pattern. Willow and alder are restricted to the riparian edge.
  if(near&&s.y>255){const pool=special?[7,10,11]:[10,11,11,5,8,6,7];return pool[Math.floor(r()*pool.length)]}
  if(s.x<365){const pool=special?[1,3,5,7]:[0,0,1,2,3,3,3,4,5,7];return pool[Math.floor(r()*pool.length)]}
  const pool=special?[7,7,3,5]:[0,1,2,3,3,4,5,6,7,8,8,9];
  return pool[Math.floor(r()*pool.length)]
}
function forestItems(n,preview,specials,days){
  const output=[];
  for(let i=0;i<Math.min(n,FOREST_SLOTS.length);i++){
    const s=FOREST_SLOTS[i],day=days?.[i]||i+1,r=artRand((Math.imul(day,0x9e3779b1)^8429351)>>>0);
    const special=!!specials?.has(i)||(!days&&preview&&i%29===10);
    const v=forestSpecies(s,r,special,i),asset=FOREST_TREES[v];
    const [name,iw,ih,ax,ay,top]=asset;
    const h=s.h*(i===0?1:(.78+r()*.38))*(special?1.18:1);
    const factor=h/(ay-top),w=iw*factor;
    output.push({i,day,x:s.x,y:s.y,w,h,scale:factor,special,v,depth:s.y})
  }
  return output.sort((a,b)=>a.y-b.y)
}
function forestShadow(c,item,t){
  const {x,y,h,w}=item,span=h*.68*t,depth=Math.max(.1,(y-220)/300);
  c.save();c.translate(x+span*.48,y+span*.13);c.rotate(.25);
  c.globalCompositeOperation='multiply';
  const R=Math.max(1,w*.43*t),g=c.createRadialGradient(0,0,0,0,0,R);
  g.addColorStop(0,'#22382182');g.addColorStop(.52,'#27371d48');g.addColorStop(1,'#27371d00');
  c.scale(1.5+depth*.75,.23+depth*.12);c.fillStyle=g;c.beginPath();c.arc(0,0,R,0,Math.PI*2);c.fill();c.restore();
  // A second, tighter contact shadow fixes the trunk to the grass.
  c.save();c.fillStyle='#1c2c1b48';c.beginPath();c.ellipse(x,y,Math.max(1,w*.085*t),Math.max(.5,h*.025*t),0,0,Math.PI*2);c.fill();c.restore()
}
function forestTree(c,item,scale=1,alpha=1){
  const {x,y,v}=item,[name,iw,ih,ax,ay]=FOREST_TREES[v],im=realImage('photos/forest-species/'+name);
  if(!im)return;
  c.save();c.globalAlpha=alpha;
  if(scale>0.05)forestShadow(c,item,scale);
  const z=item.scale*scale;
  c.translate(x,y);
  // Subtle aerial perspective harmonises the photo sprites with the valley.
  const distance=Math.max(0,Math.min(1,(385-y)/160));
  c.filter='saturate('+(1.12-.25*distance)+') brightness('+(1.07+.16*distance)+') contrast('+(1.01-.25*distance)+')';
  c.drawImage(im,-ax*z,-ay*z,iw*z,ih*z);
  c.restore()
}
function forestDraw(canvas,items,animated=null){
  const c=canvas.getContext('2d');c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);
  const bg=realImage(FOREST_LAND);
  if(bg)realCover(c,bg);else{const g=c.createLinearGradient(0,0,0,540);g.addColorStop(0,'#b6c8a0');g.addColorStop(1,'#728c48');c.fillStyle=g;c.fillRect(0,0,900,540)}
  for(const item of items){
    if(animated?.i===item.i){const t=animated.t,e=1-Math.pow(1-t,3);if(t>0)forestTree(c,item,Math.max(.03,e),Math.min(1,t*7))}
    else forestTree(c,item)
  }
}
function renderForestWorld(canvas,n,preview,design,specials,days){forestDraw(canvas,forestItems(n,preview,specials,days))}
function animateForestAddition(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
  const sorted=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=sorted.findIndex(r=>r.date===selected);
  if(idx<0)return;cancelAnimationFrame(animFrame);
  const items=forestItems(sorted.length,false,specialIndices(sorted),memoryDays(sorted)),canvas=$('scene'),start=performance.now();
  function frame(now){
    if(theme().id!=='forest'||activePage!=='home'){animFrame=0;return}
    const t=Math.min(1,(now-start)/1550);forestDraw(canvas,items,{i:idx,t});
    if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
  }
  animFrame=requestAnimationFrame(frame)
}
function forestSceneClick(e){
  if(theme().id!=='forest'||!records.length)return;
  const r=$('scene').getBoundingClientRect(),s=Math.max(r.width/900,r.height/540);
  const x=(e.clientX-r.left+(900*s-r.width)/2)/s,y=(e.clientY-r.top+(540*s-r.height)/2)/s;
  const sorted=[...records].sort((a,b)=>a.date.localeCompare(b.date)),items=forestItems(sorted.length,false,specialIndices(sorted),memoryDays(sorted));
  const hit=items.reverse().find(a=>Math.pow((x-a.x)/(a.w*.48),2)+Math.pow((y-(a.y-a.h*.59))/(a.h*.43),2)<1||Math.abs(x-a.x)<a.w*.16&&y>=a.y-a.h*.36&&y<=a.y+3);
  if(hit)openMemory(sorted[hit.i])
}
