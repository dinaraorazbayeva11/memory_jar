"use strict";
let shareAnchor='', shareChosen=new Set(), sharePool=[], shareVersion=0, shareBlob=null, shareTimer=0;
function clampDay(d){const t=iso(d);return t<'2027-01-01'?'2027-01-01':t>'2027-12-31'?'2027-12-31':t}
function setupRange(mode,anchor=selected){let d=dateObj(anchor),start=anchor,end=anchor;if(mode==='week'){const x=new Date(d);x.setDate(x.getDate()-6);start=clampDay(x)}else if(mode==='month'){start=iso(new Date(2027,d.getMonth(),1));end=iso(new Date(2027,d.getMonth()+1,0))}else if(mode==='year'){start='2027-01-01';end='2027-12-31'}else if(mode==='custom'){start=$('shareStart').value||anchor;end=$('shareEnd').value||anchor} $('shareStart').value=start;$('shareEnd').value=end}
function updateSharePool(){let start=$('shareStart').value,end=$('shareEnd').value;if(!start||!end||start>end){sharePool=[];$('shareStatus').textContent='Выбери корректный период.'}else{sharePool=records.filter(r=>r.date>=start&&r.date<=end).sort((a,b)=>a.date.localeCompare(b.date));$('shareStatus').textContent=sharePool.length?'':'За выбранный период пока нет сохранённых записей.'}shareChosen=new Set([...shareChosen].filter(d=>sharePool.some(r=>r.date===d)));renderShareEntries();scheduleShare()}
function renderShareEntries(){const box=$('shareEntryList'),show=$('shareIncludeText').checked&&sharePool.length>1;$('sharePhotoRow').hidden=!sharePhotoFile();box.hidden=!show;box.replaceChildren();if(!show)return;const eligible=sharePool.filter(r=>r.text.trim());if(!eligible.length){box.textContent='Нет текстовых записей за этот период.';return}const p=document.createElement('p');p.className='fine';p.textContent='Выбери до трёх записей. На картинке будет короткий фрагмент.';box.append(p);for(let r of eligible){let label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=shareChosen.has(r.date);check.onchange=()=>{if(check.checked&&shareChosen.size>=3){check.checked=false;toast('Можно выбрать до трёх записей.');return}if(check.checked)shareChosen.add(r.date);else shareChosen.delete(r.date);scheduleShare()};let txt=document.createElement('span');txt.textContent=dateLabel(r.date)+' · '+r.text.slice(0,100)+(r.text.length>100?'…':'');label.append(check,txt);box.append(label)}}
// The photo of a single day; a longer period shows the collection instead.
function sharePhotoFile(){return sharePool.length===1?sharePool[0].files?.find(f=>f.kind==='photo'&&f.blob):null}
function openShare(mode='day',anchor=selected){
 // One entry in the whole month is that entry, not "a month".
 if(mode==='month'){const own=records.filter(r=>r.date.slice(0,7)===anchor.slice(0,7));if(own.length===1){mode='day';anchor=own[0].date}}
 shareAnchor=anchor;shareChosen=new Set(mode==='day'?[anchor]:[]);$('shareMode').value=mode;$('shareIncludeName').checked=false;$('shareIncludeText').checked=mode==='day';$('shareIncludePhoto').checked=true;$('shareFormat').value='story';setupRange(mode,anchor);$('shareDialog').showModal();updateSharePool()}
function scheduleShare(){shareBlob=null;clearTimeout(shareTimer);const rev=++shareVersion;$('shareNative').disabled=true;$('downloadShare').disabled=true;shareTimer=setTimeout(async()=>{let photo=null;const f=$('shareIncludePhoto').checked&&sharePhotoFile();if(f)try{photo=await createImageBitmap(f.blob)}catch{}if(rev===shareVersion)renderShare(rev,photo)},30)}
function wrapLines(c,txt,maxWidth,maxLines){const words=txt.replace(/\s+/g,' ').trim().split(' ');let lines=[],line='';for(let w of words){if(c.measureText(w).width>maxWidth){while(w.length&&c.measureText(w).width>maxWidth){let k=1;while(k<w.length&&c.measureText(w.slice(0,k+1)).width<=maxWidth)k++;if(line){lines.push(line);line=''}lines.push(w.slice(0,k));w=w.slice(k)}if(!w)continue}const next=line?line+' '+w:w;if(c.measureText(next).width>maxWidth&&line){lines.push(line);line=w}else line=next;if(lines.length>=maxLines)break}if(line&&lines.length<maxLines)lines.push(line);if(lines.length>=maxLines&&lines.join(' ').length<txt.length){let last=lines[maxLines-1];while(c.measureText(last+'…').width>maxWidth&&last.length)last=last.slice(0,-1);lines[maxLines-1]=last+'…'}return lines}
// The picture is the collection itself: full frame, glowing, with one short caption.
const SHARE_FRAME={hourglass:[1400,.5],jewels:[1060,.475],jarbow:[1240,.5],ocean:[1500,.5],stars:[1500,.5],sea:[1500,.5],fireflies:[1400,.5],roseGarden:[1400,.5],jar:[1300,.5],snowGlobe:[1240,.5],tree:[1180,.5],mandala:[1040,.5],custom:[1040,.5],tulips:[1040,.5]};
const SHARE_GLINTS={hourglass:8,jewels:30,jarbow:9,jar:8,roseGarden:9,tree:10,ocean:0,stars:16,sea:12,fireflies:14,garland:16,eveningTown:14,snowGlobe:10,books:9,postcards:6,mandala:10,custom:8};
function shareRatio(id){return ['mandala','tulips','custom'].includes(id)?1:['jewels','jarbow','ocean'].includes(id)?1.5:5/3}
function shareFlare(c,x,y,r,a,col){
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=a;c.translate(x,y);
 const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.12,col+'cc');g.addColorStop(.45,col+'30');g.addColorStop(1,col+'00');c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);
 c.fillStyle='#fffdf6';for(let k=0;k<4;k++){c.rotate(Math.PI/2);const L=r*1.25,w=r*.045;c.beginPath();c.moveTo(0,-w);c.quadraticCurveTo(L*.2,-w*.5,L,0);c.quadraticCurveTo(L*.2,w*.5,0,w);c.fill()}
 c.restore();
}
function renderShare(rev,photo=null){
 const canvas=$('shareCanvas'),story=$('shareFormat').value==='story',W=1080,H=story?1920:1080;canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d'),id=theme().id,start=$('shareStart').value,end=$('shareEnd').value,n=sharePool.length,chosen=$('shareIncludeText').checked?sharePool.filter(r=>shareChosen.has(r.date)&&r.text.trim()).slice(0,3):[];
 // everything collected up to the end of the period lies in the picture
 const pool=records.filter(r=>!end||r.date<=end).sort((a,b)=>a.date.localeCompare(b.date)),ratio=shareRatio(id);
 const art=document.createElement('canvas');art.width=1500;art.height=Math.round(1500/ratio);
 drawScene(art,id,pool.length,false,prefs.design?{...prefs.design,photo:null,sprite:null}:null,specialIndices(pool),memoryDays(pool),difficultIndices(pool));
 let [h,focus]=SHARE_FRAME[id]||[1300,.5];if(!story)h=Math.min(h,ratio===1?1080:id==='jewels'?940:1080);h=Math.max(h,W/ratio);
 const w=h*ratio,newest=pool.length?arrivalSpots(id,pool.length-1,pool.length,pool)[0]:null,seen=newest?(W/2-w*focus+newest[0]*w)/W:.5;
 if(seen<.15||seen>.85)focus=newest[0]; // the picture turns to the latest memory
 const x=Math.min(0,Math.max(W-w,W/2-w*focus)),y=story?Math.max(0,(H-h)*(h>1400?.2:.42)):(H-h)*.3;
 // the edge of the picture, melted, continues above and below
 const wide=document.createElement('canvas');wide.width=W/4;wide.height=H/4;const q=wide.getContext('2d');q.scale(.25,.25);q.imageSmoothingQuality='high';
 const e=art.height*.045;q.drawImage(art,0,0,art.width,e,x,0,w,y+h*.05);q.drawImage(art,0,art.height-e,art.width,e,x,y+h*.95,w,H-y-h*.95);q.drawImage(art,x,y,w,h);
 let soft=wide;for(const k of [2,2,2,2]){const t=document.createElement('canvas');t.width=Math.max(8,soft.width/k);t.height=Math.max(8,soft.height/k);const z=t.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(soft,0,0,t.width,t.height);soft=t}
 for(let k=0;k<3;k++){const t=document.createElement('canvas');t.width=soft.width*2;t.height=soft.height*2;const z=t.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(soft,0,0,t.width,t.height);soft=t}
 c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(soft,0,0,W,H);
 const sharp=document.createElement('canvas');sharp.width=W;sharp.height=H;const p=sharp.getContext('2d');p.imageSmoothingQuality='high';p.drawImage(art,x,y,w,h);
 p.globalCompositeOperation='destination-in';const fade=p.createLinearGradient(0,y,0,y+h),m=150/h;fade.addColorStop(0,y>2?'#0000':'#000');fade.addColorStop(m,'#000');fade.addColorStop(1-m,'#000');fade.addColorStop(1,y+h<H-2?'#0000':'#000');p.fillStyle=fade;p.fillRect(0,0,W,H);c.drawImage(sharp,0,0);
 // glints on the real gems, roses, stars
 const lit=[],rng=artRand(2027+pool.length),count=Math.min(SHARE_GLINTS[id]??8,pool.length*2),warm=id==='sea'||id==='stars'?'#cfe4ff':'#ffe2a0';
 for(let i=0;i<count;i++){const k=i<pool.length?Math.floor((i+rng()*.8)*pool.length/Math.min(count,pool.length)):Math.floor(rng()*pool.length),spot=arrivalSpots(id,Math.min(k,pool.length-1),pool.length,pool)[0];if(!spot)continue;const X=x+spot[0]*w,Y=y+spot[1]*h;if(X<20||X>W-20||Y<20||Y>H-20)continue;const big=rng()>.84,r=big||pool.length<4?62+rng()*24:20+rng()*22;if(lit.some(l=>Math.hypot(l[0]-X,l[1]-Y)<(big||l[2]>50?105:42)))continue;lit.push([X,Y,r]);shareFlare(c,X,Y-rng()*8,r,.5+rng()*.4,warm)}
 // light falls on the middle, the caption stands on a quiet dark edge
 const v=c.createRadialGradient(W/2,y+h*.5,H*.22,W/2,y+h*.5,H*.72);v.addColorStop(0,'rgba(12,14,24,0)');v.addColorStop(1,'rgba(12,14,24,.5)');c.fillStyle=v;c.fillRect(0,0,W,H);
 const low=c.createLinearGradient(0,H*(story?.64:.62),0,H);low.addColorStop(0,'rgba(14,14,22,0)');low.addColorStop(.55,'rgba(14,14,22,.55)');low.addColorStop(1,'rgba(14,14,22,.78)');c.fillStyle=low;c.fillRect(0,0,W,H);
 if(photo){
  const top=story?250:64,maxW=story?800:620,maxH=story?960:600,k=Math.min(maxW/photo.width,maxH/photo.height),pw=photo.width*k,ph=photo.height*k,b=story?30:20;
  c.save();c.translate(W/2,top+maxH/2);c.rotate(-.025);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=60;c.shadowOffsetY=24;c.fillStyle='#fffdf7';c.fillRect(-pw/2-b,-ph/2-b,pw+2*b,ph+2*b);c.shadowColor='transparent';c.drawImage(photo,-pw/2,-ph/2,pw,ph);c.restore()
 }
 c.textAlign='center';c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=18;
 const serif=(z,i)=>(i?'italic ':'')+'400 '+z+'px Georgia,"Noto Serif","Times New Roman",serif',base=H-(story?250:72),full=m=>['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'][m];
 const mode=$('shareMode').value,when=mode==='year'?'2027':mode==='month'?full(dateObj(start||selected).getMonth())+' 2027':start===end?dateLabel(start)+' 2027':dateLabel(start)+' – '+dateLabel(end)+' 2027';
 let lines=[],size=story?72:58;
 if(chosen.length){size=chosen.length===1?(story?60:46):(story?46:36);c.font=serif(size,true);chosen.forEach(r=>lines.push(...wrapLines(c,'«'+r.text.trim()+'»',900,chosen.length===1?(story?4:3):(story?2:1))))}
 else if($('shareIncludeName').checked){c.font=serif(size);lines=wrapLines(c,prefs.worldName||theme().title,920,2)}
 else{c.font=serif(size);const word=momentsLabel(n).split(' ')[1];lines=n===1&&start===end?[dateLabel(start)]:[n+' '+(word==='мгновения'?'момента':word==='мгновение'?'момент':'моментов')]}
 const step=size*1.28;c.fillStyle='#fff9ec';lines.forEach((l,i)=>c.fillText(l,W/2,base-(lines.length-1-i)*step));
 c.shadowBlur=10;c.fillStyle='#f0d9a6';c.font='400 '+(story?34:27)+'px Georgia,"Noto Serif",serif';if('letterSpacing' in c)c.letterSpacing='3px';c.fillText(n===1&&start===end&&lines[0]===dateLabel(start)?'2027':when,W/2,base+(story?66:46));if('letterSpacing' in c)c.letterSpacing='0px';c.shadowBlur=0;
 canvas.toBlob(blob=>{if(rev!==shareVersion)return;shareBlob=blob;const good=!!blob&&n>0;$('shareNative').disabled=!good;$('downloadShare').disabled=!good},'image/jpeg',.94);
}
async function shareCard(){if(!shareBlob)return;const f=new File([shareBlob],'Мой-2027.jpg',{type:'image/jpeg'});if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[f]}))){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}download(shareBlob,f.name);toast('Картинка скачивается. Её можно выложить в сторис.')}
function wireGrowthAndShare(){$('shareBtn').onclick=()=>records.length?openShare(findRec(selected)?'day':'month',selected):toast('Сначала добавь запись, потом ей можно поделиться.');$('sharePeriodBtn').onclick=()=>openShare('month',selected);$('shareMemory').onclick=()=>{const date=currentMemory?.date||selected;$('memoryDialog').close();openShare('day',date)};$('shareMode').onchange=e=>{setupRange(e.target.value,shareAnchor||selected);shareChosen.clear();updateSharePool()};for(const id of ['shareStart','shareEnd'])$(id).onchange=()=>{$('shareMode').value='custom';updateSharePool()};$('shareFormat').onchange=scheduleShare;$('shareIncludeName').onchange=$('shareIncludePhoto').onchange=scheduleShare;$('shareIncludeText').onchange=()=>{if($('shareIncludeText').checked&&sharePool.length===1)shareChosen.add(sharePool[0].date);renderShareEntries();scheduleShare()};$('shareNative').onclick=shareCard;$('downloadShare').onclick=()=>{if(shareBlob)saveFile(shareBlob,'Мой-2027.jpg')}}
