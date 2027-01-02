"use strict";
/* The New Year gift: a wrapped box on the very first visit, then the greeting.
   index.html adds the class "gift-first" before anything is painted, so a friend
   never sees the diary behind the box. It is opened once; a ?gift link shows it again. */
let giftClosed=null,giftTimer=0;
const giftBehind=()=>[...document.body.children].filter(e=>e.id!=='giftOpening'&&e.tagName!=='SCRIPT');
function giftBits(box,count,make){box.replaceChildren(...Array.from({length:count},(_,i)=>{const s=document.createElement('i');for(const [k,v] of Object.entries(make(i)))s.style.setProperty(k,v);return s}))}
function showGift(done){
  const g=$('giftOpening'),r=(a,b)=>a+Math.random()*(b-a);
  giftClosed=done||null;clearTimeout(giftTimer);g.classList.remove('opening','opened','leaving');
  giftBits($('giftSnow'),34,()=>({left:r(0,100)+'%','--s':r(2,6)+'px','--t':r(9,20)+'s','--d':-r(0,20)+'s','--x':r(-40,40)+'px','--o':r(.25,.8)}));
  giftBits($('giftSparks'),30,i=>({'--x':r(-150,150)+'px','--y':-r(90,330)+'px','--s':r(4,10)+'px','--d':r(.75,1.35)+'s'}));
  document.documentElement.classList.add('gift-open');document.querySelectorAll('dialog[open]').forEach(d=>d.close());giftBehind().forEach(e=>e.inert=true);
  $('giftMessage').inert=true;$('giftBox').disabled=false;g.scrollTop=0;$('giftBox').focus({preventScroll:true});
}
function openGiftBox(){
  const g=$('giftOpening');if(g.classList.contains('opening'))return;
  g.classList.add('opening');$('giftBox').disabled=true;
  giftTimer=setTimeout(()=>{g.classList.add('opened');$('giftMessage').inert=false;$('giftEnter').focus({preventScroll:true})},matchMedia('(prefers-reduced-motion: reduce)').matches?150:2150);
}
function closeGift(){
  const g=$('giftOpening'),root=document.documentElement;if(!root.classList.contains('gift-open')||g.classList.contains('leaving'))return;
  clearTimeout(giftTimer);g.classList.add('leaving');giftBehind().forEach(e=>e.inert=false);
  if(!prefs.giftSeen){prefs.giftSeen=true;persist()}
  if(location.search)history.replaceState(null,'',location.pathname);
  setTimeout(()=>{root.classList.remove('gift-open','gift-first');g.classList.remove('opening','opened','leaving');$('giftSnow').replaceChildren();$('giftSparks').replaceChildren();const next=giftClosed;giftClosed=null;if(next)next();setTimeout(offerTrialCleanup,500)},380);
}
// A link ending in ?gift shows the box to everybody, also to those
// who have a diary. On Android such a link opens the installed app itself.
const giftLink=new URLSearchParams(location.search).has('gift');
// Whoever shares the diary signs the gift: ?gift&from=Анна. An empty "from" is a gift without
// a signature; without "from" it is the gift of Динара, the author of the diary.
const cleanGiver=s=>String(s||'').replace(/[\u0000-\u001f\u007f<>]/g,' ').replace(/\s+/g,' ').trim().slice(0,40);
function signGift(){
  const from=new URLSearchParams(location.search).get('from');if(!giftLink||from===null)return;
  const name=cleanGiver(from);if(name==='Динара')return;
  const by=document.createElement('small');by.textContent='От кого: '+name;
  $('giftTitle').replaceChildren('Тебе подарок',...(name?[by]:[]));
  $('giftSign').replaceChildren('С Новым годом! ♡',...(name?[document.createElement('br'),name]:[]));
  $('giftOpening').setAttribute('aria-label','Новогодний подарок'+(name?'. От кого: '+name:''));
}
// ?install comes from the gift opened inside Instagram: no second box, straight to installing.
const installLink=new URLSearchParams(location.search).has('install');
// Resolves at once for everybody who has already unwrapped the gift.
function firstGift(){
  if(installLink){if(!prefs.giftSeen){prefs.giftSeen=true;persist()}if(!inAppBrowser())history.replaceState(null,'',location.pathname)}
  if(!giftLink&&(prefs.onboarded||prefs.giftSeen||isInstalled())){document.documentElement.classList.remove('gift-first');return Promise.resolve()}
  return new Promise(showGift);
}
function wireGift(){
  signGift();
  $('giftBox').onclick=openGiftBox;$('giftEnter').onclick=closeGift;
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.documentElement.classList.contains('gift-open')&&!document.documentElement.classList.contains('gift-first'))closeGift()});
}
