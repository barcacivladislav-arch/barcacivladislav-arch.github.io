(()=>{
 'use strict'
 const q=(s,root=document)=>root.querySelector(s),all=(s,root=document)=>[...root.querySelectorAll(s)]
 function swipe(el,move){
  let x,y,ok
  el.addEventListener('touchstart',ev=>{ok=ev.touches.length===1;x=ev.touches[0].clientX;y=ev.touches[0].clientY},{passive:true})
  el.addEventListener('touchend',ev=>{
   if(!ok||ev.touches.length)return
   const dx=ev.changedTouches[0].clientX-x,dy=ev.changedTouches[0].clientY-y
   if(Math.abs(dx)>44&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1)
  },{passive:true})
 }
 function picker(sel,sets=[],options={}){
  const btns=all(sel+' button')
  let pos=0
  function select(index,focus=false){
   pos=(index+btns.length)%btns.length
   btns.forEach((b,j)=>b.setAttribute('aria-pressed',j===pos))
   sets.forEach(name=>all(name+' > .cmPane').forEach((el,k)=>el.hidden=pos!==k))
   if(options.update)options.update(pos)
   if(focus)btns[pos].focus({preventScroll:true})
  }
  btns.forEach((b,j)=>{
   b.onclick=()=>select(j)
   b.onkeydown=e=>{
    const i={ArrowLeft:pos-1,ArrowRight:pos+1,Home:0,End:btns.length-1}[e.key]
    if(i===undefined)return
    e.preventDefault();select(i,true)
   }
  })
  if(options.swipe)swipe(q(options.swipe),inc=>select(pos+inc))
  if(options.arrows)all(options.arrows+' button').forEach((b,j)=>b.onclick=()=>select(pos+(j?1:-1)))
  select(options.initial||0)
  return select
 }
 const tour=q('#ecommerce-tour'),mobile=matchMedia('(max-width:700px)')
 let device=mobile.matches?1:0
 function sync(){
  tour.dataset.device=device
  const screen=q('.cmMachine:nth-child('+(device+1)+') .cmPane:not([hidden]) .cmPage')
  const im=q('img',screen),full=q('.cmSee button')
  full.dataset.art=screen.dataset.original;full.dataset.caption=screen.dataset.label
  full.classList.toggle('mobileScreen',device===1)
  screen.scrollTop=0
 }
 const route=picker('.cmRoute',['.cmDesk .cmGlass','.cmMobile .cmGlass','.cmNotes'],{arrows:'.cmLegend .cmArrow',swipe:'.cmStudio',update:sync})
 const choose=picker('.cmDevice',[],{initial:device,update:i=>{device=i;sync()}})
 mobile.addEventListener('change',ev=>choose(ev.matches?1:0))
 // Link the collection call to action and the living-room photograph on each original layout.
 const hit=(el,box,name,index)=>{
  const b=document.createElement('button')
  b.type='button';b.className='cmHit';b.setAttribute('aria-label',name)
  Object.assign(b.style,{position:'absolute',left:box[0]+'%',top:box[1]+'%',width:box[2]+'%',height:box[3]+'%'})
  b.onclick=()=>{route(index);q('.cmMachine:nth-child('+(device+1)+') .cmPane:not([hidden]) .cmPage').focus({preventScroll:true})}
  el.append(b)
 }
 const base='/assets/comod-study/', reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const watch=new IntersectionObserver(entries=>{
   for(const {target:img,isIntersecting} of entries)if(isIntersecting){
    img.srcset=img.dataset.sources;img.src=img.dataset.file;watch.unobserve(img)
   }
 },{rootMargin:'320px'})
 all('img[data-file]').forEach(img=>watch.observe(img))
 const activePage=()=>q('.cmMachine:nth-child('+(device+1)+') .cmPane:not([hidden]) .cmPage')
 all('.cmMachine').forEach((el,m)=>{
  const [home,rooms,living]=all('.cmPaper',el)
  hit(home,m?[32,5.66,36,.49]:[4.64,6.6,12.1,.48],'Browse the catalogue',1)
  hit(home,m?[0,10.64,57,2.38]:[3.32,12.7,30.1,4.14],'Open Living & Relaxare',2)
  hit(rooms,m?[0,10.5,57,6.98]:[3.32,14.01,29.8,9.58],'Explore the living room',2)
  hit(living,m?[4,28.25,44,10.8]:[3.32,34.8,22.3,18.75],'View the Starlight sofa',3)
  hit(rooms,m?[4,28.7,44,8]:[3.32,45.55,24,14.41],'View the Starlight sofa',3)
 })
 const visit=q('.cmVisit button')
 let job=0,walking=false
 function halt(){
  job++;walking=false
  visit.classList.remove('moving')
  q('span',visit).textContent='Follow a shopper'
  all('.cmPaper .focusPiece').forEach(el=>el.classList.remove('focusPiece'))
 }
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 function focusPiece(){
  const el=q('.cmHit:last-child',activePage())
  el?.classList.add('focusPiece')
 }
 async function walk(){
  if(walking)return halt()
  walking=true
  let ticket=++job
  visit.classList.add('moving')
  q('span',visit).textContent='Stop tour'
  const box=q('.cmStudio')
  if(box.getBoundingClientRect().bottom>innerHeight) box.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'})
  route(0)
  for(const [index,top,hold] of [[0,0,1050],[0,device?2.91:.802,1450],[2,0,850],[2,device?1.52:.49,1350],[3,device?2.1:0,1750]]){
   if(ticket!==job)return
   if((index&&top===0)||index===3){all('.focusPiece',tour).forEach(el=>el.classList.remove('focusPiece'));route(index)}
   const screen=activePage()
   if(top>0){
    if(index===3){await wait(670);if(ticket!==job)return}
    screen.scrollTo({top:screen.clientWidth*top,behavior:reduced.matches?'instant':'smooth'})
    await wait(reduced.matches?0:680)
    if(ticket!==job)return
    if(index!==3)focusPiece()
   }
   await wait(hold)
  }
  if(ticket===job)halt()
 }
 visit.onclick=walk
 for(const event of ['pointerdown','wheel','keydown','click'])tour.addEventListener(event,e=>{
  if(walking&&!visit.contains(e.target))halt()
 },{passive:true,capture:true})
 const player=q('.cmMacro video'),toggle=q('.cmLinePlay'),dial=q('.cmPlayer input'),poster=q('.cmMacro img')
 const setPlay=t=>{q('span',toggle).textContent=t;toggle.classList.toggle('moving',t==='Pause')}
 const media=new Map()
 function load(v,file){
  if(!media.has(v))media.set(v,(async()=>{
   let url=base+file+'.mp4'
   if(['127.0.0.1','localhost','[::1]'].includes(location.hostname)){
    const r=await fetch(url)
    if(!r.ok)throw Error(r.status)
    url=URL.createObjectURL(await r.blob())
   }
   v.preload='auto';v.src=url;v.load()
  })())
  return media.get(v)
 }
 const prepare=()=>load(player,'line-'+(mobile.matches?552:816))
 function updateLine(){
  dial.value=Math.round(player.currentTime*24)
  dial.setAttribute('aria-valuetext', dial.value<39?'Upholstery detail':dial.value<84?'Chair profile':'Chair symbol')
 }
 player.onplaying=()=>{setPlay('Pause');player.classList.add('visible')}
 player.onpause=()=>setPlay(player.ended||player.currentTime>4.09?'Replay':'Continue')
 player.onended=()=>{setPlay('Replay');updateLine()}
 player.ontimeupdate=()=>{if(!player.paused)updateLine()}
 player.onseeked=()=>{if(!reduced.matches){player.classList.add('visible');updateLine();if(player.paused)setPlay(player.currentTime>4.09?'Replay':'Continue')}}
 function showEnd(end){
  player.pause();player.classList.remove('visible');if(player.readyState>0&&!end)player.currentTime=0
  poster.removeAttribute('srcset');poster.src=base+(end?'end':'line')+'-816.webp'
  poster.alt=end?'COMOD chair symbol in gold':'Walnut arm and brass pin'
  dial.value=end?99:0;setPlay(end?'Show detail':'Show symbol')
 }
 async function scrub(){
  if(reduced.matches){showEnd(+dial.value>=50);return}
  try{await prepare()}catch{return showEnd(+dial.value>=50)};player.pause()
  const t=+dial.value/24
  if(player.readyState<1){player.onloadedmetadata=()=>{player.currentTime=t}}
  else player.currentTime=t
  setPlay(t>4?'Replay':'Continue')
 }
 dial.oninput=scrub
 if(reduced.matches){dial.hidden=true;setPlay('Show symbol')}
 reduced.onchange=()=>{dial.hidden=reduced.matches;showEnd(false);if(!reduced.matches)setPlay('From detail to logo')}
 toggle.onclick=async()=>{
  if(reduced.matches)return showEnd(+dial.value===0)
  if(!player.paused){player.pause();return}
  try{await prepare()}catch{return showEnd(+dial.value===0)}
  player.onloadedmetadata=null
  if(player.ended||player.currentTime>4.09)player.currentTime=0
  player.play().catch(()=>{if(player.error)showEnd(+dial.value===0)})
 }
 player.onerror=()=>{dial.hidden=true;toggle.onclick=()=>showEnd(+dial.value===0);showEnd(true)}
 const track=q('.cmTrack'),still=q('img',track),clips=all('video',track),frames=[3,33,80]
 let selected=0,serial=0
 const pan=(el,frame)=>{
  const t=Math.max(0,Math.min(1,(frame-36)/39))
  el.style.setProperty('--pan',(44+43*t*t*(3-2*t))+'%')
 }
 const names=['Aubergine upholstery against walnut','Honey upholstery in warm light','Moss upholstery in daylight']
 const change=async n=>{
  if(n===selected)return
  const from=selected,version=++serial
  selected=n
  clips.forEach(v=>{v.pause();v.onseeked=null;v.onloadedmetadata=null;v.ontimeupdate=null})
  let reverse=n<from,v=clips[+reverse],dim=mobile.matches?864:1312
  const dest=new Image()
  dest.src=base+'room'+String(frames[n]).padStart(3,'0')+'-'+dim+'.webp'
  function finish(){
   if(version!==serial)return
   v.pause()
   pan(still,frames[n]);still.removeAttribute('srcset');still.src=dest.src;still.alt=names[n]
   still.decode().catch(()=>{}).then(()=>{if(version===serial)clips.forEach(clip=>clip.classList.remove('visible'))})
  }
  if(reduced.matches||navigator.connection?.saveData)return finish()
  let first=(reverse?83-frames[from]:frames[from])/24,last=(reverse?83-frames[n]:frames[n])/24
  function time(){
   if(version!==serial||v.paused)return
   pan(v,reverse?83-v.currentTime*24:v.currentTime*24)
   if(v.currentTime>=last-.01)return finish()
   requestAnimationFrame(time)
  }
  v.onerror=finish;v.onended=finish
  const start=()=>{
   v.onseeked=()=>{
    if(version!==serial)return
    v.onseeked=null
    pan(v,frames[from])
    clips.forEach(clip=>clip.classList.toggle('visible',clip===v))
    v.play().then(time).catch(finish)
   }
   v.currentTime=first
  }
  try{await load(v,(reverse?'west':'east')+'-'+dim)}catch{return finish()}
  if(version!==serial)return
  if(v.readyState>=1)start()
  else v.onloadedmetadata=start
 }
 picker('.cmSwatches',[],{swipe:'.cmTrack',update:change})
 const sight=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting)return
  if(e.target===q('.cmMacro')&&!player.paused)player.pause()
  if(e.target===q('.cmStudio')&&walking)halt()
 }))
 sight.observe(q('.cmMacro'));sight.observe(q('.cmStudio'))
 document.addEventListener('visibilitychange',()=>{if(document.hidden){player.pause();halt()}})


 picker('.cmAngles',['.cmPhotos'],{swipe:'.cmPhotos'})
 picker('.cmColour',['.cmSets'],{swipe:'.cmSets'})
 picker('.cmAds',['.cmMedia'],{arrows:'.cmSeries .cmArrow',swipe:'.cmMedia'})
 picker('.cmPaths',[],{swipe:'.cmFan',update:i=>{
  q('.cmFan').dataset.front=i
  all('.cmPaths p').forEach((el,j)=>el.hidden=j!==i)
  all('.cmMini').forEach((el,j)=>{
   el.setAttribute('aria-pressed',j===i)
   el.onclick=()=>q('.cmPaths > div:nth-child('+(j+1)+') button').click()
  })
 }})
 const read=q('.cmQty output'),[dec,inc]=all('.cmQty button'),pay=q('.cmBuy'),edit=q('.cmReceipt button')
 let quantity=1
 const cost=()=>new Intl.NumberFormat('en-GB').format(4200*quantity)+' lei'
 function count(n){
  quantity=Math.max(1,Math.min(9,n))
  read.value=quantity;dec.disabled=quantity===1;inc.disabled=quantity===9
  q('.cmSum span').textContent=quantity===1?'Free delivery from 5,000 lei':'Free delivery included'
  q('.cmSum strong').textContent=cost()
 }
 function receipt(added){
  q('.cmReceipt').hidden=!added;q('.cmAmount').hidden=added;q('.cmSum').hidden=added
  q('.cmReceipt div').textContent=added?quantity+(quantity===1?' chair':' chairs')+' in basket · '+cost():''
  ;(added?edit:pay).focus({preventScroll:true})
 }
 dec.onclick=()=>count(quantity-1);inc.onclick=()=>count(quantity+1)
 pay.onclick=()=>receipt(true);edit.onclick=()=>receipt(false)
 const range=q('.cmGuide input'),reveal=q('.cmReveal')
 function expose(value){
  range.value=value
  range.setAttribute('aria-valuetext',range.value+'% symbol')
  q('.cmFrom').style.setProperty('--wipe',range.value+'%')
 }
 range.oninput=()=>expose(range.value)
 all('.cmGuide button').forEach(btn=>btn.onclick=()=>expose(btn.dataset.end))
 const drag=ev=>{
  const rect=reveal.getBoundingClientRect()
  expose(Math.round(100*(ev.clientX-rect.left)/rect.width))
 }
 reveal.onpointerdown=ev=>{
  if(ev.isPrimary&&ev.button===0){reveal.setPointerCapture(ev.pointerId);drag(ev)}
 }
 reveal.onpointermove=ev=>{if(reveal.hasPointerCapture(ev.pointerId))drag(ev)}
 expose(range.value)
})()


