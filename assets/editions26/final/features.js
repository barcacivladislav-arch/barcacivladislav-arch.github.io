(()=>{
 const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)]
 for(const box of all('.compare')){
   const input=$('input',box),view=$('.cmpView',box),names=all('button',box).map(x=>x.textContent)
   const slide=()=>{
    view.style.setProperty('--pos',input.value+'%')
    input.setAttribute('aria-valuetext',names[0]+' '+input.value+'%, '+names[1]+' '+(100-input.value)+'%')
   }
   input.oninput=slide
   for(const b of all('[data-side]',box))b.onclick=()=>{input.value=input.value===b.dataset.side?50:b.dataset.side;slide()}
   slide()
 }
 const nav=$('nav'),links=$('nav>div'),menu=document.createElement('button')
 menu.type='button';menu.className='toggleChapters';links.id='chapter-menu'
 menu.setAttribute('aria-controls',links.id)
 menu.textContent='Chapters'
 nav.insertBefore(menu,links)
 function openMenu(on){
   menu.setAttribute('aria-expanded',on)
   nav.classList.toggle('showChapters',on)
 }
 openMenu(false)
 menu.onclick=()=>openMenu(menu.getAttribute('aria-expanded')!=='true')
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'){openMenu(false);menu.focus()}})
 document.addEventListener('click',e=>{if(!menu.contains(e.target))openMenu(false)})
 nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))openMenu(false)})
 const lab=$('.symbolLab')
 if(lab){
   const size=$('input',lab),mode=$('button',lab)
   size.oninput=()=>lab.style.setProperty('--scale',size.value+'%')
   mode.onclick=()=>{const dark=lab.classList.toggle('dark');mode.setAttribute('aria-pressed',dark);mode.textContent=dark?'Light surface':'Dark surface'}
 }
 const range=$('.range')
 if(range){
   const opts=all('[data-step]',range),now=()=>opts.findIndex(v=>v.getAttribute('aria-pressed')==='true')
   function state(){
    const b=opts[now()]
    $('.rangeControl span',range).textContent=b.title
    range.style.setProperty('--hue',b.style.getPropertyValue('--tone'))
   }
   new MutationObserver(state).observe($('.flavours',range),{subtree:true,attributes:true,attributeFilter:['aria-pressed']})
   $('.prior',range).onclick=()=>opts[(now()+opts.length-1)%opts.length].click()
   $('.after',range).onclick=()=>opts[(now()+1)%opts.length].click()
   state()
 }
 const read=$('.readThrough')
 if(read){
   const stops=all('.readChoices button',read),pic=$('.readLetter',read)
   const set=b=>{
    stops.forEach(v=>v.setAttribute('aria-pressed',v===b))
    const img=$('img',pic),r=img.getAttribute('width')/img.getAttribute('height')
    pic.style.setProperty('--read',(Number(b.dataset.pos)*r*100)+'%')
   }
   stops.forEach(b=>b.onclick=()=>set(b));set(stops[0])
 }
 for(const tour of all('.screens')){
  const bar=$('.scrub',tour),input=$('input',bar),steps=all('.tabs button',tour),next=$('.nextStep',tour)
  const pane=()=>$('.pane:not([hidden])',tour)
  let frame=0,base=0
  function go(p){
   const value=Math.min(Math.max(p,0),1)
   input.value=Math.round(value*1000)
   const pct=Math.round(value*100)+'%'
   input.style.setProperty('--pct',pct)
   input.setAttribute('aria-valuetext',pct)
   $('output',bar).textContent=pct
   for(const strip of all('.scroll>span',pane())){
    strip.style.transition='none'
    const travel=Math.max(0,strip.clientHeight-strip.parentElement.clientHeight)
    strip.style.transform='translateY(-'+Math.round(value*travel)+'px)'
   }
  }
  function fit(){
   const dev=$('.devices',pane())
   if(!dev)return
   const gap=parseFloat(getComputedStyle(dev).paddingBottom)
   bar.style.top=(dev.getBoundingClientRect().bottom-tour.getBoundingClientRect().top-gap/2-bar.offsetHeight/2)+'px'
   go(base)
  }
  function halt(){cancelAnimationFrame(frame);frame=0}
  input.oninput=()=>{halt();base=input.value/1000;go(base)}
  function reset(){
   halt();base=0;fit()
   if(next){
    const j=steps.findIndex(b=>b.getAttribute('aria-pressed')==='true')
    next.firstChild.nodeValue=j===steps.length-1?'Start again ':'Next screen '
   }
  }
  if(next)next.onclick=()=>{
   steps[(steps.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1)%steps.length].click()
   if(tour.getBoundingClientRect().top<40)tour.scrollIntoView({block:'start'})
  }
  const obs=new ResizeObserver(fit)
  obs.observe(tour)
  all('.devices',tour).forEach(dev=>obs.observe(dev))
  all('.devices img',tour).forEach(img=>img.addEventListener('load',fit))
  const change=new MutationObserver(reset)
  all('.pane',tour).forEach(x=>change.observe(x,{attributes:true,attributeFilter:['hidden']}))
  for(const btn of all('.synced',tour)){
   btn.addEventListener('pointerenter',ev=>{
    if(ev.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
    halt()
    let last=performance.now()+360,started=base
    const box=$('.scroll',btn)
    function tick(t){
     if($('dialog').open||document.hidden)return
     if(t>last){
      started+=Math.min(t-last,56)/Math.max(5000,((box.firstElementChild.clientHeight-box.clientHeight)/box.clientWidth)*4800)
      go(started)
      if(started>=1)return
      last=t
     }
     frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
   })
   const end=()=>{halt();go(base)}
   btn.addEventListener('pointerleave',end);btn.addEventListener('click',end)
  }
  reset()
 }
})()
