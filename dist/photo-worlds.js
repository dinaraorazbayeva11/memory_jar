/* Complete photographic states for glass jars and the living coral reef.
   The rendered stage is symbolic; the independent journal count is exact. */
const photoWorldIds=new Set(['jar','jarbow','ocean']);
const oceanEmptySrc='photos/ocean-reef-5x3-empty.webp';
const photoWorldSources={
 jar:{empty:'photos/jar-365-empty-5x3.webp'},
 jarbow:{main:'photos/jarbow-photo-main.webp',early:'photos/jarbow-photo-early.webp',middle:'photos/jarbow-photo-middle.webp'},
 ocean:{empty:oceanEmptySrc,main:'photos/ocean-photo-main.webp',early:'photos/ocean-photo-early.webp',middle:'photos/ocean-photo-middle.webp'}
};
const jarPhotoStages=[
 [0,'early',0,0],[1,'main',0,.02],[2,'early',1,.055],[3,'early',2,.09],
 [6,'early',3,.17],[12,'main',1,.27],[30,'middle',0,.33],
 [70,'middle',1,.42],[120,'main',2,.52],[180,'middle',2,.65],
 [270,'middle',3,.82],[365,'main',3,.96]
];
const oceanPhotoStages=[
 [0,'empty',0,0],[1,'main',0,0],[2,'early',1,0],[4,'early',2,0],
 [8,'main',1,0],[25,'early',3,0],[45,'middle',0,0],[80,'middle',1,0],
 [125,'main',2,0],[205,'middle',2,0],[290,'middle',3,0],[365,'main',3,0]
];
function photoWorldStage(id,n){
 n=Math.max(0,Math.min(365,Math.floor(n)||0));
 const stages=id==='ocean'?oceanPhotoStages:jarPhotoStages;
 let stage=stages[0];
 for(const s of stages){if(s[0]>n)break;stage=s}
 return stage
}
function photoWorldSource(id,stage){return photoWorldSources[id][stage[1]]}
function photoWorldWarmth(c,id,amount,time=0){
 if(amount<=0)return;
 c.save();c.globalCompositeOperation='screen';
 if(id==='ocean'){
   const x=450+Math.sin(time*.43)*55;
   const g=c.createRadialGradient(x,38,4,x,38,480);
   g.addColorStop(0,'rgba(164,237,255,'+(amount*.7)+')');g.addColorStop(.37,'rgba(164,237,255,'+(amount*.20)+')');g.addColorStop(1,'rgba(164,237,255,0)');
   c.fillStyle=g;c.fillRect(0,0,900,540);
 }else{
   const g=c.createRadialGradient(470,270,10,470,270,240);
   g.addColorStop(0,'rgba(255,226,174,'+amount+')');g.addColorStop(1,'rgba(255,226,174,0)');
   c.fillStyle=g;c.fillRect(0,0,900,540)
 }
 c.restore()
}
/* The jar: the photograph of an empty jar and rendered paper scrolls tied with twine.
   The jar fills almost all year, and the last memories gather beside it on the table.
   The first thirty memories add a scroll each, later a new step comes every few days.
   Pictures of each step are loaded only when they are needed. */
const JAR_FULL=330,JAR_STEPS=98,JAR_TABLE=20,JAR_ZOOM=1.4,JAR_MID=327,jarGlassSrc='photos/jar/glass.webp',jarRollSrc='photos/jar/roll.webp',jarTwineSrc='photos/jar/twine.webp';
// Beige, mint and lilac paper; the colour of the scroll that arrives with each step.
const JAR_ROLLS=[jarRollSrc,'photos/jar/roll-mint.webp','photos/jar/roll-lilac.webp'],JAR_TINTS='00110020200020001200012000120010020100201002010020100201002010020100201002010020100201002010020100',TABLE_TINTS='01200012000120001200';
function jarRoll(n,gold=false){const [a,b]=jarCount(n),src=JAR_ROLLS[+(b?TABLE_TINTS[b-1]:JAR_TINTS[a-1])||0];return gold?src.replace('.webp','-gold.webp'):src}
// The pictures of the jar and of the table that belong to n memories.
function jarCount(n){n=Math.max(0,Math.min(365,Math.floor(n)||0));return[n<31?n:Math.min(JAR_STEPS,30+Math.ceil((n-30)*(JAR_STEPS-30)/(JAR_FULL-30))),n>JAR_FULL?Math.ceil((n-JAR_FULL)*JAR_TABLE/(365-JAR_FULL)):0]}
const jarStep=(kind,i)=>i?realImage('photos/jar/'+kind+'-'+String(i).padStart(3,'0')+'.webp'):null;
// The step itself, or the nearest earlier one that has already been loaded.
const jarShown={in:0,out:0};
function jarLayer(kind,i){
 const im=jarStep(kind,i);if(im){jarShown[kind]=i;return im}
 const k=jarShown[kind];return i&&k&&Math.abs(k-i)<4?jarStep(kind,k):null
}
function jarCloser(c){c.translate(450,270);c.scale(JAR_ZOOM,JAR_ZOOM);c.translate(-450,-JAR_MID)}
// Where each scroll comes to rest, in the coordinates of the 900x540 picture.
const JAR_REST=[[478,413],[420,407],[451,380],[442,400],[445,402],[484,396],[499,380],[448,396],[472,392],[447,382],[410,389],[405,388],[446,389],[410,389],[461,374],[476,378],[438,373],[465,366],[441,358],[502,388],[447,362],[396,374],[435,347],[492,371],[475,364],[418,350],[447,349],[464,357],[479,350],[437,356],[451,347],[404,402],[401,353],[409,375],[503,356],[416,379],[442,350],[436,341],[418,342],[458,337],[413,322],[416,333],[442,327],[512,335],[468,329],[423,319],[415,324],[420,319],[427,318],[452,305],[425,303],[500,347],[481,310],[484,333],[397,305],[503,325],[491,301],[488,290],[478,305],[448,282],[484,321],[456,315],[444,303],[418,292],[474,291],[439,290],[451,306],[452,295],[447,283],[493,288],[457,273],[465,265],[453,252],[450,273],[452,257],[424,270],[442,261],[470,267],[497,268],[451,263],[413,286],[395,274],[449,259],[438,292],[429,265],[429,254],[418,243],[429,254],[399,255],[461,241],[449,293],[459,267],[438,261],[478,274],[460,243],[434,233],[485,246],[461,224]],
 TABLE_REST=[[313,417],[591,422],[365,438],[586,416],[338,412],[553,443],[324,425],[612,406],[450,451],[316,399],[572,431],[370,448],[577,394],[274,418],[560,431],[316,435],[599,420],[469,444],[339,410],[610,398]];
function jarRest(n){const [a,b]=jarCount(n);return (b?TABLE_REST[b-1]:JAR_REST[a-1])||[453,400]}
/* The scroll of a special day is tied with a golden thread. For every step there is a small
   picture of the threads alone: red is the number of the scroll, green is the light on it. */
const JAR_FIRST=[6,1,12,2,10,5,13,4,8,11,14,9,3,7],JAR_THREAD_MIN=400,jarThreads=new Map(),jarGolden=new Map();
// Gold from shadow to highlight, as it was lit in the picture.
const JAR_GOLD=[[30,15,2],[38,20,3],[52,33,6],[72,51,14],[95,68,20],[115,86,27],[136,102,34],[157,119,41],[176,136,48],[196,152,55],[214,169,62],[230,187,72],[243,203,84],[252,220,100],[255,242,126],[255,250,160]].map(c=>[...c,255]);
const jarThreadSrc=(kind,i)=>'photos/jar/'+kind+'-'+String(i).padStart(3,'0')+'-gold.webp';
// The number of the scroll that arrives with memory n.
function jarScroll(n){const [a,b]=jarCount(n);return b?['out',b]:['in',a<15?JAR_FIRST[a-1]:a<31?a:2*a-30]}
function jarThread(kind,i){
 const key=kind+i;if(jarThreads.has(key))return jarThreads.get(key);
 const src=jarThreadSrc(kind,i);if(animFrame&&!realImages.has(src))return null;
 const im=realImage(src);if(!im)return null;
 const s=document.createElement('canvas');s.width=im.naturalWidth;s.height=im.naturalHeight;
 const x=s.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
 const px=x.getImageData(0,0,s.width,s.height).data,at=new Map();
 for(let p=0;p<px.length;p+=4)if(px[p]){if(!at.has(px[p]))at.set(px[p],[]);at.get(px[p]).push(p/4,px[p+1])}
 const out={w:s.width,h:s.height,at};if(jarThreads.size>7)jarThreads.delete(jarThreads.keys().next().value);jarThreads.set(key,out);return out
}
function jarGold(kind,i,n,specials){
 if(!i||!specials?.size)return null;
 const want=[];for(const d of specials)if(d<n){const [k,id]=jarScroll(d+1);if(k===kind)want.push(id)}
 if(!want.length)return null;
 const thread=jarThread(kind,i);if(!thread)return null;
 want.sort((a,b)=>a-b);const key=kind+i+':'+want;if(jarGolden.has(key))return jarGolden.get(key);
 // A scroll buried under the others passes its thread to the nearest one in sight.
 const free=new Set([...thread.at].filter(([,v])=>v.length/2>=JAR_THREAD_MIN).map(([id])=>id)),used=new Set(),rest=[];
 for(const id of want)if(free.delete(id))used.add(id);else rest.push(id);
 for(const id of rest){let best=0;for(const f of free)if(!best||Math.abs(f-id)<Math.abs(best-id))best=f;if(!best)break;free.delete(best);used.add(best)}
 const s=document.createElement('canvas');s.width=thread.w;s.height=thread.h;const x=s.getContext('2d'),pic=x.createImageData(s.width,s.height);
 for(const id of used){const v=thread.at.get(id);for(let j=0;j<v.length;j+=2)pic.data.set(JAR_GOLD[v[j+1]/17|0],v[j]*4)}
 x.putImageData(pic,0,0);if(jarGolden.size>7)jarGolden.delete(jarGolden.keys().next().value);jarGolden.set(key,s);return s
}
function renderJarScene(c,n,specials){
 const [inside,table]=jarCount(n),empty=realImage(photoWorldSources.jar.empty),glass=realImage(jarGlassSrc);
 c.save();jarCloser(c);c.scale(.6,.6);
 if(empty)c.drawImage(empty,0,0,1500,900);else{c.fillStyle='#b9aea2';c.fillRect(0,0,1500,900)}
 const pile=empty&&jarLayer('in',inside),heap=empty&&jarLayer('out',table);
 if(pile){
  c.save();c.beginPath();c.moveTo(642,340);c.lineTo(866,340);c.lineTo(868,384);c.quadraticCurveTo(899,398,899,440);
  c.lineTo(896,640);c.quadraticCurveTo(892,722,750,728);c.quadraticCurveTo(616,722,610,640);
  c.lineTo(607,440);c.quadraticCurveTo(607,398,640,384);c.closePath();c.clip();
  c.drawImage(pile,590,320,320,420);const gold=jarGold('in',jarShown.in,n,specials);if(gold)c.drawImage(gold,590,320,320,420);c.restore();
  if(glass)c.drawImage(glass,590,320,320,420);
  // The twine hangs outside the glass, in front of the scrolls.
  const twine=realImage(jarTwineSrc);if(twine)c.drawImage(twine,590,320,340,200)
 }
 if(heap){c.drawImage(heap,375,520,760,380);const gold=jarGold('out',jarShown.out,n,specials);if(gold)c.drawImage(gold,375,520,760,380)}
 // Warm evening light over the whole picture.
 if(empty){
  c.globalCompositeOperation='multiply';c.fillStyle='#fff7e9';c.fillRect(0,0,1500,900);c.globalCompositeOperation='screen';
  const g=c.createRadialGradient(750,500,0,750,500,620);g.addColorStop(0,'rgb(31,19,5)');g.addColorStop(.5,'rgb(14,9,2)');g.addColorStop(1,'rgb(0,0,0)');c.fillStyle=g;c.fillRect(0,0,1500,900);c.globalCompositeOperation='source-over'
 }
 c.restore();
 // The next step is ready before the next memory. Not during a fall: a picture that
 // finishes loading redraws the scene and would cut the fall short.
 if(!animFrame){const [a,b]=jarCount(n+1);jarStep('in',a);jarStep('out',b);realImage(jarRoll(n+1));realImage(jarRoll(n+1,true));if(a)realImage(jarThreadSrc('in',a));if(b)realImage(jarThreadSrc('out',b))}
 return true
}
function renderPhotoWorldScene(c,id,n,time=null,specials=null){
 if(id==='jar')return renderJarScene(c,n,specials);
 const stage=photoWorldStage(id,n),im=realImage(photoWorldSource(id,stage));
 // The next photographs and the falling scroll must be ready before the next memory.
 if(im){Object.values(photoWorldSources[id]).forEach(realImage);if(id!=='ocean')realImage(photoRollSrc)}
 if(!im){
   // A passed photo never falls back to the old pasted sprites.
   const fallback=realImage(id==='ocean'?oceanBg:REAL_WORLDS[id]);
   if(fallback)realCover(c,fallback);else{c.fillStyle=id==='ocean'?'#086880':'#d4c2aa';c.fillRect(0,0,900,540)}
   return true
 }
 if(stage[1]==='empty'){
  c.drawImage(im,0,0,900,540);
  if(time!==null)photoWorldWarmth(c,id,.015+.022*(.5+.5*Math.sin(time*.7)),time);
  return true
 }
 const w=im.naturalWidth/2,h=im.naturalHeight/2,col=stage[2]%2,row=Math.floor(stage[2]/2);
 // Remove the tiny contact-sheet edge without changing the photographed subject.
 c.drawImage(im,col*w+2,row*h+2,w-4,h-4,0,0,900,540);
 if(id==='ocean'&&time!==null)photoWorldWarmth(c,id,.015+.022*(.5+.5*Math.sin(time*.7)),time);
 return true
}
const photoRollSrc='photos/animation-paper-roll.webp';
function animatePhotoArrival(id,list,idx){
 premiumStopIdle();oceanStopIdle();cancelAnimationFrame(animFrame);
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){drawWorld();return true}
 const canvas=$('scene'),c=canvas.getContext('2d'),n=list.length,start=performance.now();
 const jar=id!=='ocean',duration=jar?1900:950,stage=photoWorldStage(id,n-1),rest=jarRest(n),beside=jarCount(n)[1]>0,roll=jar?realImage(id==='jar'?jarRoll(n,!!list[idx]?.special):photoRollSrc):null,specials=specialIndices(list);
 const changed=id==='jar'||photoWorldStage(id,n)!==stage;
 const target=id==='jar'?rest[1]:435-(435-139)*stage[3];
 function frame(now){
   if(activePage!=='home'||theme().id!==id){animFrame=0;return}
   const t=Math.min(1,(now-start)/duration);
   c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);
   c.clearRect(0,0,900,540);
   renderPhotoWorldScene(c,id,n-1,null,specials);
   const reveal=premiumEase(Math.max(0,Math.min(1,(t-(jar ? .65 : .16))/(jar ? .35 : .84))));
   if(changed){c.save();c.globalAlpha=reveal;renderPhotoWorldScene(c,id,n,null,specials);c.restore()}
   if(jar&&roll&&t<.89){
     const drop=Math.min(1,t/.75),fall=drop*drop,settle=Math.max(0,Math.min(1,(t-.67)/.22));
     const y=-24+(target+24)*fall;
     const x=id==='jar'?(beside?rest[0]:450+(rest[0]-450)*fall*fall)+Math.sin(drop*Math.PI)*6:450+Math.sin(drop*Math.PI)*11;
     const width=id==='jar'?58:110,height=width*(roll.naturalHeight||roll.height)/(roll.naturalWidth||roll.width);
     // The bow is in front of the paper during its fall, not behind it.
     const bowOpacity=(id==='jarbow'&&y>36&&y<140)||(id==='jar'&&!beside&&y>194&&y<234)?0:1;
     c.save();if(id==='jar')jarCloser(c);c.globalAlpha=Math.min(1,t*10)*(1-settle)*bowOpacity*(y<120?1:.92);
     c.translate(x,y);c.rotate((1-fall)*.46-.12);
     c.drawImage(roll,-width/2,-height/2,width,height);c.restore();
   }
   const flash=Math.sin(Math.PI*t)*(list[idx]?.special ? .17 : .08);
   photoWorldWarmth(c,id,flash,t);
   if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}
 }
 animFrame=requestAnimationFrame(frame);return true
}
