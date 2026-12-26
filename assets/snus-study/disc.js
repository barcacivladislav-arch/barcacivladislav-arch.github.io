(() => {
 'use strict'
 const root = document.querySelector('.vb8 .snBrief')
 if (!root) return
 const all = (node,s) => [...node.querySelectorAll(s)]
 const motion = matchMedia('(prefers-reduced-motion: reduce)')

 const base='/assets/snus-study/'
 const small=matchMedia('(max-width:760px)')
 
 const pi=Math.PI
 function contour(g,r,k=0){
 g.beginPath()
 for(let n=0;n<=420;n++){
  let a=n*pi/210
  const p=r*(1+(.078+.043*Math.cos(r/83))*Math.sin(4*a+.88+r*.003+k)+.048*Math.sin(6*a-2.214+r*.005)+.031*Math.sin(3*a+1.79-r*.002)+.019*Math.sin(8*a+1.24+r*.011))
  g.lineTo(p*Math.cos(a)-26*Math.cos(r/121),p*Math.sin(a)-17*Math.sin(r/109))
 }
 g.closePath()
}
 const canvas=document.querySelector('.dsDrawing canvas')
 const drawing=canvas.parentElement,open=document.querySelector('.dsOpen')
 const draw=()=>{
   const r=Math.min(window.devicePixelRatio,2),w=canvas.width=canvas.clientWidth*r,h=canvas.height=canvas.clientHeight*r
   const c=canvas.getContext('2d')
   const unit=w/1400
   c.translate(w*.5,h*.5)
   c.scale(unit,unit)
   for(let n=0;n<16;n++){
    c.strokeStyle='rgba(179,144,238,'+(.14+n*.026)+')'
    c.lineWidth=1.9
    contour(c,395+n*49,.12)
    c.stroke()
   }
 }
 new ResizeObserver(draw).observe(drawing)
 open.onclick=()=>{
  const separated=drawing.classList.toggle('open')
  open.setAttribute('aria-pressed',String(separated))
  open.querySelector('b').textContent=separated?'Join the initials':'Separate the letters'
  open.querySelector('span').textContent=separated?'−':'+'
 }
 const wall=document.querySelector('.dsWall'),sheet=wall.querySelector('img')
 const mount=()=>{
  if(sheet.naturalWidth){
    wall.style.setProperty('--tile','url("'+sheet.currentSrc+'")')
    wall.classList.add('tiled')
  }
 }
 sheet.addEventListener('load',mount)
 mount()
 const keys=all(wall,'.dsPick')
 keys.forEach((key,i)=>key.addEventListener('keydown',e=>{
   const n={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-4,ArrowDown:i+4,Home:0,End:15}[e.key]
   if(n===undefined)return
   e.preventDefault()
   keys[(16+n)%16].focus()
 }))
 function turner(section){
  const clips=all(section,'video')
  let run=0,under
  function reset(){
   run++
   under?.remove();under=null
   clips.forEach(v=>{v.pause();v.classList.remove('visible')})
  }
  async function play(n,previous){
   if(motion.matches||navigator.connection?.saveData)return
   const v=clips.find(clip=>clip.dataset.trace===(n?'fold':'back')),ticket=run
   function finish(){if(run===ticket)reset()}
   if(previous?.complete&&previous.naturalWidth){
    under=previous.cloneNode()
    under.className='dsUnder'
    under.alt=''
    v.before(under)
   }
   setTimeout(finish,4200)
   try{
    if(!v.getAttribute('src')){
     v.preload='auto'
     v.src=base+v.dataset.trace+'-'+(small.matches?896:1600)+'.mp4'
    }
    v.muted=true
    v.currentTime=0
    v.onended=finish
    v.onerror=finish
    await v.play()
    if(ticket===run)v.classList.add('visible')
   }catch{finish()}
  }
  return {reset,play}
 }

 function buttons(group, change) {
    const keys = all(group, 'button')
    function activate(n) {
      keys.forEach((key,i) => key.setAttribute('aria-pressed',String(i===n)))
      change(n)
    }
    keys.forEach((key,i) => {
      key.addEventListener('click', () => activate(i))
      key.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey) return
        const n = {ArrowUp:i-1,ArrowDown:i+1,ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:keys.length-1}[e.key]
        if (n===undefined) return
        e.preventDefault()
        const next = (n+keys.length) % keys.length
        keys[next].focus()
        activate(next)
      })
    })
 }
 for (const section of document.querySelectorAll('.snSection [data-swap]')) {
    const panels = all(section,'[data-panel]')
    const note = section.querySelector('.snDynamic')
    const flat = section.querySelector('.snFlat')
    const animation=section.matches(".snBook")?turner(section):null
    let token = 0
    buttons(section.querySelector('.snChoices'),async n => {
      const current = ++token
      const panel = panels[n]
      if (!panel.hidden) return
      animation?.reset()
      await Promise.allSettled(all(panel,'img').map(img => {
        img.loading = 'eager'
        return img.decode()
      }))
      if (current !== token) return
      const previous=section.querySelector('[data-panel]:not([hidden]) img')
      for (const other of panels) other.hidden = other!==panel
      if(note)note.textContent=panel.dataset.note
      const hint=section.querySelector('.dsHint')
      if(hint)hint.textContent=n?'Select a strip to inspect the artwork':'Select a tin to enlarge' 
      if (flat) {
        flat.dataset.art = panel.dataset.flat
        flat.dataset.caption = panel.dataset.label
      }
      if(animation)animation.play(n,previous)
      else if (!motion.matches) {
        panel.animate([{opacity:.42},{opacity:1}],{duration:270,easing:'ease-out'})
      }
    })
    const angle = section.querySelector('.snAngle')
    if (angle) buttons(angle,n => section.classList.toggle('showSide',n===1))
 }
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 for(const v of document.querySelectorAll('video[data-trace]')){
  const name=v.dataset.trace,area=v.closest('[data-sequence]')
  if(!area)continue
  const play=area.querySelector('.dsPlay'),range=area.querySelector('input'),drag=area.querySelector('[data-drag]')
  const fps=22
  let src,raf=0,ticket=0,grab,ignore=0,busy=false
  const label=(txt,active=false)=>{
   play.classList.toggle('running',active)
   play.querySelector('span').textContent=txt
   play.setAttribute('aria-label',txt===play.dataset.name?txt:txt+' · '+play.dataset.name)
  }
  function update(n){
   if(range){
    range.value=n
    range.style.setProperty('--pos',100*range.valueAsNumber/range.max+'%')
    range.setAttribute('aria-valuetext',n===0?'Overhead view':n>=70?'Eye level':Math.round(n*100/range.max)+'% down to eye level')
   }
  }
  if(range)update(+range.value)
  function tick(){
   update(Math.round(v.currentTime*fps))
   if(!v.paused)raf=requestAnimationFrame(tick)
  }
  async function attach(){
   let url=base+name+'-'+(name==='stack'?(small.matches?896:1600):(small.matches?672:1120))+'.mp4'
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
   const scene=drag||area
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
   if(range)tick()
  })
  v.addEventListener('pause',()=>{cancelAnimationFrame(raf);label(v.ended?'Replay':play.dataset.name)})
  v.addEventListener('ended',()=>{
   if(!range)v.classList.remove('visible')
   if(range)update(71)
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
  new IntersectionObserver(rows=>{
   if(rows[rows.length-1].isIntersecting||v.paused&&!busy)return
   const box=v.getBoundingClientRect()
   if(box.bottom<=0||box.top>=innerHeight)stop()
  }).observe(v)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
  document.addEventListener('click',e=>{if(e.target.closest('[data-art],[data-reel]'))stop()},true)
 }
})()

