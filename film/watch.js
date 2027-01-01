// Страницы серий (/ru|lv|en/serial/…): переход к секунде по ?t= и по тексту, запасной адрес видео
{
 const v=document.getElementById('episode')
 let at=0
 const go=s=>{at=s;v.currentTime=s}
 const t=parseFloat(new URLSearchParams(location.search).get('t'))
 if(t>0)go(t)
 v.addEventListener('timeupdate',()=>{if(v.currentTime>0)at=v.currentTime})
 // Копии на сайте может не оказаться, если при выкладке она не скачалась
 v.addEventListener('error',()=>{
  const spare=v.dataset.fallback
  if(!spare)return
  delete v.dataset.fallback
  const s=at;v.src=spare;if(s)v.currentTime=s
  v.play().catch(()=>{})
 })
 document.querySelector('.script').addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  go(+b.dataset.t+.05)
  v.play().catch(()=>{})
  v.scrollIntoView({block:'center'})
 })
}
