;(() => {
 const en=document.documentElement.lang==='en'
 const {ga4:id,analyticsHost,ads:adsId,adsBooking}=window.sansheConfig || {}
 const active=!!analyticsHost && location.hostname===analyticsHost && /^G-[A-Z0-9]+$/.test(id)
 const adsOn=/^AW-\d+$/.test(adsId||'') && /^[\w-]+$/.test(adsBooking||'')
 const policy=en?'privacy.html#cookies':'prywatnosc.html#cookies'
 const key='sanshe.choice.v2'
 const keep=180*86400
 function saved(){
   if(!active)return null
   try{
    const v=JSON.parse(localStorage.getItem(key))
    return v && v.until>Date.now() && typeof v.yes==='boolean' ? v : null
   }catch{return null}
 }
 function choice(){const v=saved();return v?v.yes:null}
 function adsOk(){const v=saved();return adsOn && !!v && v.yes && v.ads===true}
 function drop(names){
  for(const name of names)for(const where of ['','; Domain='+location.hostname,'; Domain=.'+location.hostname])document.cookie=name+'=; Max-Age=0; Path=/'+where+'; SameSite=Lax'
 }
 try{localStorage.removeItem('sanshe.choice.v1')}catch{}
 const panel=document.createElement('aside')
 panel.className='cookieChoice'
 panel.hidden=true
 panel.setAttribute('aria-label',en?'Cookie settings':'Ustawienia cookies')
 const title=en?'Cookie settings':'Ustawienia cookies'
 const info=en?('With your permission, we use Google Analytics to measure page views and clicks on booking, phone and directions links.'+(adsOn?' Separately, you can allow Google Ads, so we can see which ads lead to bookings.':'')+' You can change your choice at any time.'):('Za Twoją zgodą użyjemy Google Analytics do pomiaru odsłon i kliknięć w rezerwację, telefon oraz trasę do salonu.'+(adsOn?' Osobno możesz zgodzić się na Google Ads: sprawdzamy wtedy, które reklamy prowadzą do rezerwacji.':'')+' W każdej chwili możesz zmienić decyzję.')
 const off=en?'Optional cookies are off. This site does not currently run analytics or advertising tags.':'Opcjonalne cookies są wyłączone. Strona nie uruchamia obecnie narzędzi analitycznych ani reklamowych.'
 panel.innerHTML='<strong>'+title+'</strong><p>'+(active?info:off)+'</p><a href="'+policy+'">'+(en?'Privacy policy':'Polityka prywatności')+'</a><div></div>'
 const root=document.createElement('div')
 document.body.append(root)
 const shadow=root.attachShadow({mode:'open'})
 shadow.innerHTML='<style>aside{background:#D8D2CB;border:1px solid #000;color:#000;padding:24px;box-sizing:border-box;font:15px/1.5 Inter,Arial,sans-serif;position:fixed;inset:auto 12px 12px auto;width:min(440px,100% - 24px);z-index:10000;max-height:85svh;overflow:auto}strong{font:400 14px/1.3 Nevolasty,sans-serif;text-transform:uppercase;letter-spacing:.075em}p{margin:10px 0}a{color:inherit}div{display:flex;flex-wrap:wrap;gap:4px 28px;margin-top:14px}button{font:400 14px/1 Nevolasty,sans-serif;text-transform:uppercase;letter-spacing:.075em;color:inherit;min-height:44px;background:none;border:0;padding:0;cursor:pointer;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:6px;text-decoration-color:transparent;transition:text-decoration-color .25s ease-out}button:hover,button:focus-visible{text-decoration-color:currentColor}</style>'
 shadow.append(panel)
 let activated=false,opener
 function tag(){window.dataLayer.push(arguments)}
 function traffic(){
  const input=new URLSearchParams(location.search), labels=new URLSearchParams()
  for(const key of ['utm_source','utm_medium','utm_campaign','utm_content']){
   const v=input.get(key)
   if(v && /^[a-z][a-z0-9._-]{0,62}$/i.test(v) && !/\d{7}/.test(v))labels.set(key,v)
  }
  let ref=''
  try{
   const u=new URL(document.referrer)
   if(/^https?:$/.test(u.protocol)&&u.origin!==location.origin)ref=u.origin+'/'
  }catch{}
  return {labels,ref}
 }
 function start(){
  if(!active||activated)return
  activated=true
  const ads=adsOk(), adState=ads?'granted':'denied'
  window['ga-disable-'+id]=false
  window.dataLayer=window.dataLayer||[]
  tag('consent','default',{analytics_storage:'granted',ad_storage:adState,ad_user_data:adState,ad_personalization:'denied'})
  tag('js',new Date())
  const {labels,ref}=traffic()
  const shown=new URLSearchParams(labels)
  if(ads)for(const k of ['gclid','gbraid','wbraid']){
   const v=new URLSearchParams(location.search).get(k)
   if(v && /^[\w-]{10,300}$/.test(v))shown.set(k,v)
  }
  const clean=location.origin+location.pathname+(shown.size?'?'+shown:'')
  const sessionKey='sanshe.source.v1'
  let params=labels
  try{
   if(!labels.has('utm_source')&&ref){
    const h=new URL(ref).hostname
    if(/(^|\.)google\.(com|pl)$/.test(h))params=new URLSearchParams('utm_source=google&utm_medium=organic')
    else if(/(^|\.)(instagram|facebook)\.com$/.test(h))params=new URLSearchParams({utm_source:h.split('.').slice(-2)[0],utm_medium:'social'})
    else sessionStorage.removeItem(sessionKey)
   }
   if(params.has('utm_source'))sessionStorage.setItem(sessionKey,JSON.stringify([Date.now(),params.toString()]))
   else if(!ref){
    const [ts,query]=JSON.parse(sessionStorage.getItem(sessionKey)||'[]')
    if(Date.now()-ts<1800000)params=new URLSearchParams(query)
   }
  }catch{}
  document.addEventListener('click',e=>{
   const a=e.target.closest('a[data-reserve]')
   if(!a||choice()===false||a.hostname!=='sanshe.altegio.me')return
   const dest=new URL(a.href)
   for(const [k,v] of params)if(/^utm_(source|medium|campaign|content)$/.test(k)&&/^[a-z][a-z0-9._-]{0,62}$/i.test(v)&&!/\d{7}/.test(v))dest.searchParams.set(k,v)
   a.href=dest.href
  },true)
  tag('config',id,{allow_google_signals:false,allow_ad_personalization_signals:false,cookie_domain:'none',cookie_expires:keep,cookie_update:false,page_location:clean,page_referrer:ref,send_page_view:true})
  if(ads)tag('config',adsId,{allow_ad_personalization_signals:false})
  const src=document.createElement('script')
  src.async=true;src.src='https://www.googletagmanager.com/gtag/js?id='+id;document.head.append(src)
 }
 function choose(yes,ads){
  panel.hidden=true;opener?.focus()
  if(!active)return
  ads=!!(yes&&ads&&adsOn)
  const was=saved(), same=!!was && was.yes===yes && !!was.ads===ads
  try{localStorage.setItem(key,JSON.stringify({yes,ads,until:Date.now()+keep*1000}))}catch{}
  if(!ads)drop(['_gcl_au','_gcl_aw','_gcl_gb','_gcl_gs','_gcl_ag'])
  if(!yes){
   window['ga-disable-'+id]=true
   drop(['_ga','_ga_'+id.slice(2)])
   try{sessionStorage.removeItem('sanshe.source.v1')}catch{}
  }
  if(activated){if(!same)location.reload();return}
  if(yes)start()
 }
 function action(label,yes,ads){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>choose(yes,ads);panel.querySelector('div').append(b)
 }
 if(active){
  if(adsOn){
   action(en?'Decline':'Odrzuć',false,false)
   action(en?'Analytics only':'Tylko analityka',true,false)
   action(en?'Analytics and ads':'Analityka i reklama',true,true)
  }else{
   action(en?'Decline analytics':'Odrzuć analitykę',false,false)
   action(en?'Allow analytics':'Zezwól na analitykę',true,false)
  }
  if(choice()===true)start()
  else if(choice()===null)panel.hidden=false
  window.addEventListener('storage',e=>{if(e.key===key)location.reload()})
 }else action(en?'Close':'Zamknij',false)
 function show(e){
  opener=e.currentTarget
  panel.hidden=false;panel.querySelector('button').focus()
 }
 const area=document.getElementById('cookies')
 if(area){
  const b=document.createElement('button');b.textContent=title
  b.style.cssText='font:inherit;min-height:44px;padding:0;border:0;background:none;color:inherit;cursor:pointer;text-decoration:underline;text-underline-offset:5px'
  b.onclick=show;area.append(b)
 }
 panel.querySelector('a').onclick=()=>panel.hidden=true
 panel.onkeydown=e=>{if(e.key==='Escape'){panel.hidden=true;opener?.focus()}}
 document.addEventListener('click',e=>{
  if(!activated||choice()===false)return
  const a=e.target.closest('a')
  if(!a)return
  let ev=a.protocol==='tel:'?'phone_click':a.hasAttribute('data-reserve')?'booking_open':a.pathname.startsWith('/maps/dir')?'directions_click':/\/(prices|cennik)\.html$/.test(a.pathname)?'prices_open':null
  if(ev)tag('event',ev,{language:en?'en':'pl'})
  if(ev==='booking_open'&&adsOk())tag('event','conversion',{send_to:adsId+'/'+adsBooking,value:1,currency:'PLN'})
 },true)
})()
