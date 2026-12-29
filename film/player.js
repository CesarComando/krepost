const $=id=>document.getElementById(id),v=$('film'),codes=["ru", "lv", "en", "de", "pl", "lt", "fr", "es", "et", "cs", "it", "zh", "ar"],fmt=t=>Math.floor(t/60)+':'+('0'+Math.floor(t%60)).slice(-2),params=new URLSearchParams(location.search)
// Мобильное видео загружается с сайта. В релизе хранятся оригиналы и резервные копии 288p.
const MOBILE_BASE=new URL('mobile-v1/',location.href).href
let backup=false,receivedData=false
const VIDEO_BASE='https://github.com/CesarComando/krepost/releases/download/film-19/'
let pref,save={}
try{pref=JSON.parse(localStorage.getItem('krepost.lang'));save=JSON.parse(localStorage.getItem('dinaburga-live-19'))||{}}catch{}
let lang=(params.get('lang')||pref||window.LANG||navigator.language||'en').slice(0,2).toLowerCase(),l=codes.includes(lang)?codes.indexOf(lang):2
const textPath = n=>'texts/'+codes[n]+'.json'
let catalogue=[],illustrations={},textRequest=0,backupData
const fullData=()=>backupData ||= new Promise((ok,fail)=>{
 const script=document.createElement('script')
 script.src='episodes.js'
 script.onload=()=>ok({episodes:series,art})
 script.onerror=fail
 document.head.append(script)
})
async function switchText(n,first=false){
 const id=++textRequest
 let data
 try{
  const res=await fetch(textPath(n))
  if(!res.ok)throw Error(res.status)
  data=await res.json()
  if(data.episodes.length!==19||data.episodes.some(s=>!s.tracks[n]?.length))throw Error('catalogue')
 }catch{
  try{data=await fullData()}catch{
   if(id!==textRequest)return
   $('lang').value=codes[l]
   const retry=document.createElement('button')
   retry.textContent=retryButton.textContent || '↻'
   retry.onclick=()=>{retry.remove();switchText(n,first)}
   $('caption').replaceChildren(retry)
   return
  }
 }
 if(id!==textRequest)return
 for(const el of loadingControls)el.disabled=false
 l=n;catalogue=data.episodes;illustrations=data.art
 ui()
 if(first)load(catalogue[target]?target:catalogue[save.i]?save.i:0,false,catalogue[target]?0:save.t)
 else{language();if($('at').parentNode.open)gallery()}
}
// want — зритель хочет, чтобы видео шло; pos — последняя надёжная секунда для повтора после ошибки
let i=0,scene=-1,cue=-1,manual=false,retry=0,want=false,pos=0
const t=(...s)=>s[l]??s[2], txt=(id,x)=>$(id).textContent=x
// Новые подписи — на всех 13 языках (порядок как в codes)
const L13={
 stat:["19 СЕРИЙ","19 SĒRIJAS","19 EPISODES","19 FOLGEN","19 ODCINKÓW","19 SERIJŲ","19 ÉPISODES","19 EPISODIOS","19 OSA","19 DÍLŮ","19 EPISODI","19 集","19 حلقة"],
 cc:["Субтитры","Subtitri","Subtitles","Untertitel","Napisy","Subtitrai","Sous-titres","Subtítulos","Subtiitrid","Titulky","Sottotitoli","字幕","الترجمة"],
 auto:["Автопереход","Automātiski","Autoplay","Autoplay","Autoodtwarzanie","Automatinis paleidimas","Lecture auto","Reproducción automática","Automaatesitus","Přehrát automaticky","Riproduzione automatica","自动播放","تشغيل تلقائي"],
 scene:["Читать и переходить по сценам","Lasīt un izvēlēties ainu","Read and jump to a scene","Lesen und Szene auswählen","Czytaj i wybierz scenę","Skaityti ir pasirinkti sceną","Lire et choisir une scène","Leer y elegir escena","Loe ja vali stseen","Číst a vybrat scénu","Leggi e scegli una scena","阅读并选择场景","اقرأ واختر مشهدًا"],
 archive:["Фотографии сериала","Seriāla fotogrāfijas","Series photos","Fotos zur Serie","Zdjęcia z serialu","Serialo nuotraukos","Photos de la série","Fotos de la serie","Sarja fotod","Fotografie seriálu","Foto della serie","剧集照片","صور المسلسل"],
 prev:["Назад","Atpakaļ","Back","Zurück","Wstecz","Atgal","Retour","Atrás","Tagasi","Zpět","Indietro","返回","السابق"],
 next:["Далее","Tālāk","Next","Weiter","Dalej","Toliau","Suivant","Siguiente","Edasi","Další","Avanti","下一集","التالي"],
 restart:["С начала","Sākt no jauna","Restart","Von Anfang an","Od początku","Nuo pradžių","Recommencer","Volver al inicio","Algusest","Od začátku","Ricomincia","重新开始","من البداية"],
 orig:["Оригинал","Oriģināls","Original","Original","Oryginał","Originalas","Original","Original","Originaal","Originál","Originale","原图","الأصل"],
 zoom:["Рассмотреть","Aplūkot","Inspect","Vergrößern","Powiększ","Padidinti","Agrandir","Ampliar","Suurenda","Zvětšit","Ingrandisci","放大","تكبير"],
 find:["Место или год","Vieta vai gads","Place or year","Ort oder Jahr","Miejsce lub rok","Vieta arba metai","Lieu ou année","Lugar o año","Koht või aasta","Místo nebo rok","Luogo o anno","地点或年份","المكان أو السنة"],
 book:["Даугавпилсская крепость. Полная история","Daugavpils cietoksnis. Pilnīga vēsture","Daugavpils Fortress. Complete History","Festung Daugavpils. Die ganze Geschichte","Twierdza w Dyneburgu. Pełna historia","Daugpilio tvirtovė. Visa istorija","La forteresse de Daugavpils. Histoire complète","La fortaleza de Daugavpils. Historia completa","Daugavpilsi kindlus. Kogu ajalugu","Pevnost Daugavpils. Úplná historie","Fortezza di Daugavpils. Storia completa","陶格夫匹尔斯堡垒全史","قلعة داوغافبيلس. التاريخ الكامل"],
 sample:["Прочитать начало","Lasīt sākumu","Read a sample","Leseprobe","Przeczytaj fragment","Skaityti ištrauką","Lire un extrait","Leer un fragmento","Loe katkendit","Číst ukázku","Leggi un estratto","试读","اقرأ مقتطفًا"],
 buy:["Книга и покупка","Grāmata un iegāde","Book and purchase","Buch und Kauf","Książka i zakup","Knyga ir pirkimas","Livre et achat","Libro y compra","Raamat ja ostmine","Kniha a nákup","Libro e acquisto","图书及购买","الكتاب والشراء"],
 years:['Серии по году','Sērijas pēc gada','Episodes by year','Folgen nach Jahr','Odcinki według roku','Serijos pagal metus','Épisodes par année','Episodios por año','Osad aasta järgi','Díly podle roku','Episodi per anno','按年份查找','الحلقات حسب السنة'],
 year:['Год, например 1812','Gads, piemēram, 1812','Year, e.g. 1812','Jahr, z. B. 1812','Rok, np. 1812','Metai, pvz., 1812','Année, p. ex. 1812','Año, p. ej. 1812','Aasta, nt 1812','Rok, např. 1812','Anno, ad es. 1812','年份，例如 1812','السنة، مثلاً 1812'],
 none:['Нет серий об этом годе','Par šo gadu sēriju nav','No episodes cover this year','Keine Folge zu diesem Jahr','Brak odcinków o tym roku','Apie šiuos metus serijų nėra','Aucun épisode sur cette année','Ningún episodio trata este año','Selle aasta kohta osi pole','O tomto roce není žádný díl','Nessun episodio su questo anno','没有关于这一年的剧集','لا توجد حلقات عن هذه السنة'],
 chron:['Хроника','Hronika','Chronicle','Chronik','Kronika','Kronika','Chronique','Crónica','Kroonika','Kronika','Cronaca','编年史','السجل التاريخي'],
 guide:['Путеводитель','Ceļvedis','Guided walk','Rundgang','Przewodnik','Gidas','Visite guidée','Guía','Teejuht','Průvodce','Guida','导览','دليل الجولة'],
 objects:['Объекты и легенды','Objekti un leģendas','Sites and legends','Objekte und Legenden','Obiekty i legendy','Objektai ir legendos','Lieux et légendes','Lugares y leyendas','Objektid ja legendid','Objekty a legendy','Luoghi e leggende','建筑与传说','المعالم والأساطير'],
 themes:['Отдельные истории','Atsevišķi stāsti','Stories','Einzelne Geschichten','Osobne historie','Atskiros istorijos','Histoires','Historias','Lood','Samostatné příběhy','Storie','专题故事','قصص منفصلة']
}
// Качество видео. При медленной связи экономим трафик и не загружаем галерею обложек.
const qualityMenu=document.createElement('select')
qualityMenu.id='quality'
qualityMenu.innerHTML='<option value="auto">Auto</option><option value="sd">288p</option><option value="hd">HD 720p</option>'
$('meta').append(qualityMenu)
const qualityLabels=['Качество видео','Video kvalitāte','Video quality','Videoqualität','Jakość wideo','Vaizdo kokybė','Qualité vidéo','Calidad del vídeo','Video kvaliteet','Kvalita videa','Qualità video','视频画质','جودة الفيديو']
const autoLabels=['Авто','Auto','Auto','Auto','Auto','Auto','Auto','Auto','Auto','Auto','Auto','自动','تلقائي']
let quality='auto',low=false,mobile=false,stallTimer=0,unavailable=-1
try{const q=localStorage.getItem('krepost.quality');if(q==='sd'||q==='hd')quality=q}catch{}
function slowNet(){
 const c=navigator.connection
 if(c&&(c.saveData||/2g|3g/.test(c.effectiveType)||c.downlink>0&&c.downlink<6.5))return true
 // Оценка по фактически загруженному каталогу, в том числе в браузерах без Network Information API.
 const entry=performance.getEntriesByName(new URL(textPath(l),location.href).href)[0]
 return !!entry&&entry.transferSize>35000&&entry.responseEnd-entry.responseStart>Math.max(800,entry.transferSize/400)
}
function useMobile(j){return unavailable!==j&&(quality==='sd'||quality==='auto'&&(low||slowNet()))}
function displayQuality(){
 retryButton.textContent=['Повторить','Mēģināt vēlreiz','Retry','Erneut versuchen','Spróbuj ponownie','Bandyti dar kartą','Réessayer','Reintentar','Proovi uuesti','Zkusit znovu','Riprova','重试','إعادة المحاولة'][l]
 qualityMenu.value=quality
 qualityMenu.setAttribute('aria-label',qualityLabels[l])
 qualityMenu.options[0].textContent=autoLabels[l]+' · '+(mobile?'288p':'HD')
}
function watch(){
 if(stallTimer||quality!=='auto'||mobile||unavailable===i||!want)return
 const id=requestId
 stallTimer=setTimeout(()=>{
  stallTimer=0
  if(id!==requestId||v.paused||!want||v.ended||quality!=='auto'||mobile||v.readyState>=3&&!v.seeking)return
  low=true;retry=0;load(i,true,pos,true)
 },4500)
}
function stopWatch(){clearTimeout(stallTimer);stallTimer=0}
const tr=k=>L13[k][l]
const GROUPS=[['chron',1,10],['guide',11,12],['objects',13,14],['themes',15,19]]
// Годы серии: только у хроники (1–10) и отдельных историй (15–19). У 11–14 номера остановок и объектов — это не годы
function span(s){if(s.i>=11&&s.i<=14)return null;const m=String(s.years).match(/(\d{4})\s*[–-]\s*(\d{4})/);return m?[+m[1],+m[2]]:null}
function byYear(y){const hit=catalogue.filter(s=>{const r=span(s);return r&&y>=r[0]&&y<=r[1]});return hit.filter(s=>s.i<=10).concat(hit.filter(s=>s.i>10))}
function ui(){
 displayQuality()
 const compact=useMobile(i)
 document.documentElement.lang=codes[l];$('lang').value=codes[l]
 txt('stat',tr('stat')+'   /   1:47:38')
 txt('cl',tr('cc'));txt('al',tr('auto'));$('lang').setAttribute('aria-label',$('lang').selectedOptions[0].textContent)
 txt('st',tr('scene'));txt('at',tr('archive')+' · '+Object.keys(photos).length)
 txt('prev','‹ '+tr('prev'));txt('orig',tr('orig')+' ↗')
 txt('zoom',tr('zoom')+' ⤢');$('find').placeholder=tr('find')
 txt('booktitle',tr('book'));txt('preview',tr('sample'));txt('buy',tr('buy')+' ↗')
 const editions=['book_RU','gramata_LV','book_EN','Buch_DE','ksiazka_PL','knyga_LT','livre_FR','libro_ES','raamat_ET','kniha_CS','libro_IT','book_ZH','kitab_AR']
 $('preview').href='../books/preview/Dinaburga1810_'+editions[l]+'_preview.pdf'
 $('buy').href='../?lang='+codes[l]+'&view=book'
 $('buy').hidden=l===0
 if(l===0){
  txt('preview','Скачать бесплатно · PDF · 254 стр. · 13,7 МБ ↗')
  $('preview').href=$('buy').href
 }
 updateReturn()
 txt('note',t('По книге «Даугавпилсская крепость. Полная история». Игровая реконструкция с помощью ИИ. Среди героев есть собирательные персонажи. Бытовые сцены и облик зданий переданы приблизительно.','Pēc grāmatas «Daugavpils cietoksnis. Pilnīga vēsture». Ar MI veidota vēsturiska inscenizācija. Daļa tēlu ir izdomāti. Sadzīves ainas un ēku izskats atveidots aptuveni.','Based on the book “Daugavpils Fortress. Complete History”. This AI dramatisation includes fictional characters. Everyday scenes and buildings are artistic interpretations.'))
 txt('yt',tr('years'));$('year').placeholder=tr('year');$('year').setAttribute('aria-label',tr('years'))
 $('list').replaceChildren()
 GROUPS.forEach(([key,a,b])=>{
  const h=document.createElement('h3');h.className='grp';h.textContent=tr(key)+'  ·  '+a+'–'+b;$('list').append(h)
  catalogue.filter(s=>s.i>=a&&s.i<=b).forEach(s=>{const j=catalogue.indexOf(s);let btn=document.createElement('button');btn.innerHTML=(compact?'':'<img alt="" loading="lazy" decoding="async" fetchpriority="low" src="'+s.i+'.jpg">')+'<span style="grid-column:span '+(compact?2:1)+'"><small>'+String(s.i).padStart(2,'0')+'　'+s.years+'　·　'+fmt(Math.round(s.duration))+'</small></span>';btn.lastChild.append(s.name[l]);btn.onclick=()=>load(j,true);$('list').append(btn)})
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
 hit.forEach(s=>{const b=document.createElement('button');b.type='button';b.textContent=String(s.i).padStart(2,'0')+'  ·  '+s.years+'  ·  '+s.name[l];b.onclick=()=>load(catalogue.indexOf(s),true);box.append(b)})
}
$('year').oninput=findYear
function info(key){
 const [src,captions,credit,url]=illustrations[key],p=photos[src.split('/').pop()]?.[l]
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
function rowsFor(s){return s.short?.[codes[l]]||s.rows}
function updateReturn(){
 const a=document.querySelector('header a')
 a.href='../?view=cinema&lang='+codes[l]+'&episode='+(i+1)
 a.textContent='‹ '+tr('stat')
}
function sync(){
 if(!catalogue.length)return
 let s=catalogue[i],at=v.currentTime,j=rowsFor(s).findIndex(x=>x[1]>at);if(j<0)j=rowsFor(s).length-1
 let c=s.tracks[l].findIndex(x=>x[0]<=at&&x[1]>at)
 if(c!==cue){cue=c;txt('caption',c>=0?s.tracks[l][c][2]:'')}
 if(j!==scene){
 scene=j;let key=rowsFor(s)[j][3]||'ai',has=!!illustrations[key];$('zoom').hidden=!has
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
 const s=catalogue[i];scene=-1;cue=-2
 txt('title',s.name[l]);txt('date',String(i+1).padStart(2,'0')+'   /   '+s.years);document.title=s.name[l]+' · Dinaburga'
 $('next').textContent=i===catalogue.length-1?tr('restart'):tr('next')+' ›'
 $('prev').disabled=!i;$('list').querySelectorAll('button').forEach((b,k)=>b.classList.toggle('on',k===i))
 $('script').replaceChildren()
 rowsFor(s).forEach(([a,b,x])=>{let btn=document.createElement('button');btn.innerHTML='<small>'+fmt(a)+'</small>';btn.append(typeof x==='string'?x:x[l]);btn.onclick=()=>{cancelRecovery();recoveries=0;v.onseeked=null;pos=a+.15;if(v.readyState>=1)v.currentTime=pos;start();v.scrollIntoView({block:'center'})};$('script').append(btn)})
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
 watch()
 v.play().catch(e=>{if(id===requestId&&e.name==='NotAllowedError')want=false})
 checkTraffic()
}
// При зависшем запросе ждём именно отсутствия данных. Медленно идущую загрузку не прерываем.
let requestId=0,recoveryTimer=0,recoveries=0
const retryButton=document.createElement('button')
retryButton.hidden=true
$('meta').append(retryButton)
function cancelRecovery(){
 clearTimeout(recoveryTimer);recoveryTimer=0;retryButton.hidden=true
}
function waitingForData(){
 return want&&!v.paused&&!v.ended&&(v.seeking||v.readyState<3)
}
function recover(){
 cancelRecovery()
 if(!waitingForData()||navigator.onLine===false)return
 if(recoveries>=2){retryButton.hidden=false;return}
 recoveries++
 if(mobile)backup=!backup
 load(i,true,pos,true)
}
function checkTraffic(){
 if(!waitingForData()||recoveryTimer||!retryButton.hidden)return
 // На старте не ждём двух длинных тайм-аутов одного хоста.
 // Пока байты поступают, progress продлевает ожидание.
 const delay=mobile&&!backup ? (receivedData||v.readyState>0 ? 5000 : 3800) : 6500
 recoveryTimer=setTimeout(recover,delay)
}
retryButton.onclick=()=>{recoveries=0;recover()}
v.addEventListener('progress',()=>{
 receivedData=true
 if(recoveryTimer||!retryButton.hidden){cancelRecovery();checkTraffic()}
})
v.addEventListener('waiting',checkTraffic)
v.addEventListener('stalled',checkTraffic)
v.addEventListener('seeking',checkTraffic)
v.addEventListener('play',checkTraffic)
window.addEventListener('online',()=>{if(waitingForData())recover()})
function load(j,play,time=0,again=false){
 // При клике по уже выбранной серии используем загружаемый файл и его буфер.
 if(!again&&play&&i===j&&v.src&&!v.error&&mobile===useMobile(j)){
  cancelRecovery();recoveries=0;v.onseeked=null;pos=0
  if(v.readyState>=1&&v.currentTime>0)v.currentTime=0
  start();window.scrollTo(0,0);return
 }
 requestId++;stopWatch();cancelRecovery();receivedData=false
 if(!again){retry=0;unavailable=-1;recoveries=0;backup=false}
 i=j;pos=time;want=!!play;v.pause()
 updateReturn()
 mobile=useMobile(i);displayQuality()
 if(mobile){
  v.removeAttribute('poster')
  $('list').querySelectorAll('img').forEach(img=>{img.nextElementSibling.style.gridColumn='span 2';img.remove()})
 }else v.poster=(i+1)+'.jpg'
 v.src=(mobile&&!backup?MOBILE_BASE:VIDEO_BASE)+(i+1)+(mobile?'-mobile':'')+'.mp4'
 v.onseeked=null
 v.onloadedmetadata=()=>{
  const at=pos
  if(at>0&&at<v.duration-1){
   // WebKit иногда сообщает об успешном переходе, но оставляет видео в самом начале.
   // Один раз повторяем переход с исходной позиции. Новый выбор сцены отменяет повтор.
   v.onseeked=()=>{
    v.onseeked=null
    if(at>1&&v.currentTime<.2&&!v.error){pos=at;v.currentTime=at}
   }
   v.currentTime=at
  }
  language()
 }
 language();if(play){start();if(!again)window.scrollTo(0,0)}
}
// Ссылка на видео в хранилище подписана на несколько минут: если она устарела во время долгой паузы
// или перемотки, берём свежую и продолжаем с той же секунды и в том же состоянии (играет / пауза)
v.addEventListener('play',()=>{if(!v.paused){want=true;watch()}})
v.addEventListener('waiting',watch)
v.addEventListener('seeking',watch)
v.addEventListener('playing',()=>{retry=0;stopWatch();cancelRecovery();recoveries=0})
v.addEventListener('pause',()=>{if(v.paused&&!v.error){want=false;stopWatch();cancelRecovery();recoveries=0}})
v.addEventListener('seeking',()=>{if(v.readyState>=1&&!v.error)pos=v.currentTime})
v.addEventListener('error',()=>{
 if(!v.error||retry++>=3)return
 if(mobile&&retry===1)backup=!backup
 else if(mobile&&retry>=2){
  unavailable=i
  if(quality==='sd')quality='auto'
 }else if(!mobile&&quality==='auto'&&unavailable!==i)low=true
 load(i,want||!v.paused,pos,true)
})
qualityMenu.onchange=()=>{
 const go=!v.paused&&!v.ended,at=v.readyState>=1?v.currentTime:pos
 recoveries=0;quality=qualityMenu.value;low=false;unavailable=-1
 try{localStorage.setItem('krepost.quality',quality)}catch{}
 if(useMobile(i)!==mobile){retry=0;backup=false;load(i,go,at,true)}
 else displayQuality()
}
$('lang').onchange=()=>switchText($('lang').selectedIndex,!catalogue.length)
$('cc').onchange=()=>{$('caption').hidden=!$('cc').checked;fullscreen()}
function fullscreen(){manual.mode=$('cc').checked&&(document.fullscreenElement||document.webkitFullscreenElement||v.webkitDisplayingFullscreen)?'showing':'hidden'}
document.addEventListener('fullscreenchange',fullscreen);document.addEventListener('webkitfullscreenchange',fullscreen);v.addEventListener('webkitbeginfullscreen',fullscreen);v.addEventListener('webkitendfullscreen',fullscreen)
$('prev').onclick=()=>load(i-1,true);$('next').onclick=()=>load((i+1)%catalogue.length,true)
v.ontimeupdate=sync;v.onended=()=>{if(i<catalogue.length-1&&$('auto').checked)load(i+1,true)}
const target=Number(params.get('ep'))-1
const loadingControls=[$('prev'),$('next'),$('cc'),qualityMenu]
for(const el of loadingControls)el.disabled=true
switchText(l,true)
