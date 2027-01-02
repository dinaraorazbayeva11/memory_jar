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
  /* "Подарок от Альмиры": the genitive, or null where it cannot be told for certain
     (Айжан may be a man or a woman). Then a wording that needs no declension is used. */
  const set=s=>new Set(s.split(' '));
  const ODD={лев:'льва',павел:'павла',пётр:'петра',петр:'петра',любовь:'любови',отец:'отца',мать:'матери',дочь:'дочери',моя:'моей',твоя:'твоей',наша:'нашей',ваша:'вашей',мой:'моего',твой:'твоего',наш:'нашего',ваш:'вашего',мои:'моих',твои:'твоих',наши:'наших',ваши:'ваших',коллеги:'коллег',друзья:'друзей',подруги:'подруг',родители:'родителей',дети:'детей',соседи:'соседей',одноклассники:'одноклассников',ученики:'учеников',команда:'команды',любимый:'любимого',любимая:'любимой'};
  const HE=set('александр алмаз алдияр али алихан амир анвар антон арман арсен арслан артём артем артур асан аскар асхат ахмет аян айдар айдос айбек айбар азамат азат бакыт бауыржан бахыт бахтияр бекзат берик богдан болат борис бейбит вадим валентин виктор виталик владимир владислав влад вячеслав газиз герман глеб гордей давид дамир данил даниил даниэл данияр дархан даулет денис диас динмухамед диаз едиль ерлан ермек ержан ерболат ербол ерназар жандос жанибек жанболат жаслан заур захар ибрагим иван ильдар ильяс илон ислам искандер кайрат канат карим кирилл константин куаныш леонид максат максим марат марк мартин мурат мухтар назар нариман никон нурлан нурсултан нуржан нурбол олег олжас омар оскар радмир рамазан расул ратмир рашид ренат ринат роберт родион роман руслан рустам рустем савелий санжар святослав семён семен серик спартак станислав степан султан талгат тамерлан темирлан тимофей тимур тихон улан умар фёдор федор феликс чингиз шынгыс эдуард эльдар эрик ян яков ярослав егор муж брат сын внук дед друг крёстный игорь лазарь эмиль камиль рамиль шамиль наиль учитель');
  const SHE=set('айгерим назым жибек карлыгаш гульназ гулназ гульнар айнур айнұр гульжан аружан маржан балжан тогжан ботагоз айгуль асель алтынай толганай акмарай нурай кымбат жулдыз меруерт перизат айым камшат улжан лаззат эвелин кристин катрин элизабет маргарет ирэн элен мадлен жаннет');
  const SMALL=/^(семья|команда|коллектив|коллеги|друзья|подруг|родители|дети|соседи|одноклассники|ученики|любим|мо[йяи]$|тво[йяи]$|наш|ваш|мам|пап|бабушк|дедушк|сестр|брат|тёт|тет[яе]|дяд|тёщ|свекров|крёстн|муж$|жена$|сын$|дочь|дочк|внук|внучк|друг$|учитель)/i;
  function word(w,last){
    // Foreign names and the form of a company stay as they are: от Dior, от ТОО «Сад».
    if(/^[a-zà-ÿ0-9&.+'’!-]+$/i.test(w)||/^(ТОО|ИП|ООО|АО)$/i.test(w))return w;
    const l=w.toLowerCase(),up=s=>w[0]!==l[0]?s[0].toUpperCase()+s.slice(1):s,end=(n,s)=>w.slice(0,w.length-n)+s;
    if(ODD[l])return up(ODD[l]);if(SHE.has(l))return w;
    if(last){if(/(ов|ев|ёв|ин|ын)а$/.test(l))return end(1,'ой');if(/(ск|цк)ая$/.test(l))return end(2,'ой');if(/(ск|цк)ий$/.test(l))return end(2,'ого');if(/(ов|ев|ёв|ин|ын)$/.test(l))return w+'а';if(/(ых|их|ко|ого)$/.test(l))return w}
    if(/[гкхжшщч]а$/.test(l))return end(1,'и');if(/а$/.test(l))return end(1,'ы');if(/я$/.test(l))return end(1,'и');
    if(HE.has(l))return/[ьй]$/.test(l)?end(1,'я'):w+'а';
    if(/ь$/.test(l)||/[оеиуыэюіәө]$/.test(l))return w;
    if(/(ей|ий)$/.test(l)||/(бай|^николай|^абай)$/.test(l))return end(1,'я');
    if(/.(бек|болат|мурат)$/.test(l))return w+'а';
    return null;
  }
  function from(name){
    name=clean(name);if(SMALL.test(name.split(/[ ,]/)[0]))name=name[0].toLowerCase()+name.slice(1);if(/^((ТОО|ИП|ООО|АО|компания|салон|магазин|кафе)\s)?[«"“].*[»"”]$/i.test(name))return'от '+name.replace(/^компания/i,'компании').replace(/^(салон|магазин)/i,'$1а');
    if(!/^[а-яёқғңөұүһіәa-zà-ÿ0-9&.+'’!, -]+$/i.test(name))return null;
    const out=name.split(/(\s+и\s+|,\s*)/i).map((part,i)=>{
      if(i%2)return part;const w=part.trim().split(' ');
      // "Семья Ивановых": what follows is already in the right form.
      if(/^(семья|команда|коллектив)$/i.test(w[0]))return w.length>1&&/(ых|их)$/i.test(w[w.length-1])||w.length===1?[w[0]==='коллектив'?'коллектива':word(w[0]),...w.slice(1)].join(' '):null;
      const r=w.map((x,j)=>{if(!x.includes('-'))return word(x,j>0);const h=x.split('-').map(y=>y?word(y,j>0):null);return h.includes(null)?null:h.join('-')});return r.includes(null)?null:r.join(' ')});
    return name&&!out.includes(null)?'от '+out.join(''):null;
  }
  const title=name=>{name=clean(name);const f=from(name);return f?'Подарок '+f:name?name+(many(name)?' дарят':' дарит')+' тебе подарок':'Тебе подарок'};
  root.Giver={clean,write,read,line,from,title};if(typeof module==='object')module.exports=root.Giver;
})(typeof window==='object'?window:{});
