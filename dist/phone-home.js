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
  const id=theme().id,list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),i=list.findIndex(r=>r.date===selected),n=list.length;if(i<0)return .5;
  if(id==='eveningTown'){const [z,cx]=lightView(id,n);return .5+(lightCenter(id,i)[0]-cx)*z/1500}
  if(id==='books'){const [z,cx]=libraryView(n),b=libraryBooks[i];return .5+(b.x+b.w/2-cx)*z/900}
  if(id==='stars'){const p=realStarPoints[Math.max(0,Math.min(364,memoryDays(list)[i]-1))];return p?p[0]/900:.5}
  return .5;
}
// A fresh memory is always seen joining the collection.
function showArrival(){
  if(activePage==='home'&&isPhoneLayout()){document.activeElement?.blur?.();window.scrollTo({top:0,behavior:'instant'});centerScene(arrivalPart())}
  animateAddition();
}
function showEntryForm(){if(isPhoneLayout())document.querySelector('.compose').scrollIntoView({block:'start',behavior:'instant'})}
function wirePhoneHome(){
  new ResizeObserver(()=>{const key=document.body.dataset.world+':'+$('scene').clientWidth;if(key!==sceneCentred){sceneCentred=key;centerScene()}}).observe($('scene'));
  new MutationObserver(()=>{sceneCentred='';requestAnimationFrame(()=>centerScene())}).observe(document.body,{attributes:true,attributeFilter:['data-world']});
}
