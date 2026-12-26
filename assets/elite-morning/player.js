// The local HTTP preview may return 200 even for range requests.
// Cache the requested feature as a blob on demand, leaving all inline loops alone.
;(()=>{
 const triggers=Array.from(document.querySelectorAll('button[data-feature]'))
 if(!triggers.length)return
 const primary=triggers[0],source=primary.dataset.reel
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 let pending,ready,waiting=false
 function prepare(){
  return pending??=fetch(source).then(res=>{
   if(!res.ok)throw Error(res.status)
   return res.blob()
  }).then(data=>ready=URL.createObjectURL(data)).catch(()=>ready=source)
 }
 for(const button of triggers){
  const show=button.onclick
  if(!show)continue
  if(local)for(const event of (['pointerdown']))button.addEventListener(event,prepare,{once:true})
  button.onclick=async function(event){
   if(waiting)return
   if(local&&!ready){
    waiting=true;button.setAttribute('aria-busy','true')
    await prepare()
    waiting=false;button.removeAttribute('aria-busy')
    if(document.querySelector('dialog[open]'))return
   }
   const trigger=event.currentTarget||button
   trigger.dataset.reel=ready||source
   try{
    // Keep the initiating element available across the async boundary.
    show.call(button,{currentTarget:trigger,target:button})
    const video=document.querySelector('dialog[open] video')
    if(video){
     video.setAttribute('aria-label',primary.dataset.feature+'. Instrumental score.')
     if(+button.dataset.time){
       const jump=()=>video.currentTime=+button.dataset.time
       if(video.readyState)jump()
       else video.addEventListener('loadedmetadata',jump,{once:true})
     }
     video.muted=false
     video.volume=1
     if(video.paused)video.play().catch(()=>{})
    }
   }finally{trigger.dataset.reel=source}
  }
 }
})()
