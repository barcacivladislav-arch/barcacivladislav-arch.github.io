(()=>{
 const q=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const studio=q('.lStudio'),tone=q('.toneSwitch'),label=q('.clTools select'),picks=all('.clPick')
 tone.onclick=()=>{
  const mono=studio.classList.toggle('mono')
  tone.setAttribute('aria-pressed',mono)
  tone.querySelector('span').textContent=mono?'Show colour':'Hide colour'
 }
 for(const b of all('[data-tin],[data-pouch]')){
  b.onclick=()=>{
   label.value=b.dataset.tin??b.dataset.pouch
   label.dispatchEvent(new Event('change'))
   q('.clReset').click()
   q('.clPick[data-edition="'+label.value+'"]').click()
   if(b.matches(':focus-visible'))q('.compare-toggle').focus({preventScroll:true})
  }
 }
 for(const b of all('[data-px]'))b.onclick=()=>{
   all('[data-px]').forEach(x=>x.setAttribute('aria-pressed',x===b))
   q('.scalePreview svg').style.width=b.dataset.px+'px'
 }
 for(const b of all('[data-word]'))b.onclick=()=>{
  all('[data-word]').forEach(x=>x.setAttribute('aria-pressed',x===b))
  q('.clLetters').textContent=b.dataset.word
 }
 const modes=all('[data-mode]'),walls=all('.lWall button')
 modes.forEach((b,i)=>b.onclick=()=>{
  modes.forEach((x,j)=>{x.setAttribute('aria-pressed',i===j);walls[j].hidden=i!==j})
 })
 const updateShelf=()=>{
  const selected=q('[data-swatch][aria-pressed=true]')
  q('#shelfName').textContent=selected.dataset.name
  picks.forEach(b=>b.setAttribute('aria-pressed',b.dataset.edition===selected.dataset.swatch))
 }
 const watch=new MutationObserver(updateShelf)
 all('[data-swatch]').forEach(x=>watch.observe(x,{attributes:true,attributeFilter:['aria-pressed']}))
 updateShelf()
 q('[data-swatch][aria-pressed=true]').click()
 function refreshThumbs(){
  const tone=q('[data-tone][aria-pressed=true]').dataset.tone
  all('.lThumb').forEach((img,i)=>{img.src='/assets/coreleaf-study/thumb'+i+tone+'-160.webp'})
 }
 new MutationObserver(refreshThumbs).observe(q('.tones'),{attributes:true,subtree:true,attributeFilter:['aria-pressed']})
 q('[data-tone="1"]').click()
 q('[data-choice="0"]').click()
 // Short, silent camera moves hold their last frame.
 for(const v of all('.sequence video')){
  v.addEventListener('playing',()=>v.parentElement.classList.add('rolling'))
 }
})()
