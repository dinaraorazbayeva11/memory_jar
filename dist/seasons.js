/* The diary follows local calendar seasons. Collection scenes and memories
   remain independent of the surrounding interface. */
(function(){
 const seasons={winter:{mark:'❄',color:'#e8eff2'},spring:{mark:'✿',color:'#edf3e8'},summer:{mark:'☼',color:'#f8f2e4'},autumn:{mark:'❦',color:'#f5ece2'}};
 function getSeason(month){return month===11||month<=1?'winter':month<=4?'spring':month<=7?'summer':'autumn'}
 function currentSeason(){return getSeason(new Date().getMonth())}
 function applySeason(){
  const s=currentSeason(),p=seasons[s];document.documentElement.dataset.season=s;
  const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=p.color;
  const icon=document.querySelector('.brand-icon');if(icon){icon.textContent=p.mark;icon.setAttribute('aria-hidden','true')}
 }
 applySeason();document.addEventListener('DOMContentLoaded',applySeason);document.addEventListener('visibilitychange',()=>{if(!document.hidden)applySeason()});window.addEventListener('focus',applySeason);setInterval(applySeason,60000)
})()
