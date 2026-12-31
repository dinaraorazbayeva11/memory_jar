"use strict";
let onboardingPending=false;
function openOnboarding(){
$('onboardName').value=prefs.name;$('onboardTime').value=validReminderTime(prefs.reminderTime);
$('onboardingDialog').showModal();
}
function saveOnboardingFields(){prefs.name=$('onboardName').value.trim();prefs.reminderTime=validReminderTime($('onboardTime').value);persist();renderSettings();updateName();if(composeMode==='editor')setPrompt(true)}
function finishOnboarding(){prefs.onboarded=true;persist();renderSettings();updateName();drawWorld();toast('Твоя копилка готова!')}
function syncCustomControls(){
if(!draftDesign)return;let custom=draftTheme==='custom';$('customControls').hidden=!custom;$('removeSprite').hidden=!draftDesign.sprite;
if(!custom)return;$('customObject').value=draftDesign.object||'star';let l=draftDesign.layout||{x:20,y:20,w:60,h:62};
for(let [id,key] of [['regionX','x'],['regionY','y'],['regionW','w'],['regionH','h']])$(id).value=l[key];
let details=$('customControls').querySelector('details');if(details.open){const canvas=$('designCanvas'),c=canvas.getContext('2d');c.save();c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.strokeStyle='#fffdf5';c.setLineDash([8,6]);c.lineWidth=4;c.strokeRect(l.x*9,l.y*5.4,l.w*9,l.h*5.4);c.strokeStyle='#1c5859';c.lineWidth=2;c.strokeRect(l.x*9,l.y*5.4,l.w*9,l.h*5.4);c.restore()}
}
async function loadSprite(file){if(!file)return;if(!file.type.startsWith('image/')||file.size>20*1024*1024){toast('Выбери изображение меньше 20 МБ');return}let src=URL.createObjectURL(file);try{let im=new Image();await new Promise((res,rej)=>{im.onload=res;im.onerror=rej;im.src=src});let c=document.createElement('canvas'),k=Math.min(1,220/im.naturalWidth,220/im.naturalHeight);c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);draftDesign.sprite=c.toDataURL('image/png');renderDesignPreview();toast('Предмет добавлен в предпросмотр')}catch{toast('Не удалось открыть изображение')}finally{URL.revokeObjectURL(src)}}
function makePrompts(){let desc=$('aiDescription').value.trim(),object=$('aiObject').value.trim()||'небольшой бумажный свёрток',style=$('aiStyle').value;if(!desc){toast('Опиши, какой должна быть твоя копилка');$('aiDescription').focus();return}
$('aiBackgroundPrompt').value='Создай фон для личной цифровой копилки воспоминаний. Стиль: '+style+'. Сцена: '+desc+'. Горизонтальный кадр 5:3. Композиция чёткая, с выразительной фактурой, естественным светом и свободной областью для постепенно добавляемых предметов. Оставь место накопления пустым — не рисуй '+object+' и другие будущие предметы. Без букв, надписей, логотипов, людей и интерфейса. Единое законченное изображение.';
$('aiSpritePrompt').value='Создай один отдельный предмет для цифровой коллекции: '+object+'. Стиль: '+style+'. Ракурс и свет должны подходить к сцене: '+desc+'. Предмет по центру, полностью виден, без других объектов и текста, на прозрачном фоне, PNG. Если нужна тень, мягкая небольшая тень только под предметом. Квадратный кадр.';$('aiResult').hidden=false}
async function copyPrompt(id){try{await navigator.clipboard.writeText($(id).value);toast('Запрос скопирован')}catch{$(id).focus();$(id).select();toast('Выделенный текст можно скопировать вручную')}}
function wirePersonalization(){
$('onboardingDialog').addEventListener('cancel',e=>{e.preventDefault()});
$('onboardNext').onclick=()=>{saveOnboardingFields();onboardingPending=true;$('onboardingDialog').close();showWorld()};
$('onboardSkip').onclick=()=>{saveOnboardingFields();$('onboardingDialog').close();finishOnboarding()};
$('onboardCalendar').onclick=()=>{prefs.reminderTime=validReminderTime($('onboardTime').value);persist();showReminderOptions(prefs.reminderTime)};
$('worldDialog').addEventListener('close',()=>{if(onboardingPending){onboardingPending=false;openOnboarding()}});
$('customObject').onchange=e=>{draftDesign.object=e.target.value;draftDesign.sprite=null;renderDesignPreview()};
$('uploadSprite').onclick=()=>$('spriteInput').click();
$('spriteInput').onchange=e=>{loadSprite(e.target.files[0]);e.target.value=''};
$('removeSprite').onclick=()=>{draftDesign.sprite=null;renderDesignPreview()};
for(let [id,key] of [['regionX','x'],['regionY','y'],['regionW','w'],['regionH','h']])$(id).oninput=e=>{let l={...draftDesign.layout,[key]:+e.target.value};if(l.x+l.w>100){if(key==='x')l.w=100-l.x;else l.x=100-l.w}if(l.y+l.h>100){if(key==='y')l.h=100-l.y;else l.y=100-l.h}draftDesign.layout=l;renderDesignPreview()};
$('customControls').querySelector('details').addEventListener('toggle',renderDesignPreview);
$('makeAIPrompt').onclick=makePrompts;$('copyAIBg').onclick=()=>copyPrompt('aiBackgroundPrompt');$('copyAISprite').onclick=()=>copyPrompt('aiSpritePrompt');
}
