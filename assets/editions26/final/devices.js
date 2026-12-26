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
  const bar=$('.scrub',tour),input=$('input',bar),steps=all('.tabs [data-step]',tour),next=$('.nextStep',tour)
  const pane=()=>$('.pane:not([hidden])',tour)
  const small=matchMedia('(max-width:740px)'),slow=matchMedia('(prefers-reduced-motion: reduce)')
  const controls=document.createElement('div')
  controls.className='deviceSelect'
  controls.innerHTML='<div role="group" aria-label="Device"><button type="button" aria-pressed="true" data-size="phone">Mobile</button><button type="button" aria-pressed="false" data-size="desktop">Desktop</button></div><button type="button" class="viewWhole">Full page ↗</button>'
  controls.addEventListener('keydown',e=>{
   if(!e.target.dataset.size||!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.stopPropagation();e.preventDefault()
   const t=qSize(e.key==='ArrowRight'?'desktop':'phone')
   t.click();t.focus({preventScroll:true})
  })
  const qSize=s=>controls.querySelector('[data-size="'+s+'"]')
  const row=$('.tabs',tour)
  row.after(controls)
  const view=$('.viewWhole',controls)
  let frame=0,base=0,size='phone',ready=false
  const screen=()=>$('.'+size+' .scroll',pane())
  const product=()=>tour.id==='website-tour' && steps[3]?.getAttribute('aria-pressed')==='true'
  const clamp=x=>Math.min(Math.max(x,0),1)
  const travel=el=>Math.max(0,el.firstElementChild.clientHeight-el.clientHeight)
  function meter(value){
   input.value=Math.round(value*1000)
   const pct=Math.round(value*100)+'%'
   input.style.setProperty('--pct',pct)
   input.setAttribute('aria-valuetext',pct)
   $('output',bar).textContent=pct
  }
  function go(p){
   const value=clamp(p)
   meter(value)
   for(const box of all('.scroll',pane())){
    const strip=box.firstElementChild
    strip.style.transition='none'
    const offset=Math.round(value*travel(box))
    if(small.matches){
     strip.style.transform='none'
     if(box===screen()&&Math.abs(box.scrollTop-offset)>1)box.scrollTop=offset
    }else{
     box.scrollTop=0
     strip.style.transform='translateY(-'+offset+'px)'
    }
   }
  }
  function fit(){
   const dev=$('.devices',pane())
   if(!dev)return
   const gap=parseFloat(getComputedStyle(dev).paddingBottom)
   bar.style.top=(dev.getBoundingClientRect().bottom-tour.getBoundingClientRect().top-gap/2-bar.offsetHeight/2)+'px'
   if(!ready&&product()&&small.matches&&size==='phone'&&travel(screen())>0){
    base=clamp((screen().clientWidth*1.76)/travel(screen()))
    ready=true
   }
   go(base)
  }
  function halt(){cancelAnimationFrame(frame);frame=0}
  input.oninput=()=>{halt();ready=true;base=input.value/1000;go(base)}
  function reset(){
   halt();base=0;ready=false
   tour.dataset.device=size
   all('[data-size]',controls).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===size)))
   const name=small.matches?(size==='phone'?'Mobile':'Desktop'):'both screens'
   const single='Scroll '+name
   $('span',bar).textContent=single;input.setAttribute('aria-label',single)
   view.textContent=product()?'Full product page ↗':'Full page ↗'
   if(next){
    const j=steps.findIndex(b=>b.getAttribute('aria-pressed')==='true')
    next.firstChild.nodeValue=j===steps.length-1?'Start again ':'Next screen '
   }
   fit()
  }
  all('[data-size]',controls).forEach(b=>b.onclick=()=>{if(size!==b.dataset.size){size=b.dataset.size;reset()}})
  view.onclick=()=>$('.'+size,pane()).click()
  if(next)next.onclick=()=>{
   steps[(steps.findIndex(b=>b.getAttribute('aria-pressed')==='true')+1)%steps.length].click()
   if(tour.getBoundingClientRect().top<40)tour.scrollIntoView({block:'start'})
  }
  const obs=new ResizeObserver(fit)
  obs.observe(tour)
  all('.devices',tour).forEach(dev=>obs.observe(dev))
  all('.devices img',tour).forEach(img=>{
   const strip=img.closest('.scroll')
   const update=()=>{
    const max=img.getAttribute('height')/img.getAttribute('width')
    if(max>0)strip.style.setProperty('--maxImage',String(max))
    fit()
   }
   img.addEventListener('load',update);update()
  })
  const change=new MutationObserver(reset)
  all('.pane',tour).forEach(x=>change.observe(x,{attributes:true,attributeFilter:['hidden']}))
  small.addEventListener('change',reset)
  for(const btn of all('.synced',tour)){
   const box=$('.scroll',btn)
   box.addEventListener('scroll',()=>{
    if(!small.matches||box!==screen()||!travel(box))return
    const v=clamp(box.scrollTop/travel(box))
    if(Math.abs(v-base)>.0005){ready=true;base=v;meter(v)}
   },{passive:true})
   btn.addEventListener('pointerenter',ev=>{
    if(small.matches||ev.pointerType!=='mouse'||slow.matches||product())return
    halt()
    let last=performance.now()+550,started=base
    function tick(t){
     if($('dialog').open||document.hidden||small.matches)return
     if(t>last){
      started+=Math.min(t-last,56)/Math.max(5000,travel(box)/box.clientWidth*4800)
      go(started)
      if(started>=1)return
      last=t
     }
     frame=requestAnimationFrame(tick)
    }
    frame=requestAnimationFrame(tick)
   })
   const end=()=>{halt();if(!small.matches)go(base)}
   btn.addEventListener('pointerleave',end);btn.addEventListener('click',end)
  }
  reset()
  if(tour.id==='website-tour'&&steps[3]){
   function selectProduct(){
    if(location.hash!=='#product')return
    steps[3].click()
    requestAnimationFrame(()=>tour.scrollIntoView({block:'start',behavior:'instant'}))
   }
   selectProduct()
   window.addEventListener('hashchange',selectProduct)
  }
 }
})()
