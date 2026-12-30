const isEnglish=document.documentElement.lang==='en'
const pressLabel=isEnglish?'All features':'Wszystkie publikacje'
const reservationUrl=window.sansheConfig?.bookingEnabled ? window.sansheConfig.bookingForm : ''
const $=s=>document.querySelector(s)
const d=$('dialog')
function links(){
 const live=Boolean(reservationUrl)
 document.querySelectorAll('[data-reserve]').forEach(a=>{
  a.href=reservationUrl||'tel:+48530680970'
  if(live){a.target='_blank';a.rel='noopener noreferrer'}
  else a.removeAttribute('target')
  a.setAttribute('aria-label',live?(isEnglish?'Book online':'Rezerwacja online'):(isEnglish?'Book by phone':'Rezerwacja telefoniczna'))
 })
 document.querySelectorAll('[data-art]').forEach(e=>e.hidden=!(live&&window.sansheConfig.nailArtEnabled))
 document.querySelectorAll('[data-online]').forEach(e=>e.hidden=!live)
}
function panel(id){

 $('#title').textContent=(isEnglish?{menu:'Menu',work:'Careers',privacy:'Privacy policy',rules:'Salon policies'}:{menu:'Menu',work:'Kariera',privacy:'Prywatność',rules:'Regulamin'})[id]
 $('.inside').replaceChildren($('#'+id).content.cloneNode(true));links()
 if(!d.open)d.showModal()
 d.scrollTop=0;$('.close').focus()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a,button')
 if(!a){if(e.target===d&&e.clientX>d.getBoundingClientRect().right)d.close();return}
 if(a.matches('.close'))d.close()
 if(a.dataset.panel)panel(a.dataset.panel)

 if(a.matches('a[href^="#"]')){
 if(d.open)d.close()

 }
})
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');reveal.unobserve(e.target)}}),{threshold:0.03})
document.querySelectorAll('.reveal').forEach(el=>reveal.observe(el))
function topbar(){document.body.classList.toggle('scrolled',scrollY>innerHeight*.63)}
window.addEventListener('scroll',topbar,{passive:true});topbar();links()

const input=$('#find')
if(input){
 const normalize=s=>s.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/mesk[ia]/g,'mesk').replace(/hybryd[a-z]*/g,'hybryd').replace(/lamin[a-z]*/g,'lamin')
 const aliases={pmu:'pmu makijaz permanentny permanent makeup',brwi:'brwi brow brows eyebrow eyebrows',rzesy:'rzesy lash lashes eyelash eyelashes',depilacja:'depilacja waxing',nitkowanie:'nitkowanie threading',komplety:'duo komplet combo'}
 function filter(){
  const words=normalize(input.value.trim()).split(/\s+/)
  let count=0
  for(const section of document.querySelectorAll('.group')){
   let visible=0
   for(const item of section.querySelectorAll('.rate')){
    const title=section.querySelector('h2').textContent
    const service=item.querySelector('.serviceName')
    const name=normalize([title,aliases[section.id],service?.firstChild?.textContent,service?.querySelector('small')?.textContent,service?.querySelector('em')?.textContent,item.classList.contains('paired')?'standard top':'',service?'':item.textContent].join(' '))
    item.hidden=!words.every(w=>name.includes(w))
    if(!item.hidden)visible++
   }
   count+=visible
   const extra=section.querySelector('h3');if(extra)extra.hidden=![...section.querySelectorAll('h3 ~ .rate')].some(el=>!el.hidden);section.hidden=!visible
  }
  $('#empty').hidden=count>0
  $('#reset').hidden=!input.value
 }
 function clearFilter(){input.value='';filter()}
 input.oninput=filter
 $('#reset').onclick=()=>{clearFilter();input.focus()}
 document.querySelectorAll('.jump a').forEach(a=>a.onclick=clearFilter)
 window.addEventListener('hashchange',()=>{clearFilter();document.getElementById(location.hash.slice(1))?.scrollIntoView()})
}

const pressPanel=$('#articles')
if(pressPanel){
 const publishers=[...document.querySelectorAll('.marks button')]
 const all=$('#showPress')
 let active=null
 function present(source){
  active=active===source?null:source
  pressPanel.hidden=!active
  publishers.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.source===active)))
  all.setAttribute('aria-expanded',String(active==='all'))
  if(!all.closest('h2'))all.textContent=active==='all'?(isEnglish?'Hide features':'Ukryj publikacje'):pressLabel
  if(!active)return
  let count=0
  for(const entry of pressPanel.querySelectorAll('[data-publisher]')){
   entry.hidden=active!=='all'&&entry.dataset.publisher!==active
   if(!entry.hidden)count++
  }
  $('.pressHeading span').textContent=(active==='all'?pressLabel:active)+' ('+count+')'
  const top=$('.marks').getBoundingClientRect().top
  if(pressPanel.getBoundingClientRect().top>innerHeight-180||top<$('header').offsetHeight)
   $('.marks').scrollIntoView({block:'start'})
 }
 publishers.forEach(b=>b.onclick=()=>present(b.dataset.source))
 all.onclick=()=>present('all')
 $('#hidePress').onclick=()=>{
  const back=publishers.find(b=>b.dataset.source===active)||all
  present(null);back.focus()
 }
}
