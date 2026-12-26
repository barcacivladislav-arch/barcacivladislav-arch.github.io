(()=>{
 const q=(sel,n=document)=>n.querySelector(sel),all=(sel,n=document)=>[...n.querySelectorAll(sel)]
 const params=new URLSearchParams(location.search),back=q('header .index')
 if(params.has('from')&&!params.has('selection')&&['identity','all'].includes(params.get('from'))&&q('.arkStory,.vb9,.vb18')){
  const type=params.get('from'),layout=params.get('layout')==='grid'?'grid':'list'
  for(const a of all('a[href^="/work/ark"]')){
    const u=new URL(a.href)
    u.searchParams.set('from',type);u.searchParams.set('layout',layout)
    a.href=u.pathname+u.search+u.hash
  }
  for(const a of all('.arkStory a[href="/work/"],.arkStory a[href="/work/#ark"]'))a.href='/work/?type='+type+'&view='+layout+'#ark'
 }
 if(q('.arkStory'))return
 if(back&&!params.has('selection')&&['all','flagships','web','packaging','identity','campaigns','email'].includes(params.get('from'))){
  const u=new URL(back.href)
  u.searchParams.set('type',params.get('from'));u.searchParams.set('view',params.get('layout')==='grid'?'grid':'list')
  back.href=u.pathname+u.search+u.hash
  for(const a of all('footer a[href="/work/"]'))a.href=back.href
 }
 for(const a of all('nav a,nav .picker')){
  if(!a.offsetWidth)continue
  if(a.getBoundingClientRect().height<44)a.style.setProperty('min-height','44px')
 }
 const mobileNav=q('.vb3 nav,.vb4 nav,.vb10 nav')
 if(mobileNav){
  const anchors=all('a[href^="#"]:not([href="#top"])',mobileNav)
  const wrap=document.createElement('label'),select=document.createElement('select'),caption=document.createElement('span')
  wrap.className='vbChapters';caption.textContent='Chapters ↓'
  select.setAttribute('aria-label','Jump to chapter')
  select.add(new Option('Chapters',''))
  for(const a of anchors)select.add(new Option(a.textContent.trim(),a.hash))
  select.onchange=()=>{if(select.value)location.hash=select.value}
  wrap.append(caption,select)
  if(q('.pause,#pause',mobileNav))mobileNav.insertBefore(wrap,q('.pause,#pause',mobileNav))
  else mobileNav.append(wrap)
  const update=()=>{
    const active=anchors.find(a=>a.matches('.active,.on'))
    caption.textContent=active?active.textContent.trim()+' ↓':'Chapters ↓'
    select.value=active?.hash||''
  }
  const obs=new MutationObserver(update)
  for(const a of anchors)obs.observe(a,{attributes:true,attributeFilter:['class']})
  update()
 }
 const comp=q('.picker .compare-toggle')
 if(comp){
   const picker=comp.closest('.picker')
   function announce(){
    const h=q('.sample-copy h3',picker),c=q('.pinned .legend',picker)
    if(!h)return
    let label=q('.compared',h)
    if(!picker.classList.contains('compare')){label?.remove();return}
    if(!c||label)return
    label=document.createElement('span');label.className='compared'
    label.textContent=c.firstChild.textContent+' compared with'
    h.prepend(label)
   }
   new MutationObserver(announce).observe(picker,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})
 }
 let origin=null
 document.addEventListener('click',ev=>{
   if(q('dialog[open]'))return
   const target=ev.target.closest('button,a,[tabindex]')
   if(!ev.isTrusted&&target?.classList.contains('synced')&&origin?.classList.contains('viewWhole'))return
   if(target)origin=target
 },true)
 for(const d of all('dialog:not(#menu)')){
  const bar=q('header,.toolbar,.modalbar,.dialogtop,.bar',d)
  const frame=q('#canvas,.reader,#reader,#viewer,.canvas',d)
  if(!bar||!frame)continue
  d.classList.add('vbDialog');bar.setAttribute('data-vbbar','')
  frame.tabIndex=0
  const zoom=q('#enlarge',d)||document.createElement('button')
  if(!zoom.isConnected){zoom.type='button';bar.firstElementChild.after(zoom)}
  zoom.classList.add('vbZoom')
  const im=()=>q(':scope>img',frame)
  function scale(on,x=.5,y=.5){
   const pic=im()
   zoom.hidden=!pic
   zoom.textContent=on?'Zoom out':'Zoom in';zoom.setAttribute('aria-pressed',String(on))
   if(!pic){delete frame.dataset.vbzoom;return}
   frame.dataset.vbzoom=String(on)
   frame.classList.remove('large','detail')
   if(on){
    frame.scrollLeft=pic.offsetWidth*x-frame.clientWidth/2
    frame.scrollTop=pic.offsetHeight*y-frame.clientHeight/2
   }else{frame.scrollLeft=0;frame.scrollTop=0}
  }
  function toggle(e){
   if(!im())return
   e.preventDefault();e.stopImmediatePropagation()
   const r=im().getBoundingClientRect()
   const x=e.target===im()?(e.clientX-r.left)/r.width:.5
   const y=e.target===im()?(e.clientY-r.top)/r.height:Math.min(.5,(frame.scrollTop+frame.clientHeight/2)/r.height)
   scale(frame.dataset.vbzoom!=='true',x,y)
  }
  zoom.addEventListener('click',toggle,true)
  frame.addEventListener('click',e=>{if(e.target===im())toggle(e)},true)
  new MutationObserver(()=>scale(false)).observe(frame,{childList:true})
  const close=q('button[aria-label^="Close"],.close,#close',bar)
  if(close){close.setAttribute('aria-label','Close viewer');close.textContent='Close ×'}
  d.addEventListener('close',()=>{
   const saved=origin
   if(saved?.isConnected)requestAnimationFrame(()=>{if(!q('dialog[open]')&&saved.getClientRects().length)saved.focus({preventScroll:true})})
  })
  d.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();d.close()}
  })
 }
})()
