(()=>{
 const q=s=>document.querySelector(s)
 const card=q('.turnCard')
 card.addEventListener('click',()=>{
   const face=card.getAttribute('aria-pressed')!=='true'
   card.setAttribute('aria-pressed',String(face))
   card.querySelector('b').textContent=face?'See the postmark':'Turn the card'
 })
 const stub=q('.ehTicket')
 const sync=()=>q('.codeBridge').hidden=stub.getAttribute('aria-pressed')!=='true'
 new MutationObserver(sync).observe(stub,{attributes:true,attributeFilter:['aria-pressed']})
 sync()
 for(const a of document.querySelectorAll('a[data-page]')){
   a.addEventListener('click',()=>{
    const index=Number(a.dataset.page)
    const tab=document.querySelectorAll('.ehSteps button')[index]
    tab.click()
    tab.focus({preventScroll:true})
   })
 }
})()

;(()=>{
 const bar=document.querySelector('.posterBar .ehTabs'),buttons=[...bar.children],wall=document.querySelector('.posterFrames'),views=[...wall.children]
 let selected=0
 function choose(next,focus=false){
   selected=(next+views.length)%views.length
   buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===selected));views[j].hidden=j!==selected})
   if(focus)buttons[selected].focus({preventScroll:true})
 }
 buttons.forEach((b,i)=>{
   b.onclick=()=>choose(i)
   b.onkeydown=e=>{
     const go={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:buttons.length-1}
     if(Object.hasOwn(go,e.key)){e.preventDefault();choose(go[e.key],true)}
   }
 })
 let touch,suppressUntil=0
 wall.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch'?e:null})
 wall.addEventListener('pointercancel',()=>touch=null)
 wall.addEventListener('pointerup',e=>{
   if(!touch)return
   const x=e.clientX-touch.clientX,y=e.clientY-touch.clientY
   touch=null
   if(Math.abs(x)>Math.max(32,Math.abs(y)*1.4)){choose(selected+(x<0?1:-1));suppressUntil=Date.now()+320}
 })
 wall.addEventListener('click',e=>{if(Date.now()<suppressUntil&&e.detail){e.preventDefault();e.stopPropagation()}},true)
 document.querySelectorAll('[data-mobile]').forEach(b=>b.onclick=()=>{
   const page=document.querySelectorAll('.ehViews .ehMobile')[+b.dataset.mobile]
   page.click()
   document.querySelector('dialog[open]')?.addEventListener('close',()=>b.focus({preventScroll:true}),{once:true})
 })
})();
;(()=>{
 const palette=document.querySelector('.ehPalette')
 for(const button of palette.querySelectorAll('.ehChips button')){
   button.onclick=()=>{
     palette.style.setProperty('--chip',button.style.getPropertyValue('--chip'))
     for(const b of palette.querySelectorAll('.ehChips button'))b.setAttribute('aria-pressed',String(b===button))
   }
 }
 for(const hit of document.querySelectorAll('.deviceHit')){
   hit.onclick=()=>document.querySelector('[data-mobile="'+hit.dataset.device+'"]').click()
 }
})()
