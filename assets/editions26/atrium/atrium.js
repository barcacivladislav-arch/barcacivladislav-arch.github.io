(() => {
 'use strict'
 const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>[...r.querySelectorAll(s)]
 const light=q('.acLight input'),fa=q('.acFacade'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 function setLight(){
  const v=light.valueAsNumber
  fa.style.setProperty('--ac-night',v/100)
  light.setAttribute('aria-valuetext',v===100?'Dusk':v===0?'Daylight':v+'% towards dusk')
  for(const el of all('[data-time]'))el.setAttribute('aria-pressed',el.dataset.time===light.value)
 }
 light.addEventListener('input',setLight)
 for(const el of all('[data-time]'))el.onclick=()=>{
  light.value=el.dataset.time
  if(!motion.matches)fa.classList.add('acFade')
  setLight()
 }
 light.onpointerdown=light.onkeydown=()=>fa.classList.remove('acFade')
 setLight()
 function show(container,index){
  all('.acPanel',q(container)).forEach((panel,j)=>panel.hidden=j!==index)
 }
 function options(selector,onchange,before=()=>{}){
  const buttons=all(selector+' button')
  let index=0
  function go(x,focus=false){
   index=(x+buttons.length)%buttons.length
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===index))
   onchange(index)
   if(focus)buttons[index].focus({preventScroll:true})
  }
  buttons.forEach((el,j)=>{
   el.onclick=()=>{before();go(j)}
   el.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    e.preventDefault();before()
    go(e.key==='Home'?0:e.key==='End'?buttons.length-1:j+(e.key==='ArrowRight'?1:-1),true)
   }
  })
  go(0)
  return {go,step:d=>go(index+d),index:()=>index}
 }
 function swipe(el,move){
  let x,y,block=false
  el.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||e.target.closest('.acLink'))return
   x=e.clientX;y=e.clientY;block=false
   if(e.target.closest('button'))e.target.closest('button').setPointerCapture(e.pointerId)
   else el.setPointerCapture(e.pointerId)
  })
  el.addEventListener('pointercancel',()=>x=null)
  el.addEventListener('pointerup',e=>{
   if(x==null||!e.isPrimary)return
   const dx=e.clientX-x,dy=e.clientY-y
   if(Math.abs(dx)>40&&Math.abs(dx)>1.35*Math.abs(dy)){
    block=true;move(dx<0?1:-1)
    setTimeout(()=>block=false,320)
   }
   x=null
  })
  el.addEventListener('click',e=>{if(block&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)
 }
 const walk=q('.acWall'),tour=q('.acGo'),positions=[.5,.12,.38,.64,.88]
 let timer
 function stop(){
  clearTimeout(timer);timer=undefined
  tour.innerHTML='<span aria-hidden="true">▶</span>Walk past'
 }
 const route=options('.acStops',n=>{
  walk.style.setProperty('--ac-position',positions[n]*100+'%')
  walk.classList.toggle('acClose',!!n)
  show('.acNotes',n)
  const left=[0,0,.242,.52,.763,1]
  walk.style.setProperty('--ac-small',[0,0,-24.3,-75,-95][n]+'%')
  walk.style.setProperty('--ac-from',(-137*left[n])+'%')
  walk.style.setProperty('--ac-to',(n?(left[n+1]-left[n])*137:100)+'%')
  if(n){
   q('.acFocus small').textContent='Street panel 0'+n+' / 04'
   q('.acFocus h3').textContent=['','A signal','The site','The facts','A future tenant'][n]
   q('.acFocus p').textContent=all('.acNotes p')[n].textContent
  }
 },stop)
 tour.onclick=()=>{
  if(timer){stop();return}
  tour.innerHTML='<span aria-hidden="true">Ⅱ</span>Pause walk'
  let n=1
  const visit=()=>{
   route.go(n++)
   if(n<=4)timer=setTimeout(visit,4200)
   else stop()
  }
  visit()
 }
 q('.acWalk>.acLink').addEventListener('click',stop)
 const shift=d=>{stop();route.step(d)}
 walk.onkeydown=e=>{
  if(e.target===walk&&['ArrowLeft','ArrowRight','Home'].includes(e.key)){
   e.preventDefault()
   if(e.key==='Home'){stop();route.go(0)}else shift(e.key==='ArrowLeft'?-1:1)
  }
 }
 swipe(walk,shift)
 walk.addEventListener('click',e=>{
  if(e.target.closest('button')){stop();return}
  stop()
  const b=q('img',walk).getBoundingClientRect()
  const u=(e.clientX-b.x)/b.width
  route.go(route.index()?0:u<.242?1:u<.52?2:u<.764?3:4)
 })
 new IntersectionObserver(entries=>{if(!entries[0].isIntersecting&&timer)stop()}).observe(walk)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 q('nav .pause')?.addEventListener('click',stop)
 const road=options('.acRoad .acTabs',i=>show('.acRoadVisual',i))
 swipe(q('.acRoadVisual'),road.step)
 const count=q('.acBreak input'),wheel=q('.acWheel'),guides=q('.acGuides')
 function draw(){
  const n=count.valueAsNumber
  q('output',wheel).textContent='0'+n+' / 08'
  count.setAttribute('aria-valuetext',n+(n===1?' fold':' folds'))
  all('.acParts g').forEach((el,j)=>{
   el.style.transitionDelay=(j<n?j:7-j)*27+'ms'
   el.classList.toggle('acEmpty',j>=n)
  })
 }
 count.oninput=draw
 all('[data-count]').forEach(el=>el.onclick=()=>{count.value=el.dataset.count;draw()})
 guides.onclick=()=>{
  const active=wheel.classList.toggle('acDraw')
  guides.setAttribute('aria-pressed',active);q('span',guides).textContent=active?'−':'+'
 }
 draw()
 const index=options('.acIndex',i=>{
  show('.acLeaves',i);show('.acLegend',i)
  q('.acArrows output').textContent='0'+(i+1)+' / 03'
 })
 all('.acArrows button').forEach((el,j)=>el.onclick=()=>index.step(j===0?-1:1))
 swipe(q('.acLeaves'),index.step)
 const notify=q('.acPush button'),update=q('#acUpdate')
 notify.onclick=()=>{
  update.hidden=!update.hidden
  notify.setAttribute('aria-expanded',!update.hidden)
 }
 q('a',update).onclick=()=>{stop();route.go(0)}
 const preload=new IntersectionObserver(entries=>{
  for(const item of entries){
   if(!item.isIntersecting)continue
   all('img[loading=lazy]',item.target).forEach(im=>{im.fetchPriority='low';im.loading='eager'})
   preload.unobserve(item.target)
  }
 },{rootMargin:'60% 0px'})
 for(const el of all('.acBook,.acRoadVisual'))preload.observe(el)
})()
