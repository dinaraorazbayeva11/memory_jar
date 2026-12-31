"use strict";
/* Installing the diary as a phone app, and working without a connection. */
let installPrompt=null;
const isIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isInstalled=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isPhone=()=>isIOS()||/Android/.test(navigator.userAgent);
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;renderInstall()});
window.addEventListener('appinstalled',()=>{installPrompt=null;$('installSetting').hidden=true;if($('installDialog').open)$('installDialog').close();toast('Копилка появилась на главном экране')});
function renderInstall(){
  $('installSetting').hidden=isInstalled()||!(isPhone()||installPrompt);
  const ios=isIOS(),steps=ios
    ?['Нажми «Поделиться» — квадрат со стрелкой вверх.','Выбери «На экран „Домой“» и нажми «Добавить».','Закрой браузер и открой копилку с новой иконки.']
    :['Открой меню браузера — три точки.','Выбери «Установить приложение» или «Добавить на главный экран».','Открой копилку с новой иконки.'];
  $('installSteps').replaceChildren(...steps.map(t=>{const li=document.createElement('li');li.textContent=t;return li}));
  $('installSteps').hidden=!!installPrompt;$('installNow').hidden=!installPrompt;
  $('installHint').textContent=ios
    ?'Начинай вести записи уже с иконки: в браузере и в приложении они хранятся отдельно. Если ссылка открылась внутри Telegram, WhatsApp или Instagram, сначала открой её в Safari.'
    :'Если ссылка открылась внутри Telegram, WhatsApp или Instagram, сначала открой её в Chrome.';
}
function openInstall(){renderInstall();$('installDialog').showModal()}
// First visit on a phone: install first, then introduce the diary.
function offerInstall(next){
  if(isInstalled()||!isPhone()){next();return}
  $('installDialog').addEventListener('close',next,{once:true});openInstall()
}
function wireInstall(){
  renderInstall();$('installOpen').onclick=openInstall;
  $('installNow').onclick=async()=>{const p=installPrompt;if(!p)return;installPrompt=null;p.prompt();await p.userChoice.catch(()=>{});renderInstall();if($('installDialog').open)$('installDialog').close()};
  if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('sw.js').catch(()=>{})
}
