/* One coherent city: 12 connected districts, one building for every saved day. */
const CITY_MAP='photos/city-masterplan.jpg',CITY_ROOFS='photos/city-roofs.png';
const cityCols=[[47,240],[269,443],[472,637],[665,854]];
const cityRows=[[49,185],[213,338],[365,491]];
const CITY_BLOCKS=cityRows.flatMap(([y1,y2],row)=>cityCols.map(([x1,x2],col)=>({x:x1,y:y1,w:x2-x1,h:y2-y1,m:row*4+col})));
REAL_WORLDS.city=CITY_MAP;
realImage(CITY_MAP);realImage(CITY_ROOFS);
MONTHLY_WORLDS.add('city');
function cityLots(m){
  const b=CITY_BLOCKS[m],mid=b.y+b.h/2,inner=b.x+10,cell=(b.w-20)/8;
  const rows=[b.y+17,mid-19,mid+19,b.y+b.h-17];
  return rows.flatMap((y,row)=>Array.from({length:8},(_,col)=>({
    x:inner+(col+.5)*cell,y,w:cell*.80,h:Math.min(23,cell*1.03),row,col,
    front:row===0?b.y-3:row===1?mid-3:row===2?mid+3:b.y+b.h+3
  }))).slice(0,31)
}
const CITY_LOTS=CITY_BLOCKS.map(b=>cityLots(b.m));
function cityBuildings(n,days,specials,preview){
  const count=Array(12).fill(0),out=[];
  for(let i=0;i<Math.min(365,n);i++){
    let day=days?.[i]||i+1,m=Math.floor(i/31),k=i%31;
    if(k>=CITY_LOTS[m].length)continue;
    let special=specials?.has(i)||(!days&&preview&&i%29===4);
    out.push({i,day,m,k,lot:CITY_LOTS[m][k],special,variant:Math.floor(artRand((Math.imul(day,0x9e3779b1)^0x7f4a7c15)>>>0)()*6)})
  }
  return out
}
function cityFrame(month){
  if(month==='year')return {x:0,y:0,w:900,h:540};
  const b=CITY_BLOCKS[Math.max(0,Math.min(11,Number(month)||0))],w=Math.max(b.w+38,(b.h+28)*5/3),h=w*3/5;
  return{x:Math.max(0,Math.min(900-w,b.x+(b.w-w)/2)),y:Math.max(0,Math.min(540-h,b.y+(b.h-h)/2)),w,h}
}
function citySetFrame(c,canvas,f){
  c.setTransform(canvas.width/f.w,0,0,canvas.height/f.h,-f.x*canvas.width/f.w,-f.y*canvas.height/f.h)
}
function cityTexture(c,b){
  const my=b.y+b.h/2;
  // Short connected residential lane and fine stone sidewalks.
  const left=b.x-15,right=b.x+b.w+15;
  c.fillStyle='#d3c9b6';c.fillRect(left,my-5.5,right-left,11);
  c.fillStyle='#aaa69b';c.fillRect(left,my-3.9,right-left,7.8);
  const r=artRand(12000+b.m*127);
  const stone=['#aaa69b','#b7b3a8','#a9a69c','#b1aea4','#b9b4a9'];
  for(let row=0;row<5;row++){
    for(let x=left+.2+(row%2)*.95;x<right-1.9;x+=1.9){
      c.fillStyle=stone[Math.floor(r()*stone.length)];
      c.fillRect(x,my-3.65+row*1.46,1.76,1.31)
    }
  }
  for(let j=0;j<Math.floor(b.w*3);j++){
    c.fillStyle=j%3===0?'#e8e2d232':'#716b6235';
    c.fillRect(left+r()*(right-left),my-3.7+r()*7.3,.35+r()*.75,.35+r()*.55)
  }
  c.fillStyle='#aaa28f';c.fillRect(left,my-5.5,right-left,.45);c.fillRect(left,my+5.1,right-left,.45);
  // A little landscaped corner, not another diary entry.
  const px=b.x+b.w-20,py=b.y+b.h-17;
  for(let j=0;j<7;j++){let xx=px+(r()-.5)*8,yy=py+(r()-.5)*8,rad=1.8+r()*1.5;
    artEllipse(c,xx-1.6,yy+1.9,rad*1.15,rad*.83,'#34462950');
    const g=c.createRadialGradient(xx+.7,yy-.7,.1,xx,yy,rad);g.addColorStop(0,'#b5c361');g.addColorStop(.45,'#738b42');g.addColorStop(1,'#4c642e');artEllipse(c,xx,yy,rad,rad*.92,g)}
}
function cityFallbackRoof(c,p,v){
  let col=['#697783','#b9704f','#536d83','#7f9584','#6d7376','#b18a44'][v];
  c.fillStyle=artMix(col,'#162639',.25);c.fillRect(-p.w/2,-p.h/2,p.w,p.h);
  c.fillStyle=artMix(col,'#f3e6cb',.22);c.fillRect(-p.w/2,-p.h/2,p.w*.52,p.h);
  c.strokeStyle='#332c3545';c.lineWidth=.55;c.beginPath();c.moveTo(0,-p.h/2);c.lineTo(0,p.h/2);c.stroke();
  for(let y=-p.h/2+1;y<p.h/2;y+=1.4){c.strokeStyle='#151f2322';c.beginPath();c.moveTo(-p.w/2,y);c.lineTo(p.w/2,y);c.stroke()}
  c.fillStyle='#a58b77';c.fillRect(p.w*.18,-p.h*.28,2,2.7)
}
function cityHouse(c,building,scale=1,alpha=1){
  const p=building.lot,v=building.variant,special=building.special,roof=realImage(CITY_ROOFS);
  c.save();c.globalAlpha=alpha;
  // Each front door is connected to its nearest street, rather than a random meadow spot.
  const sgn=Math.sign(p.front-p.y),edge=p.y+sgn*p.h*.32;
  c.fillStyle='#d9d1b7';c.fillRect(p.x-1.05,Math.min(edge,p.front),2.1,Math.abs(p.front-edge));
  c.translate(p.x,p.y);c.scale(scale,scale);
  const r=artRand((building.day*7219+11237)>>>0),factor=(special?1.06:1)*(.88+r()*.18),ww=p.w*factor,hh=p.h*(.89+r()*.15);
  c.shadowColor='#243324a0';c.shadowOffsetX=-2.0;c.shadowOffsetY=2.0;c.shadowBlur=1.4;
  if(roof){
    const tileW=roof.naturalWidth/3,tileH=roof.naturalHeight/2;
    // Tiles are all the same overhead camera; the asset sheet is never exposed in the UI.
    const cropX=(v%3)*tileW+tileW*.055,cropY=Math.floor(v/3)*tileH+tileH*.050;
    c.drawImage(roof,cropX,cropY,tileW*.89,tileH*.90,-ww*.66,-hh*.64,ww*1.32,hh*1.28);
  }else cityFallbackRoof(c,{w:ww,h:hh},v);
  c.shadowColor='transparent';c.shadowBlur=0;c.shadowOffsetX=0;c.shadowOffsetY=0;
  if(special){
    const r=Math.min(p.w,p.h)*.21;realGlow(c,0,0,r*3.4,'#ffd77f',.65);premiumSpark(c,ww*.30,-hh*.30,r,.86,'#fff0ac')
  }
  c.restore()
}
function cityDraw(canvas,items,month,animated=null){
  const c=canvas.getContext('2d'),f=cityFrame(month);
  c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);citySetFrame(c,canvas,f);
  const map=realImage(CITY_MAP);
  if(map)realCover(c,map);else{
    c.fillStyle='#a8a49a';c.fillRect(0,0,900,540);
    for(const b of CITY_BLOCKS){c.fillStyle='#768b50';c.fillRect(b.x,b.y,b.w,b.h)}
  }
  for(const b of CITY_BLOCKS)cityTexture(c,b);
  for(const item of items){
    if(animated&&item.i===animated.i)continue;
    if(item.lot.x<f.x-30||item.lot.x>f.x+f.w+30||item.lot.y<f.y-30||item.lot.y>f.y+f.h+30)continue;
    cityHouse(c,item);
  }
  if(animated){
    let item=items.find(b=>b.i===animated.i);
    if(item){
      const t=animated.t,p=item.lot,e=1-Math.pow(1-t,3);
      c.save();c.globalAlpha=Math.min(1,t*5);realGlow(c,p.x,p.y,p.w*(1.5+Math.sin(Math.PI*t)),'#f7de9d',Math.sin(Math.PI*t)*.85);c.restore();
      cityHouse(c,item,.30+.70*e,Math.min(1,t*3));
      if(t>.72)premiumSpark(c,p.x+p.w*.2,p.y-p.h*.2,p.w*.18,Math.sin((t-.72)/.28*Math.PI),'#fff1b4')
    }
  }
}
function renderCityWorld(canvas,n,preview,design,specials,days){
  let items=cityBuildings(n,days,specials,preview),month;
  if(canvas.id==='scene')month=worldMonthView;
  else if(canvas.id==='growthCanvas')month='year';
  else if(preview&&!days)month='year';
  else if(canvas.id==='designCanvas')month='year';
  else{const filled=[...new Set(items.map(x=>x.m))];month=filled.length<=1?String(filled[0]??0):'year'}
  cityDraw(canvas,items,month)
}
function animateCityAddition(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
  const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),idx=list.findIndex(r=>r.date===selected);
  if(idx<0)return;
  const m=worldMonthView==='year'?'year':String(Math.floor(idx/31));worldMonthView=m;drawWorld();
  const items=cityBuildings(list.length,memoryDays(list),specialIndices(list),false),canvas=$('scene'),start=performance.now();
  function frame(now){
    if(theme().id!=='city'||activePage!=='home'||worldMonthView!==m){animFrame=0;return}
    let t=Math.min(1,(now-start)/1350);cityDraw(canvas,items,m,{i:idx,t});
    if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
  }
  animFrame=requestAnimationFrame(frame)
}
function citySceneClick(e){
  if(theme().id!=='city')return;
  const f=cityFrame(worldMonthView),r=$('scene').getBoundingClientRect(),x=f.x+(e.clientX-r.left)*f.w/r.width,y=f.y+(e.clientY-r.top)*f.h/r.height;
  if(worldMonthView==='year'){
    const b=CITY_BLOCKS.find(b=>x>=b.x-3&&x<=b.x+b.w+3&&y>=b.y-3&&y<=b.y+b.h+3);
    if(b){worldMonthView=String(b.m);drawWorld()}return
  }
  const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),items=cityBuildings(list.length,memoryDays(list),specialIndices(list),false);
  let hit=null,dist=Infinity;
  for(const item of items){const p=item.lot,d=Math.hypot(x-p.x,y-p.y);if(d<dist&&Math.abs(x-p.x)<p.w*.65&&Math.abs(y-p.y)<p.h*.65){dist=d;hit=item}}
  if(hit)openMemory(list[hit.i])
}
