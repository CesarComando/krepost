const $=id=>document.getElementById(id),v=$('film'),codes=["ru", "lv", "en", "de", "pl", "lt", "fr", "es", "et", "cs", "it", "zh", "ar"],fmt=t=>Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2),params=new URLSearchParams(location.search)
// Видео серий лежат в релизе GitHub (файлы больше 100 МБ не помещаются в GitHub Pages); заставка и обложки — рядом
const VIDEO_BASE='https://github.com/CesarComando/krepost/releases/download/film-19/'
let pref,save={}
try{pref=JSON.parse(localStorage.getItem('krepost.lang'));save=JSON.parse(localStorage.getItem('dinaburga-live-19'))||{}}catch{}
let lang=(params.get('lang')||pref||window.LANG||navigator.language||'en').slice(0,2).toLowerCase(),l=codes.includes(lang)?codes.indexOf(lang):2
// want — зритель хочет, чтобы видео шло; pos — последняя надёжная секунда для повтора после ошибки
let i=0,scene=-1,cue=-1,manual=false,retry=0,want=false,pos=0
const t=(...s)=>s[l]??s[2], txt=(id,x)=>$(id).textContent=x
// Новые подписи — на всех 13 языках (порядок как в codes)
const L13={
 years:['Серии по году','Sērijas pēc gada','Episodes by year','Folgen nach Jahr','Odcinki według roku','Serijos pagal metus','Épisodes par année','Episodios por año','Osad aasta järgi','Díly podle roku','Episodi per anno','按年份查找','الحلقات حسب السنة'],
 year:['Год, например 1812','Gads, piemēram, 1812','Year, e.g. 1812','Jahr, z. B. 1812','Rok, np. 1812','Metai, pvz., 1812','Année, p. ex. 1812','Año, p. ej. 1812','Aasta, nt 1812','Rok, např. 1812','Anno, ad es. 1812','年份，例如 1812','السنة، مثلاً 1812'],
 none:['Нет серий об этом годе','Par šo gadu sēriju nav','No episodes cover this year','Keine Folge zu diesem Jahr','Brak odcinków o tym roku','Apie šiuos metus serijų nėra','Aucun épisode sur cette année','Ningún episodio trata este año','Selle aasta kohta osi pole','O tomto roce není žádný díl','Nessun episodio su questo anno','没有关于这一年的剧集','لا توجد حلقات عن هذه السنة'],
 chron:['Хроника','Hronika','Chronicle','Chronik','Kronika','Kronika','Chronique','Crónica','Kroonika','Kronika','Cronaca','编年史','السجل التاريخي'],
 guide:['Путеводитель','Ceļvedis','Guided walk','Rundgang','Przewodnik','Gidas','Visite guidée','Guía','Teejuht','Průvodce','Guida','导览','دليل الجولة'],
 objects:['Объекты и легенды','Objekti un leģendas','Sites and legends','Objekte und Legenden','Obiekty i legendy','Objektai ir legendos','Lieux et légendes','Lugares y leyendas','Objektid ja legendid','Objekty a legendy','Luoghi e leggende','建筑与传说','المعالم والأساطير'],
 themes:['Отдельные истории','Atsevišķi stāsti','Stories','Einzelne Geschichten','Osobne historie','Atskiros istorijos','Histoires','Historias','Lood','Samostatné příběhy','Storie','专题故事','قصص منفصلة']
}
const tr=k=>L13[k][l]
const GROUPS=[['chron',1,10],['guide',11,12],['objects',13,14],['themes',15,19]]
// Годы серии: только у хроники (1–10) и отдельных историй (15–19). У 11–14 номера остановок и объектов — это не годы
function span(s){if(s.i>=11&&s.i<=14)return null;const m=String(s.years).match(/(\d{4})\s*[–-]\s*(\d{4})/);return m?[+m[1],+m[2]]:null}
function byYear(y){const hit=series.filter(s=>{const r=span(s);return r&&y>=r[0]&&y<=r[1]});return hit.filter(s=>s.i<=10).concat(hit.filter(s=>s.i>10))}
function ui(){
 document.documentElement.lang=codes[l];$('lang').value=codes[l]
 txt('stat',t('19 СЕРИЙ','19 SĒRIJAS','19 EPISODES')+'   /   1:47:38')
 txt('cl',t('Субтитры','Subtitri','Subtitles'));txt('al',t('Автопереход','Automātiski','Autoplay'))
 txt('st',t('Читать и переходить по сценам','Lasīt un izvēlēties ainu','Read and jump to a scene'))
 txt('at',t('Фотоархив','Fotoarhīvs','Photo archive')+' · '+Object.keys(photos).length)
 txt('prev',t('‹ Назад','‹ Atpakaļ','‹ Back'));txt('orig',t('Оригинал ↗','Oriģināls ↗','Original ↗'))
 txt('zoom',t('Рассмотреть ⤢','Aplūkot ⤢','Inspect ⤢'));$('find').placeholder=t('Место или год','Vieta vai gads','Place or year')
 txt('booktitle',t('Даугавпилсская крепость. Полная история','Daugavpils cietoksnis. Pilnīga vēsture','Daugavpils Fortress. Complete History'))
 txt('preview',t('Прочитать начало','Lasīt sākumu','Read a sample'));txt('buy',t('Книга и покупка ↗','Grāmata un iegāde ↗','Book and purchase ↗'))
 $('preview').href='https://dinaburga1810.lv/books/preview/Dinaburga1810_'+t('book_RU','gramata_LV','book_EN')+'_preview.pdf'
 txt('note',t('По книге «Даугавпилсская крепость. Полная история». Игровая реконструкция с помощью ИИ. Среди героев есть собирательные персонажи. Бытовые сцены и облик зданий переданы приблизительно.','Pēc grāmatas «Daugavpils cietoksnis. Pilnīga vēsture». Ar MI veidota vēsturiska inscenizācija. Daļa tēlu ir izdomāti. Sadzīves ainas un ēku izskats atveidots aptuveni.','Based on the book “Daugavpils Fortress. Complete History”. This AI dramatisation includes fictional characters. Everyday scenes and buildings are artistic interpretations.'))
 txt('yt',tr('years'));$('year').placeholder=tr('year');$('year').setAttribute('aria-label',tr('years'))
 $('list').replaceChildren()
 GROUPS.forEach(([key,a,b])=>{
  const h=document.createElement('h3');h.className='grp';h.textContent=tr(key)+'  ·  '+a+'–'+b;$('list').append(h)
  series.filter(s=>s.i>=a&&s.i<=b).forEach(s=>{const j=series.indexOf(s);let btn=document.createElement('button');btn.innerHTML='<img alt="" src="'+s.i+'.jpg"><span><small>'+String(s.i).padStart(2,'0')+'　'+s.years+'　·　'+fmt(Math.round(s.duration))+'</small></span>';btn.lastChild.append(s.name[l]);btn.onclick=()=>load(j,true);$('list').append(btn)})
 })
 findYear()
 $('album').replaceChildren()
}
function findYear(){
 const box=$('hits'),q=$('year').value.trim();box.replaceChildren()
 if(!/^\d{3,4}$/.test(q))return
 const hit=byYear(+q)
 if(!hit.length){const p=document.createElement('p');p.textContent=tr('none');box.append(p);return}
 // точная секунда события не привязана — открываем начало подходящей серии
 hit.forEach(s=>{const b=document.createElement('button');b.type='button';b.textContent=String(s.i).padStart(2,'0')+'  ·  '+s.years+'  ·  '+s.name[l];b.onclick=()=>load(series.indexOf(s),true);box.append(b)})
}
$('year').oninput=findYear
function info(key){
 const [src,captions,credit,url]=art[key],p=photos[src.split('/').pop()]?.[l]
 return p?[src,p[0]+' · '+p[1],p[2],p[3],p[1]]:[src,captions[l],credit,url,'']
}
function enlarge(src,label,credit,url){
 v.pause();$('pic').src=src;$('pic').className='';$('orig').href=src;txt('label',label);txt('credit',credit||'')
 if(/^https?:/.test(url))$('credit').href=url;else $('credit').removeAttribute('href')
 $('dialog').showModal()
}
$('pic').onclick=()=>$('pic').classList.toggle('full');$('close').onclick=()=>$('dialog').close()
function gallery(){
 let q=$('find').value.trim().toLowerCase();$('album').replaceChildren()
 for(let [file,p] of Object.entries(photos)){
  let [label,y,credit,url]=p[l]??p[2],src='../photos/'+file
  if(![label,y].join(' ').toLowerCase().includes(q))continue
  let b=document.createElement('button'),img=new Image();img.loading='lazy';img.src=src;img.alt=b.title=label+' · '+y;b.append(img);b.onclick=()=>enlarge(src,b.title,credit,url);$('album').append(b)
 }
}
$('at').parentNode.ontoggle=()=>{if($('at').parentNode.open)gallery()};$('find').oninput=gallery
function rowsFor(s){return s.short[codes[l]]||s.rows}
function sync(){
 let s=series[i],at=v.currentTime,j=rowsFor(s).findIndex(x=>x[1]>at);if(j<0)j=rowsFor(s).length-1
 let c=s.tracks[l].findIndex(x=>x[0]<=at&&x[1]>at)
 if(c!==cue){cue=c;txt('caption',c>=0?s.tracks[l][c][2]:'')}
 if(j!==scene){
 scene=j;let key=rowsFor(s)[j][3]||'ai',has=!!art[key];$('zoom').hidden=!has
 txt('type',l>2?'AI · '+['Rekonstruktion','Rekonstrukcja','Rekonstrukcija','Reconstitution','Reconstrucción','Rekonstruktsioon','Rekonstrukce','Ricostruzione','历史重现','إعادة بناء تاريخية'][l-3]:has?(key==='gate'?'2026':t('Архив','Arhīvs','Archive')+(info(key)[4]?' · '+info(key)[4]:'')):t('Реконструкция · ИИ','Rekonstrukcija · MI','Reconstruction · AI'))
 $('zoom').onclick=()=>enlarge(...info(key))
 Array.from($('script').children).forEach((b,k)=>b.classList.toggle('on',j===k))
 }
 // Запоминаем секунду только когда у видео уже есть данные: во время смены ссылки currentTime временно равен 0
 if(v.readyState>=1&&!v.error)pos=at
 if(!v.paused&&v.readyState>=2){try{localStorage.setItem('dinaburga-live-19',JSON.stringify({i,t:at}))}catch{}}
}
function language(){
 $('caption').dir=l===12?'rtl':'ltr';scene=-1;cue=-2
 const s=series[i];scene=-1;cue=-2
 txt('title',s.name[l]);txt('date',String(i+1).padStart(2,'0')+'   /   '+s.years);document.title=s.name[l]+' · Dinaburga'
 $('next').textContent=i===series.length-1?t('С начала','Sākt no jauna','Restart'):t('Далее ›','Tālāk ›','Next ›')
 $('prev').disabled=!i;$('list').querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===i))
 $('script').replaceChildren()
 rowsFor(s).forEach(([a,b,x])=>{let btn=document.createElement('button');btn.innerHTML='<small>'+fmt(a)+'</small>';btn.append(typeof x==='string'?x:x[l]);btn.onclick=()=>{pos=a+.15;if(v.readyState>=1)v.currentTime=pos;start();v.scrollIntoView({block:'center'})};$('script').append(btn)})
 if(!manual)manual=v.addTextTrack('subtitles','Dinaburga')
 manual.mode='hidden';for(let c of Array.from(manual.cues||[]))manual.removeCue(c)
 for(let [a,b,x] of s.tracks[l])manual.addCue(new VTTCue(a,b,x))
 fullscreen()
 sync()
}
// Запоминаем нажатие до первого кадра. При ошибке загрузки повтором управляет обработчик error.
function start(){
 want=true
 const id=requestId
 v.play().catch(e=>{if(id===requestId&&e.name==='NotAllowedError')want=false})
}
let requestId=0
function load(j,play,time=0,again=false){
 requestId++;if(!again)retry=0
 i=j;pos=time;want=!!play;v.pause();v.poster=(i+1)+'.jpg';v.src=VIDEO_BASE+(i+1)+'.mp4'
 v.onloadedmetadata=()=>{if(pos>0&&pos<v.duration-1)v.currentTime=pos;language()}
 language();if(play){start();if(!again)window.scrollTo(0,0)}
}
// Ссылка на видео в хранилище подписана на несколько минут: если она устарела во время долгой паузы
// или перемотки, берём свежую и продолжаем с той же секунды и в том же состоянии (играет / пауза)
v.addEventListener('play',()=>{if(!v.paused)want=true})
v.addEventListener('playing',()=>{retry=0})
v.addEventListener('pause',()=>{if(v.paused&&!v.error)want=false})
v.addEventListener('seeking',()=>{if(v.readyState>=1&&!v.error)pos=v.currentTime})
v.addEventListener('error',()=>{if(!v.error||retry++>=3)return;const go=want||!v.paused;load(i,go,pos,true)})
$('lang').onchange=()=>{l=$('lang').selectedIndex;ui();language();if($('at').parentNode.open)gallery()}
$('cc').onchange=()=>{$('caption').hidden=!$('cc').checked;fullscreen()}
function fullscreen(){manual.mode=$('cc').checked&&(document.fullscreenElement||document.webkitFullscreenElement||v.webkitDisplayingFullscreen)?'showing':'hidden'}
document.addEventListener('fullscreenchange',fullscreen);document.addEventListener('webkitfullscreenchange',fullscreen);v.addEventListener('webkitbeginfullscreen',fullscreen);v.addEventListener('webkitendfullscreen',fullscreen)
$('prev').onclick=()=>load(i-1,true);$('next').onclick=()=>load((i+1)%series.length,true)
v.ontimeupdate=sync;v.onended=()=>{if(i<series.length-1&&$('auto').checked)load(i+1,true)}
const target=Number(params.get('ep'))-1;ui();load(series[target]?target:series[save.i]?save.i:0,false,series[target]?0:save.t)
