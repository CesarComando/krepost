// Three presentation layers. Existing screens own navigation, permissions, progress and data.
(() => {
const film=window.dinaFilm;
if(!film || !Element.prototype.attachShadow)return;
const lang=film.cur(), col=film.codes.indexOf(lang);
const label=line=>line.split('|')[col];
const journalLang=['ru','lv','en'].includes(lang)?lang:'en';
const journalTitle=label('Истории крепости|Cietokšņa stāsti|Fortress stories|Festungsgeschichten|Opowieści o twierdzy|Tvirtovės istorijos|Récits de la forteresse|Historias de la fortaleza|Kindluse lood|Příběhy pevnosti|Storie della fortezza|要塞故事|حكايات القلعة')+(lang===journalLang?'':' (EN)');
const century=label('100 лет назад и сегодня|Pirms 100 gadiem un šodien|100 years ago and today|Vor 100 Jahren und heute|100 lat temu i dziś|Prieš 100 metų ir šiandien|Il y a 100 ans et aujourd’hui|Hace 100 años y hoy|100 aastat tagasi ja täna|Před 100 lety a dnes|100 anni fa e oggi|百年前与今天|قبل مئة عام واليوم');
const colorText={
 tab:label('Фото в цвете|Foto krāsās|Photos in colour|Fotos in Farbe|Zdjęcia w kolorze|Spalvintos nuotraukos|Photos colorisées|Fotos en color|Värvitud fotod|Kolorované fotografie|Foto a colori|上色照片|صور ملوّنة'),
 original:label('Оригинал|Oriģināls|Original|Original|Oryginał|Originalas|Original|Original|Originaal|Originál|Originale|原图|الأصل'),
 ai:label('Цвет · ИИ|Krāsas · MI|Colour · AI|Farbe · KI|Kolor · SI|Spalvos · DI|Couleur · IA|Color · IA|Värv · AI|Barva · AI|Colore · IA|AI 上色|تلوين بالذكاء الاصطناعي'),
 note:label('Сдвиньте ползунок, чтобы сравнить оригинал и раскраску. Цвета предложил ИИ. Точные оттенки неизвестны.|Pārvietojiet slīdni, lai salīdzinātu oriģinālu un izkrāsoto attēlu. Krāsas izvēlējās mākslīgais intelekts. Īstie toņi nav zināmi.|Move the slider to compare the original with the AI colourisation. The actual colours are unknown.|Vergleichen Sie das Original über den Schieberegler mit der KI-Kolorierung. Die tatsächlichen Farben sind unbekannt.|Przesuń suwak, aby porównać oryginał z wersją pokolorowaną przez sztuczną inteligencję. Rzeczywiste kolory są nieznane.|Slankikliu palyginkite originalą su dirbtinio intelekto nuspalvinta nuotrauka. Tikrosios spalvos nežinomos.|Déplacez le curseur pour comparer l’original à la version colorisée par IA. Les couleurs réelles sont inconnues.|Desliza el control para comparar el original y la versión coloreada por IA. Se desconocen los colores reales.|Võrdle liuguriga originaali ja tehisaru värvitud fotot. Tegelikud värvitoonid pole teada.|Posuvníkem porovnejte originál a snímek kolorovaný umělou inteligencí. Skutečné barvy neznáme.|Sposta il cursore per confrontare l’originale e la versione colorata dall’IA. I colori reali sono sconosciuti.|拖动滑块，对比原图和 AI 上色的照片。真实色彩未知。|حرّك شريط التمرير لمقارنة الصورة الأصلية بالنسخة الملوّنة بالذكاء الاصطناعي. الألوان الحقيقية غير معروفة.')
};
const offline=label('Доступно без сети|Pieejams bezsaistē|Available offline|Offline verfügbar|Dostępne offline|Pasiekiama neprisijungus|Disponible hors connexion|Disponible sin conexión|Saadaval võrguühenduseta|Dostupné offline|Disponibile offline|离线可用|متاح دون اتصال');
const allPairs=label('Все сравнения|Visi salīdzinājumi|All comparisons|Alle Vergleiche|Wszystkie porównania|Visi palyginimai|Toutes les comparaisons|Todas las comparaciones|Kõik võrdlused|Všechna srovnání|Tutti i confronti|全部对比|كل المقارنات');
const fortress=label('Даугавпилсская крепость|Daugavpils cietoksnis|Daugavpils Fortress|Festung Daugavpils|Twierdza Dyneburg|Daugpilio tvirtovė|Forteresse de Daugavpils|Fortaleza de Daugavpils|Daugavpilsi kindlus|Daugavpilská pevnost|Fortezza di Daugavpils|陶格夫匹尔斯堡垒|قلعة داوغافبيلس');
document.title=fortress+' · Dinaburga 1810';
const words={
 first:label('Крепость|Cietoksnis|Fortress|Festung|Twierdza|Tvirtovė|La forteresse|La fortaleza|Kindlus|Pevnost|La fortezza|堡垒|القلعة'),
 second:label('сквозь время|cauri laikiem|through time|im Wandel der Zeit|przez wieki|per amžius|au fil du temps|en el tiempo|läbi aegade|v čase|nel tempo|穿越时光|عبر الزمن'),
 hint:label('Потяните за ползунок и сравните Николаевские ворота с фотографией столетней давности.|Pavelciet slīdni un apskatiet, kā simts gados mainījušies Nikolaja vārti.|Move the slider to compare the Nicholas Gate today with a photograph taken a century ago.|Vergleichen Sie mit dem Schieberegler das Nikolaustor heute und vor hundert Jahren.|Przesuń suwak i porównaj Bramę Mikołajską ze zdjęciem sprzed stu lat.|Slinkite ir palyginkite Nikolajaus vartus su nuotrauka prieš šimtą metų.|Faites glisser le curseur pour comparer la porte Nicolas à une photo prise il y a cent ans.|Mueve el control para comparar la puerta de Nicolás con una foto de hace cien años.|Liiguta liugurit ja võrdle Nikolai väravat sajanditaguse fotoga.|Posuňte jezdec a porovnejte Nikolajskou bránu s fotografií před sto lety.|Trascina il cursore per confrontare la porta di Nicola con una foto di un secolo fa.|拖动滑块，对比尼古拉门的今昔。|حرّك المؤشر لمقارنة بوابة نيكولاي اليوم بصورتها قبل قرن.'),
 explore:label('Изучить крепость|Iepazīt cietoksni|Explore the fortress|Festung erkunden|Poznaj twierdzę|Pažinkite tvirtovę|Explorer la forteresse|Explorar la fortaleza|Avasta kindlus|Prozkoumat pevnost|Esplora la fortezza|探索堡垒|استكشف القلعة'),
 series:label('Сериал|Seriāls|Series|Serie|Serial|Serialas|Série|Serie|Sari|Seriál|Serie|剧集|المسلسل'),
 archive:label('Фотоархив|Fotoarhīvs|Photo archive|Fotoarchiv|Archiwum zdjęć|Nuotraukų archyvas|Archives photo|Archivo fotográfico|Fotoarhiiv|Fotoarchiv|Archivio fotografico|照片档案|أرشيف الصور'),
 picks:label('Избранные снимки|Atlasītie attēli|Selected photographs|Ausgewählte Fotos|Wybrane zdjęcia|Atrinktos nuotraukos|Sélection de photos|Fotos destacadas|Valitud fotod|Vybrané fotografie|Foto scelte|精选照片|صور مختارة'),
 album:label('в лицах и видах|attēlos|in photographs|in Bildern|na zdjęciach|nuotraukose|en images|en imágenes|piltidel|na fotografiích|in immagini|影像集|بالصور'),
 chron:label('Хроника|Hronika|Chronicle|Chronik|Kronika|Kronika|Chronique|Crónica|Kroonika|Kronika|Cronaca|编年史|السجل التاريخي')+' 1810–1812',
 next:label('Далее|Tālāk|Next|Weiter|Dalej|Toliau|Suivant|Siguiente|Edasi|Další|Avanti|下一步|التالي'),
 prev:label('Назад|Atpakaļ|Back|Zurück|Wstecz|Atgal|Retour|Atrás|Tagasi|Zpět|Indietro|返回|السابق'),
 map:label('Открыть карту|Atvērt karti|Open map|Karte öffnen|Otwórz mapę|Atverti žemėlapį|Ouvrir la carte|Abrir mapa|Ava kaart|Otevřít mapu|Apri mappa|打开地图|افتح الخريطة'),
 stops:label('остановок|pieturas|stops|Stationen|przystanków|stotelių|étapes|paradas|peatust|zastávek|tappe|站|محطة'),
 photos:label('снимков|attēli|photos|Fotos|zdjęć|nuotraukų|photos|fotos|fotot|fotografií|foto|张照片|صورة')
};
const audio=T('Аудиогид'), gate=T('Николаевские ворота'),compare=T('Тогда и сейчас');
const two=n=>String(n).padStart(2,'0');
const icons={
map:'<path d="M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6 2V5"/>',
ear:'<path d="M3 17v-5a9 9 0 0 1 18 0v5M3 13h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z"/>',
arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
up:'<path d="M5 19 19 5M6 5h13v13"/>',
play:'<path d="M6 3l14 9-14 9z" fill="currentColor"/>',
side:'<path d="M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5"/>',
menu:'<path d="M2 8h20M2 16h20"/>',close:'<path d="M5 5l14 14m0-14L5 19"/>',
pic:'<rect x="2" y="4" width="20" height="16" rx="1"/><circle cx="8" cy="9" r="1.8"/><path d="M3 18l6-5 3 2 5-6 5 5"/>',
pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.6"/>',
zoom:'<circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M10 7v6M7 10h6"/>'
};
const ico=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`;
const star=`<svg class="star" viewBox="-25 -25 50 50" fill="none" stroke="currentColor" aria-hidden="true"><defs><path id="fort" d="M0-24 7-16 17-17 16-7 24 0 16 7 17 17 7 16 0 24-7 16-17 17-16 7-24 0-16-7-17-17-7-16Z"/></defs><use href="#fort" stroke-width="1.8"/><use href="#fort" transform="scale(.78)" stroke-width="1.6"/><path d="M0-11 2-2 11 0 2 2 0 11-2 2-11 0-2-2Z" fill="currentColor"/></svg>`;

const arrowButtons=()=>`<div class="arrows"><button data-dir="-1" aria-label="${words.prev}">${ico('arrow')}</button><button data-dir="1" aria-label="${words.next}">${ico('arrow')}</button></div>`;
const mapBtn=`<button class="cta" data-go="map">${ico('map')}${words.map}</button>`;
function mount(node,mode,content){
 const root=node.shadowRoot||node.attachShadow({mode:'open'});
 root.innerHTML=`<link rel="stylesheet" href="story/views.css"><div class="edition v${mode}"><main>${content}</main></div>`;
 root.querySelector('main').onclick=e=>{
  const action=e.target.closest('[data-go]')?.dataset.go;
  if(!action)return;
  if(action==='audio')$('guideRow').click();
  else if(action==='story')$('exhibitEntry').click();
  else if(action==='intro')film.show();
  else if(action==='gal')$('galRow').click();
  else if(action==='book')$('bookRow').click();
  else if(action==='guideInfo')$('guidesRow').click();
  else if(action==='tn')$('tnRow').click();
  else goView(action);
 };
 return root;
}
function home(){
 const cards=[
  ['story/assets/hero.webp',words.archive,'total','pic','gal'],
  ['photos/book_teaser_sobor.jpg',T('Книга о крепости'),'book','pic','book'],
  ['film/6.jpg',words.series,'film','play','cinema']
 ];
 const walking=[
  ['story/assets/guide_intro_plan.webp',audio,'route','ear','audio'],
  ['story/assets/guide_mikhail_gate.webp',T('Квесты'),'walk','pin','quests'],
  ['story/assets/nikolaja-2026-aligned.webp',T('Информация и как добраться'),'visit','map','guideInfo']
 ];
 const atHome=label('Из дома|No mājām|From home|Von zu Hause|Z domu|Iš namų|À la maison|Desde casa|Kodust|Z domova|Da casa|在家探索|من المنزل');
 const onSite=label('В крепости|Cietoksnī|At the fortress|Vor Ort|W twierdzy|Tvirtovėje|Sur place|En la fortaleza|Kindluses|V pevnosti|In fortezza|在要塞|في القلعة');
 const content=`<header><div class="wrap bar">
 <button class="logo" data-go="home">${star}<span>Dinaburga <b>1810</b></span></button>
 <nav><button data-go="tn">${compare}</button><button data-go="gal">${words.archive}</button><button data-go="audio">${audio}</button><button data-go="cinema">${words.series}</button><button data-go="story">${$('exhibitEntryTitle').textContent}</button></nav>
 <slot name="tools"></slot></div></header>
 <section class="pair wrap"><div class="copy"><div class="eyebrow">Daugavpils · Latvija</div>
 <h1>${words.first}<br><em>${words.second}</em></h1><p>${words.hint}</p>
 <div class="actions">${mapBtn}<button data-go="audio">${ico('ear')}${audio}</button></div></div>
 <figure><div class="split">
 <img src="story/assets/nikolaja-2026-aligned.webp" alt="${gate}, 2026"><img class="old" src="story/assets/nikolaja-zima-1to1.webp" alt="${gate}, 1920">
 <b>≈ 1920</b><b>2026</b><div class="line"><i>${ico('side')}</i></div>
 <input type="range" min="0" max="100" value="50" aria-label="${compare}"></div>
 <figcaption>${ico('pin')}${gate}<button data-go="tn" class="pairs">${allPairs} · ${tnPairs().length} ${ico('arrow')}</button></figcaption></figure></section>
 <div class="wrap journal">
 <a href="/${journalLang}/stories/">${journalTitle}</a>
 <a href="/${journalLang}/stories/100-years/">${century} ${ico('arrow')}</a></div>
 <section class="wrap discover"><h2>${words.explore}</h2>
 <div class="modes" role="group" aria-label="${words.explore}">
  <button aria-pressed="true">${atHome}</button>
  <button aria-pressed="false">${onSite}</button>
 </div><div class="cards">
 ${cards.concat(walking).map(([img,n,tag,icon,go],i)=>`<button data-go="${go}" ${i>=3?"hidden":""}><img loading="lazy" alt="" src="${img}"><i>${ico(icon)}</i><div><small id="${tag}"></small><strong>${n}</strong></div>${ico('up')}</button>`).join('')}</div></section>`;
 const root=mount($('hero'),1,content);
 const modes=root.querySelectorAll('.modes button');
 modes.forEach((mode,i)=>mode.onclick=()=>{
  modes.forEach(b=>b.setAttribute('aria-pressed',String(b===mode)));
  root.querySelectorAll('.cards button').forEach((b,j)=>b.hidden=Math.floor(j/3)!==i);
 });
 root.getElementById('book').textContent='PDF';
 root.getElementById('walk').textContent=words.explore;
 root.getElementById('visit').textContent='Daugavpils';
 const range=root.querySelector('input');
 range.oninput=()=>root.querySelector('.split').style.setProperty('--pos',range.value+'%');
 function update(){
  const stats=window.getExhibitStats();
  root.getElementById('total').textContent=stats.gallery+' '+words.photos;
  root.getElementById('route').textContent=stats.stops+' '+words.stops;
  root.getElementById('film').textContent=film.tx('eps');
  root.querySelector('[data-go=story]').textContent=$('exhibitEntryTitle').textContent;
 }
 update();addEventListener('pageshow',update);
 $('list').classList.add('newEdition');
 const sheet=root.querySelector('link');
 if(sheet.sheet) revealEdition();
 else {
  sheet.addEventListener('load',revealEdition,{once:true});
  sheet.addEventListener('error',revealEdition,{once:true});
 }
 $('list').dataset.page=view;
}
function album(box,list){
 if(!list.length)return;
 const chosen=['s047','s046','s103','s01','s02','s03'].map(id=>list.find(s=>s.id===id)).filter(Boolean);
 const picks=Array.from(new Set([...chosen,...list])).slice(0,6);
 const node=document.createElement('div');box.append(node);
 const root=mount(node,2,`<section class="wrap album"><div class="copy">
 <div class="eyebrow">${words.archive}</div>
 <h1>Dinaburga<br><em>${words.album}</em></h1>
 <p>${list.length} ${words.photos}</p>
 <div class="actions">${mapBtn}<button data-go="tn">${compare}${ico('arrow')}</button></div></div>
 <figure class="print"><button aria-label="${words.archive}"><img id="photo" alt=""><i>${ico('zoom')}</i></button><figcaption><span id="caption"></span><span id="count"></span></figcaption></figure></section>
 <div class="wrap search"><input id="finder" type="search"><span id="found" role="status"></span></div>
 <section class="wrap reel"><div class="row"><h2>${words.picks}</h2>${arrowButtons()}</div><div class="thumbs"></div></section>`);
 const $r=q=>root.querySelector(q);
 let current=0;
 const buttons=picks.map((s,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<img alt=""><span></span>';b.firstChild.src=s.thumb||s.src;b.lastChild.textContent=s.title;
  b.onclick=()=>select(i);$r('.thumbs').append(b);return b;
 });
 function select(k){
  current=(k+picks.length)%picks.length;
  const s=picks[current];$r('#photo').src=s.src;
  $r('#photo').alt=$r('#caption').textContent=s.title;
  $r('#count').textContent=two(current+1)+' / '+two(picks.length);
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
  $r('.thumbs').scrollLeft=buttons[current].offsetLeft-buttons[0].offsetLeft;
 }
 $r('.print button').onclick=()=>openIllus(picks[current],picks);
 for(const b of root.querySelectorAll('[data-dir]'))b.onclick=()=>select(current+Number(b.dataset.dir));
 select(0);
 const input=$r('#finder');input.placeholder=$('q').placeholder;input.setAttribute('aria-label',input.placeholder);
 input.oninput=()=>{
  const keys=input.value.trim().toLowerCase().split(/\s+/);
  const term=input.value.trim(), url=new URL(location.href);
  if(term) url.searchParams.set('find',term);
  else url.searchParams.delete('find');
  if(url.href!==location.href) history.replaceState(history.state,'',url);
  box.classList.toggle('searching',!!term);
  $r('.reel').hidden=!!term;
  let count=0;
  box.querySelectorAll('.galSec').forEach((section,i)=>{
   let found=0;
   for(const b of section.querySelectorAll('.galItem')){
    b.hidden=!keys.every(key=>b.textContent.toLowerCase().includes(key));
    if(!b.hidden)found++;
   }
   count+=found;
   const h=section.querySelector('h3');
   h.dataset.label ||= h.textContent.replace(/ · \d+$/,'');
   h.textContent=h.dataset.label+' · '+found;
   section.hidden=!found;
   box.querySelectorAll('.galJump .chip')[i].hidden=!found;
  });
  $r('#found').textContent=term?count+' / '+list.length:'';
  box.querySelector('.galJump').hidden=!count;
  box.querySelector('.galIntro').hidden=!!term;
 };
 return ()=>{
  input.value=new URL(location.href).searchParams.get('find')||'';
  input.oninput();
 };
}

 // Titles only, so opening the start screen never downloads subtitles or video.
const episodes=[[1,"1275–1811",["Кирпич из старого замка","Ķieģelis no vecās pils","A brick from the old castle","Ein Ziegel aus der alten Burg","Cegła ze starego zamku","Senosios pilies plyta","Une brique du vieux château","Un ladrillo del viejo castillo","Tellis vanast linnusest","Cihla ze starého hradu","Un mattone del vecchio castello","古堡的砖","طوبة من القلعة القديمة"]],
[2,"1812–1816",["Защитить переправу","Sargāt pārceltuvi","Defending the crossing","Die Verteidigung des Übergangs","Obrona przeprawy","Perkėlos gynyba","Défendre le passage","La defensa del paso","Ülekäigu kaitse","Obrana přechodu","La difesa del passaggio","保卫渡口","الدفاع عن المعبر"]],
[3,"1816–1833",["Испытание стены","Mūra pārbaudījums","Testing the wall","Die Mauer auf dem Prüfstand","Próba muru","Sienos išbandymas","Le mur à l’épreuve","El muro a prueba","Müüri katse","Zkouška zdi","Il muro alla prova","城墙的考验","اختبار السور"]],
[4,"1833–1864",["Пушка под фундаментом","Lielgabals zem pamatiem","The gun beneath the foundations","Die Kanone unter dem Fundament","Armata pod fundamentem","Patranka po pamatais","Le canon sous les fondations","El cañón bajo los cimientos","Kahur vundamendi all","Dělo pod základy","Il cannone sotto le fondamenta","地基下的大炮","المدفع تحت الأساسات"]],
[5,"1865–1914",["Город за запертыми воротами","Pilsēta aiz slēgtiem vārtiem","The city behind locked gates","Die Stadt hinter verschlossenen Toren","Miasto za zamkniętymi bramami","Miestas už užvertų vartų","La ville aux portes closes","La ciudad a puerta cerrada","Linn suletud väravate taga","Město za zavřenými branami","La città dietro le porte chiuse","紧闭城门后的城市","المدينة خلف الأبواب المغلقة"]],
[6,"1914–1920",["Пять гарнизонов","Pieci garnizoni","Five garrisons","Fünf Garnisonen","Pięć garnizonów","Penkios įgulos","Cinq garnisons","Cinco guarniciones","Viis garnisoni","Pět posádek","Cinque guarnigioni","五支驻军","خمس حاميات"]],
[7,"1920–1940",["Липы гарнизона","Garnizona liepas","The garrison lindens","Die Linden der Garnison","Garnizonowe lipy","Įgulos liepos","Les tilleuls de la garnison","Los tilos de la guarnición","Garnisoni pärnad","Posádkové lípy","I tigli della guarnigione","驻军的椴树","أشجار الزيزفون في الحامية"]],
[8,"1940–1944",["Два берега памяти","Divi atmiņu krasti","Two shores of memory","Zwei Ufer der Erinnerung","Dwa brzegi pamięci","Du atminties krantai","Les deux rives de la mémoire","Dos orillas de la memoria","Mälestused kahel kaldal","Dva břehy paměti","Le due rive della memoria","两岸的记忆","ضفتا الذاكرة"]],
[9,"1944–1993",["За проходной","Aiz caurlaides punkta","Beyond the checkpoint","Hinter dem Kontrollposten","Za posterunkiem","Už kontrolės posto","Au-delà du poste de garde","Tras el puesto de control","Kontrollpunkti taga","Za kontrolním stanovištěm","Oltre il posto di guardia","哨卡之后","ما وراء نقطة التفتيش"]],
[10,"1993–2026",["Снова течёт вода","Ūdens atkal plūst","Water flows again","Das Wasser fließt wieder","Woda znów płynie","Vanduo vėl teka","L’eau coule à nouveau","El agua vuelve a correr","Vesi voolab taas","Voda opět teče","L’acqua torna a scorrere","水又流起来了","الماء يجري من جديد"]],
[11,"01 – 06",["От ворот до водокачки","No vārtiem līdz ūdens paceltuvei","From the gate to the pump house","Vom Tor zum Pumpenhaus","Od bramy do pompowni","Nuo vartų iki siurblinės","De la porte à la station de pompage","De la puerta a la estación de bombeo","Väravast pumbamajani","Od brány k čerpací stanici","Dalla porta alla stazione di pompaggio","从城门到泵房","من البوابة إلى محطة الضخ"]],
[12,"07 – 13",["За стенами госпиталя","Aiz hospitāļa sienām","Beyond the hospital walls","Hinter den Mauern des Hospitals","Za murami szpitala","Už ligoninės sienų","Derrière les murs de l’hôpital","Tras los muros del hospital","Haigla müüride taga","Za zdmi nemocnice","Dietro le mura dell’ospedale","医院高墙内","خلف جدران المستشفى"]],
[13,"Nº 01 – 155",["Город внутри вала","Pilsēta vaļņu iekšpusē","A town inside the ramparts","Die Stadt im Wallring","Miasto wewnątrz wałów","Miestas už pylimų","La ville dans les remparts","La ciudad intramuros","Linn vallide vahel","Město uvnitř hradeb","La città tra le mura","城墙内的城市","مدينة داخل الأسوار"]],
[14,"I – XXIII",["Двадцать три легенды","Divdesmit trīs leģendas","Twenty-three legends","Dreiundzwanzig Legenden","Dwadzieścia trzy legendy","Dvidešimt trys legendos","Vingt-trois légendes","Veintitrés leyendas","Kakskümmend kolm legendi","Třiadvacet legend","Ventitré leggende","二十三个传说","ثلاث وعشرون أسطورة"]],
[15,"1810 – 2026",["Имена на чертежах","Vārdi rasējumos","Names on the plans","Namen auf den Plänen","Nazwiska na planach","Vardai brėžiniuose","Des noms sur les plans","Nombres en los planos","Nimed joonistel","Jména na plánech","I nomi sui progetti","图纸上的名字","أسماء على المخططات"]],
[16,"1313 – 1878",["Ключи от Динабурга","Dinaburgas atslēgas","The keys to Dinaburg","Die Schlüssel zu Dünaburg","Klucze do Dyneburga","Dinaburgo raktai","Les clés de Dinabourg","Las llaves de Dinaburg","Dinaburgi võtmed","Klíče od Dinaburgu","Le chiavi di Dinaburg","迪纳堡的钥匙","مفاتيح دينابورغ"]],
[17,"1878 – 2026",["Шаги за дверью","Soļi aiz durvīm","Footsteps behind the door","Schritte hinter der Tür","Kroki za drzwiami","Žingsniai už durų","Des pas derrière la porte","Pasos tras la puerta","Sammud ukse taga","Kroky za dveřmi","Passi dietro la porta","门后的脚步声","خطوات خلف الباب"]],
[18,"1854 – 2026",["Куда исчезли три пушки?","Kur pazuda trīs lielgabali?","Where did the three guns go?","Wo sind die drei Kanonen?","Gdzie zniknęły trzy armaty?","Kur dingo trys patrankos?","Où sont passés les trois canons ?","¿Dónde están los tres cañones?","Kuhu kadusid kolm suurtükki?","Kam zmizela tři děla?","Dove sono finiti i tre cannoni?","消失的三门炮","أين اختفت المدافع الثلاثة؟"]],
[19,"1944 – 2026",["Что удалось сохранить","Kas saglabāts","What survives","Was erhalten blieb","Co ocalało","Kas išliko","Ce qui subsiste","Lo que se conserva","Mis säilis","Co se dochovalo","Cosa si è salvato","留存至今","ما بقي"]]];
function cinema(){
 $('subTitle').textContent=words.series;
 const root=mount($('cinema'),3,`<section class="feature"><img class="scene" src="film/6.jpg" alt=""><div class="wrap"><div class="copy">
 <div class="eyebrow">${film.tx('eps')} · 1275 – 2026</div>
 <h1>${film.tx('label')}</h1>
 <div class="actions"><a class="cta" id="watch" href="${film.link()}">${ico('play')}<span></span></a><button data-go="intro">${ico('play')}${film.tx('replay')}</button></div></div>
 <button class="maplink" data-go="map">${ico('map')}${words.map}${ico('up')}</button></div></section>
 <section class="wrap episodes"><div class="row"><h2>${film.tx('eps')}</h2>${arrowButtons()}</div>
 <div class="strip">${episodes.map(([n,years,names])=>`<a href="${film.link()}&ep=${n}"><div><img loading="lazy" decoding="async" src="film/${n}.jpg" alt=""><b>${two(n)}</b><i>${ico('play')}</i></div><small>${years}</small><strong>${names[col]}</strong></a>`).join('')}</div></section>`);
 resume();
 const strip=root.querySelector('.strip');
 strip.addEventListener('click',e=>{
  const a=e.target.closest('a');if(!a)return;
  const url=new URL(location.href);
  url.searchParams.set('episode',new URL(a.href).searchParams.get('ep'));
  history.replaceState(history.state,'',url);
 });
 const ep=Number(new URL(location.href).searchParams.get('episode'));
 if(ep>0&&strip.children[ep-1])requestAnimationFrame(()=>{
  const a=strip.children[ep-1];a.classList.add('returnEpisode');
  a.scrollIntoView({block:'center',inline:'center',behavior:'instant'});
 });
 for(const b of root.querySelectorAll('[data-dir]'))b.onclick=()=>strip.scrollBy({left:Number(b.dataset.dir)*(strip.firstChild.offsetWidth+18)*(innerWidth<760?1:3),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function resume(){
 const watch=$('cinema').shadowRoot?.querySelector('#watch span'),s=film.saved();
 if(watch)watch.textContent=s?film.tx('cont')+' · '+two(Number(s.i)+1):film.tx('watch');
}
function exhibit(root){
 const brand=root.querySelector('.ledger-brand');
 if(brand){
  brand.href='./';brand.title=T('Главная');brand.dataset.exhibitExit='home';
 }
 const link=document.createElement('a');
 link.href='?view=cinema';link.textContent=words.series;link.lang=lang;
 // 24.12.2026: старая хроника 1810–1812 (12 глав) заменена сериалом во всех входах; её видео остаются в videos/ и story/assets
 const old=root.querySelector('.ledger-nav a[href="#chronicle"]');
 if(old){old.before(link);old.remove()}
 const rail=root.querySelector('.roman-rail a[href="#chronicle"]');
 if(rail){rail.href='?view=cinema';rail.setAttribute('aria-label',words.series);const f=rail.querySelector('.roman-rail__flyout span');if(f)f.textContent=words.series}
 const act=root.querySelectorAll('#chronicle .peak-copy')[2];
 if(act){
  act.querySelector('.peak-date').textContent='[ '+(words.series+' · '+film.tx('eps')).toUpperCase()+' · 1275–2026 ]';
  act.querySelector('.peak-headline').textContent=label('Крепость с 1275 года до наших дней|Cietoksnis no 1275. gada līdz mūsdienām|The fortress from 1275 to the present day|Die Festung von 1275 bis heute|Twierdza od 1275 roku do dziś|Tvirtovė nuo 1275 m. iki šių dienų|La forteresse de 1275 à nos jours|La fortaleza desde 1275 hasta hoy|Kindlus aastast 1275 tänapäevani|Pevnost od roku 1275 do současnosti|La fortezza dal 1275 a oggi|从1275年至今的要塞|القلعة من عام 1275 حتى اليوم');
  act.querySelector('.peak-text').textContent=label('Девятнадцать серий, 1 ч 47 мин, субтитры на 13 языках.|Deviņpadsmit sērijas, 1 h 47 min, subtitri 13 valodās.|Nineteen episodes, 1 h 47 min, subtitles in 13 languages.|Neunzehn Folgen, 1 Std. 47 Min., Untertitel in 13 Sprachen.|Dziewiętnaście odcinków, 1 godz. 47 min, napisy w 13 językach.|Devyniolika serijų, 1 val. 47 min., subtitrai 13 kalbų.|Dix-neuf épisodes, 1 h 47 min, sous-titres en 13 langues.|Diecinueve episodios, 1 h 47 min, subtítulos en 13 idiomas.|Üheksateist osa, 1 h 47 min, subtiitrid 13 keeles.|Devatenáct dílů, 1 h 47 min, titulky ve 13 jazycích.|Diciannove episodi, 1 h 47 min, sottotitoli in 13 lingue.|共19集，1小时47分钟，13种语言字幕。|تسع عشرة حلقة، ساعة و47 دقيقة، ترجمة بـ13 لغة.');
  for(const n of act.querySelectorAll('*'))n.lang=lang;
 }
 const slot=root.querySelector('[data-portal-slot="chronicle"]');
 if(slot){
  slot.removeAttribute('data-portal-slot');
  const a=document.createElement('a');a.className='btn-primary btn-primary--lg';a.href='?view=cinema';a.lang=lang;a.textContent='▷ '+film.tx('watch');
  slot.style.cssText='display:flex;justify-content:center;padding:28px 16px';slot.append(a);
 }
 for(const n of root.querySelectorAll('.fact-cell')){
  const lbl=n.querySelector('.fact-cell__lbl');
  if(lbl&&/1810/.test(lbl.textContent)&&n.querySelector('.fact-cell__num')?.textContent.trim()==='12'){n.querySelector('.fact-cell__num').textContent='19';lbl.textContent=words.series+' · 1275–2026';lbl.lang=lang}
 }
 const tile=document.createElement('button');
 tile.type='button';tile.className='app-tile';tile.dataset.appTool='cinema';
 tile.innerHTML=`${ico('play')}<span>${words.series}</span><small>${film.tx('eps')} · 1275–2026</small>`;
 tile.onclick=()=>location.assign('?view=cinema');
 root.querySelector('.app-tools__grid').prepend(tile);
 const cell=root.querySelectorAll('.hero-colophon__grid .colophon-cell')[2];
 if(cell){
  cell.innerHTML=`<dd><a href="?view=cinema">${film.tx('eps')}</a></dd><dt>${words.series} · 1275–2026</dt>`;
  cell.lang=lang;
 }
}
const layers=[
 label('Фотографии на карте|Fotoattēli kartē|Photos on the map|Fotos auf der Karte|Zdjęcia na mapie|Nuotraukos žemėlapyje|Photos sur la carte|Fotos en el mapa|Fotod kaardil|Fotografie na mapě|Foto sulla mappa|地图上的照片|الصور على الخريطة'),
 audio,
 label('Ворота крепости|Cietokšņa vārti|Fortress gates|Festungstore|Bramy twierdzy|Tvirtovės vartai|Portes de la forteresse|Puertas de la fortaleza|Kindluse väravad|Brány pevnosti|Porte della fortezza|要塞城门|بوابات القلعة'),
 label('Рядом со мной|Man tuvumā|Near me|In meiner Nähe|W pobliżu|Šalia manęs|À proximité|Cerca de mí|Minu lähedal|V mém okolí|Vicino a me|附近|بالقرب مني'),
 label('Уже посещённые|Apmeklētās vietas|Visited places|Besuchte Orte|Odwiedzone miejsca|Aplankytos vietos|Lieux visités|Lugares visitados|Külastatud kohad|Navštívená místa|Luoghi visitati|已到访地点|الأماكن التي زرتها')
];

// «Рядом со мной», когда вокруг нет снимков
const near={
 far:label('До крепости {n}. Рядом с вами снимков нет.|Līdz cietoksnim {n}. Jūsu tuvumā fotogrāfiju nav.|The fortress is {n} away. There are no photos near you.|Bis zur Festung sind es {n}. In Ihrer Nähe gibt es keine Fotos.|Do twierdzy: {n}. W pobliżu nie ma zdjęć.|Iki tvirtovės {n}. Netoli jūsų nuotraukų nėra.|La forteresse est à {n}. Aucune photo près de vous.|La fortaleza está a {n}. No hay fotos cerca de ti.|Kindluseni on {n}. Sinu lähedal fotosid ei ole.|K pevnosti je to {n}. Ve vašem okolí nejsou žádné fotografie.|La fortezza è a {n}. Non ci sono foto vicino a te.|距离要塞 {n}。您附近没有照片。|تبعد القلعة {n}. لا توجد صور بالقرب منك.'),
 none:label('Рядом с вами снимков нет.|Jūsu tuvumā fotogrāfiju nav.|There are no photos near you.|In Ihrer Nähe gibt es keine Fotos.|W pobliżu nie ma zdjęć.|Netoli jūsų nuotraukų nėra.|Aucune photo près de vous.|No hay fotos cerca de ti.|Sinu lähedal fotosid ei ole.|Ve vašem okolí nejsou žádné fotografie.|Non ci sono foto vicino a te.|您附近没有照片。|لا توجد صور بالقرب منك.'),
 all:label('Показать все места|Rādīt visas vietas|Show all places|Alle Orte zeigen|Pokaż wszystkie miejsca|Rodyti visas vietas|Afficher tous les lieux|Mostrar todos los lugares|Näita kõiki kohti|Zobrazit všechna místa|Mostra tutti i luoghi|显示所有地点|عرض جميع الأماكن')
};
window.dinaViews={album,cinema,exhibit,layers,offline,colorText,near};
{const c=document.getElementById('v2CinemaSec');if(c)c.style.setProperty('display','none','important')}
addEventListener('pageshow',resume);
home();
if(view==='gal'||view==='cinema')renderList();
const direct=new URL(location.href);
if(view==='map')renderMap();
const dest=direct.searchParams.get('view');
if(['cinema','gal','tn','book','guide','quests','lib'].includes(dest)&&view==='home'){
 // Keep a clean home entry underneath direct links, including after reload.
 const route=new URL(direct);
 for(const key of ['view','find','episode','color'])direct.searchParams.delete(key);
 history.replaceState(history.state,'',direct);
 if(dest==='book'||dest==='guide'){
  if(dest==='book')openBook();else openGuide();
  history.replaceState(history.state,'',route);
 }else{
  pushView();
  history.replaceState(history.state,'',route);
  setView(dest);
 }
}
})();
