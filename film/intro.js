(() => {
 // 20.12.2026: сериал «Крепость» (19 серий) — заставка 6,25 с без звука (раз за сеанс) и постоянная кнопка «Смотреть сериал»
 if (window.__dinFilm) return; window.__dinFilm = 1
 const codes=["ru", "lv", "en", "de", "pl", "lt", "fr", "es", "et", "cs", "it", "zh", "ar"]
 const cur=()=>{let x=window.LANG;try{x=x||JSON.parse(localStorage.getItem('krepost.lang'))}catch{}x=String(x||document.documentElement.lang||'en').slice(0,2).toLowerCase();return codes.includes(x)?x:'en'}
 const T={
  label:['Даугавпилсская крепость','Daugavpils cietoksnis','Daugavpils Fortress','Festung Daugavpils','Twierdza Dyneburska','Daugpilio tvirtovė','Forteresse de Daugavpils','Fortaleza de Daugavpils','Daugavpilsi kindlus','Daugavpilská pevnost','Fortezza di Daugavpils','陶格夫匹尔斯要塞','قلعة داوغافبيلس'],
  watch:['Смотреть сериал','Skatīties seriālu','Watch the series','Serie ansehen','Obejrzyj serial','Žiūrėti serialą','Regarder la série','Ver la serie','Vaata sarja','Sledovat seriál','Guarda la serie','观看系列片','شاهد المسلسل'],
  cont:['Продолжить просмотр','Turpināt skatīties','Continue watching','Weiterschauen','Kontynuuj oglądanie','Tęsti žiūrėjimą','Reprendre la lecture','Seguir viendo','Jätka vaatamist','Pokračovat ve sledování','Continua a guardare','继续观看','متابعة المشاهدة'],
  skip:['Пропустить','Izlaist','Skip','Überspringen','Pomiń','Praleisti','Passer','Omitir','Jäta vahele','Přeskočit','Salta','跳过','تخطٍّ'],
  replay:['Повторить вступление','Atkārtot ievadu','Replay intro','Intro wiederholen','Powtórz wstęp','Pakartoti įžangą','Revoir l’intro','Repetir la intro','Korda sissejuhatust','Přehrát úvod znovu','Rivedi l’intro','重播片头','إعادة المقدمة'],
  eps:['19 серий','19 sērijas','19 episodes','19 Folgen','19 odcinków','19 serijų','19 épisodes','19 episodios','19 osa','19 dílů','19 episodi','19集','19 حلقة']
 }
 const tx=k=>T[k][codes.indexOf(cur())]
 // «Продолжить» передаёт только язык, без номера серии, чтобы плеер взял сохранённое место
 const link=()=>'film/index.html?lang='+cur()
 const saved=()=>{try{const s=JSON.parse(localStorage.getItem('dinaburga-live-19'));return s&&s.i>=0&&s.i<19?s:null}catch{return null}}
 const fresh=e=>{e.currentTarget.href=link()}
 function show(){
 if(document.getElementById('dinIntro'))return
 const d=document.createElement('dialog');d.id='dinIntro';d.dir='ltr';d.style.cssText='background:#0c1011;color:#fff9ed;position:fixed;inset:0;width:100vw;max-width:none;height:100dvh;max-height:none;border:0;padding:0;margin:0;overflow:hidden;z-index:2147483600'
 d.innerHTML='<style>#dinIntro::backdrop{background:#090c0c}#dinIntro video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#dinIntro .dinTx{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 5% 11vh;background:linear-gradient(transparent 34%,#0a1214e8);text-align:center;font:clamp(31px,5vw,70px)/1.08 Georgia,serif;text-shadow:0 1px 12px #000}#dinIntro small{font:600 12px system-ui;letter-spacing:.32em;color:#ffdf9d;margin-bottom:18px}#dinIntro button,#dinIntro a{font:500 15px system-ui;letter-spacing:0;text-transform:none;min-height:auto;border:1px solid #fbe8c977;border-radius:30px;color:white;padding:10px 19px;background:#141b1bce;cursor:pointer;text-decoration:none}#dinIntro a{margin-top:24px}#dinIntro button{position:absolute;right:6vw;top:max(env(safe-area-inset-top),24px)}@media(max-aspect-ratio:4/5){#dinIntro video{height:65%;object-position:51% 50%}#dinIntro .dinTx{background:linear-gradient(transparent 35%,#0c1011 65%);padding-bottom:13vh}}</style><video playsinline muted preload="auto"></video><div class="dinTx"><small>DINABURGA　1810</small><span></span><a></a></div><button type="button"></button>'
 d.querySelector('.dinTx span').textContent=tx('label');const a=d.querySelector('a');a.href=link();a.textContent=tx('watch')+'　▷';a.onclick=fresh
 d.querySelector('button').textContent=tx('skip')+'　×'
 document.body.append(d);let v=d.querySelector('video'),timer
 const end=()=>{clearTimeout(timer);v.pause();if(d.open)d.close();d.remove()}
 d.querySelector('button').onclick=end;d.oncancel=e=>{e.preventDefault();end()};v.onended=v.onerror=end
 d.style.setProperty('display','block','important');try{d.showModal()}catch{d.remove();return}v.muted=true;v.src='film/intro.mp4';timer=setTimeout(end,8500);v.play().catch(end)
 }
 function drawBox(){
  let box=document.getElementById('dinSeries')
  if(!box){
   const anchor=document.getElementById('v2Showcase')||document.getElementById('v2CinemaSec')
   if(!anchor)return
   box=document.createElement('div');box.id='dinSeries';box.style.margin='12px 0';anchor.before(box)
  }
  const s=saved()
  box.dir='ltr';box.innerHTML='<a style="display:block;color:#fff6db;text-decoration:none;padding:19px 18px;background:linear-gradient(90deg,#121716f5,#10191870),url(film/2.jpg) center 36%/cover;border-radius:14px"><small style="color:#f4cd88;font:600 12px system-ui;letter-spacing:.09em"></small><div style="font:25px Georgia;margin-top:6px;unicode-bidi:plaintext"></div></a><button type="button" style="background:none;border:0;padding:7px 4px;min-height:auto;font:14px system-ui;letter-spacing:0;color:inherit;text-transform:none"></button>'
  const a=box.querySelector('a');a.href=link();a.onclick=fresh
  a.querySelector('small').textContent=tx('eps')+'　·　1275–2026'+(s?'　·　'+String(s.i+1).padStart(2,'0'):'')
  a.querySelector('div').textContent=(s?tx('cont'):tx('watch'))+'　▷'
  const b=box.querySelector('button');b.textContent='↻　'+tx('replay');b.onclick=show
 }
 function storyLink(){
  const panel=document.querySelector('#fortressExhibit .hero-actions')
  if(!panel||panel.querySelector('[data-din-cinema]'))return
  const a=document.createElement('a');a.className='btn-ghost';a.href=link();a.onclick=fresh;a.textContent='▷ '+tx('watch');a.dataset.dinCinema='1';panel.prepend(a)
 }
 drawBox()
 // вернулись из плеера кнопкой «Назад» — обновить «Продолжить»
 addEventListener('pageshow',drawBox)
 const exhibit=document.getElementById('fortressExhibit')
 if(exhibit){storyLink();new MutationObserver(storyLink).observe(exhibit,{childList:true,subtree:true})}
 let seen=false
 try{seen=sessionStorage.getItem('dinFilm01')==='1'}catch{}
 // Приложение убирает параметры из адреса раньше, чем запускается этот файл, поэтому смотрим исходный адрес перехода
 let start=location.href;try{start=performance.getEntriesByType('navigation')[0].name||start}catch{}
 const u=new URL(start),params=u.searchParams
 const direct=params.has('spot')||params.has('place')||params.has('obj')||params.has('move')||(params.get('view')&&params.get('view')!=='home')||u.hash||location.hash
 if(!seen&&!direct&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 try{sessionStorage.setItem('dinFilm01','1')}catch{}
 show()
 }
})()
