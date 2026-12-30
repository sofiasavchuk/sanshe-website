(()=>{
const clock=document.querySelector('.town time')
const format=new Intl.DateTimeFormat('pl-PL',{timeZone:'Europe/Warsaw',hour:'2-digit',minute:'2-digit'})
function tick(){clock.textContent=format.format(new Date())}
if(clock){tick();setInterval(tick,15000)}
function scroll(){
 const pos=window.scrollY
 document.documentElement.style.setProperty('--read',Math.min(1,pos/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
}
window.addEventListener('scroll',scroll,{passive:true});scroll()
})()
const languageLink=document.querySelector('header .language')
if(languageLink&&!document.querySelector('.catalogGrid')){
 const other=languageLink.getAttribute('href')
 function matchSection(){
  const sections=[...document.querySelectorAll('main section[id]')]
  const active=sections.filter(section=>section.getClientRects().length&&section.getBoundingClientRect().top<=innerHeight*.35).pop()
  languageLink.href=other+(active && active.id!=='start'?'#'+active.id:'')
 }
 matchSection()
 window.addEventListener('scroll',matchSection,{passive:true})
 window.addEventListener('pageshow',matchSection)
}

/* Keep the visible price category in reach while scrolling. */
if(document.querySelector('.catalogGrid')){
 const nav=document.querySelector('.jump'), links=[...nav.querySelectorAll('a')]
 const groups=links.map(a=>document.querySelector(a.hash))
 const header=document.querySelector('header'),side=nav.closest('aside')
 const other=languageLink.getAttribute('href').split('#')[0]
 function edges(){
  nav.parentElement.classList.toggle('has-next',nav.scrollLeft+nav.clientWidth<nav.scrollWidth-2)
  nav.parentElement.classList.toggle('has-prev',nav.scrollLeft>2)
 }
 nav.addEventListener('scroll',edges,{passive:true})
 let current,scheduled=false
 function sync(){
  scheduled=false
  const limit=(getComputedStyle(side).position==='sticky'&&innerWidth<=760?side:header).getBoundingClientRect().bottom+36
  const visible=groups.filter(g=>!g.hidden)
  let group=visible.filter(g=>g.getBoundingClientRect().top<=limit).pop()||visible[0]
  if(scrollY>0&&scrollY+innerHeight>=document.documentElement.scrollHeight-3)group=visible.at(-1)
  edges()
  languageLink.href=other+(group?'#'+group.id:'')
  if(current===group)return
  current=group
  const active=links[groups.indexOf(group)]
  for(const a of links)if(a===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')
  if(active&&nav.scrollWidth>nav.clientWidth){
   const b=active.getBoundingClientRect(),r=nav.getBoundingClientRect()
   if(b.left<r.left||b.right>r.right)nav.scrollLeft+=b.left-r.left-(r.width-b.width)/2
  }
 }
 function update(){if(!scheduled){scheduled=true;requestAnimationFrame(sync)}}
 for(const event of ['scroll','resize','pageshow','hashchange'])window.addEventListener(event,update,{passive:true})
 document.querySelector('#find').addEventListener('input',()=>{if(innerWidth<=760&&document.querySelector('.catalogGrid').getBoundingClientRect().top<header.offsetHeight)window.scrollTo({top:document.querySelector('.catalogGrid').getBoundingClientRect().top+scrollY-header.offsetHeight,behavior:'instant'});update()})
 document.querySelector('#reset').addEventListener('click',update)
 nav.addEventListener('click',update)
 document.addEventListener('toggle',update,true)
 document.fonts.ready.then(update)
}

;(() => {
 const template=document.querySelector('#salon-player')
 if(!template)return
 const film=template.content.firstElementChild
 const video=film.querySelector('video')
 const sound=film.querySelector('.sound'),toggle=film.querySelector('.playback')
 const en=document.documentElement.lang==='en'
 const mobile=matchMedia('(max-width:768px)'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let userPaused=false,visible=false,requested=false,run=0
 video.muted=true
 function render(){
  const quiet=video.muted||video.paused
  film.classList.toggle('quiet',quiet)
  film.classList.toggle('paused',video.paused)
  sound.querySelector('span').textContent=quiet?(en?'Sound on':'Włącz dźwięk'):(en?'Mute':'Wycisz')
  toggle.setAttribute('aria-label',video.paused?(en?'Play video':'Odtwórz film'):(en?'Pause video':'Wstrzymaj film'))
 }
 function stop(){run++;video.pause();render()}
 async function play(){
  const seq=++run
  if(!video.hasAttribute('src'))video.src='salon.mp4'
  try{await video.play()}catch(err){
   if(seq!==run||err.name==='AbortError')return
   if(!video.muted&&err.name==='NotAllowedError'){
    video.muted=true
    try{await video.play()}catch{}
   }
  }
  render()
 }
 function sync(){
  if(!visible||document.hidden){stop();return}
  if(!userPaused&&(requested||(!reduced.matches&&!navigator.connection?.saveData)))play()
 }
 sound.onclick=()=>{
  requested=true;userPaused=false
  video.muted=video.paused?false:!video.muted
  if(video.paused)play()
  render()
 }
 toggle.onclick=()=>{
  requested=true;userPaused=!video.paused
  if(userPaused)stop();else play()
 }
 for(const evt of ['playing','pause','volumechange'])video.addEventListener(evt,render)
 video.addEventListener('error',()=>film.classList.add('failed'))
 function filmAction(){
  if(mobile.matches)return
  if(video.paused){video.muted=false;toggle.onclick()}
  else sound.onclick()
 }
 film.onclick=filmAction
 film.onkeydown=e=>{
  if(mobile.matches||!['Enter',' '].includes(e.key))return
  e.preventDefault()
  if(e.key===' ')toggle.onclick()
  else filmAction()
 }
 const watcher=new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting&&entry.intersectionRatio>=.24;sync()
 },{threshold:[0,.24]})
 function place(){
  watcher.disconnect();visible=false;stop()
  document.querySelector(mobile.matches?'.film-background':'.film-service').append(film)
  if(mobile.matches){
   film.removeAttribute('tabindex');film.removeAttribute('role');film.removeAttribute('aria-label')
  }else{
   film.tabIndex=0;film.setAttribute('role','button')
   film.setAttribute('aria-label',en?'Sound on or off. Space to pause or play.':'Włącz lub wyłącz dźwięk. Spacja zatrzymuje lub wznawia film.')
  }
  watcher.observe(film)
 }
 place()
 mobile.addEventListener('change',place)
 reduced.addEventListener('change',()=>{if(reduced.matches&&!requested)stop();else sync()})
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pagehide',stop)
 window.addEventListener('pageshow',sync)
})()
;(()=>{
 const more=document.querySelector('#faq-toggle'),extra=document.querySelector('#more-faq')
 if(!more)return
 const label=more.textContent
 more.onclick=()=>{
  const opening=extra.hidden
  extra.hidden=!opening
  more.setAttribute('aria-expanded',String(opening))
  more.textContent=opening?(document.documentElement.lang==='pl'?'Mniej pytań':'Fewer questions'):label
  if(opening)extra.querySelector('summary').focus({preventScroll:true})
  else more.scrollIntoView({block:'center'})
 }
 const strip=document.querySelector('.marks')
 strip?.addEventListener('keydown',event=>{
  if(!['ArrowLeft','ArrowRight'].includes(event.key))return
  const next=event.key==='ArrowRight'?event.target.nextElementSibling:event.target.previousElementSibling
  if(next){event.preventDefault();next.focus()}
 })
})()

/* v50: строка записи внизу экрана на телефоне */
;(()=>{
 const bar=document.querySelector('.reserve-bar')
 if(!bar||!('IntersectionObserver' in window))return
 const quiet=new Set()
 const watch=[document.querySelector('#start'),document.querySelector('#kontakt'),document.querySelector('.catalogTitle')].filter(Boolean)
 const io=new IntersectionObserver(list=>{
  for(const e of list)e.isIntersecting?quiet.add(e.target):quiet.delete(e.target)
  document.body.classList.toggle('reserve-on',quiet.size===0)
 },{threshold:.15})
 watch.forEach(el=>io.observe(el))
})()

/* v52: видео сертификата и фасада играют только в кадре и только если анимации не отключены */
;(()=>{
 const films=document.querySelectorAll('.voucher-film,.salon-bg')
 if(!films.length||!('IntersectionObserver' in window))return
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const io=new IntersectionObserver(list=>{for(const e of list){if(e.isIntersecting){e.target.play().catch(()=>{})}else e.target.pause()}},{threshold:.15})
 films.forEach(v=>io.observe(v))
})()
