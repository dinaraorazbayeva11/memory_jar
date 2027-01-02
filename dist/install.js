"use strict";
/* Installing the diary as a phone app, and working without a connection. */
let installPrompt=null,installWait=0,installHelp=false;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isInstalled=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isPhone=()=>isIOS()||/Android/.test(navigator.userAgent);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;clearTimeout(installWait);const tapped=installWait&&navigator.userActivation?.isActive;installWait=0;installHelp=false;renderInstall();if(tapped)askInstall()});
window.addEventListener('appinstalled',()=>{installPrompt=null;$('installSetting').hidden=$('installBar').hidden=true;if($('installDialog').open)$('installDialog').close();toast('«Мой 2027» уже на главном экране')});
// Instagram, Telegram and other apps show links in a window of their own, where nothing can be installed.
function inAppBrowser(){
  const ua=navigator.userAgent;if(isInstalled())return'';
  if(/Instagram/.test(ua))return'Instagram';
  if(/Telegram/.test(ua)||window.TelegramWebview||window.TelegramWebviewProxy)return'Telegram';
  if(/FBAN|FBAV|FB_IAB/.test(ua))return'Facebook';
  if(/TikTok|musical_ly|BytedanceWebview/.test(ua))return'TikTok';
  if(/VKAndroidApp|VKClient|Snapchat|Pinterest|Line\/|MicroMessenger|; wv\)/.test(ua)||(isIOS()&&!/Safari\//.test(ua)))return'другого приложения';
  return'';
}
const INSTALL_ICONS={
  lines:'<path d="M4 7h16M4 12h16M4 17h10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  dots:'<circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/>',
  menu:'<circle cx="12" cy="5" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="12" cy="19" r="1.9"/>',
  share:'<path d="M12 15V3.5M8 7l4-4 4 4M8 10.5H6v10h12v-10h-2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>',
  plus:'<path d="M12 8v8M8 12h8M6.5 3.5h11a3 3 0 0 1 3 3v11a3 3 0 0 1-3 3h-11a3 3 0 0 1-3-3v-11a3 3 0 0 1 3-3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  globe:'<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" fill="none" stroke="currentColor" stroke-width="1.6"/>',
  done:'<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'};
function installSteps(){
  const ua=navigator.userAgent,ios=isIOS();
  if(inAppBrowser())return[[ios?'dots':'menu','Нажми три точки справа вверху'],['globe','Выбери «Открыть в браузере»'],['done','Дальше копилка подскажет, что нажать']];
  if(!ios)return[['menu','Открой меню браузера'],['plus','Выбери «Установить» или «Добавить на главный экран»'],['done','Открой копилку с иконки']];
  const add=['plus','Пролистай список вниз и выбери «На экран „Домой“»'],end=['done','Нажми «Добавить» справа вверху'];
  if(/CriOS|FxiOS|EdgiOS|YaBrowser/.test(ua))return[['share','Нажми «Поделиться»'],add,end];
  // Safari 26 keeps "Share" behind three dots on the right; Safari 27 behind three lines at the left of the address.
  const v=safariVersion(),share=['share','Выбери «Поделиться»'];
  return v>=27?[['lines','Нажми три полоски внизу слева, в строке с адресом сайта'],share,add,end]:v>=26?[['dots','Нажми три точки внизу справа, рядом с адресом сайта'],share,add,end]:[['share','Нажми квадрат со стрелкой внизу экрана, посередине'],add,end];
}
const safariVersion=()=>+(/Version\/(\d+)/.exec(navigator.userAgent)||[])[1]||0;
// A small drawing of the lower edge of Safari with the needed button circled.
function safariPicture(){
  const ua=navigator.userAgent,v=safariVersion();if(!isIOS()||inAppBrowser()||!v||/CriOS|FxiOS|EdgiOS|YaBrowser/.test(ua))return'';
  const ring=(x,y)=>'<circle cx="'+x+'" cy="'+y+'" r="21" fill="#e8364f22" stroke="#e8364f" stroke-width="3"/>',icon=(name,x,y)=>'<g transform="translate('+(x-12)+' '+(y-12)+')" fill="#26382e" color="#26382e">'+INSTALL_ICONS[name]+'</g>';
  const head='<svg viewBox="0 0 320 84" role="img" aria-label="Нижняя панель Safari, нужная кнопка обведена"><rect x="1" y="1" width="318" height="82" rx="16" fill="#e9eef2"/>';
  const back='<circle cx="36" cy="42" r="20" fill="#fff"/><path d="M40 34l-8 8 8 8" fill="none" stroke="#26382e" stroke-width="2.2" stroke-linecap="round"/><rect x="66" y="22" width="186" height="40" rx="20" fill="#fff"/><circle cx="284" cy="42" r="20" fill="#fff"/>';
  if(v>=27)return head+back+'<text x="172" y="47" text-anchor="middle" font-size="13" font-family="system-ui" fill="#26382e">'+location.host.slice(0,20)+'</text><path d="M278 33h10a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-10a3 3 0 0 1-3-3v-10a3 3 0 0 1 3-3zM280 52h11a3 3 0 0 0 3-3v-11" transform="translate(0 -1)" fill="none" stroke="#7b8a93" stroke-width="2"/>'+icon('lines',89,42)+ring(89,42)+'</svg>';
  return v>=26?head+'<circle cx="36" cy="42" r="20" fill="#fff"/><path d="M40 34l-8 8 8 8" fill="none" stroke="#26382e" stroke-width="2.2" stroke-linecap="round"/><rect x="66" y="22" width="186" height="40" rx="20" fill="#fff"/><text x="159" y="47" text-anchor="middle" font-size="14" font-family="system-ui" fill="#26382e">'+location.host.slice(0,24)+'</text><circle cx="284" cy="42" r="20" fill="#fff"/>'+icon('dots',284,42)+ring(284,42)+'</svg>'
    :head+'<path d="M38 34l-8 8 8 8M88 34l8 8-8 8" fill="none" stroke="#7b8a93" stroke-width="2.2" stroke-linecap="round"/>'+icon('share',160,42)+ring(160,42)+'<path d="M218 33h18v18h-18zM274 33h14v14h-14zM280 38h14v14h-14z" fill="none" stroke="#7b8a93" stroke-width="2"/></svg>';
}
function renderInstall(){
  const away=inAppBrowser(),android=!isIOS(),
    // One button is enough; the steps appear only if it did not work. Safari has no such button.
    steps=(!android&&!away)||installHelp||(!away&&!('onbeforeinstallprompt' in window));
  $('installSetting').hidden=isInstalled()||!(isPhone()||installPrompt);
  $('installBar').hidden=isInstalled()||!(isPhone()||installPrompt)||!!prefs.installBarClosed;
  $('installTitle').textContent='Установи приложение'+(isPhone()?' на телефон':'');
  $('installIntro').textContent=!android&&!away?'На iPhone приложение добавляют так:':steps?away?'Не открылось? Сделай так:':'Добавь копилку через меню:':away?'Нажми кнопку. Откроется '+(android?'Chrome, там ещё раз нажми «Установить».':'Safari, там будет показано, куда нажать.'):installWait?'Готовлю установку, это несколько секунд.':'Одно нажатие, и копилка появится среди твоих приложений.';
  $('installSteps').replaceChildren(...installSteps().map(([icon,t])=>{const li=document.createElement('li'),i=document.createElement('span'),p=document.createElement('span');i.className='install-pic';i.setAttribute('aria-hidden','true');i.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor">'+INSTALL_ICONS[icon]+'</svg>';p.textContent=t;li.append(i,p);return li}));
  $('installPicture').innerHTML=safariPicture();$('installPicture').hidden=!$('installPicture').innerHTML;$('installDialog').querySelector('.install-icon').hidden=!$('installPicture').hidden;
  $('installKeep').hidden=!!away||!isIOS()||!records.length;
  $('installSteps').hidden=!steps||(!away&&!!installPrompt);$('installNow').hidden=!!away||!android&&!installPrompt||steps&&!installPrompt;$('installNow').disabled=!!installWait;$('installNow').textContent=installWait?'Минутку…':'Установить';
  $('installOut').hidden=!away;$('installCopy').hidden=!away||!steps;
  if(away&&android)$('installOut').href='intent://'+location.host+location.pathname+'?install#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(appLink('install'))+';end';
  // Opens Safari from inside other apps on recent iPhones; where it does nothing, the steps come up.
  if(away&&!android)$('installOut').href='x-safari-'+appLink('install');
  $('installHint').textContent=away?records.length?'Записи, сделанные здесь, в приложение не перейдут. Их нужно будет добавить заново.':'':isIOS()?records.length?'Записи из браузера сами не перейдут. Сохрани их в файл, а в приложении нажми «Перенести записи».':(safariVersion()>=27?'Нет трёх полосок? Нажми три точки или квадрат со стрелкой. ':safariVersion()>=26?'Нет трёх точек? Нажми три полоски слева от адреса. ':'Панели не видно? Коснись адреса сайта. ')+'Нет пункта «На экран „Домой“»? Нажми «Ещё» в конце списка.':steps&&!installPrompt?'Может быть, копилка уже установлена: поищи иконку с подарком на телефоне.':'';
  $('installHint').hidden=!$('installHint').textContent;
  $('installLater').textContent='Пока без установки';
}
const appLink=(kind='gift')=>new URL('./?'+kind,location.href).href;
// A short link: /g/al6mira where a server answers and the preview names the giver, /g/?al6mira elsewhere.
let giftServer=false;
async function checkGiftServer(){
  if(giftServer||!location.hostname.endsWith('.vercel.app')&&!window.giftServerTest)return;
  try{const r=await fetch('g/'+Giver.write('Анна'));giftServer=r.ok&&(await r.text()).includes(Giver.title('Анна'))}catch{}
}
const giftFrom=()=>Giver.clean($('giftShareFrom').value);
const giftUrl=()=>giftFrom()==='Динара'?appLink():new URL((giftFrom()&&giftServer?'g/':'g/?')+Giver.write(giftFrom()),location.href).href.replace(/\?~?$/,'');
const copyAppLink=kind=>copyLink(appLink(kind));
async function copyLink(url){
  try{await navigator.clipboard.writeText(url)}
  catch{const t=document.createElement('textarea'),box=document.querySelector('dialog[open]')||document.body;t.value=url;t.readOnly=true;t.style.cssText='position:fixed;opacity:0';box.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok){toast(url);return false}}
  toast('Ссылка скопирована');return true;
}
function renderGiftShare(){$('giftShareSample').textContent=Giver.title(giftFrom());$('giftShareCopy').textContent='Скопировать ссылку'}
function shareApp(){
  checkGiftServer();
  $('giftShareFrom').value=Giver.clean(prefs.giftFrom??prefs.name);$('giftShareSend').hidden=!navigator.share;renderGiftShare();
  $('giftShareDialog').showModal();$('giftShareDialog').scrollTop=0;
}
function keepGiver(){if(prefs.giftFrom!==giftFrom()){prefs.giftFrom=giftFrom();persist()}}
async function sendGift(){
  keepGiver();
  if(navigator.share){try{await navigator.share({title:Giver.title(giftFrom()),text:Giver.line(giftFrom())+': записывай, чем хорошим запомнился каждый день.',url:giftUrl()});$('giftShareDialog').close();return}catch(e){if(e.name==='AbortError')return}}
  await copyGift();
}
async function copyGift(){keepGiver();if(await copyLink(giftUrl()))$('giftShareCopy').textContent='Ссылка скопирована ✓'}
// The phone asks "Install?" itself. If it is not ready yet, wait a little, then show the menu way.
async function askInstall(){
  const p=installPrompt;
  if(!p){installWait=setTimeout(()=>{installWait=0;installHelp=true;renderInstall()},6000);renderInstall();return}
  installPrompt=null;let choice=null;try{p.prompt();choice=await p.userChoice}catch{}
  renderInstall();if(choice?.outcome==='accepted')toast('Устанавливаю. Иконка с подарком появится на телефоне');
  if($('installDialog').open)$('installDialog').close();
}
function openInstall(){installHelp=false;renderInstall();
  // "Open in browser" in the menu of Instagram takes this address along, straight to installing.
  if(inAppBrowser())history.replaceState(null,'','?install');
$('installDialog').showModal();$('installDialog').scrollTop=0}
// First visit on a phone: install first, then introduce the diary.
function offerInstall(next){
  if(isInstalled()||!isPhone()){next();return}
  if($('installDialog').open)return;
  $('installDialog').addEventListener('close',next,{once:true});openInstall()
}
// A phone keeps the app open in the background for days. When somebody comes back after a break,
// the new version replaces the old one, unless a note is being written or a window is open.
function keepFresh(){
  const sw=navigator.serviceWorker,had=!!sw.controller;let fresh=false,left=0,back=0;
  const quiet=()=>!dirty&&recorder?.state!=='recording'&&!document.querySelector('dialog[open]')&&!document.documentElement.classList.contains('gift-open')&&!animFrame;
  const renew=()=>{if(fresh&&back&&Date.now()-back<20000&&quiet())location.reload()};
  sw.addEventListener('controllerchange',()=>{if(had){fresh=true;renew()}});
  document.addEventListener('pointerdown',()=>{back=0},true);
  sw.register('sw.js').then(reg=>document.addEventListener('visibilitychange',()=>{
    if(document.hidden){left=Date.now();return}
    back=left&&Date.now()-left>120000?Date.now():0;if(back){renew();reg.update().catch(()=>{})}
  })).catch(()=>{});
}
function wireInstall(){
  renderInstall();$('installOpen').onclick=$('installBarOpen').onclick=openInstall;
  $('installBarClose').onclick=()=>{prefs.installBarClosed=true;persist();renderInstall()};
  $('installKeep').onclick=exportBackup;
  $('onboardImport').hidden=!isInstalled();$('onboardImport').onclick=()=>{saveOnboardingFields();$('onboardingDialog').close();finishOnboarding();$('importFile').click()};
  $('installCopy').onclick=async()=>{if(await copyAppLink('install'))$('installCopy').textContent='Ссылка скопирована ✓'};
  for(const id of ['shareApp','shareAppFooter'])$(id).onclick=shareApp;
  $('giftShareFrom').oninput=renderGiftShare;$('giftShareFrom').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();e.target.blur()}};
  $('giftShareSend').onclick=sendGift;$('giftShareCopy').onclick=copyGift;$('giftShareClose').onclick=()=>$('giftShareDialog').close();
  $('installOut').onclick=()=>setTimeout(()=>{if(!document.hidden){installHelp=true;renderInstall()}},2500);
  $('installNow').onclick=askInstall;
  if('serviceWorker' in navigator&&window.isSecureContext)keepFresh()
}
