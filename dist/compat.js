/* Loaded first, written in old syntax: small replacements for functions which
   older phone browsers do not have yet. Newer browsers skip all of it. */
(function(){
 var C=window.CanvasRenderingContext2D&&CanvasRenderingContext2D.prototype;
 if(C&&!C.roundRect)C.roundRect=function(x,y,w,h,r){r=typeof r==='number'?[r]:(r&&r.length?r:[0]);var a=r[0]||0,b=r.length>1?r[1]:a,c=r.length>2?r[2]:a,d=r.length>3?r[3]:b,m=Math.min(Math.abs(w),Math.abs(h))/2;a=Math.min(a,m);b=Math.min(b,m);c=Math.min(c,m);d=Math.min(d,m);this.moveTo(x+a,y);this.arcTo(x+w,y,x+w,y+h,b);this.arcTo(x+w,y+h,x,y+h,c);this.arcTo(x,y+h,x,y,d);this.arcTo(x,y,x+w,y,a);this.closePath()};
 function at(i){i=Math.trunc(i)||0;return this[i<0?i+this.length:i]}
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:at,configurable:true,writable:true});
 if(!String.prototype.at)Object.defineProperty(String.prototype,'at',{value:at,configurable:true,writable:true});
 if(!Element.prototype.replaceChildren)Element.prototype.replaceChildren=function(){while(this.firstChild)this.removeChild(this.firstChild);this.append.apply(this,arguments)};
 if(window.crypto&&!crypto.randomUUID)try{crypto.randomUUID=function(){var b=crypto.getRandomValues(new Uint8Array(16)),s='';b[6]=b[6]&15|64;b[8]=b[8]&63|128;for(var i=0;i<16;i++){s+=(b[i]+256).toString(16).slice(1);if(i===3||i===5||i===7||i===9)s+='-'}return s}}catch(e){}
 // Windows over the page, for phones without <dialog>
 if(!('showModal' in document.createElement('dialog'))){
  document.documentElement.classList.add('old-dialog');
  var P=window.HTMLDialogElement?HTMLDialogElement.prototype:HTMLElement.prototype;
  P.showModal=function(){this.setAttribute('open','')};P.close=function(){if(!this.hasAttribute('open'))return;this.removeAttribute('open');this.dispatchEvent(new Event('close'))};
  if(!('open' in document.createElement('dialog')))Object.defineProperty(P,'open',{configurable:true,get:function(){return this.hasAttribute('open')},set:function(v){if(v)this.setAttribute('open','');else this.removeAttribute('open')}});
 }
 if(!window.ResizeObserver)window.ResizeObserver=function(f){this.observe=function(){window.addEventListener('resize',function(){f([])})};this.disconnect=this.unobserve=function(){}};
 // If the diary could not start, never leave a silent screen behind.
 setTimeout(function(){
  if(window.appStarted)return;var tried=false;try{tried=sessionStorage.getItem('good2027_retry');sessionStorage.setItem('good2027_retry','1')}catch(e){tried=true}
  if(!tried){location.reload();return}
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent),d=document.createElement('div');d.className='start-help';d.setAttribute('role','alert');
  d.innerHTML='<h2>Не получилось открыть</h2><p>Проверь интернет и обнови страницу. Если не поможет, открой эту ссылку в '+(ios?'Safari':'Chrome')+'.</p><button type="button">Обновить</button>';
  d.querySelector('button').onclick=function(){location.reload()};document.body.appendChild(d)
 },15000);
})();
