(() => {
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 document.querySelectorAll('video[data-mini]').forEach(v=>{
  const button=v.closest('button')||v.parentElement
  let visible=false
  const stop=()=>v.pause()
  const run=()=>{
   if(!visible||document.hidden||reduced.matches)return
   if(!v.getAttribute('src'))v.src=v.dataset.mini
   v.muted=true;v.play().catch(()=>{})
  }
  new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting
   if(visible && !v.ended)run();else stop()
  }).observe(v)
  button.addEventListener('mouseenter',run)
  button.addEventListener('focus',run)
  button.addEventListener('click',stop)
  reduced.addEventListener('change',()=>reduced.matches?stop():run())
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 })
})()
