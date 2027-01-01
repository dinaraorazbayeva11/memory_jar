/* Daily prompts, reflections and the year-end letter. Local-only data. */
const JOURNAL_PROMPTS={
 memory:[
 'Какой момент этого дня тебе захочется вспомнить через год?',
 'За что сегодня хочется сказать тихое «спасибо»?',
 'Что сегодня согрело сердце?',
 'Какой аромат сделал этот день особенным: морозный воздух, кофе, любимые духи?',
 'Какая красота сегодня остановила твой взгляд?',
 'Какое прикосновение хочется сохранить: объятие, тепло чашки, мягкий плед?',
 'Какая мелодия или чей голос звучали сегодня особенно нежно?',
 'Какой вкус сегодня подарил маленькую радость?',
 'Что сегодня заставило тебя улыбнуться?',
 'Какую минуту этого дня хотелось бы остановить?',
 'Какой приятный сюрприз приготовил сегодня день?',
 'Где сегодня душе было спокойно?',
 'Что сегодня наполнило тебя силой?',
 'Что сегодня случилось впервые и уже стало твоей историей?',
 'Рядом с кем сегодня было светло?',
 'Какую заботу о себе ты сегодня можешь отметить с теплом?',
 'Какие слова сегодня отозвались внутри?',
 'Какой своей победой, даже самой маленькой, ты гордишься сегодня?',
 'Что новое открылось тебе сегодня в мире или в себе?',
 'Какое доброе слово прозвучало сегодня: тебе или от тебя?',
 'Какое дело сегодня удалось красиво завершить?',
 'Каким было небо сегодня и о чём под ним мечталось?',
 'Какой шаг к мечте случился сегодня?',
 'Чей поступок сегодня напомнил, что мир полон добра?',
 'Если бы этот день был фотографией, что было бы в кадре?',
 'Какая мелочь сегодня оказалась маленьким чудом?',
 'Чему сегодня можно порадоваться, как в детстве?',
 'Что хорошего ты хочешь взять из этого дня в завтра?',
 'Какой разговор хочется сберечь в памяти?',
 'Какое чувство этого дня хочется унести с собой?'
 ]};
const promptStorage='good2027_prompt_decks_v3';
let promptDecks={};try{promptDecks=JSON.parse(localStorage.getItem(promptStorage)||'{}')||{}}catch{}
let promptTimer=0,promptFade=0,promptKind=null,promptCurrent=null,promptDay=null;
function shuffled(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
// The opening question is fixed; the others form a shuffled, persistent deck.
function nextDeckPrompt(kind){
 const pool=JOURNAL_PROMPTS[kind],s=promptDecks[kind]||(promptDecks[kind]={remaining:[],last:null});
 if(!Array.isArray(s.remaining)||s.remaining.some(i=>!Number.isInteger(i)||i<0||i>=pool.length))s.remaining=[];
 s.remaining=[...new Set(s.remaining.filter(i=>i!==0))];
 if(!s.remaining.length){
   s.remaining=shuffled(pool.map((_,i)=>i).slice(1));
   if(s.remaining[0]===s.last&&s.remaining.length>1)[s.remaining[0],s.remaining[1]]=[s.remaining[1],s.remaining[0]];
 }
 const ix=s.remaining.shift();s.last=ix;
 try{localStorage.setItem(promptStorage,JSON.stringify(promptDecks))}catch{}
 return pool[ix]
}
function stopPromptClock(){clearTimeout(promptTimer);clearTimeout(promptFade);promptTimer=promptFade=0;$('activePrompt').classList.remove('fading')}
function canAutoPrompt(){return composeMode==='editor'&&activePage==='home'&&!document.hidden&&!document.querySelector('dialog[open]')&&$('note').value.length===0}
function schedulePrompt(){clearTimeout(promptTimer);if(canAutoPrompt())promptTimer=setTimeout(()=>advancePrompt(),7000)}
function setPrompt(reset=false){stopPromptClock();const day=iso(new Date());if(reset||promptKind!==entryKind||promptDay!==day||!promptCurrent){promptKind=entryKind;promptDay=day;promptCurrent=JOURNAL_PROMPTS[entryKind][0]}$('activePrompt').hidden=false;$('promptText').textContent=promptCurrent;schedulePrompt()}
function advancePrompt(manual=false){if(composeMode!=='editor'||(!manual&&!canAutoPrompt()))return;stopPromptClock();const card=$('activePrompt');card.classList.add('fading');const swap=()=>{if(composeMode!=='editor'||(!manual&&!canAutoPrompt())){card.classList.remove('fading');return}promptCurrent=nextDeckPrompt(entryKind);promptKind=entryKind;promptDay=iso(new Date());$('promptText').textContent=promptCurrent;card.classList.remove('fading');schedulePrompt()};if(matchMedia('(prefers-reduced-motion: reduce)').matches)swap();else promptFade=setTimeout(swap,280)}
function momentsLabel(n){return n+' '+(n%100>=11&&n%100<=14?'мгновений':n%10===1?'мгновение':n%10>=2&&n%10<=4?'мгновения':'мгновений')}
function picked(list,count=3,seed=''){let a=[...list];let rand=seeded([...seed].reduce((s,c)=>(Math.imul(s,31)+c.charCodeAt(0))>>>0,197));for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a.slice(0,count)}
function memorySnippet(rec){const b=document.createElement('button');b.type='button';b.className='reflection-memory';const d=document.createElement('small');d.textContent=dateLabel(rec.date);const p=document.createElement('span');const txt=memoryLabel(rec);p.textContent=txt.length>180?txt.slice(0,180)+'…':txt;b.append(d,p);const photo=rec.files.find(f=>f.kind==='photo');if(photo){const im=document.createElement('img');im.src=url(photo.blob);im.alt='Фото воспоминания';b.append(im)}b.onclick=()=>openMemory(rec);return b}
function renderSavedReflection(){let box=$('savedReflection');box.replaceChildren();const past=records.filter(r=>r.date<selected);if(!past.length){$('savedReflectionWrap').hidden=true;return}$('savedReflectionWrap').hidden=false;box.append(memorySnippet(picked(past,1,selected+'saved')[0]))}
function monthAgo(s){const d=dateObj(s);const y=d.getFullYear(),m=d.getMonth(),day=d.getDate(),last=new Date(y,m,0).getDate();return iso(new Date(y,m-1,Math.min(day,last)))}
// This month's own number, with a little light for every day that has a memory.
let counterShown=null;
function renderMonthCounter(){
  const now=diaryDay(iso(new Date())),m=dateObj(now).getMonth(),days=new Date(2027,m+1,0).getDate(),saved=new Set(records.filter(r=>dateObj(r.date).getMonth()===m).map(r=>dateObj(r.date).getDate())),n=saved.size,words=momentsLabel(n).split(' ')[1];
  $('counterMonth').textContent=MONTHS[m]+' 2027';$('counterNumber').textContent=n||'';$('counterNumber').hidden=!n;
  $('counterWords').textContent=n?words+' уже в твоей копилке':MONTHS[m]+' ждёт твоё первое мгновение';
  $('counterYear').hidden=records.length<=n;$('counterYear').textContent='Всего за год: '+momentsLabel(records.length);
  $('counterLights').replaceChildren(...Array.from({length:days},(_,i)=>{const s=document.createElement('i');if(saved.has(i+1)){s.className='lit';if(counterShown?.m===m&&!counterShown.saved.has(i+1))s.classList.add('new')}return s}));
  counterShown={m,saved};
}
function renderReflections(){const anchor=selected||DEFAULT_DATE,prev=monthAgo(anchor),rec=findRec(prev);$('monthAgoCard').hidden=!rec;$('monthAgoContent').replaceChildren();if(rec)$('monthAgoContent').append(memorySnippet(rec));
 renderMonthCounter();
 const open=iso(new Date())>='2027-12-31';$('letterNote').hidden=!!prefs.yearLetter?.text;$('letterStatus').hidden=!prefs.yearLetter?.text||open;$('letterStatus').textContent=prefs.yearLetter?.text&&!open?'Письмо запечатано. Откроется 31 декабря 2027 года.':'';
 $('letterAction').textContent=prefs.yearLetter?.text?(open?'Открыть письмо':'Письмо запечатано'):'Написать письмо';$('letterAction').disabled=!!prefs.yearLetter?.text&&!open;$('yearCard').hidden=!open;
 if(open)$('yearCount').textContent=momentsLabel(records.length)+' в копилке';
}
function openLetter(){const open=iso(new Date())>='2027-12-31',has=!!prefs.yearLetter?.text;if(has&&!open)return;$('letterDialogTitle').textContent=has?'Письмо себе':'Письмо себе в конец года';$('letterIntro').textContent=has?'Эти слова ждут тебя с '+dateObj(prefs.yearLetter.written).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})+'.':'Напиши себе тепло, как близкому другу. Можно начать с любого из этих вопросов:';$('letterText').value=has?prefs.yearLetter.text:'';$('letterText').readOnly=has;$('sealLetter').hidden=$('letterWarning').hidden=$('letterIdeas').hidden=has;$('letterDialog').showModal()}
function sealLetter(){const t=$('letterText').value.trim();if(!t){toast('Напиши несколько слов, когда захочется.');return}if(prefs.yearLetter?.text)return;const letter={text:t,written:iso(new Date())};try{localStorage.setItem('good2027_prefs',JSON.stringify({...prefs,yearLetter:letter}));prefs.yearLetter=letter;$('letterDialog').close();renderReflections();toast('Письмо сохранено. До встречи 31 декабря!')}catch{toast('Не удалось сохранить письмо на этом устройстве.')}}
let yearRAF=0;
function openYearReview(){if(iso(new Date())<'2027-12-31')return;const list=[...records].sort((a,b)=>a.date.localeCompare(b.date));$('yearReviewCount').textContent=momentsLabel(list.length)+' — твоя история 2027 года';$('yearReviewSamples').replaceChildren(...picked(list,3,'year2027').map(memorySnippet));$('yearDialog').showModal();playYearReview()}
function playYearReview(){cancelAnimationFrame(yearRAF);const list=[...records].sort((a,b)=>a.date.localeCompare(b.date)),cv=$('yearCanvas'),id=theme().id;const render=n=>{const subset=list.slice(0,n);drawScene(cv,id,n,false,prefs.design,specialIndices(subset),memoryDays(subset),difficultIndices(subset))};if(matchMedia('(prefers-reduced-motion: reduce)').matches||!list.length){render(list.length);return}let start=performance.now(),last=-1;function step(now){if(!$('yearDialog').open)return;const t=Math.min(1,(now-start)/4800),n=Math.floor(list.length*(1-Math.pow(1-t,1.2)));if(n!==last){render(n);last=n}if(t<1)yearRAF=requestAnimationFrame(step);else render(list.length)}yearRAF=requestAnimationFrame(step)}
function renderGemCollection(){const b=$('gemList');b.replaceChildren();for(const r of [...records].sort((a,b)=>a.date.localeCompare(b.date))){const item=document.createElement('button');item.className='gem-entry';item.setAttribute('aria-label',dateLabel(r.date));const im=document.createElement('img');im.src='photos/emerald.png';im.alt='';const d=document.createElement('small');d.textContent=dateLabel(r.date);item.append(im,d);item.onclick=()=>{$('gemDialog').close();openMemory(r)};b.append(item)}$('gemDialogTitle').textContent=momentsLabel(records.length)+' в шкатулке';$('gemDialog').showModal()}
function wireJournal(){$('gemCollection').onclick=renderGemCollection;$('nextPrompt').onclick=()=>advancePrompt(true);$('note').addEventListener('input',()=>{stopPromptClock();schedulePrompt()});document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPromptClock();else if(composeMode==='editor')setPrompt()});document.querySelectorAll('dialog').forEach(d=>d.addEventListener('close',()=>schedulePrompt()));$('letterAction').onclick=openLetter;$('sealLetter').onclick=sealLetter;$('yearAction').onclick=openYearReview;$('yearReplay').onclick=playYearReview;$('yearDialog').addEventListener('close',()=>cancelAnimationFrame(yearRAF));$('savedShare').onclick=()=>openShare('day',selected);setInterval(()=>{if(iso(new Date())>='2027-12-31'&&$('yearCard').hidden)renderReflections()},30000)}
