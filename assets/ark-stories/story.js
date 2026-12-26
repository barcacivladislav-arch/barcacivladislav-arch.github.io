(()=>{
 'use strict'
 const base='/assets/ark-stories/'
 const at=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const movieFile=name=>base+name+(innerWidth<=800?'-m':'')+'.mp4'
 // The draft server serves whole files without byte ranges. Give the
 // scrubbers a seekable URL once the visitor requests a local clip.
 const clips=new Map()
 const source=async(v,file)=>{
   v.dataset.request=file
   let url=file
   if(['127.0.0.1','localhost'].includes(location.hostname)){
    if(!clips.has(file))clips.set(file,fetch(file).then(r=>r.blob()).then(b=>URL.createObjectURL(b)).catch(()=>file))
    url=await clips.get(file)
   }
   if(v.dataset.request!==file||v.getAttribute('src')===url)return
   v.muted=true
   v.preload='auto'
   v.src=url
   v.load()
 }
 const running=(button,active,done=false)=>{
   button.classList.toggle('running',active)
   at('b',button).textContent=active?'Pause':done?'Replay':button.dataset.label
   button.setAttribute('aria-label',(active?'Pause · ':done?'Replay · ':'')+button.dataset.label)
 }
 // Do not request the second exposure until the light control is used.
 const sky=at('.acSky img[data-src]')
 if(sky){
  const light=at('.acLight')
  const daylight=()=>{
   if(!sky.dataset.src)return
   sky.loading='eager'
   sky.srcset=sky.dataset.srcset
   sky.src=sky.dataset.src
   delete sky.dataset.src
  }
  for(const name of ['focusin','pointerenter','pointerdown','input','click'])light.addEventListener(name,daylight,{once:true,capture:true})
 }
 function animate(block){
  const v=at('video[data-take]',block),button=at('.arkPlay',block)
  const kind=v.dataset.take
  const slider=at('input[type=range]',block)
  const folds=[0,37,48,55,61,67,73,79,95]
  const panel=at('.acRoadVisual',block)
  let frame=0,ended=false,request=0,raf=0,started=false
  const hide=()=>{v.classList.remove('visible');panel?.classList.remove('is-playing')}
  const show=()=>{v.classList.add('visible');panel?.classList.add('is-playing')}
  const reset=()=>{
   request++;v.pause();cancelAnimationFrame(raf);hide();started=false;ended=false;running(button,false)
  }
  const position=(t)=>{
   if(!slider)return
   if(kind==='assembly'){
    const n=1+folds.slice(2).filter(x=>t>=x-2).length
    if(slider.valueAsNumber!==n){slider.value=n;slider.oninput?.()}
   }else{
    slider.value=Math.min(84,Math.round(t))
    slider.setAttribute('aria-valuetext',Math.round(slider.valueAsNumber*100/84)+'% of the way to the roof')
   }
  }
  function tick(){
    position(v.currentTime*24)
    if(!v.paused&&!v.ended)raf=requestAnimationFrame(tick)
  }
  async function seek(t){
   frame=t;v.pause();cancelAnimationFrame(raf);started=true;ended=t>=(kind==='assembly'?95:84)
   running(button,false,ended)
   const stamp=++request
   await source(v,movieFile(kind))
   if(stamp!==request)return
   const set=()=>{
    if(stamp!==request)return
    v.currentTime=frame/24
    if(kind==='skyline')position(frame)
   }
   if(v.readyState>=1)set()
   else v.addEventListener('loadedmetadata',set,{once:true})
  }
  if(slider){
   slider.addEventListener('input',()=>seek(kind==='assembly'?folds[slider.valueAsNumber]:slider.valueAsNumber))
   for(const btn of all('[data-count]',block))btn.addEventListener('click',()=>seek(folds[Number(btn.dataset.count)]))
   at('.adTop',block)?.addEventListener('click',()=>seek(84))
  }
  if(panel){
   for(const b of all('.acTabs button',block))b.addEventListener('click',reset)
   panel.addEventListener('pointerdown',reset,true)
  }
  v.addEventListener('seeked',()=>{if(started&&slider)show()})
  v.addEventListener('playing',()=>{show();running(button,true);cancelAnimationFrame(raf);if(slider)tick()})
  v.addEventListener('pause',()=>{cancelAnimationFrame(raf);running(button,false,ended)})
  v.addEventListener('ended',()=>{
   ended=true;position(kind==='assembly'?95:84)
   if(panel){all('.acTabs button',block)[1].click();ended=true}
   if(!slider)hide()
   running(button,false,true)
  })
  v.addEventListener('error',reset)
  button.addEventListener('click',async()=>{
   if(!v.paused){v.pause();return}
   const stamp=++request
   await source(v,movieFile(kind))
   if(stamp!==request)return
   if(ended||!started)v.currentTime=0
   ended=false;started=true
   v.play().catch(e=>{if(e.name!=='AbortError')reset()})
  })
  new IntersectionObserver(rows=>{if(!rows[0].isIntersecting&&!v.paused)v.pause()}).observe(v)
 }
 for(const s of all('[data-build],[data-presentation],.adRoof'))animate(s)
 // Original page-turn footage runs between the three registered spreads.
 const book=at('.acBook')
 if(book){
  const tabs=all('.acIndex button',book),v=at('video',book)
  const current=()=>tabs.findIndex(b=>b.getAttribute('aria-pressed')==='true')
  let from=current(),run=0
  const stop=()=>{run++;v.pause();v.classList.remove('visible')}
  const go=async to=>{
   const prev=from;from=to;stop()
   if(motion.matches||navigator.connection?.saveData)return
   const reverse=prev>to
   const keys=reverse?[57,29,0]:[0,28,57]
   const ticket=run
   await source(v,movieFile(reverse?'manual-back':'manual'))
   if(ticket!==run)return
   const begin=()=>{
    if(ticket!==run)return
    v.currentTime=keys[prev]/26
    v.playbackRate=1.28
    v.play().then(()=>{
     if(ticket!==run)return
     v.classList.add('visible')
     const watch=()=>{
      if(ticket!==run)return
      if(v.ended||v.currentTime>=(keys[to]-.5)/26){stop();return}
      requestAnimationFrame(watch)
     }
     watch()
    }).catch(()=>{if(ticket===run)stop()})
   }
   if(v.readyState>=1)begin()
   else v.addEventListener('loadedmetadata',begin,{once:true})
  }
  new MutationObserver(()=>{const n=current();if(n>=0&&n!==from)go(n)}).observe(at('.acIndex'),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
  v.addEventListener('error',stop)
  v.addEventListener('pause',()=>{if(v.paused)v.classList.remove('visible')})
 }
 const pause=()=>all('video[data-take]').forEach(v=>v.pause())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 document.addEventListener('click',event=>{if(event.target.closest('[data-art],[data-reel]'))pause()},true)
})()
