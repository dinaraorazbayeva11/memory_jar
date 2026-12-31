"use strict";
/* «Пазл из моей картинки»: the person's own picture is cut into 365 pieces and
   every memory puts one of them in its place. The picture never leaves the phone. */
const PUZZLE_EXAMPLE='photos/forest-foothill-valley.webp',PUZZLE_SIDE=1000,PUZZLE_GRID=19,PUZZLE_CELL=PUZZLE_SIDE/PUZZLE_GRID;
let myPuzzle=null;
// 19 × 19 squares; the four corner ones are divided in two, which makes 365.
function puzzleParts(){
  if(myPuzzle)return myPuzzle;
  const noise=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)},N=PUZZLE_GRID,L=PUZZLE_CELL;
  function side(path,a,b){
    const dx=(b[0]-a[0])*L,dy=(b[1]-a[1])*L,x=a[0]*L,y=a[1]*L,diagonal=dx&&dy;
    if((a[0]===b[0]&&(a[0]===0||a[0]===N))||(a[1]===b[1]&&(a[1]===0||a[1]===N))){path.lineTo(b[0]*L,b[1]*L);return}
    // Both neighbours follow the same cut, so the tab turns with the direction.
    const back=a[1]*50+a[0]>b[1]*50+b[0],p=back?b:a,sign=(noise(p[0]*37+p[1]*911+(diagonal?5:dx?1:3))>.5?1:-1)*(back?-1:1),k=diagonal?.55:1;
    const at=(t,z)=>{t=.5+(t-.5)*k;z*=k*sign;return [x+dx*t-dy*z,y+dy*t+dx*z]};
    if(diagonal)path.lineTo(...at(0,0));
    path.bezierCurveTo(...at(.3,0),...at(.47,.02),...at(.42,.1));
    path.bezierCurveTo(...at(.35,.19),...at(.4,.27),...at(.5,.27));
    path.bezierCurveTo(...at(.6,.27),...at(.65,.19),...at(.58,.1));
    path.bezierCurveTo(...at(.53,.02),...at(.7,0),...at(1,0));
    path.lineTo(b[0]*L,b[1]*L);
  }
  const parts=[];
  for(let row=0;row<N;row++)for(let col=0;col<N;col++){
    const a=[col,row],b=[col+1,row],d=[col,row+1],e=[col+1,row+1],corner=(row===0||row===N-1)&&(col===0||col===N-1);
    for(const shape of corner?(row===col?[[a,b,e],[a,e,d]]:[[a,b,d],[b,e,d]]):[[a,b,e,d]]){
      const path=new Path2D();path.moveTo(shape[0][0]*L,shape[0][1]*L);
      shape.forEach((p,i)=>side(path,p,shape[(i+1)%shape.length]));path.closePath();
      const mid=i=>shape.reduce((s,p)=>s+p[i],0)/shape.length*L,x=mid(0),y=mid(1);
      parts.push({path,row,col,x,y,order:Math.hypot(x-500,y-500)*(.7+.6*noise(row*61+col*7.3+x))});
    }
  }
  // Every next piece joins those already lying there, from the heart outwards.
  const rest=new Set(parts),laid=[];
  while(rest.size){
    let best=null;
    for(const p of rest)if((!laid.length||p.near)&&(!best||p.order<best.order))best=p;
    rest.delete(best);laid.push(best);
    for(const p of rest)if(Math.abs(p.row-best.row)+Math.abs(p.col-best.col)<2)p.near=true;
  }
  return myPuzzle=laid;
}
// The chosen picture as a full-colour square and as a pale guide under the pieces.
const puzzleSheets=new Map();
function puzzleSheet(design){
  const own=design?.photo?design:prefs.puzzle?.photo?prefs.puzzle:null,img=own?getBg(own.photo):realImage(PUZZLE_EXAMPLE);
  if(!img)return null;
  const shift=own?own.shift??50:78,key=img.src.length+img.src.slice(-60)+shift;
  if(puzzleSheets.has(key))return puzzleSheets.get(key);
  const w=img.naturalWidth,h=img.naturalHeight,s=Math.min(w,h),size=Math.min(1100,Math.max(600,s));
  const make=n=>{const c=document.createElement('canvas');c.width=c.height=n;c.getContext('2d').drawImage(img,(w-s)*shift/100,(h-s)*shift/100,s,s,0,0,n,n);return c};
  const full=make(size),guide=make(500),g=guide.getContext('2d'),data=g.getImageData(0,0,500,500),d=data.data;
  for(let i=0;i<d.length;i+=4){const v=d[i]*.3+d[i+1]*.59+d[i+2]*.11;d[i]=174+v*.29;d[i+1]=169+v*.29;d[i+2]=157+v*.3}
  g.putImageData(data,0,0);
  if(puzzleSheets.size>3)puzzleSheets.clear();
  const sheet={full,guide};puzzleSheets.set(key,sheet);return sheet;
}
function puzzleCuts(c,path,scale,strong){
  const w=Math.max(1.5,.75/scale);
  c.save();c.translate(w*.7,w*.7);c.lineWidth=w;c.strokeStyle=strong?'rgba(255,255,255,.34)':'rgba(255,255,255,.5)';c.stroke(path);c.restore();
  c.lineWidth=w;c.strokeStyle=strong?'rgba(28,24,20,.42)':'rgba(96,86,70,.2)';c.stroke(path);
}
function renderMyPuzzle(canvas,n,design,specials,without=-1){
  const c=canvas.getContext('2d'),scale=canvas.width/PUZZLE_SIDE,sheet=puzzleSheet(design),parts=puzzleParts();
  c.setTransform(scale,0,0,scale,0,0);c.fillStyle='#ebe5d9';c.fillRect(0,0,1000,1000);
  if(!sheet)return;
  const joined=list=>{const p=new Path2D();for(const x of list)p.addPath(x.path);return p};
  c.drawImage(sheet.guide,0,0,1000,1000);puzzleCuts(c,joined(parts),scale,false);
  const laid=parts.slice(0,Math.min(365,n)).filter((p,i)=>i!==without);if(!laid.length)return;
  const all=joined(laid);
  c.save();c.shadowColor='rgba(40,30,20,.5)';c.shadowBlur=9*scale;c.shadowOffsetY=4*scale;c.fillStyle='#8c7f6c';c.fill(all);c.restore();
  c.save();c.clip(all);c.drawImage(sheet.full,0,0,1000,1000);puzzleCuts(c,all,scale,true);c.restore();
  if(specials)for(const i of specials)if(i<n&&i!==without&&parts[i]){
    c.save();c.shadowColor='#ffdf8e';c.shadowBlur=5*scale;c.globalAlpha=.75;c.lineWidth=1.9;c.strokeStyle='#efca78';c.stroke(parts[i].path);c.restore();
  }
}
function animateMyPuzzle(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;
  const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected),part=puzzleParts()[i],sheet=puzzleSheet(prefs.design);
  if(!part||!sheet)return;
  cancelAnimationFrame(animFrame);
  const canvas=$('scene'),c=canvas.getContext('2d'),base=document.createElement('canvas'),scale=canvas.width/PUZZLE_SIDE,start=performance.now();
  base.width=base.height=canvas.width;renderMyPuzzle(base,list.length,prefs.design,specialIndices(list),i);
  function frame(now){
    if(theme().id!=='custom'||activePage!=='home'){animFrame=0;return}
    const t=Math.min(1,(now-start)/1500),e=t<.3?0:1-Math.pow(1-(t-.3)/.7,3),zoom=1+3.2*(1-e),lift=1-e;
    c.setTransform(1,0,0,1,0,0);c.drawImage(base,0,0);c.setTransform(scale,0,0,scale,0,0);
    c.save();c.globalAlpha=Math.min(1,t*6);
    c.translate(part.x+(500-part.x)*lift*.5,part.y+(620-part.y)*lift*.5);c.rotate(-.35*lift);c.scale(zoom,zoom);c.translate(-part.x,-part.y);
    c.save();c.shadowColor='rgba(30,22,14,.55)';c.shadowBlur=(6+24*lift)*scale;c.shadowOffsetY=(3+16*lift)*scale;c.fillStyle='#8c7f6c';c.fill(part.path);c.restore();
    c.save();c.clip(part.path);c.drawImage(sheet.full,0,0,1000,1000);puzzleCuts(c,part.path,scale,true);c.restore();c.restore();
    if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
  }
  animFrame=requestAnimationFrame(frame);
}
function myPuzzleClick(e){
  if(theme().id!=='custom')return;
  if(!prefs.puzzle?.photo&&!prefs.design?.photo){showWorld();revealPuzzleSetup();return}
  if(!records.length)return;
  const r=$('scene').getBoundingClientRect(),x=(e.clientX-r.left)*1000/r.width,y=(e.clientY-r.top)*1000/r.height,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),parts=puzzleParts(),c=document.createElement('canvas').getContext('2d');
  let best=-1,near=24*1000/r.width;
  for(let i=0;i<list.length&&i<365;i++){
    if(c.isPointInPath(parts[i].path,x,y)){best=i;break}
    const d=Math.hypot(x-parts[i].x,y-parts[i].y);if(d<near){near=d;best=i}
  }
  if(best>=0)openMemory(list[best]);
}

/* Choosing the picture. */
function revealPuzzleSetup(){if(draftTheme==='custom')document.querySelector('#worldDialog .design-preview').scrollIntoView({block:isPhoneLayout()?'start':'nearest',behavior:'smooth'})}
function syncPuzzleControls(){
  if(!draftDesign)return;
  const custom=draftTheme==='custom',photo=custom&&draftDesign.photo,img=photo&&getBg(photo);
  $('customControls').hidden=!custom;
  $('uploadBackground').textContent=photo?'Выбрать другую картинку':'Выбрать картинку';
  $('photoShift').hidden=!img||Math.abs(img.naturalWidth-img.naturalHeight)<20;$('photoShiftRange').value=draftDesign.shift??50;
  // The small sample shows the person's own picture once it has been read.
  const sample=document.querySelector('.world-choice[data-theme="custom"] canvas');
  if(sample&&!sample.dataset.ready&&puzzleSheet(null)){sample.dataset.ready='1';drawScene(sample,'custom',worldExampleCount('custom'),true)}
  if(custom&&!photo)$('designSample').textContent='Пример. Здесь будет твоя картинка';
}
async function copyPicturePrompt(){
  const idea=$('aiDescription').value.trim();
  if(!idea){toast('Сначала опиши картинку');$('aiDescription').focus();return}
  $('aiPrompt').value='Создай квадратную картинку 1:1, из которой я сделаю пазл. Что на ней: '+idea+'. Стиль: '+$('aiStyle').value+'. Пусть по всей картинке будет много интересных деталей и разных цветов, без больших пустых мест. Не рисуй линии пазла, рамку, буквы, надписи и логотипы.';
  $('aiResult').hidden=false;
  try{await navigator.clipboard.writeText($('aiPrompt').value);toast('Запрос скопирован')}
  catch{$('aiPrompt').focus();$('aiPrompt').select();toast('Скопируй выделенный текст')}
}
function wireMyPuzzle(){
  $('scene').addEventListener('click',myPuzzleClick);
  $('uploadBackground').onclick=()=>$('backgroundInput').click();
  $('backgroundInput').onchange=e=>{const file=e.target.files[0];e.target.value='';setBackground(file)};
  $('photoShiftRange').oninput=e=>{draftDesign.shift=+e.target.value;renderDesignPreview()};
  $('copyAIPrompt').onclick=copyPicturePrompt;
}
