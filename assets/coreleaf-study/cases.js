(()=>{
'use strict'
const $=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>Array.from(p.querySelectorAll(s))
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),num=n=>String(n).padStart(2,'0'),fraction=(i,n)=>num(i+1)+' / '+num(n)
const dialog=$('dialog'),viewer=$('#canvas'),changer=$('#switch'),zoom=$('#enlarge')
let paused=reduce.matches,origin,list=[],index=0
function swipe(el,move){
 let x,y,one
 el.addEventListener('touchstart',ev=>{one=ev.touches.length===1;x=ev.touches[0].clientX;y=ev.touches[0].clientY},{passive:true})
 el.addEventListener('touchend',ev=>{
  if(!one||ev.touches.length||ev.target.closest('.tabs,video')||el.classList.contains('large'))return
  const dx=ev.changedTouches[0].clientX-x,dy=ev.changedTouches[0].clientY-y
  if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.32)move(dx<0?1:-1)
 },{passive:true})
}
const pause=$('.pause'),clips=all('[data-loop]')
const visible=new Set()
function run(v){
 if(paused||dialog.open||!visible.has(v)||document.hidden){v.pause();return}
 if(v.ended&&!v.loop)return
 if(!v.getAttribute('src'))v.src=(v.dataset.mobile&&matchMedia('(max-width:740px)').matches)?v.dataset.mobile:v.dataset.loop
 v.play().then(()=>v.parentElement.classList.add('looping')).catch(()=>{})
}
function refresh(){clips.forEach(run);pause.textContent=paused?'Play motion':'Pause motion';pause.classList.toggle('stopped',paused);pause.setAttribute('aria-label',pause.textContent)}
if(clips.length){
 pause.hidden=false
 const obs=new IntersectionObserver(items=>items.forEach(it=>{if(it.isIntersecting)visible.add(it.target);else visible.delete(it.target);run(it.target)}))
 clips.forEach(v=>{v.muted=true;obs.observe(v)})
 pause.onclick=()=>{paused=!paused;refresh()}
 document.addEventListener('visibilitychange',refresh)
 reduce.addEventListener('change',()=>{paused=reduce.matches;refresh()});refresh()
}
function adjust(tab,wrap){
 if(tab&&wrap.scrollWidth>wrap.clientWidth)wrap.scrollTo({left:wrap.scrollLeft+tab.getBoundingClientRect().left-wrap.getBoundingClientRect().left-(wrap.clientWidth-tab.offsetWidth)/2,behavior:reduce.matches?'instant':'smooth'})
}
all('[data-switch]').forEach(box=>{
 let current=0
 const panes=all('.pane',box),steps=all('[data-step]',box),total=panes.length,arrows=$('.arrows',box)
 if(total===1&&steps.length===1)steps[0].parentElement.hidden=true
 function pick(n){
  current=(n+total)%total
  panes.forEach((v,i)=>{v.hidden=i!==current})
  steps.forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
  if(steps.length)adjust(steps[current],steps[0].parentElement)
  if(arrows)$('span',arrows).textContent=fraction(current,total)
 }
 steps.forEach((b,i)=>b.onclick=()=>pick(i))
 all('[data-dir]',box).forEach(b=>b.onclick=()=>pick(current+Number(b.dataset.dir)))
 swipe(box,d=>pick(current+d))
 box.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();pick(current+(e.key==='ArrowRight'?1:-1))
  const v=e.target.matches('[data-step]')?steps[current]:e.target.matches('[data-art]')?$('[data-art]',panes[current]):null
  v?.focus({preventScroll:true})
 })
})
function place(img){
 let big=viewer.classList.toggle('large')
 zoom.textContent=big?'Zoom out':'Zoom in'
 if(!big)viewer.scrollTo(0,0)
}
function render(){
 const b=list[index],isPage=b.dataset.kind==='page',isClip=b.dataset.reel||b.dataset.film
 const src=b.dataset.art
 $('#subject').textContent=b.dataset.caption||$('h1').innerText.replaceAll('\n',' ')+' · 00:16'
 viewer.className=isPage?'long':''
 viewer.replaceChildren();viewer.scrollTo(0,0)
 zoom.hidden=!!isClip;zoom.textContent='Zoom in'
 changer.hidden=list.length===1;$('span',changer).textContent=fraction(index,list.length)
 if(isClip){
  const v=document.createElement('video');v.playsInline=true;v.muted=true;v.controls=true;v.loop=!b.dataset.reel
  if(src)v.poster=src
  v.src=isClip;viewer.append(v);v.play().catch(()=>{})
 }else{
  const im=new Image()
  im.alt=b.dataset.caption;im.src=src;im.onclick=()=>place(im)
  viewer.style.setProperty('--width',b.matches('.letter,.cut')?'762px':b.matches('.phone,.mobileScreen')?'540px':'1580px')
  viewer.append(im)
 }
}
function step(n){
 if(list.length<2)return
 index=(index+n+list.length)%list.length;render()
}
all('[data-art],[data-reel]').forEach(b=>b.onclick=()=>{
 const group=b.closest('[data-group]')
 list=group?all('[data-art]',group):[b]
 if(b.classList.contains('cut'))list=[b]
 index=list.indexOf(b);origin=b
 dialog.showModal();refresh();render()
})
zoom.onclick=()=>place($('img',viewer))
$('#close').onclick=()=>dialog.close()
dialog.onclose=()=>{viewer.replaceChildren();refresh();origin?.focus({preventScroll:true})}
all('button',changer).forEach(b=>b.onclick=()=>step(+b.dataset.dir))
dialog.onkeydown=e=>{
 if(list.length>1&&['ArrowLeft','ArrowRight'].includes(e.key)&&e.target.tagName!=='VIDEO'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
}
swipe(viewer,step)
all('.scroll').forEach(w=>{
 if(w.closest('.cut,.synced,.readLetter'))return
 let raf,then,offset=0
 const strip=$('span',w),b=w.closest('.asset')
 function tick(t){
  if(dialog.open||reduce.matches||!b.isConnected)return
  if(t>then){
   const mx=strip.clientHeight-w.clientHeight
   offset=Math.min(mx,offset+Math.min(t-then,50)*Math.max(45,w.clientWidth*.155)/1000)
   if(mx>0)strip.style.transform='translateY(-'+offset+'px)'
   if(offset>=mx)return
   then=t
  }
  raf=requestAnimationFrame(tick)
 }
 function reset(){cancelAnimationFrame(raf);strip.style.transition='';strip.style.transform='';offset=0}
 b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!reduce.matches){strip.style.transition='none';then=performance.now()+360;raf=requestAnimationFrame(tick)}})
 b.addEventListener('pointerleave',reset);b.addEventListener('click',reset)
})
const links=all('nav>div a'),nav=$('nav>div')
const spy=new IntersectionObserver(es=>es.forEach(e=>{
 if(!e.isIntersecting)return
 const link=links.find(a=>a.hash==='#'+e.target.id)
 links.forEach(a=>a.classList.toggle('on',a===link));adjust(link,nav)
}),{rootMargin:'-11% 0px -65% 0px'})
all('.chapter').forEach(el=>spy.observe(el))
})()
