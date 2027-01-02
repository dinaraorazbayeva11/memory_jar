"use strict";
const $=id=>document.getElementById(id), els=sel=>Array.from(document.querySelectorAll(sel));
const THEMES=[
{id:'jar',title:'Моя баночка радостей',desc:'Свёртки с моментами года',item:'свёртки'},
{id:'jarbow',title:'Моя баночка с бантиком',desc:'Атласная лента и сердечки с моментами года',item:'сердечки'},
{id:'hourglass',title:'Мои песочные часы',desc:'Бусины 2027 года пересыпаются в 2028',item:'бусины'},
{id:'sea',title:'Моя лунная дорожка',desc:'Серебристый отблеск за каждое мгновение',item:'отблески'},
{id:'garden',title:'Мой цветущий сад',desc:'Цветок за цветком',item:'цветы'},
{id:'roseGarden',title:'Мой сад роз',desc:'Каждое мгновение помогает саду расцвести',item:'розы'},
{id:'eveningTown',title:'Свет в окнах домов',desc:'Каждое мгновение зажигает новое окно',item:'окна'},
{id:'snowGlobe',title:'Мой снежный шар',desc:'Снежинка за мгновение',item:'снежинки'},
{id:'stars',title:'Моё звёздное небо',desc:'Звёзды, зажжённые тобой',item:'звёзды'},
{id:'basket',title:'Моя лесная корзинка',desc:'Лесные маленькие сокровища',item:'шишки'},
{id:'mountain',title:'Моя гора',desc:'Камень за камнем · горка на большой скале',item:'камешки'},
{id:'blocks',title:'Моя стена из конструктора',desc:'Цветной блок за блоком',item:'блоки'},
{id:'tree',title:'Моё дерево',desc:'Каждое мгновение распускает новые листья',item:'листья'},
{id:'tulips',title:'Моё поле тюльпанов',desc:'365 тюльпанов · по одному за каждое мгновение',item:'тюльпаны'},
{id:'greenhouse',title:'Моя оранжерея',desc:'Цветы в горшочках',item:'цветы'},
{id:'corks',title:'Моя ваза с пробками',desc:'Пробка в большую стеклянную вазу',item:'пробки'},
{id:'bricks',title:'Моя кирпичная стена',desc:'Строю свой год по кирпичику',item:'кирпичи'},
{id:'city',title:'Мой город',desc:'Дом за домом · один город с общими улицами',item:'домики'},
{id:'stickers',title:'Моя стена с заметками',desc:'Цветной стикер каждый день',item:'стикеры'},
{id:'yarn',title:'Моя корзинка с пряжей',desc:'Разноцветные клубочки',item:'клубочки'},
{id:'chest',title:'Моя шкатулка',desc:'Свёртки в тайную шкатулку',item:'свёртки'},
{id:'bucket',title:'Моё ведро',desc:'Свёртки в стальном ведре на балконе',item:'свёртки'},
{id:'crate',title:'Мои фруктовые лотки',desc:'Фрукты · новые лотки по мере заполнения',item:'фрукты'},
{id:'jewels',title:'Мои самоцветы',desc:'Шкатулка, которая постепенно наполняется самоцветами',item:'самоцветы'},
{id:'ocean',title:'Мой океан',desc:'Тропические рыбки и стайки в живописном океане',item:'рыбки'},
{id:'aquarium',title:'Мой аквариум',desc:'Рыбка за рыбкой · живой подводный мир',item:'рыбки'},
{id:'puzzle',title:'Мой пазл',desc:'Собирай год по кусочкам',item:'детали'},
{id:'garage',title:'Мой гараж',desc:'Коллекция автомобилей',item:'машинки'},
{id:'books',title:'Моя библиотека',desc:'Книжка за книжкой',item:'книги'},
{id:'stamps',title:'Мой альбом марок',desc:'Каждый день — новая марка',item:'марки'},
{id:'trail',title:'Мой путь',desc:'Каменная тропинка к солнечному свету',item:'кирпичики'},
{id:'postcards',title:'Моя коробка открыток',desc:'Открытки с датами и рисунками по сезону',item:'открытки'},
{id:'calendarstack',title:'Мой календарь',desc:'Новый листок за каждый сохранённый день',item:'листки'},
{id:'mandala',title:'Моя мандала',desc:'Лотос и кружевной орнамент, который раскрашивается день за днём',item:'узоры'},
{id:'beads',title:'Мои бусы',desc:'Нить из бусин · по одной за мгновение',item:'бусины'},
{id:'fireflies',title:'Моя банка со светлячками',desc:'Тёплый огонёк за каждое мгновение',item:'светлячки'},
{id:'embroidery',title:'Моя вышивка',desc:'Ботанический узор, стежок за стежком',item:'стежки'},
{id:'mosaic',title:'Моя мозаика',desc:'365 частиц складываются в картину',item:'кусочки'},
{id:'garland',title:'Моя новогодняя ёлка',desc:'Огоньки на новогодней ёлке',item:'лампочки'},
{id:'custom',title:'Пазл из моей картинки',desc:'Твоё фото или картинка от ИИ, 365 деталей',item:'детали'}];
// Curated collection. Changing or retiring a design never removes memory records.
const GIFT_WORLDS=['jewels','stars','eveningTown','snowGlobe','hourglass','fireflies','garland','books','jar','jarbow','sea','ocean','roseGarden','tree','postcards','mandala','custom'];
const WORLD_CAPTIONS={
jar:'В этой банке весь год копятся твои воспоминания и эмоции. Свёрток особенного дня перевязан золотой ниткой. Нажми на банку, чтобы открыть записи.',
jarbow:'Каждое мгновение падает в банку бумажным сердечком. К концу года их будет 365. Нажми на сердечко, чтобы вспомнить.',
hourglass:'Наверху 365 бусин, по одной на каждый день 2027 года. С каждым воспоминанием одна бусина падает вниз, в 2028. Нажми на неё, чтобы вспомнить этот день.',
sea:'Каждое воспоминание — новый отблеск луны на воде. Постепенно они складываются в лунную дорожку.',
garden:'С каждым сохранённым мгновением в твоём саду распускаются цветы.',
roseGarden:'С каждым мгновением в саду распускается новая роза или пышнее раскрывается одна из прежних. Нажми на розу, чтобы вспомнить.',
eveningTown:'С каждым сохранённым мгновением загорается ещё одно окно вечернего города.',
snowGlobe:'Каждое мгновение добавляет снежинку. Особенный день — золотистую искру.',
stars:'Каждое воспоминание зажигает новую звезду на твоём небе.',
basket:'В эту корзинку весь год складываются шишки — по одной за каждое воспоминание.',
mountain:'Каждое сохранённое мгновение — новый камешек в твоей горе воспоминаний.',
blocks:'Каждая новая запись добавляет ещё одну деталь в твою стену из конструктора.',
tree:'С каждым воспоминанием твоё дерево покрывается листвой. К концу года его крона становится пышной и зелёной.',
tulips:'На твоём поле расцветает один тюльпан за каждое воспоминание. Всего здесь место для 365 цветов.',
greenhouse:'Каждая запись — новый цветок в твоей оранжерее.',
corks:'Каждое воспоминание добавляет винную пробку в твою вазу.',
bricks:'С каждой новой записью в твоей стене появляется ещё один кирпичик.',
city:'Каждое воспоминание — новый дом. Дома постепенно образуют улицы и кварталы одного города.',
stickers:'Каждое воспоминание остаётся на твоей стене в виде стикера.',
yarn:'В этой корзинке весь год собираются клубочки твоих воспоминаний.',
chest:'В этой шкатулке весь год хранятся свёртки с твоими воспоминаниями.',
bucket:'В этом ведре весь год копятся свёртки с твоими воспоминаниями.',
crate:'Каждое воспоминание — новый фрукт. Когда лоток заполнится, появится следующий.',
jewels:'В этой шкатулке весь год копятся твои воспоминания. Самоцветы показывают её наполнение. Нажми на шкатулку, чтобы открыть воспоминания.',
ocean:'Твой океан постепенно наполняется рыбками и стайками. Нажми на океан, чтобы открыть воспоминания.',
aquarium:'С каждым воспоминанием в твоём аквариуме появляется новая рыбка. Постепенно они собираются в стайки.',
puzzle:'Каждое воспоминание — ещё одна деталь твоего пазла 2027 года.',
garage:'Каждое мгновение добавляет автомобиль в твою коллекцию. Когда витрина заполнится, появится следующая.',
books:'С каждым сохранённым мгновением на полках появляется новая книга.',
stamps:'Каждая марка хранит одно воспоминание. После заполнения разворота откроется следующий.',
trail:'С каждым сохранённым мгновением твоя дорога становится длиннее — кирпичик за кирпичиком.',
mandala:'С каждым воспоминанием раскрашивается часть твоей мандалы — от центрального лотоса до кружевной каймы.',
postcards:'В этой коробке весь год собираются открытки с твоими воспоминаниями. У каждой — своя дата и сезонный рисунок.',
calendarstack:'Каждое воспоминание добавляет в твой календарь новый листок с датой.',
beads:'С каждым сохранённым мгновением на твою нить нанизывается новая бусина.',
fireflies:'В банке зажигается светлячок за каждое сохранённое мгновение.',
embroidery:'Каждое мгновение — новый стежок в твоём ботаническом узоре.',
mosaic:'С каждым мгновением появляется кусочек мозаики. Вместе они складываются в картину.',
garland:'С каждым мгновением на твоей ёлке зажигается новый огонёк.',
custom:'Каждое мгновение ставит на место ещё одну деталь твоей картинки. Нажми на деталь, чтобы вспомнить.'
};
const MONTHS=['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
const TOPICS={
'Семья':['Кто сегодня подарил тебе тепло?','Был ли момент, когда вы смеялись вместе?','Какой маленький жест близкого человека был приятен?'],
'Работа':['Что сегодня получилось лучше, чем ожидалось?','Кто сегодня помог тебе или порадовал новостью?','Какое небольшое дело удалось завершить?'],
'Кулинария':['Что сегодня было особенно вкусным?','Приготовил(а) ли ты что-то, что тебе понравилось?','Был ли прекрасный запах на кухне?'],
'Природа':['Что красивого ты заметил(а) за окном?','Удалось ли увидеть солнце, снег, облака или красивый свет?','Какой звук природы был приятным?'],
'Творчество':['Что ты сегодня создал(а) своими руками?','Увидел(а) ли красивую идею или цвет?','Что вдохновило тебя?'],
'Спорт и движение':['Удалось ли приятно прогуляться или размяться?','Какое движение принесло удовольствие?','Когда ты почувствовал(а) себя свободнее?'],
'Чтение и учёба':['Какая мысль из прочитанного тебе запомнилась?','Что нового ты сегодня узнал(а)?','Что стало чуточку понятнее?'],
'Путешествия':['Какое новое место или деталь знакомого места тебя удивили?','Куда тебе было приятно идти?','Что захотелось когда-нибудь увидеть?'],
'Друзья и общение':['Какие слова было приятно услышать?','Было ли сегодня доброе сообщение?','Кто заставил тебя улыбнуться?'],
'Преподавание':['Удалось ли сегодня помочь кому-то понять трудное?','Какая маленькая победа ученика тебя порадовала?','Был ли момент, когда тебя услышали?'],
'Дом и уют':['Когда дома было особенно уютно?','Какой маленький бытовой момент доставил удовольствие?','Что стало немного красивее или удобнее?']};
const GENERAL=['Какой момент сегодня заставил тебя улыбнуться?','Что сегодня было неожиданно приятным?','Что вкусного ты ел(а) или пил(а)?','Какой звук, запах или свет сегодня понравился?','Какая новость сегодня порадовала?','В какой момент было спокойно?','Удалось ли сделать то, что давно хотелось?','Какое маленькое неудобство сегодня обошло тебя стороной?','Кто сегодня был добр к тебе?','Что было приятно увидеть?','О чём сегодня хочется вспомнить через год?','Когда удалось выдохнуть и просто побыть собой?'];
const defaults={name:'',onboarded:false,theme:'jar',worldName:'',design:null,skippedDays:[],reminderTime:'20:30'};
let prefs={...defaults};try{prefs={...defaults,...JSON.parse(localStorage.getItem('good2027_prefs')||'{}')}}catch{}
const legacyNames=['Баночка радостей','Сад хорошего','Лесная корзинка','Гора радостей','Стена из конструктора','Дерево мгновений','Ваза с пробками','Кирпичная стена','Город мгновений','Стена с заметками','Корзинка с пряжей','Шкатулка мгновений'];if(legacyNames.includes(prefs.worldName))prefs.worldName='';
delete prefs.interests;delete prefs.form;delete prefs.reminderOn;delete prefs.lastReminder;if(!Array.isArray(prefs.skippedDays))prefs.skippedDays=[];
let _persistWarned=false;const persist=()=>{try{localStorage.setItem('good2027_prefs',JSON.stringify(prefs));_persistWarned=false;return true}catch{if(!_persistWarned){_persistWarned=true;try{toast('Не удалось сохранить настройки на устройстве. Проверь свободное место или режим инкогнито.')}catch{}}return false}};
function askConfirm(message,{title='Подтвердите действие',confirmLabel='Подтвердить',cancelLabel='Отмена',danger=false}={}){
  const dlg=$('confirmDialog');if(!dlg||!dlg.showModal)return Promise.resolve(false);
  $('confirmDialogTitle').textContent=title;$('confirmDialogMessage').textContent=message;
  const ok=$('confirmDialogOk'),cancel=$('confirmDialogCancel'),close=$('confirmDialogClose');
  ok.textContent=confirmLabel;cancel.textContent=cancelLabel;ok.classList.toggle('danger-confirm',danger);
  return new Promise(resolve=>{
    let done=false;const finish=val=>{if(done)return;done=true;ok.onclick=null;cancel.onclick=null;close.onclick=null;dlg.removeEventListener('cancel',onCancel);if(dlg.open)dlg.close();resolve(val)};
    const onCancel=e=>{e.preventDefault();finish(false)};
    ok.onclick=()=>finish(true);cancel.onclick=()=>finish(false);close.onclick=()=>finish(false);dlg.addEventListener('cancel',onCancel);
    dlg.showModal();
  });
}
const retiredForest=prefs.theme==='forest';if(retiredForest){prefs.theme='jar';prefs.design=null;if(String(prefs.worldName||'').trim()==='Мой лес')prefs.worldName='';persist()}
let records=[],selected='',month=0,attachments=[],objectURLs=[],currentMemory=null,recorder=null,stream=null,recChunks=[],recordStart=0,recordTimer,toastTimer,db,dirty=false,ready=false,activePage='home',draftDesign=null,draftTheme='jar',entryKind='memory',composeMode='editor';
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dateObj=s=>new Date(s+'T12:00:00');
const dateLabel=s=>dateObj(s).toLocaleDateString('ru-RU',{day:'numeric',month:'long'});
let today=iso(new Date());const diaryDay=d=>d<'2027-01-01'?'2027-01-01':d>'2027-12-31'?'2027-12-31':d;let DEFAULT_DATE=diaryDay(today);
// An installed app stays in memory for days, so follow the calendar on resume.
function refreshToday(){
  const now=iso(new Date());
  if(!ready||now===today||dirty||recorder?.state==='recording'||document.querySelector('dialog[open]'))return;
  const wasTrial=today<'2027-01-01',onToday=selected===DEFAULT_DATE;
  today=now;DEFAULT_DATE=diaryDay(now);
  if((onToday&&composeMode!=='editor')||onToday||wasTrial)setDate((isTrial()&&currentTrialDate())||DEFAULT_DATE,true);
  else{setDate(selected,true)}
  if(prefs.onboarded)offerTrialCleanup();
}
// Entries tried out before the year began should not take up real January days.
// Never above the gift box: everything behind the box is inert, this window too.
async function offerTrialCleanup(){
  if(prefs.trialHandled||isTrial()||!ready||!prefs.onboarded||document.documentElement.classList.contains('gift-open')||document.querySelector('dialog[open]'))return;
  const newYear=new Date(2027,0,1).getTime(),trial=records.filter(r=>r.updated<newYear);
  if(trial.length){
    const remove=await askConfirm('До Нового года в копилке остались пробные записи: '+trial.length+'. Убрать их и начать год с чистой копилки?',{title:'Год начинается',confirmLabel:'Убрать пробные',cancelLabel:'Оставить'});
    if(remove){
      try{for(const r of trial)await removeRecord(r.date);prefs.skippedDays=[]}catch{toast('Не удалось убрать пробные записи');return}
      records=await loadRecords();setDate(DEFAULT_DATE,true);drawWorld();renderMemories();toast('Копилка готова к новому году');
    }
  }
  prefs.trialHandled=true;persist()
}
// Memories live only on this phone, so suggest a copy about once a month.
async function offerBackup(){
  const month=30*864e5,last=Math.max(prefs.lastBackup||0,prefs.backupAsked||0);
  if(isTrial()||records.length<10||Date.now()-last<month||document.querySelector('dialog[open]'))return;
  prefs.backupAsked=Date.now();persist();
  if(await askConfirm('Записи хранятся только на этом телефоне. Сохрани файл с копией в надёжное место, чтобы не потерять их.',{title:'Сделать резервную копию?',confirmLabel:'Сохранить копию',cancelLabel:'Позже'}))exportBackup()
}
function toast(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),3500)}
function openDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open('sobirat-horoshee-2027',1);req.onupgradeneeded=()=>req.result.createObjectStore('memories',{keyPath:'date'});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
function loadRecords(){return new Promise((res,rej)=>{let q=db.transaction('memories').objectStore('memories').getAll();q.onsuccess=()=>res(q.result.map(r=>({...r,kind:'memory'})).sort((a,b)=>b.date.localeCompare(a.date)));q.onerror=()=>rej(q.error)})}
function writeRecord(rec){return new Promise((res,rej)=>{const t=db.transaction('memories','readwrite');t.objectStore('memories').put(rec);t.oncomplete=res;t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})}
function removeRecord(date){return new Promise((res,rej)=>{const t=db.transaction('memories','readwrite');t.objectStore('memories').delete(date);t.oncomplete=res;t.onerror=()=>rej(t.error)})}
function findRec(s){return records.find(r=>r.date===s)}
const blobUrls=new WeakMap();function url(blob){if(blobUrls.has(blob))return blobUrls.get(blob);const u=URL.createObjectURL(blob);blobUrls.set(blob,u);return u}
function memoryLabel(rec){return rec.text.trim()|| (rec.files.some(f=>f.kind==='photo')?'Фотография':rec.files.some(f=>f.kind==='video')?'Видеовоспоминание':'Голосовое воспоминание')}
function noun(n){return n%100>=11&&n%100<=14?'моментов':n%10===1?'момент':n%10>=2&&n%10<=4?'момента':'моментов'}
function theme(){return THEMES.find(x=>x.id===prefs.theme)||THEMES[0]}
function seeded(seed){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}}
function line(ctx,x1,y1,x2,y2,color,width=1){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function ellipse(ctx,x,y,rx,ry,fill,stroke,width=1,angle=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function round(ctx,x,y,w,h,r,fill,stroke,width=1){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke()}}
function gradient(ctx,x,y,w,h,a,b){const g=ctx.createLinearGradient(x,y,w,h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
function star(ctx,x,y,r,color,arms=4){ctx.beginPath();for(let i=0;i<arms*2;i++){let a=-Math.PI/2+i*Math.PI/arms,rr=i%2?r*.25:r;ctx.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}ctx.closePath();ctx.fillStyle=color;ctx.fill()}
const baseColors=['#e8b797','#cbdcb2','#e7cb86','#b3c9d6','#d9b9d2','#eee0a6','#cbaaa0','#b9d4c5'];
function leaf(ctx,x,y,rot,len,col){ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(-len*.32,-len*.35,-len*.20,-len*.82,0,-len);ctx.bezierCurveTo(len*.24,-len*.7,len*.29,-len*.3,0,0);ctx.fillStyle=col;ctx.fill();line(ctx,0,0,0,-len*.8,'#ffffff35',1);ctx.restore()}
function branch(ctx,x,y,dx,dy,col,side=1){ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+dx*.4,y+dy*.6,x+dx,y+dy);ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();for(let t=.22;t<1;t+=.17){let px=x+dx*t,py=y+dy*t;leaf(ctx,px,py,-.75*side,48*(1-t)+15,col);leaf(ctx,px,py,.84*side,43*(1-t)+15,col)}}
function jarPath(ctx){ctx.beginPath();ctx.moveTo(355,112);ctx.lineTo(545,112);ctx.lineTo(545,154);ctx.bezierCurveTo(545,177,586,185,594,222);ctx.lineTo(608,421);ctx.quadraticCurveTo(611,459,577,466);ctx.quadraticCurveTo(450,490,323,466);ctx.quadraticCurveTo(289,459,292,421);ctx.lineTo(306,222);ctx.bezierCurveTo(314,185,355,177,355,154);ctx.closePath()}
const BASE_PALETTES={hourglass:['#0b1733','#2a3352','#e2b35c'],jarbow:['#f2dfd3','#f9e7d8','#c5857c'],jar:['#e5eadb','#f8e8ce','#e8b797'],sea:['#d1ece8','#87c7c9','#93d3ca'],garden:['#f1edce','#dbe8cb','#e5b4a7'],stars:['#172d3c','#4b5b76','#ffe8b2'],basket:['#f1ead5','#dadbc4','#b58e66'],mountain:['#e5ede5','#e8d7bd','#b4a7a0'],blocks:['#e4ebec','#f3dfc8','#e2af71'],tree:['#eef2d7','#d4e2bf','#82a274'],forest:['#cbd8a8','#819849','#ccb15a'],greenhouse:['#e1ead9','#f6e6c9','#d5a1a4'],corks:['#f1e9d3','#d7dbca','#c39c68'],bricks:['#f3e5d3','#e2c4ae','#bf765f'],city:['#d4e4e7','#f2d9bd','#c7947e'],stickers:['#f1e4cf','#e9dcca','#e2bd75'],yarn:['#f4e9da','#dbdfcf','#bd92bb'],chest:['#eadfd1','#dbc8b3','#c39e7e']};
Object.assign(BASE_PALETTES,{bucket:['#e6ded0','#aa9781','#e2b670'],crate:['#e9cda1','#b4824c','#e99628'],puzzle:['#c3d4d1','#e5e0c6','#7cadaa'],garage:['#8da9ba','#b3bec6','#5685a2'],books:['#b2c8af','#ead5af','#748b85'],stamps:['#cfc2a4','#e9d8bd','#bf876b'],trail:['#b8c9ab','#dbe2c1','#bc8e70'],postcards:['#e5cfaa','#f5e5c9','#b99775'],calendarstack:['#d5dfd0','#e9e9d8','#a58265'],beads:['#e2dcd0','#f5eee2','#81a9a4'],custom:['#e6e5d7','#eee1cd','#c4a76c']});for(const id of EXTRA_IDS)ART_PALETTES[id]=BASE_PALETTES[id];
const VALID_HEX=/^#[0-9a-f]{6}$/i;
function safeHex(v,f){return VALID_HEX.test(v||'')?v:f}
function mixHex(a,b,t){const av=parseInt(a.slice(1),16),bv=parseInt(b.slice(1),16);return '#'+[16,8,0].map(shift=>Math.round(((av>>shift)&255)*(1-t)+((bv>>shift)&255)*t).toString(16).padStart(2,'0')).join('')}
const bgCache=new Map();
function getBg(data){if(!data)return null;if(!bgCache.has(data)){const img=new Image();img.onload=()=>{drawWorld();if($('worldDialog').open)renderDesignPreview();};img.onerror=()=>{bgCache.delete(data)};img.src=data;bgCache.set(data,img)}const img=bgCache.get(data);return img?.complete&&img.naturalWidth?img:null}
function specialIndices(list=records){return new Set([...list].sort((a,b)=>a.date.localeCompare(b.date)).flatMap((r,i)=>r.special?[i]:[]))}
function difficultIndices(list=records){return new Set([...list].sort((a,b)=>a.date.localeCompare(b.date)).flatMap((r,i)=>r.kind==='hope'||r.kind==='difficult'?[i]:[]))}
function memoryDays(list=records){return [...list].sort((a,b)=>a.date.localeCompare(b.date)).map(r=>Math.round((Date.parse(r.date)-Date.UTC(2027,0,1))/86400000)+1)}
function drawScene(canvas,id,n,preview=false,design=null,specials=null,days=null,difficults=null){design=cleanWorldDesign(id,design);artDifficult=difficults||new Set();
if(!canvas.dataset.sceneW){canvas.dataset.sceneW=canvas.width;canvas.dataset.sceneH=canvas.height}
const sceneH=['jewels','jarbow','ocean'].includes(id)?Math.round(+canvas.dataset.sceneW*2/3):(id==='mandala'||id==='tulips'||id==='custom')?+canvas.dataset.sceneW:+canvas.dataset.sceneH;
if(canvas.height!==sceneH)canvas.height=sceneH;
canvas.dataset.sceneWorld=id;
if(id==='custom')return renderMyPuzzle(canvas,n,design,specials);
if(id==='books')return libraryPaint(canvas,n,specials);
if(id==='hourglass')return hourglassPaint(canvas,n,specials);
if(RD_WORLD_IDS.has(id))return rdPaint(canvas,id,n,specials);
if(NEW_WORLDS.has(id))return renderNewWorld(canvas,id,n,specials,artDifficult);
if(floraBg[id])return renderFlora(canvas,id,n,preview,design,specials,days);
if(FILL_WORLDS.has(id)){fillWarm();return fillPaint(canvas,id,n,specials)}
if(photoWorldIds.has(id)){const c=canvas.getContext('2d');c.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);c.clearRect(0,0,900,540);if(!preview)for(const src of Object.values(photoWorldSources[id]))realImage(src);return renderPhotoWorldScene(c,id,n,null,specials||new Set())}
if(id==='mandala')return renderMandala(canvas,n,preview,design,specials,days);
const photo=REAL_WORLDS[id];if(photo&&!realImage(photo)){const ctx=canvas.getContext('2d');ctx.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);const g=ctx.createLinearGradient(0,0,900,540);g.addColorStop(0,'#e6e9df');g.addColorStop(1,'#d1ded3');ctx.fillStyle=g;ctx.fillRect(0,0,900,540);ctx.fillStyle='#50695a';ctx.font='400 24px system-ui';ctx.textAlign='center';ctx.fillText('Загрузка изображения…',450,275);return}
if(CRAFT_WORLDS.has(id))return renderCraftWorld(canvas,id,n,preview,design,specials,days);if(id==='sea')return renderMoonSea(canvas,n,preview,design,specials,days);if(id==='forest')return renderForestWorld(canvas,n,preview,design,specials,days);if(id==='city')return renderCityWorld(canvas,n,preview,design,specials,days);if(MONTHLY_WORLDS.has(id))return renderMonthlyWorld(canvas,id,n,preview,design,specials,days);return renderArtScene(canvas,id,n,preview,design,specials,days)}
let animFrame=0;
function animateAddition(){arrivalSparks();if(FILL_WORLDS.has(theme().id))return animateFill();if(theme().id==='custom')return animateMyPuzzle();if(RD_WORLD_IDS.has(theme().id))return animateRdWorld();if(theme().id==='books')return animateLibrary();if(theme().id==='hourglass')return animateHourglass();if(NEW_WORLDS.has(theme().id))return animateNewWorld();if(floraBg[theme().id])return animateFloraArrival();if(theme().id==='ocean')return animateOceanArrival();if(theme().id==='mandala')return animateMandala();if(theme().id==='postcards')return animatePostcardAddition();if(theme().id==='puzzle')return animatePuzzleAddition();if(CRAFT_WORLDS.has(theme().id))return animateCraftWorld();if(theme().id==='sea')return animateMoonSea();if(theme().id==='forest')return animateForestAddition();if(theme().id==='city')return animateCityAddition();if(premiumAnimateAddition())return;if(MONTHLY_WORLDS.has(theme().id))return animateMonthlyAddition();if(matchMedia('(prefers-reduced-motion: reduce)').matches||activePage!=='home')return;cancelAnimationFrame(animFrame);let th=theme(),id=th.id,idx=[...records].sort((a,b)=>a.date.localeCompare(b.date)).findIndex(r=>r.date===selected),canvas=$('scene'),ctx=canvas.getContext('2d'),base=document.createElement('canvas');base.width=900;base.height=540;if(idx<0||idx!==records.length-1)return;drawScene(base,id,idx,false,prefs.design,specialIndices(records.filter(r=>r.date!==selected)),memoryDays(records.filter(r=>r.date!==selected)));artSpecials=specialIndices();artDays=memoryDays();artDesign=cleanWorldDesign(id,prefs.design);let target=artPosition(id,idx,records.length);const col=artCollectColor(id,idx,prefs.design);const t0=performance.now();
function frame(now){const t=Math.min(1,(now-t0)/1250),drop=Math.max(0,(t-.28)/.72),ease=drop*drop*(3-2*drop),light=id==='stars'&&realSceneReady(id,prefs.design),grow=(id==='garden'||id==='tree')&&realSceneReady(id,prefs.design),x=light||grow?target[0]:450+(target[0]-450)*ease,y=light||grow?target[1]:100+(target[1]-100)*ease,scale=light?Math.min(1,t*3)*(1+Math.sin(Math.PI*t)*.9):grow?Math.max(.05,ease):1.6-.6*ease;
ctx.setTransform(canvas.width/900,0,0,canvas.height/540,0,0);ctx.clearRect(0,0,900,540);ctx.drawImage(base,0,0,900,540);ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.shadowColor='#624e3b39';ctx.shadowBlur=12;const w=target[2],h=target[3];ctx.globalAlpha=Math.min(1,t*12);
if(realSceneReady(id,artDesign))drawRealItem(ctx,id,0,0,w,h,col,idx,target[4]*ease,artDesign);
else if(EXTRA_IDS.includes(id)){drawExtraItem(ctx,id,0,0,w,h,col,idx,target[4]*ease,prefs.design)}
else if(id==='jar'||id==='chest'){let roll=Math.min(1,t/.28);artPaper(ctx,0,0,w+25*(1-roll),Math.max(9,h)+36*(1-roll),col,drop*.35,roll<.7)}
else if(id==='blocks'||id==='bricks')artBlock(ctx,0,0,w,h,col,id==='bricks');
else if(id==='tree')artLeaf(ctx,0,5,Math.max(15,w),target[4]*ease,col);
else if(id==='greenhouse'||id==='garden')artFlower(ctx,0,0,Math.max(20,w),col,idx,id==='greenhouse');
else if(id==='corks')artCork(ctx,0,0,w,h,col,drop*.9);
else if(id==='city')artHouse(ctx,0,0,w,col,idx);
else if(id==='stickers')artSticker(ctx,0,0,w,h,col,idx);
else if(id==='yarn')artYarn(ctx,0,0,w*.57,col);
else if(id==='basket')artPine(ctx,0,0,w*.75,h*1.3,'#b69269',.4);
else if(id==='mountain')artStone(ctx,0,0,w,h,col,idx);
else if(id==='sea')artDrop(ctx,0,0,w,'#b8e8d8');
else artStar(ctx,0,0,w,'#fff1cc',true);ctx.restore();if(t<1)animFrame=requestAnimationFrame(frame);else{animFrame=0;drawWorld()}}
animFrame=requestAnimationFrame(frame)}
function drawWorld(){stopSnowIdle();stopFireflyIdle();floraStopIdle();oceanStopIdle();premiumStopIdle();$('scene').style.cursor=(theme().id==='city'||(['forest','stars','sea','puzzle','jewels','jar','hourglass','jarbow','postcards','mandala','ocean','tree','tulips','garden','books','roseGarden','eveningTown','snowGlobe'].includes(theme().id)||CRAFT_WORLDS.has(theme().id)||NEW_WORLDS.has(theme().id))&&records.length)?'pointer':'default';if(animFrame){cancelAnimationFrame(animFrame);animFrame=0}const th=theme();document.body.dataset.world=th.id;const cap=COLLECTION_CAPACITY[th.id],isCity=th.id==='city',isMonthly=!!cap||isCity,sorted=[...records].sort((a,b)=>a.date.localeCompare(b.date)),hopes=records.filter(r=>r.kind==='hope').length;
const select=$('worldMonth');$('worldTitle').textContent=prefs.worldName?.trim()||th.title;$('monthWorldControls').hidden=!isMonthly;
let shown=records;
if(isMonthly){
  const total=Math.max(1,Math.ceil(records.length/(cap||31)));const options=[];
  if(isCity){if(worldMonthView!=='year'&&(!select.dataset.city||+worldMonthView>=total))worldMonthView='year';options.push(['year','Весь город']);$('monthWorldControls').querySelector('label').textContent='Вид';}
  else {worldMonthView=String(Math.min(total-1,Math.max(0,+worldMonthView||0)));$('monthWorldControls').querySelector('label').textContent='Коллекция';}
  const name=isCity?'Квартал':COLLECTION_NAMES[th.id];for(let i=0;i<total;i++)options.push([String(i),name+' '+(i+1)+' из '+total]);
  select.replaceChildren(...options.map(([v,t])=>{let o=document.createElement('option');o.value=v;o.textContent=t;return o}));select.value=worldMonthView;select.dataset.city=isCity?'1':'';
  if(worldMonthView!=='year')shown=sorted.slice(+worldMonthView*(cap||31),(+worldMonthView+1)*(cap||31));
}
else select.dataset.city='';
document.querySelector('.scene-badge').hidden=true;$('sceneCount').textContent=momentsLabel(shown.length);$('countText').textContent=records.length?momentsLabel(records.length)+' в копилке':'Пока копилка пуста';$('shakeSnow').hidden=th.id!=='snowGlobe'||!records.length;$('sceneCaption').textContent=WORLD_CAPTIONS[th.id]||WORLD_CAPTIONS.custom;drawScene($('scene'),th.id,records.length,false,prefs.design,specialIndices(),memoryDays(),difficultIndices());premiumStartIdle();oceanStartIdle();floraStartIdle();startFireflyIdle();startSnowIdle()}
function renderDesignPreview(){if(!draftDesign)return;const name=$('worldName').value.trim()||THEMES.find(t=>t.id===draftTheme).title;$('designPreviewTitle').textContent=name;$('designSample').textContent=draftTheme==='custom'?'Такой картинка соберётся к концу года':'Так будет к концу года: 365 мгновений';els('.world-choice').forEach(b=>b.classList.toggle('active',b.dataset.theme===draftTheme));drawScene($('designCanvas'),draftTheme,365,true,draftDesign);syncPuzzleControls()}
function worldExampleCount(id){if(GIFT_WORLDS.includes(id)&&id!=='custom')return 365;return COLLECTION_CAPACITY[id]||({jar:180,jarbow:180,sea:250,stars:170,forest:210,tree:365,tulips:365,garden:180,ocean:180,aquarium:180,jewels:180,trail:220,beads:180,puzzle:210,mountain:180,basket:170,yarn:170,bucket:170,corks:185,bricks:180,blocks:180,city:180,stickers:180,postcards:120,mandala:365,custom:235})[id]||120}
function refreshWorldChoices(){els('.world-choice').forEach(b=>{let t=b.dataset.theme;drawScene(b.querySelector('canvas'),t,worldExampleCount(t),true)})}
function showWorld(){draftTheme=prefs.theme;draftDesign={palette:'natural',a:null,b:null,accent:null,photo:null,sprite:null,object:'star',layout:{x:20,y:20,w:60,h:62},...(prefs.design||{}),photo:prefs.puzzle?.photo||prefs.design?.photo||null,shift:prefs.puzzle?.shift??50};$('worldName').value=prefs.worldName||'';let box=$('worldChoices');box.replaceChildren();for(const t of [...GIFT_WORLDS.map(id=>THEMES.find(x=>x.id===id)),...THEMES.filter(x=>x.id===prefs.theme&&!GIFT_WORLDS.includes(x.id))]){let b=document.createElement('button');b.className='world-choice';b.dataset.theme=t.id;let c=document.createElement('canvas');c.width=360;c.height=216;c.setAttribute('aria-hidden','true');b.append(c);let strong=document.createElement('b');strong.textContent=t.title;b.append(strong);let small=document.createElement('small');small.textContent=t.desc;b.append(small);b.onclick=()=>{if(draftTheme!==t.id){if($('worldName').value.trim()===(THEMES.find(x=>x.id===draftTheme)?.title||''))$('worldName').value='';draftTheme=t.id}renderDesignPreview();revealPuzzleSetup()};box.append(b);drawScene(c,t.id,worldExampleCount(t.id),true)}$('worldDialog').showModal();renderDesignPreview()}
async function setBackground(file){if(!file)return;if(!file.type.startsWith('image/')){toast('Выбери фотографию или изображение');return}if(file.size>30*1024*1024){toast('Выбери фото меньше 30 МБ');return}try{const img=new Image(),src=URL.createObjectURL(file);await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=src});const cv=document.createElement('canvas'),scale=Math.min(1,1000/Math.min(img.naturalWidth,img.naturalHeight),1800/Math.max(img.naturalWidth,img.naturalHeight));cv.width=Math.max(1,Math.round(img.naturalWidth*scale));cv.height=Math.max(1,Math.round(img.naturalHeight*scale));const cx=cv.getContext('2d');cx.fillStyle='#fffdf7';cx.fillRect(0,0,cv.width,cv.height);cx.drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(src);draftDesign.photo=cv.toDataURL('image/jpeg',.82);draftDesign.shift=50;renderDesignPreview();toast('Готово! Осталось сохранить копилку')}catch{toast('Не удалось открыть это изображение')}}
function applyDesign(){if(!draftDesign)return;const custom=draftTheme==='custom';if(custom&&!draftDesign.photo){toast('Сначала выбери свою картинку');revealPuzzleSetup();return}const old={puzzle:prefs.puzzle,theme:prefs.theme,worldName:prefs.worldName,design:prefs.design};prefs.theme=draftTheme;prefs.worldName=$('worldName').value.trim();prefs.design=custom?null:cleanWorldDesign(draftTheme,{...draftDesign});if(custom)prefs.puzzle={photo:draftDesign.photo,shift:draftDesign.shift??50};worldMonthView=draftTheme==='city'?'year':String(Math.max(0,Math.ceil(records.length/(COLLECTION_CAPACITY[draftTheme]||365))-1));try{localStorage.setItem('good2027_prefs',JSON.stringify(prefs))}catch{Object.assign(prefs,old);toast('Не удалось сохранить оформление. Попробуй фото меньшего размера.');return}$('worldDialog').close();drawWorld();if(onboardingPending){onboardingPending=false;finishOnboarding()}else toast('Копилка сохранена')}
function currentTrialDate(){
  for(let i=0;i<365;i++){
    const d=iso(new Date(2027,0,i+1));
    if(!findRec(d)&&!isSkipped(d))return d;
  }
  return null;
}
function isTrial(){return iso(new Date())<'2027-01-01'}
function nextEntryDate(){
  if(isTrial()){
    const d=currentTrialDate();
    if(d&&d!==selected){setDate(d);return}
  }
  showPage('calendar');
}
function updateDateControls(){
  const now=iso(new Date());
  $('testNote').hidden=!isTrial();
  $('todayBtn').hidden=now<'2027-01-01'||now>'2027-12-31'||selected===now;
  $('anotherDay').textContent=isTrial()&&currentTrialDate()?'Добавить пробную запись':'Выбрать другой день';
  $('skipAnotherDay').textContent=$('anotherDay').textContent;
}
function setComposeMode(mode,afterSave=false){
  composeMode=mode;stopPromptClock();
  const panels={editor:'composeFields',saved:'savedPanel',skipped:'skippedBanner'};
  for(const [key,id] of Object.entries(panels)) $(id).hidden=key!==mode;
  $('composeQuestion').textContent=mode==='saved'?(afterSave?'Мгновение в копилке ✨':'Запись сохранена'):mode==='skipped'?'До встречи завтра.':'Чем запомнился сегодняшний день?';
  $('composeStatus').hidden=true;
  $('savedReflectionWrap').hidden=true;
  updateDateControls();
  if(mode==='editor'){
    updateEntryForm();setPrompt(true);
  }else if(mode==='saved'){
    const rec=findRec(selected);
    if(rec){
      const kind=rec.special?'★ Особенный день':'';
      $('savedKind').hidden=!kind;$('savedKind').textContent=kind;
      const summary=memoryLabel(rec);$('savedText').textContent=summary.length>200?summary.slice(0,200)+'…':summary;
      $('viewSaved').hidden=summary.length<=200&&!rec.files.length;
      if(afterSave)renderSavedReflection();
    }
  }
}
function beginEntry(){
  setComposeMode('editor');$('note').focus({preventScroll:true});
}
function changePrompt(){if(composeMode==='editor')advancePrompt(true)}
function updateEntryForm(){
 const rec=findRec(selected);
 if(composeMode==='editor')$('composeQuestion').textContent=rec?'Изменить запись':selected===iso(new Date())||isTrial()?'Чем запомнился сегодняшний день?':'Чем запомнился этот день?';
 $('note').placeholder='Напиши своё мгновение здесь…';
 $('saveNote').textContent=rec?'Сохранить изменения':'Добавить в копилку';
 $('skipMain').hidden=!!rec;
 $('cancelEdit').hidden=!rec;
 $('deleteNote').hidden=!rec;
}
function isSkipped(s){return prefs.skippedDays.includes(s)&&!findRec(s)}
function clearSkipped(s){prefs.skippedDays=prefs.skippedDays.filter(d=>d!==s);persist()}
async function skipCurrentDay(){
  if(recorder?.state==='recording'){toast('Сначала заверши запись голоса.');return}
  if(findRec(selected)){toast('Воспоминание уже сохранено.');return}
  if(dirty&&!(await askConfirm('Несохранённые изменения будут убраны.',{title:'Оставить день без записи?',confirmLabel:'Да, пропустить'})))return;
  if(!prefs.skippedDays.includes(selected)){prefs.skippedDays.push(selected);persist()}
  setDate(selected,true)
}
async function backFromCompose(){
  if(recorder?.state==='recording'){toast('Сначала заверши запись голоса.');return}
  if(dirty&&!(await askConfirm('Несохранённые изменения будут потеряны.',{title:'Вернуться без сохранения?',confirmLabel:'Вернуться'})))return;
  setDate(selected,true)
}
async function setDate(s,force=false,afterSave=false){
  if(!/^2027-\d{2}-\d{2}$/.test(s)||s<'2027-01-01'||s>'2027-12-31'||iso(dateObj(s))!==s)return;
  if(!force&&dirty&&!(await askConfirm('Текущие несохранённые изменения будут потеряны.',{title:'Перейти на другой день?',confirmLabel:'Перейти'}))){$('entryDate').value=selected;return}
  if(recorder?.state==='recording'){toast('Сначала заверши запись голоса.');return}
  selected=s;promptCurrent=null;month=dateObj(s).getMonth();$('entryDate').value=s;$('dateDay').textContent=s.slice(-2);$('dateTitle').textContent=(s===iso(new Date())?'Сегодня, ':'')+dateLabel(s);$('dateSubtitle').textContent=dateObj(s).toLocaleDateString('ru-RU',{weekday:'long'})+', 2027';
  const rec=findRec(s);$('note').value=rec?.text||'';$('specialDay').checked=!!rec?.special;attachments=rec?.files?[...rec.files]:[];dirty=false;$('deleteNote').hidden=!rec;entryKind='memory';updateEntryForm();
  setComposeMode(rec?'saved':isSkipped(s)?'skipped':'editor',afterSave);renderAttachments();renderCalendar();renderReflections();
  if(COLLECTION_CAPACITY[theme().id]){worldMonthView=String(collectionIndex(theme().id,s));drawWorld()}
}
function renderAttachments(){let box=$('attachments');box.replaceChildren();attachments.forEach((f,i)=>{const wrap=document.createElement('div');wrap.className='attachment';const m=document.createElement(f.kind==='photo'?'img':f.kind==='video'?'video':'audio');m.src=url(f.blob);if(f.kind==='audio'||f.kind==='video'){m.controls=true;if(f.kind==='video'){m.playsInline=true;m.preload='metadata'}}else m.alt='Прикреплённое фото';const x=document.createElement('button');x.textContent='×';x.setAttribute('aria-label','Удалить вложение');x.onclick=()=>{attachments.splice(i,1);dirty=true;renderAttachments()};wrap.append(m,x);box.append(wrap)})}
// Phone photos are 3-10 MB each. A 2048px copy keeps a year of them within the
// browser's storage and makes the backup file small enough to restore.
async function compactPhoto(f){
  if(f.type==='image/gif'||f.size<400*1024)return f;
  const src=URL.createObjectURL(f);
  try{
    const im=new Image();await new Promise((ok,no)=>{im.onload=ok;im.onerror=no;im.src=src});
    const k=Math.min(1,2048/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
    return b&&b.size<f.size?b:f
  }catch{return f}finally{URL.revokeObjectURL(src)}
}
let filesPending=Promise.resolve();
function addFiles(input,kind){const files=[...input.files],target=attachments;input.value='';filesPending=filesPending.then(()=>attachFiles(files,kind,target));return filesPending}
async function attachFiles(files,kind,target){for(const f of files){if(!f.type.startsWith(kind==='photo'?'image/':kind==='video'?'video/':'audio/')){toast('Выбери подходящий формат файла');continue}if(f.size>50*1024*1024){toast('Максимальный размер одного файла — 50 МБ');continue}const blob=kind==='photo'?await compactPhoto(f):f;target.push({kind,blob,name:blob===f?f.name:f.name.replace(/\.[^.]*$/,'')+'.jpg'});if(target===attachments)dirty=true}if(target===attachments)renderAttachments()}
function cardFor(rec){const b=document.createElement('button');b.className='memory'+(rec.special?' special':'');const mini=document.createElement('span');b.dataset.season=seasonOf(rec.date);mini.className='memory-mark'+(rec.special?'':' season-mark');mini.textContent=rec.special?'★':'';const date=document.createElement('small');date.textContent=dateLabel(rec.date)+(rec.special?' · Особенный день':'');const title=document.createElement('strong');title.textContent=memoryLabel(rec);b.append(mini,date,title);const photo=rec.files.find(f=>f.kind==='photo');if(photo){const img=document.createElement('img');img.alt='Фото воспоминания';img.src=url(photo.blob);b.append(img)}if(rec.files.some(f=>f.kind==='audio')){const au=document.createElement('small');au.textContent='♫ Голосовое воспоминание';b.append(au)}if(rec.files.some(f=>f.kind==='video')){const v=document.createElement('small');v.textContent='▶ Видеовоспоминание';b.append(v)}b.onclick=()=>openMemory(rec);return b}
function renderList(id,list,emptyText){const box=$(id);box.replaceChildren();if(!list.length){const e=document.createElement('div');e.className='empty';const s=document.createElement('strong');s.textContent='Пока нет записей';const p=document.createElement('span');p.textContent=emptyText; e.append(s,p);box.append(e)}else list.forEach(r=>box.append(cardFor(r)))}
// The calendar and the list below it always show the same month.
function showMonth(m){month=m;$('monthFilter').value=String(m+1).padStart(2,'0');renderMemories()}
function renderMemories(){renderCalendar();renderReflections();renderSummary();const s=$('search').value.toLowerCase().trim(),m=$('monthFilter').value;const filtered=records.filter(r=>(!m||r.date.slice(5,7)===m)&&(!s||memoryLabel(r).toLowerCase().includes(s)));renderList('allMemories',filtered,records.length?'Ничего не найдено. Попробуй другие условия.':'Добавь первую запись — и здесь появится твоя история.')}
function renderCalendar(){const m=month; $('monthTitle').textContent=MONTHS[m]+' 2027';$('prevMonth').disabled=m===0;$('nextMonth').disabled=m===11;$('calendar').dataset.season=seasonOf(iso(new Date(2027,m,1)));let g=$('calendarGrid');g.replaceChildren();const start=(new Date(2027,m,1).getDay()+6)%7;const count=new Date(2027,m+1,0).getDate();for(let k=0;k<start;k++)g.append(document.createElement('div'));for(let d=1;d<=count;d++){let s=iso(new Date(2027,m,d)),r=findRec(s),b=document.createElement('button');b.className='cal-day'+(r?' filled':'')+(r?.special?' special':'')+(s===selected?' selected':'');b.textContent=d;b.setAttribute('aria-label',dateLabel(s)+(r?.special?', особенный день':'')+(r?', есть воспоминание':''));b.onclick=()=>{if(r){openMemory(r);return}const old=selected;setDate(s);if(selected===s||old===s){showPage('home');showEntryForm()}};g.append(b)}}
function openMemory(rec){currentMemory=rec;$('memoryDate').textContent=dateLabel(rec.date)+' 2027';let box=$('memoryContent');box.replaceChildren();if(theme().id==='postcards')appendPostcardMemory(box,rec);if(rec.special){const e=document.createElement('span');e.className='special-label';e.textContent='★ Особенный день';box.append(e)}if(rec.text){const p=document.createElement('p');p.textContent=rec.text;box.append(p)}for(const f of rec.files){const el=document.createElement(f.kind==='photo'?'img':f.kind==='video'?'video':'audio');el.src=url(f.blob);if(f.kind==='audio'||f.kind==='video'){el.controls=true;if(f.kind==='video'){el.playsInline=true;el.preload='metadata'}}else el.alt='Фото воспоминания';box.append(el);const mediaShare=document.createElement('button');mediaShare.className='quiet-button media-share';mediaShare.textContent=f.kind==='photo'?'Поделиться фото':f.kind==='video'?'Поделиться видео':'Поделиться аудио';mediaShare.onclick=()=>shareAttachment(f);box.append(mediaShare)}if(!$('memoryDialog').open)$('memoryDialog').showModal()}
async function shareAttachment(f){const ext=f.blob.type.split('/')[1]?.split(';')[0]||'bin';const file=new File([f.blob],f.name&&f.name.includes('.')?f.name:'Мгновение.'+ext,{type:f.blob.type});try{if(navigator.share&&navigator.canShare?.({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}download(f.blob,file.name);toast('Файл скачивается. Теперь им можно поделиться.') }
let deleteTarget=null;
function askDelete(date){
  if(!ready||!findRec(date))return;
  if(selected===date&&recorder?.state==='recording'){toast('Сначала заверши запись голоса.');return}
  deleteTarget=date;
  $('deleteTitle').textContent='Удалить запись за '+dateLabel(date)+'?';
  $('deleteDialog').showModal();
}
async function confirmDeleteEntry(){
  const date=deleteTarget;
  if(!date||!ready||!findRec(date))return;
  $('confirmDelete').disabled=true;
  try{
    await removeRecord(date);
    clearSkipped(date);
    records=await loadRecords();
    $('deleteDialog').close();deleteTarget=null;
    if($('memoryDialog').open&&currentMemory?.date===date){$('memoryDialog').close();currentMemory=null}
    if(selected===date)setDate(date,true);
    else{renderCalendar();updateDateControls()}
    drawWorld();renderMemories();
    toast('Запись удалена');
  }catch{toast('Не удалось удалить запись')}
  finally{$('confirmDelete').disabled=false}
}
function randomMemory(){if(!records.length){toast('Сначала положи в копилку хотя бы одно мгновение.');return}openMemory(records[Math.floor(Math.random()*records.length)])}
function showPage(page){stopSnowIdle();stopFireflyIdle();stopPromptClock();floraStopIdle();oceanStopIdle();premiumStopIdle();activePage=page;els('.page').forEach(p=>p.hidden=p.id!==page);els('[data-page]').forEach(b=>b.classList.toggle('active',b.dataset.page===page));if(page==='memories')showMonth(month);if(page==='settings')renderSettings();if(page==='plans'){renderPlans();renderReflections()}if(page==='home'){drawWorld();if(composeMode==='editor')setPrompt();renderReflections();}window.scrollTo({top:0,behavior:'instant'})}
function renderSettings(){$('nameInput').value=prefs.name;$('reminderTime').value=validReminderTime(prefs.reminderTime);$('backupStatus').textContent=prefs.lastBackup?'Последняя копия: '+new Date(prefs.lastBackup).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}):'Копии пока нет.'}
function updateName(){$('profileLabel').textContent='Настройки'}
async function saveNote(){if(!ready){toast('Хранилище недоступно. Попробуй перезагрузить страницу.');return}if(recorder?.state==='recording'){toast('Сначала заверши запись голоса.');return}$('saveNote').disabled=true;await filesPending;$('saveNote').disabled=false;let text=$('note').value;if(!text.trim()&&!attachments.length){toast('Добавь хотя бы одно слово, фото или голос.');return}const isNew=!findRec(selected);const rec={date:selected,text,kind:entryKind,special:$('specialDay').checked,files:[...attachments],updated:Date.now()};$('saveNote').disabled=true;try{await writeRecord(rec);clearSkipped(selected);records=await loadRecords();dirty=false;setDate(selected,true,true);drawWorld();renderMemories();if(isNew)showArrival();}catch(e){toast('Не получилось сохранить. Проверь свободное место на устройстве.')}finally{$('saveNote').disabled=false}}
async function recordVoice(){if(recorder?.state==='recording'){recorder.stop();return}if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('Запись с микрофона недоступна. Можно прикрепить готовое аудио.');return}try{stream=await navigator.mediaDevices.getUserMedia({audio:true});recChunks=[];recorder=new MediaRecorder(stream);recorder.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data)};recorder.onstop=()=>{let blob=new Blob(recChunks,{type:recorder.mimeType||'audio/webm'});if(blob.size){attachments.push({kind:'audio',blob,name:'Голосовая запись'});dirty=true;renderAttachments()}stream.getTracks().forEach(t=>t.stop());clearInterval(recordTimer);$('recordBtn').classList.remove('recording');$('recordBtn').innerHTML='<span>♫</span> Аудио';toast('Голос добавлен. Не забудь сохранить запись.')};recorder.start();recordStart=Date.now();$('recordBtn').classList.add('recording');$('recordBtn').textContent='■ 00:00';recordTimer=setInterval(()=>{let n=Math.floor((Date.now()-recordStart)/1000);$('recordBtn').textContent='■ '+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');if(n>=1800&&recorder.state==='recording')recorder.stop()},1000);toast('Запись началась. Нажми ещё раз, чтобы завершить.')}catch(e){stream?.getTracks().forEach(t=>t.stop());toast('Нет доступа к микрофону. Разреши его в браузере или прикрепи аудио.')}}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)}
// Home-screen apps on iPhone cannot download files, but can hand them to "Save to Files".
async function saveFile(blob,name){
  const f=new File([blob],name,{type:blob.type});
  if(isIOS()&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}}
  download(blob,name);return true
}
function saveReminderPrefs(){prefs.reminderTime=validReminderTime($('reminderTime').value);persist()}
function createCalendar(){saveReminderPrefs();showReminderOptions(prefs.reminderTime)}
function readDataUrl(blob){return new Promise((r,j)=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.onerror=j;fr.readAsDataURL(blob)})}
async function exportBackup(){try{let data={version:1,prefs,records:await Promise.all(records.map(async r=>({...r,files:await Promise.all(r.files.map(async f=>({kind:f.kind,name:f.name,data:await readDataUrl(f.blob)})))})))};if(!(await saveFile(new Blob([JSON.stringify(data)],{type:'application/json'}),'Мой-2027.json')))return;prefs.lastBackup=Date.now();persist();renderSettings();toast('Резервная копия создана')}catch{toast('Не удалось создать резервную копию')}}
function dataBlob(s){const [header,base]=s.split(',');if(!/^data:(image|audio|video)\//.test(header)||!header.endsWith(';base64'))throw Error('format');let raw=atob(base);let bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);return new Blob([bytes],{type:header.slice(5,-7)})}
async function importBackup(f){if(!f)return;try{const data=JSON.parse(await f.text());if(data.version!==1||!Array.isArray(data.records)||data.records.length>365)throw Error('format');const recs=data.records.map(r=>{if(!/^2027-\d{2}-\d{2}$/.test(r.date)||iso(dateObj(r.date))!==r.date||typeof r.text!=='string'||!Array.isArray(r.files))throw Error('format');return{date:r.date,text:r.text,kind:'memory',special:!!r.special,files:r.files.map(f=>{if(!['photo','audio','video'].includes(f.kind))throw Error('format');return{kind:f.kind,name:String(f.name||''),blob:dataBlob(f.data)}}),updated:Number(r.updated)||Date.now()}});if(!(await askConfirm('Записи за одинаковые даты будут заменены данными из копии.',{title:'Объединить с текущей копилкой?',confirmLabel:'Восстановить'})))return;const fresh=!records.length;const t=db.transaction('memories','readwrite');for(const r of recs)t.objectStore('memories').put(r);await new Promise((r,j)=>{t.oncomplete=r;t.onerror=j;t.onabort=j});records=await loadRecords();mergeSummaries(data.prefs);const incoming=Array.isArray(data.prefs?.skippedDays)?data.prefs.skippedDays.filter(d=>typeof d==='string'&&/^2027-\d{2}-\d{2}$/.test(d)&&d>='2027-01-01'&&d<='2027-12-31'):[];prefs.skippedDays=[...new Set([...prefs.skippedDays,...incoming])].filter(d=>!findRec(d));if(!prefs.yearLetter?.text&&typeof data.prefs?.yearLetter?.text==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(data.prefs.yearLetter.written||''))prefs.yearLetter={text:data.prefs.yearLetter.text,written:data.prefs.yearLetter.written};prefs.plans=mergeBackupPlans(prefs.plans,data.prefs?.plans);const old=data.prefs||{};if(!prefs.name&&typeof old.name==='string')prefs.name=old.name.slice(0,35);if(fresh&&THEMES.some(t=>t.id===old.theme)){prefs.theme=old.theme;prefs.worldName=typeof old.worldName==='string'?old.worldName.slice(0,64):'';prefs.design=old.design&&typeof old.design==='object'?cleanWorldDesign(old.theme,old.design):null}persist();updateName();renderSettings();setDate(selected,true);drawWorld();renderMemories();renderPlans();toast('Резервная копия восстановлена')}catch{toast('Не удалось прочитать резервную копию. Проверь файл.')}}
function wire(){wireJournal();wirePlans();$('worldMonth').onchange=()=>{worldMonthView=$('worldMonth').value;drawWorld()};wireGrowthAndShare();wirePersonalization();wireMyPuzzle();wireSummaries();$('specialDay').onchange=()=>{dirty=true};$('worldName').oninput=renderDesignPreview;$('applyDesign').onclick=applyDesign;$('skipMain').onclick=skipCurrentDay;$('undoSkip').onclick=()=>{clearSkipped(selected);setDate(selected,true);beginEntry()};$('viewSaved').onclick=()=>{const r=findRec(selected);if(r)openMemory(r)};$('editSaved').onclick=()=>beginEntry();$('anotherDay').onclick=$('skipAnotherDay').onclick=nextEntryDate;$('todayBtn').onclick=()=>setDate(iso(new Date()));els('[data-compose-back]').forEach(b=>b.onclick=backFromCompose);els('[data-page]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();showPage(b.dataset.page)}));els('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());els('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d){let r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}}));$('settingsWorld').onclick=showWorld;$('random').onclick=randomMemory;$('random2').onclick=randomMemory;$('note').oninput=()=>{dirty=true};$('photoBtn').onclick=()=>$('photoInput').click();$('uploadAudio').onclick=()=>{$('audioDialog').close();$('audioInput').click()};$('recordAction').onclick=()=>{$('audioDialog').close();recordVoice()};$('photoInput').onchange=e=>addFiles(e.target,'photo');$('videoBtn').onclick=()=>$('videoInput').click();$('videoInput').onchange=e=>addFiles(e.target,'video');$('audioInput').onchange=e=>addFiles(e.target,'audio');$('recordBtn').onclick=()=>{if(recorder?.state==='recording')recordVoice();else $('audioDialog').showModal()};$('saveNote').onclick=saveNote;$('deleteNote').onclick=$('deleteSaved').onclick=()=>askDelete(selected);$('deleteMemory').onclick=()=>askDelete(currentMemory?.date);$('confirmDelete').onclick=confirmDeleteEntry;$('pickDate').onclick=()=>{showPage('memories')};$('entryDate').onchange=e=>setDate(e.target.value);$('prevMonth').onclick=()=>{if(month>0)showMonth(month-1)};$('nextMonth').onclick=()=>{if(month<11)showMonth(month+1)};$('editMemory').onclick=()=>{if(!currentMemory)return;const s=currentMemory.date;$('memoryDialog').close();setDate(s);if(selected===s){showPage('home');beginEntry();showEntryForm()}};$('search').oninput=()=>{if($('search').value.trim())$('monthFilter').value='';renderMemories()};$('monthFilter').onchange=()=>{const v=$('monthFilter').value;if(v)showMonth(+v-1);else renderMemories()};MONTHS.forEach((m,i)=>{let o=document.createElement('option');o.value=String(i+1).padStart(2,'0');o.textContent=m;$('monthFilter').append(o)});$('saveSettings').onclick=()=>{prefs.name=$('nameInput').value.trim();persist();updateName();toast('Имя сохранено')};$('reminderTime').onchange=saveReminderPrefs;$('downloadCalendar').onclick=createCalendar;$('exportData').onclick=exportBackup;$('importData').onclick=()=>$('importFile').click();$('importFile').onchange=e=>{importBackup(e.target.files[0]);e.target.value=''};window.addEventListener('beforeunload',e=>{if(dirty||recorder?.state==='recording'){e.preventDefault();e.returnValue=''}})}
async function init(){realImagesLive=true;wire();wireInstall();wireGift();wirePhoneHome();window.appStarted=true;try{sessionStorage.removeItem('good2027_retry')}catch{}const gift=firstGift();for(const ev of ['focus','pageshow'])window.addEventListener(ev,refreshToday);setInterval(refreshToday,30000);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopSnowIdle();else{refreshToday();startSnowIdle()}});$('shakeSnow').addEventListener('click',shakeSnow);$('scene').addEventListener('click',rdWorldClick);$('scene').addEventListener('click',libraryClick);$('scene').addEventListener('click',newWorldClick);$('scene').addEventListener('click',floraClick);$('scene').addEventListener('click',fillClick);$('scene').addEventListener('click',citySceneClick);$('scene').addEventListener('click',forestSceneClick);$('scene').addEventListener('click',moonSeaClick);$('scene').addEventListener('click',craftSceneClick);$('scene').addEventListener('click',collectionSceneClick);$('scene').addEventListener('click',e=>{if(theme().id!=='stars'||!realSceneReady('stars',prefs.design)||!records.length)return;let rect=$('scene').getBoundingClientRect(),k=Math.max(rect.width/900,rect.height/540),x=(e.clientX-rect.left-rect.width/2)/k+450,y=(e.clientY-rect.top-rect.height/2)/k+270;let list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),days=memoryDays(list);let best=-1,dist=22;for(let i=0;i<days.length;i++){let p=realStarPoints[Math.max(0,Math.min(364,days[i]-1))];let d=Math.hypot(p[0]-x,p[1]-y);if(d<dist){best=i;dist=d}}if(best>=0)openMemory(list[best])});$('testNote').hidden=today>='2027-01-01';try{db=await openDB();records=await loadRecords();ready=true}catch{toast('Не удалось открыть локальное хранилище. Записи пока недоступны.')}if(theme().id==='city')worldMonthView='year';setDate((isTrial()&&currentTrialDate())||DEFAULT_DATE,true);drawWorld();renderMemories();renderSettings();updateName();navigator.storage?.persist?.().catch(()=>{});if(!prefs.onboarded)gift.then(()=>offerInstall(openOnboarding));else if(retiredForest)toast('Лес убран из коллекции миров. Все воспоминания сохранены.');if(prefs.onboarded){await gift;if(installLink)await new Promise(offerInstall)}if(iso(new Date())>='2027-12-31'&&prefs.onboarded&&prefs.yearReviewShown!==iso(new Date())){prefs.yearReviewShown=iso(new Date());persist();openYearReview()}else if(prefs.onboarded){await offerTrialCleanup();offerBackup()}}
init();
