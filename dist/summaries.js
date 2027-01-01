"use strict";
/* «Итоги» on the history page: what a month or the whole year was like. The app
   itself sends nothing: the person copies the request, takes it to an AI of their
   choice and keeps the answer here. Summaries live in prefs.summaries by period. */
const SUMMARY_GENITIVE=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const summaryPeriod=()=>$('monthFilter').value||'year';
const summaryName=p=>p==='year'?'2027 года':SUMMARY_GENITIVE[+p-1];
const summaryRecords=p=>records.filter(r=>p==='year'||r.date.slice(5,7)===p).sort((a,b)=>a.date.localeCompare(b.date));
function countWord(n,one,few,many){return n+' '+(n%100>=11&&n%100<=14?many:n%10===1?one:n%10>=2&&n%10<=4?few:many)}
function renderSummary(){
  const p=summaryPeriod(),list=summaryRecords(p),saved=prefs.summaries?.[p]||'',card=$('summaryCard');
  card.hidden=!!$('search').value.trim()||(!list.length&&!saved);if(card.hidden){$('summaryJump').hidden=true;return}
  $('summaryJump').hidden=list.length<7;$('summaryJump').textContent='К итогам '+summaryName(p)+' ↓';
  const special=list.filter(r=>r.special).length,photos=list.reduce((s,r)=>s+r.files.filter(f=>f.kind==='photo').length,0);
  $('summaryTitle').textContent='Итоги '+summaryName(p);
  $('summaryStats').replaceChildren(...[momentsLabel(list.length),special&&countWord(special,'особенный день','особенных дня','особенных дней'),photos&&countWord(photos,'фотография','фотографии','фотографий')].filter(Boolean).map(t=>{const s=document.createElement('span');s.textContent=t;return s}));
  $('summaryText').hidden=!saved;$('summaryText').textContent=saved;
  $('summaryHint').hidden=!!saved;$('summaryHint').textContent='Пусть ИИ коротко расскажет, что было особенного '+(p==='year'?'в этом году':'в этом месяце')+'.';
  $('summaryOpen').textContent=saved?'Изменить итог':'Составить итог с помощью ИИ';
}
function summaryRequest(p){
  const year=p==='year',lines=summaryRecords(p).filter(r=>r.text.trim()).map(r=>dateLabel(r.date)+(r.special?' (особенный день)':'')+': '+r.text.trim().replace(/\s+/g,' ').slice(0,year?500:1500));
  return 'Ниже мои короткие записи о хороших моментах '+summaryName(p)+(year?'':' 2027 года')+'. Напиши по ним тёплый итог на русском языке, '+(year?'8–10':'4–6')+' предложений.\n\nРасскажи, что было особенного, что радовало чаще всего и какие люди, места или занятия повторялись. Обращайся ко мне на «ты» и не угадывай мой пол. Опирайся только на записи: ничего не придумывай, не давай советов и не делай выводов о здоровье или характере. Ответь простым текстом, без заголовков и списков.\n\nМои записи:\n'+lines.join('\n');
}
function openSummary(){
  const p=summaryPeriod(),has=summaryRecords(p).some(r=>r.text.trim());
  $('summaryDialog').dataset.period=p;$('summaryDialogTitle').textContent='Итоги '+summaryName(p);
  $('summaryRequest').value=has?summaryRequest(p):'';$('summaryAI').hidden=!has;$('summaryPreview').open=false;
  $('summaryAnswer').value=prefs.summaries?.[p]||'';$('summaryDialog').showModal();
}
async function copySummaryRequest(){
  try{await navigator.clipboard.writeText($('summaryRequest').value);toast('Скопировано. Теперь вставь это в ИИ')}
  catch{$('summaryPreview').open=true;$('summaryRequest').focus();$('summaryRequest').select();toast('Скопируй выделенный текст')}
}
function saveSummary(){
  const p=$('summaryDialog').dataset.period,text=$('summaryAnswer').value.trim(),before=prefs.summaries,next={...before};
  if(!text&&!before?.[p]){toast('Сначала вставь или напиши итог');$('summaryAnswer').focus();return}
  if(text)next[p]=text;else delete next[p];
  prefs.summaries=next;if(!persist()){prefs.summaries=before;return}
  $('summaryDialog').close();renderSummary();toast(text?'Итог сохранён':'Итог удалён');
}
// A restored backup adds the summaries which this device does not have yet.
function mergeSummaries(from){
  const ok=Object.entries(from?.summaries||{}).filter(([k,v])=>/^(year|0[1-9]|1[0-2])$/.test(k)&&typeof v==='string').map(([k,v])=>[k,v.slice(0,6000)]);
  if(ok.length){prefs.summaries={...Object.fromEntries(ok),...prefs.summaries};persist()}
}
function wireSummaries(){$('summaryJump').onclick=()=>$('summaryCard').scrollIntoView({behavior:'smooth',block:'center'});$('summaryOpen').onclick=openSummary;$('summaryCopy').onclick=copySummaryRequest;$('summarySave').onclick=saveSummary}
