(()=>{
 'use strict'
 const base='/assets/like-coffee/'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const small=matchMedia('(max-width:760px)')
 const pair=document.querySelector('.brewLift')
 const both=[...document.querySelectorAll('.brewCup')]
 const handles=both.map(b=>{
   const index=b.dataset.cup
   const frame=b.querySelector('img'),sprite=b.querySelector('.brewFrames')
   const original=frame.srcset,originalSrc=frame.src
   let current=26,goal=26,task=0,prepared,token=0
   function sync(){
    const up=both.every(el=>el.getAttribute('aria-pressed')==='true')
    pair.querySelector('b').textContent=up?'Close both lids':'Lift both lids'
    pair.querySelector('span').textContent=up?'↓':'↑'
   }
   function prepare(){
    const width=small.matches?320:536
    const sheet=new Image(),open=new Image()
    open.src=base+'cup'+index+'f0-'+(small.matches?520:824)+'.webp'
    sheet.src=base+'turn'+index+'-'+width+'.webp'
    return Promise.all([sheet.decode(),open.decode()]).then(()=>{
     sprite.style.backgroundImage='url("'+sheet.src+'")'
     return open.src
    })
   }
   function show(n,opened){
    current=n
    if(n===0||n===26){
     if(n===0){frame.removeAttribute('srcset');frame.src=opened}
     else{frame.srcset=original;frame.src=originalSrc}
     b.classList.remove('moving')
     return
    }
    const i=n-1
    sprite.style.backgroundPosition=((i%5)*25)+'% '+(Math.floor(i/5)*25)+'%'
    b.classList.add('moving')
   }
   async function toggle(open){
    goal=open?0:26
    b.setAttribute('aria-pressed',String(open))
    b.setAttribute('aria-label',(open?'Close':'Lift')+' the lid on the '+b.dataset.label+' cup')
    sync()
    const ticket=++token
    cancelAnimationFrame(task)
    if(!prepared)prepared=prepare()
    b.setAttribute('aria-busy','true')
    try{
     const opened=await prepared
     if(ticket!==token)return
     if(reduced.matches)return show(goal,opened)
     const start=performance.now(),from=current,dir=Math.sign(goal-from)
     function tick(now){
      let step=Math.min(Math.abs(goal-from),Math.floor((now-start)*.032))
      show(from+step*dir,opened)
      if(current!==goal)task=requestAnimationFrame(tick)
     }
     task=requestAnimationFrame(tick)
    }catch{
     prepared=null
     if(ticket===token)show(goal,base+'cup'+index+'f0-520.webp')
    }finally{if(ticket===token)b.removeAttribute('aria-busy')}
   }
   b.addEventListener('click',()=>toggle(goal!==0))
   return toggle
 })
 pair.addEventListener('click',()=>{
  const open=both.some(el=>el.getAttribute('aria-pressed')!=='true')
  handles.forEach(fn=>fn(open))
 })
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 for(const v of document.querySelectorAll('video[data-shot-name]')){
  const area=v.closest('[data-brew]'),name=v.dataset.shotName
  const play=area.querySelector('.brewPlay'),range=area.querySelector('input'),drag=area.querySelector('[data-turn]')
  const fps=name==='pickup'?16:18
  let src,raf=0,ticket=0,grab,ignore=0,busy=false
  const label=(txt,active=false)=>{
   play.classList.toggle('running',active)
   play.querySelector('span').textContent=txt
   play.setAttribute('aria-label',txt===play.dataset.name?txt:txt+' · '+play.dataset.name)
  }
  function update(n){
   if(range){
    range.value=n
    range.style.setProperty('--turn',100*n/range.max+'%')
    range.setAttribute('aria-valuetext',n<32?'Turning to front, '+Math.round(n*100/32)+'%':n<42?'Front view':'Lifting off the counter')
   }
   for(const b of area.querySelectorAll('[data-frame]')){
    const target=+b.dataset.frame
    const active=name==='beans'?(target===5?n<15:target===24?n>=15&&n<35:n>=35):target===n
    b.setAttribute('aria-pressed',String(active))
   }
  }
  if(range)update(+range.value)
  function tick(){
   update(Math.round(v.currentTime*fps))
   if(!v.paused)raf=requestAnimationFrame(tick)
  }
  async function attach(){
   let url=base+name+'-'+(small.matches?896:1600)+'.mp4'
   // The local preview server has no range support. Use a seekable blob for inspection.
   if(local){
    const res=await fetch(url)
    if(!res.ok)throw Error(res.status)
    url=URL.createObjectURL(await res.blob())
   }
   return new Promise((resolve,reject)=>{
    v.addEventListener('loadedmetadata',resolve,{once:true})
    v.addEventListener('error',reject,{once:true})
    v.preload='auto';v.muted=true;v.src=url;v.load()
   })
  }
  function clear(){busy=false;play.removeAttribute('aria-busy')}
  function stop(){ticket++;v.pause();clear()}
  async function start(n){
   const scene=area.querySelector('.brewScene')
   const box=scene.getBoundingClientRect()
   const screen=window.innerHeight
   // Bring an off-screen shot into view before the first frame. Keep the
   // controls still while the visitor pauses, resumes or drags the shot.
   if(box.bottom<screen*.27||box.top>screen*.74){
    const target=Math.max(68,Math.min((screen-box.height)/2,screen-box.height-90))
    window.scrollBy({top:box.top-target,behavior:'instant'})
   }
   const id=++ticket
   v.pause()
   busy=true;play.setAttribute('aria-busy','true')
   try{
    if(!src)src=attach()
    await src
    if(ticket!==id)return
    if(n==null){
     if(v.ended||v.currentTime>v.duration-.09)v.currentTime=0
     await v.play()
    }else{
     v.currentTime=n/fps
     update(n)
     label(play.dataset.name)
    }
   }catch(e){
    if(id===ticket&&e.name!=='AbortError'){
     src=null;label('Retry');v.classList.remove('visible')
    }
   }finally{if(ticket===id)clear()}
  }
  play.addEventListener('click',()=>{if(v.paused&&!busy)start(null);else stop()})
  for(const b of area.querySelectorAll('[data-frame]'))b.addEventListener('click',()=>start(+b.dataset.frame))
  v.addEventListener('seeked',()=>v.classList.add('visible'))
  v.addEventListener('playing',()=>{
   v.classList.add('visible');label('Pause',true)
   cancelAnimationFrame(raf)
   if(range||name==='beans')tick()
  })
  v.addEventListener('pause',()=>{cancelAnimationFrame(raf);label(v.ended?'Replay':play.dataset.name)})
  v.addEventListener('ended',()=>{
   if(!range)v.classList.remove('visible')
   if(range||name==='beans')update(range?51:48)
   label('Replay')
  })
  if(range){
   range.addEventListener('input',()=>{update(+range.value);start(+range.value)})
   drag.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    grab={x:e.clientX,y:e.clientY,start:range.valueAsNumber,active:false}
    ignore=0
   })
   drag.addEventListener('pointermove',e=>{
    if(!grab||!e.isPrimary||!e.buttons)return
    const dx=e.clientX-grab.x
    if(!grab.active&&(Math.abs(dx)<6||Math.abs(dx)<Math.abs(e.clientY-grab.y)))return
    if(!grab.active){drag.setPointerCapture(e.pointerId);grab.active=true}
    ignore=performance.now()+650
    const n=Math.max(0,Math.min(+range.max,Math.round(grab.start+dx*range.max/(drag.clientWidth*.55))))
    if(n!==range.valueAsNumber){update(n);start(n)}
   })
   for(const event of ['pointerup','pointercancel','lostpointercapture'])drag.addEventListener(event,()=>{grab=null})
   drag.addEventListener('click',e=>{if(e.detail&&performance.now()<ignore){e.preventDefault();e.stopImmediatePropagation()}},true)
  }
  if(name==='posts'){
   const scene=area.querySelector('.brewScene')
   const posts=area.querySelectorAll('.brewPost')
   let prev=-1,delay
   scene.addEventListener('click',e=>{
    const rect=scene.getBoundingClientRect()
    const index=Math.min(2,Math.max(0,Math.floor(3*(e.clientX-rect.x)/rect.width)))
    clearTimeout(delay)
    if(prev!==index){
     prev=index
     delay=setTimeout(()=>{prev=-1;posts[index].click()},310)
     return
    }
    prev=-1
    const heart=document.querySelector('.brewPair svg').cloneNode(true)
    heart.classList.add('brewLike')
    heart.style.left=[18,50,82][index]+'%'
    scene.append(heart)
    if(reduced.matches)setTimeout(()=>heart.remove(),800)
    else heart.animate([
     {scale:.4,opacity:0},{scale:1.18,opacity:1,offset:.21},
     {scale:1,opacity:1,offset:.36},{scale:1,opacity:1,offset:.72},{scale:.64,opacity:0}
    ],{duration:880,easing:'ease-out'}).onfinish=()=>heart.remove()
   })
  }
  new IntersectionObserver(rows=>{
   if(rows[rows.length-1].isIntersecting||v.paused&&!busy)return
   const box=v.getBoundingClientRect()
   if(box.bottom<=0||box.top>=innerHeight)stop()
  }).observe(v)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  document.addEventListener('click',e=>{if(e.target.closest('[data-art],[data-reel]'))stop()},true)
 }
})()

