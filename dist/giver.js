"use strict";
/* Who gives the diary. Used by the page, by the short link /g/ and by api/gift.js.
   A Cyrillic name becomes a short word of plain letters, so that messengers do not
   turn the link into a long row of percent signs: Альмира is /g/al6mira. */
(root=>{
  const ONE={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'8',ж:'j',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'c',ч:'4',ш:'w',щ:'5',ъ:'7',ы:'1',ь:'6',э:'3',ю:'2',я:'9',' ':'-','-':'_',
    қ:'qk',ғ:'qg',ң:'qn',ө:'qo',ұ:'qu',ү:'qy',һ:'qh',і:'qi',ә:'qa'};
  const BACK=Object.fromEntries(Object.entries(ONE).map(([a,b])=>[b,a]));
  const clean=s=>String(s||'').replace(/[\u0000-\u001f\u007f<>\/\\]/g,' ').replace(/\s+/g,' ').trim().slice(0,40).trim();
  // Words begin with a capital letter, except "и"; an x before a letter means the opposite.
  const capital=(text,i)=>(i===0||' -'.includes(text[i-1]))&&!(text[i]==='и'&&(text[i+1]===' '||i===text.length-1));
  function write(name){
    name=clean(name);const low=name.toLowerCase();if(low.length!==name.length||[...low].some(c=>!ONE[c]))return'~'+encodeURIComponent(name);
    return[...low].map((c,i)=>((c!==' '&&c!=='-'&&(name[i]!==c)!==capital(low,i))?'x':'')+ONE[c]).join('');
  }
  function read(code){
    code=String(code||'');if(code[0]==='~'){try{return clean(decodeURIComponent(code.slice(1)))}catch{return clean(code.slice(1))}}
    const flips=new Set();let low='';
    for(const [,x,k] of code.matchAll(/(x?)(q[kgnouyhia]|[a-pr-wyz\d_-])/g)){if(!BACK[k])continue;if(x)flips.add(low.length);low+=BACK[k]}
    return clean([...low].map((c,i)=>capital(low,i)!==flips.has(i)?c.toUpperCase():c).join(''));
  }
  const many=name=>/\s(и|and)\s|[,&+]|(^|\s)(коллеги|друзья|подруги|родители|дети|соседи|одноклассники|ученики)(\s|$)/i.test(name);
  const line=name=>name?name+(many(name)?' дарят':' дарит')+' тебе копилку на 2027 год':'Тебе дарят копилку на 2027 год';
  root.Giver={clean,write,read,line};if(typeof module==='object')module.exports=root.Giver;
})(typeof window==='object'?window:{});
