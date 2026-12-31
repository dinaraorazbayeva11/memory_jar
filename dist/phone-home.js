"use strict";
/* On a phone the collection opens first, large and edge to edge. Wide views are
   taller than the screen is wide, so they can be moved sideways with a finger. */
const isPhoneLayout=()=>matchMedia('(max-width:760px)').matches;
let sceneCentred='';
function centerScene(part=.5,smooth=false){
  const box=$('sceneWrap'),extra=box.scrollWidth-box.clientWidth;
  // Square crops are centred by the style sheet and must not keep an earlier shift.
  if(getComputedStyle(box).overflowX!=='auto'){box.scrollLeft=0;return}
  if(extra<2)return;
  box.scrollTo({left:Math.max(0,Math.min(extra,box.scrollWidth*part-box.clientWidth/2)),behavior:smooth?'smooth':'instant'});
}
// Where the newest memory appears, as a share of the picture's width.
function arrivalPart(){
  const id=theme().id,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected);
  return i<0||i>364?.5:arrivalSpots(id,i,list.length,list)[0]?.[0]??.5;
}
// A fresh memory is always seen joining the collection.
function showArrival(){
  if(activePage==='home'&&isPhoneLayout()){document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});centerScene(arrivalPart())}
  animateAddition();
}
function showEntryForm(){if(isPhoneLayout())document.querySelector('.compose').scrollIntoView({block:'start',behavior:'instant'})}
function wirePhoneHome(){
  new ResizeObserver(()=>{const key=document.body.dataset.world+':'+$('scene').clientWidth;if(key!==sceneCentred){sceneCentred=key;centerScene()}}).observe($('scene'));
  let world=document.body.dataset.world;
  new MutationObserver(()=>{if(world===document.body.dataset.world)return;world=document.body.dataset.world;sceneCentred='';requestAnimationFrame(()=>centerScene())}).observe(document.body,{attributes:true,attributeFilter:['data-world']});
}
