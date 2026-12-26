// A single muted player travels between cards. Full films only start on request.
;(()=>{
 const sources={
  "klintensiv": "/assets/klintensiv-room/loop.mp4?v=b7e17f704f",
  "sope": "/assets/sope-delivery/loop.mp4?v=7beca1482f",
  "capodopera": "/assets/capodopera-edit/loop.mp4?v=f0493780d7",
  "herbaris": "/assets/house26/all-year-loop.mp4?v=d9288baf93",
  "cdl": "/assets/motion26/cdl-preview.mp4",
  "elite-homes": "/assets/elite-morning/preview.mp4?v=87f448755a",
  "intergasses": "/assets/intergasses-study/preview.mp4",
  "snus": "/assets/motion26/snus-preview.mp4",
  "ark-development": "/assets/motion26/ark-development-street-preview.mp4",
  "coreleaf": "/assets/coreleaf-study/green-preview.mp4",
  "bioc": "/assets/motion26/bioc-loop-preview.mp4",
  "medicam3": "/assets/motion26/medicam3-preview.mp4",
  "comod": "/assets/motion26/comod-preview.mp4",
  "chariot": "/assets/motion26/chariot-preview.mp4",
  "etic": document.querySelector(".fan") ? "/assets/motion26/etic-scroll-portrait.mp4" : "/assets/motion26/etic-scroll-wide.mp4",
  "emma-red": "/assets/motion26/emma-red-preview.mp4",
  "like-coffee": "/assets/motion26/like-coffee-preview.mp4",
  "ark-capital": "/assets/motion26/ark-capital-preview.mp4"
}
 const tracks={
  "cdl":function(sec){
const f=Math.round(sec*24)%192
 const ease=x=>{let v=Math.min(1,Math.max(0,x));return v*v*(3-2*v)}
 const slide=f<61?4-4*ease(f/8)-12*ease((f-8)/11)*(1-ease((f-19)/10)):f<107?-14*(1-ease((f-61)/14)):f<147?-11:f<171?9:f>=171?-13+17*ease((f-171)/20):0
 const x=50+slide
 const g=50+slide*.7
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid',g+'%')
},
  "elite-homes":function(sec){
    const f=Math.round(sec*24)%192
    layer.style.setProperty('--home',(f<36?19:f<75?80:f<111?50:f<158?25:50)+'%')
    layer.style.setProperty('--grid',(f<36?6:f<75?100:f<111?50:f<158?34:50)+'%')
  },
    "intergasses":function(sec){
   const f=Math.round(sec*24)%192
   layer.style.setProperty('--home',(f<36?53:f<75?66:f<111?47:50)+'%')
   layer.style.setProperty('--grid','50%')
  },
  "ark-development":function(sec){
 const f=Math.round(sec*24)%192
 const banner=f>=96&&f<144
 const guide=f>=78&&f<96
 const x=banner?43+14*(f-96)/47:guide?51-3*(f-78)/17:f>=20&&f<78?42:50
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid','50%')
},
  "coreleaf":function(){
   layer.style.setProperty('--home','50%')
   layer.style.setProperty('--grid','50%')
  },
  "medicam3":function(sec){
const f=Math.round(sec*24)%192
 const x=f<48?91:f<88?10:f<128?50:f<160?36:50+41*Math.min(1,(f-160)/31)
 const g=f<48?56:f<88?9:f<128?50:f<160?32:50+6*Math.min(1,(f-160)/31)
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid',g+'%')
},
  "chariot":function(sec){
let f=Math.round(sec*24)%192
 const ease=x=>{let v=Math.min(1,Math.max(0,x));return v*v*(3-2*v)}
 f=(f+13)%192
 const slide=f<48?3*(1-ease(f/14))-2*ease((f-11)/13):f<108?1+6*ease((f-82)/26):f<132?-25-4*ease((f-108)/24):f<162?1:-21+24*ease((f-162)/30)
 const x=50+slide
 const g=50+slide*.77
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid',g+'%')
},
  "emma-red":function(sec){
let f=Math.round(sec*24)%192
 const ease=x=>{let v=Math.min(1,Math.max(0,x));return v*v*(3-2*v)}
 const slide=f<55?5*(1-ease(f/24)):f<124?4.7-8*ease((f-59)/47):f<180?42-13*ease((f-124)/20)-25*ease((f-153)/25):3+2*ease((f-180)/11)
 const x=50+slide
 const g=50+slide*(f>=124&&f<180?.24:.878)
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid',g+'%')
},
  "comod":function(sec){
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 const x=50+50*(ease((sec-2.65)/.79)-ease((sec-4.56)/.86))
 for(const prop of ['--home','--grid'])layer.style.setProperty(prop,x+'%')
},
  "like-coffee":function(sec){
 const f=(Math.round(sec*24)+58)%192
 const t=Math.max(0,Math.min(1,(f-16)/38))
 const x=f<84?100-50*t*t*(3-2*t):50
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid',x+'%')
},
  "bioc":function(sec){
 const f=(Math.round(sec*24)+50)%192
 const x=f>=120?61:50
 layer.style.setProperty('--home',x+'%')
 layer.style.setProperty('--grid',x+'%')
}
 }
 const grid=document.querySelector('.files'),art=grid?.querySelector('.focusArt')
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 const save=()=>still.matches||navigator.connection?.saveData||document.querySelector('.pause.stopped')
 const layer=document.createElement('div'),film=document.createElement('video')
 layer.className='motionPreview'
 layer.setAttribute('aria-hidden','true')
 film.muted=film.defaultMuted=film.playsInline=film.loop=true
 film.disablePictureInPicture=true
 layer.append(film)
 let owner,delay,version=0,frameId
 const slugFor=link=>(link.pathname||location.pathname).replace(/^\/work\//,'').split('/')[0]
 function stop(){
   if(frameId!=null){film.cancelVideoFrameCallback(frameId);frameId=null}
   ++version
   clearTimeout(delay)
   film.pause()
   layer.remove()
   layer.classList.remove('lit')
   owner=null
 }
 function run(link,host){
   const slug=slugFor(link)
   if(!Object.hasOwn(sources,slug)||save()||!host||document.hidden||document.querySelector('dialog[open]'))return
   if(owner===link&&layer.parentElement===host)return
   stop()
   owner=link
   const id=version
   delay=setTimeout(async()=>{
     if(id!==version||!host.offsetWidth||save())return
     if(layer.dataset.slug!==slug){
       film.src=sources[slug]
       layer.dataset.slug=slug
     }
     layer.style.cssText=''
     film.currentTime=0
     const track=tracks[slug]
     if(track){
       track(0)
       if(film.requestVideoFrameCallback){
         const frame=(_,info)=>{
           if(id!==version||layer.dataset.slug!==slug)return
           track(info.mediaTime)
           frameId=film.requestVideoFrameCallback(frame)
         }
         frameId=film.requestVideoFrameCallback(frame)
       }
     }
     host.prepend(layer)
     try{
       await film.play()
       if(version===id)layer.classList.add('lit')
     }catch{if(version===id)stop()}
   },155)
 }
 if(!film.requestVideoFrameCallback)film.addEventListener('timeupdate',()=>tracks[layer.dataset.slug]?.(film.currentTime))
 let keyboard=false
 document.addEventListener('keydown',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.altKey)keyboard=true},true)
 document.addEventListener('pointerdown',()=>{keyboard=false},true)
 function bind(link,getHost){
   if(!link)return
   link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')run(link,getHost())})
   link.addEventListener('focus',()=>{if(keyboard&&link.matches(':focus-visible'))run(link,getHost())})
   for(const event of ['pointerleave','blur','click','pointerdown'])link.addEventListener(event,()=>{if(owner===link)stop()})
 }
 if(grid){
   for(const row of grid.querySelectorAll('.entry[data-motion]')){
     bind(row,()=>grid.classList.contains('isGrid')?row.querySelector('.plates'):art)
   }
   bind(art,()=>art)
   grid.addEventListener('keydown',e=>{if(e.key.startsWith('Arrow'))stop()},true)
   grid.addEventListener('click',stop,true)
   grid.querySelectorAll('.reelStrip button').forEach(button=>button.addEventListener('pointerenter',stop))
   new MutationObserver(()=>{if(layer.parentNode===art&&art.pathname!==owner?.pathname)stop()}).observe(art,{attributes:true,attributeFilter:['href']})
 }
 const play=document.querySelector('.play[data-film-hover]')
 if(play)bind(play,()=>play.closest('.opener,.grove'))
 const next=document.querySelector('.next')
 if(next)bind(next,()=>next.querySelector('.nextrail'))
 for(const identity of document.querySelectorAll('#ark-view-0 a'))bind(identity,()=>identity)
 for(const button of document.querySelectorAll('.arkSwitch button'))button.addEventListener('click',stop)
 const klintensiv=document.querySelector('#klintensiv.story > a')
 if(klintensiv)bind(klintensiv,()=>klintensiv.querySelector('.still'))
 const sope=document.querySelector('#sope.story > a')
 if(sope)bind(sope,()=>sope.querySelector('.still'))
 const capo=document.querySelector('#capodopera.story > a')
 if(capo)bind(capo,()=>capo.querySelector('.still'))
 const story=document.querySelector('#herbaris.story > a')
 if(story)bind(story,()=>story.querySelector('.still'))
 const fan=document.querySelector('.fan')
 if(fan){
   for(const card of fan.querySelectorAll('.print'))bind(card,()=>fan.classList.contains('dragging')?null:card)
   fan.addEventListener('pointerdown',stop)
   document.querySelectorAll('.turn').forEach(el=>el.addEventListener('click',stop))
 }
 document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
 document.addEventListener('visibilitychange',stop)
 document.querySelector('.pause')?.addEventListener('click',stop)
 window.addEventListener('pagehide',stop)
 still.addEventListener('change',stop)
})()
