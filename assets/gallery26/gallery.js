(()=>{
'use strict'
const $=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s))
const narrow=matchMedia('(max-width:740px)'),slow=matchMedia('(prefers-reduced-motion:reduce)'),pop=$('dialog'),canvas=$('.canvas')
const clock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Bucharest',hour:'2-digit',minute:'2-digit'})
function stamp(){$('[data-clock]').textContent=clock.format(new Date())}
stamp();setInterval(stamp,20000)
const menu=$('.menu'),nav=$('#primary')
function toggle(on){document.body.classList.toggle('expanded',on);menu.setAttribute('aria-expanded',on);nav.inert=narrow.matches&&!on}
toggle(false);narrow.onchange=()=>toggle(false)
menu.onclick=()=>{const will=!document.body.classList.contains('expanded');toggle(will);if(will)$('a',nav).focus({preventScroll:true})}
all('header a').forEach(x=>x.addEventListener('click',()=>toggle(false)))
document.addEventListener('keydown',e=>{
 if(!document.body.classList.contains('expanded'))return
 if(e.key==='Escape'){toggle(false);menu.focus()}
 if(e.key==='Tab'){
  let first=$('.signature')
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();menu.focus()}
  else if(!e.shiftKey&&document.activeElement===menu){e.preventDefault();first.focus()}
 }
})
$('.copy').onclick=async function(){
 let s=$('span',this)
 try{await navigator.clipboard.writeText(this.dataset.copy);s.textContent='Copied'}catch{
 const r=document.createRange();r.selectNodeContents(this.previousElementSibling);getSelection().removeAllRanges();getSelection().addRange(r);s.textContent='Selected'
 }
 setTimeout(()=>s.textContent='',2100)
}
let dismiss=()=>{}
function openView(name,node){
 $('#modalName').textContent=name;canvas.replaceChildren(node)
 if(!pop.open)pop.showModal()
 canvas.scrollTop=0;canvas.focus({preventScroll:true})
}
$('#close').onclick=()=>pop.close();pop.onclose=()=>{canvas.replaceChildren();dismiss()}
function select(list,index){list.forEach((v,j)=>v.setAttribute('aria-pressed',j===index))}
 $('[data-film]').onclick=()=>{
  let v=document.createElement('video');v.src=$('[data-film]').dataset.reel;v.playsInline=true;v.controls=true;v.autoplay=true
  $('#next').hidden=$('#previous').hidden=$('#modalPause').hidden=true
  openView('Vladislav Barcaci · Showreel',v)
 }

 pop.addEventListener('close',()=>$('[data-film]').focus({preventScroll:true}))
 const aliases={'#mission':'/about/'}
 function redirect(){const page=aliases[location.hash];if(page)location.replace(page)}
 redirect();addEventListener('hashchange',redirect)
})()
;(()=>{
 const area=document.querySelector('.fan'), zone=document.querySelector('.galleryPane')
 const items=[...area.querySelectorAll('.print')],n=items.length
 const link=zone.querySelector('.activeTitle'),sub=zone.querySelector('.subject'),cue=area.querySelector('.dragMark')
 const turns=zone.querySelectorAll('.turn'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)')
 const wrap=x=>((x%n)+n)%n,clamp=(x,l,h)=>Math.max(l,Math.min(x,h))
 let cx,fy,pitch,theta,mobile,small,w,h,opening=0,pointer=0,aim=0,pos=0,velocity=0,last=0,frame=0,drag=null,stopped=false,prev=-1,over=null
 let hover=0,direction=0,press=0,entered=0
 const mod=(a,b)=>a+(b-a)*.16
 function update(index){
  if(prev===index)return
  prev=index
  const el=items[index]
  items.forEach((v,i)=>{
   v.toggleAttribute('data-current',i===index)
   v.tabIndex=i===index?0:-1
   if(i!==index)v.setAttribute('aria-hidden','true')
   else v.removeAttribute('aria-hidden')
  })
  link.href=el.href
  link.firstElementChild.textContent=el.dataset.title
  sub.textContent=el.dataset.kind
 }
 function draw(){
  update(wrap(Math.round(pos)))
  const intro=opening

  const v=clamp(velocity,-5,5)
  for(const [j,el] of items.entries()){
    const rel=wrap(j-pos+n/2)-n/2
    const dist=Math.abs(rel)
    const shown=dist*pitch<(cx+w*.93)&&dist<5.12
    el.style.visibility=shown?'visible':'hidden'
    if(!shown)continue
    const tilt=rel*theta
    const size=1-Math.min(.17,dist*.039)
    const a=1-.6*intro
    const x=(Math.sin(tilt)/theta)*pitch*a+pointer*(mobile?0:8)*(1+dist*.19)
    const drop=(1-Math.cos(tilt))/theta*pitch*(mobile?.94:.87)
    const float=hover*clamp(1-Math.abs(rel-direction),0,1)
    const y=drop*a+fy-float*(mobile?0:Math.min(18,h*.048))+intro*(24+dist*4)-press*3
    const degree=tilt*57.29578*a+intro*(j%2?7:-6)-v*(mobile?.28:.38)+pointer*.85
    el.style.zIndex=String(95-Math.round(dist*15))
    el.style.transform='translate3d('+ (x-w/2).toFixed(2)+'px,'+y.toFixed(2)+'px,0) rotate('+degree.toFixed(3)+'deg) scale('+(size+.012*float-.03*intro).toFixed(4)+')'
  }
 }
 function animate(now){
  frame=0
  let dt=last?Math.min(.032,(now-last)/1000):1/60
  last=now
  if(!drag?.moved){
    if(reduce.matches){pos=aim;velocity=0}
    else{
      const k=17,e=pos-aim,f=velocity+k*e,b=Math.exp(-k*dt)
      pos=aim+(e+f*dt)*b
      velocity=(velocity-k*f*dt)*b
      if(Math.abs(aim-pos)<.00025&&Math.abs(velocity)<.01){pos=aim;velocity=0}
    }
  }
  if(opening){opening=reduce.matches?0:Math.pow(1-clamp((now-entered)/840,0,1),4)}
  const goal=reduce.matches?0:over?.x||0
  const up=!reduce.matches&&over&&!drag?1:0
  const targetPress=drag?.moved&&!reduce.matches?1:0
  let moving=false
  function approach(x,y){
   if(Math.abs(x-y)<.0025)return y
   moving=true
   return mod(x,y)
  }
  pointer=approach(pointer,goal);hover=approach(hover,up)
  if(over)direction=approach(direction,over.i)
  press=approach(press,targetPress)
  draw()
  if((!drag?.moved&&pos!==aim)||moving||opening)schedule()
  else last=0
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(animate)}
 function shift(newPos){
  opening=0;over=null
  area.classList.remove('hovering')
  aim=Math.round(newPos)
  if(reduce.matches){pos=aim;velocity=0;draw()}
  schedule()
 }
 function fit(){
  const width=area.clientWidth,height=area.clientHeight
  cx=width/2;mobile=width<=740;small=width<=1060
  h=mobile?Math.min(width*.857,height*.9):Math.min(height*.796,width*.331)
  pitch=mobile?Math.min(width*.515,h*.72):width*(small?.192:.159)
  w=mobile?Math.min(width*.657,h*.805):clamp(h*.82,pitch*1.105,pitch*1.53)
  theta=mobile?.171:Math.min(.155,height/(pitch*(small?12.5:18.75)))
  fy=(height-h)*(mobile?.33:.096)
  for(const el of items){el.style.width=w+'px';el.style.height=h+'px'}
  draw()
 }
 function hoverAt(e){
  if(!fine.matches||reduce.matches||e.pointerType!=='mouse'||drag)return
  const surface=area.getBoundingClientRect()
  const card=e.target.closest('.print')
  over=card?{x:(e.clientX-surface.left-cx)/cx,i:wrap(items.indexOf(card)-pos+n/2)-n/2}:null
  area.classList.toggle('hovering',!!(card&&!card.hasAttribute('data-current')))
  cue.style.translate=(e.clientX-surface.left-41)+'px '+(e.clientY-surface.top-41)+'px'
  schedule()
 }
 area.addEventListener('pointerleave',()=>{over=null;area.classList.remove('hovering');schedule()})
 area.addEventListener('dragstart',e=>e.preventDefault())
 area.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||drag||e.metaKey||e.ctrlKey||e.shiftKey)return
   stopped=false
   over=null;opening=0
   area.classList.remove('hovering')
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,start:pos,when:e.timeStamp,moved:false,speed:0}
 })
 area.addEventListener('pointermove',e=>{
   const d=drag
   if(!d)return hoverAt(e)
   if(e.pointerId!==d.id)return
   const dx=e.clientX-d.x,dy=e.clientY-d.y
   if(!d.moved){
    if(Math.abs(dx)<6||Math.abs(dx)<Math.abs(dy))return
    d.moved=true
    area.setPointerCapture(e.pointerId);area.classList.add('dragging')
   }
   const dt=e.timeStamp-d.when
   if(dt>0)d.speed=dt>120?0:d.speed*.6+.4*clamp((d.last-e.clientX)/pitch*1000/dt,-11,11)
   d.last=e.clientX;d.when=e.timeStamp
   velocity=0;pos=d.start-dx/pitch;schedule()
 })
 function end(e){
   if(!drag||drag.id!==e.pointerId)return
   const d=drag;drag=null
   area.classList.remove('dragging')
   if(!d.moved){schedule();return}
   stopped=true
   const delta=pos-d.start
   velocity=e.timeStamp-d.when<95&&e.type==='pointerup'?d.speed:0
   let target=Math.round(pos+clamp(velocity*.157,-2.15,2.15))
   if(Math.abs(delta)>.205&&Math.round(d.start)===target)target+=Math.sign(delta)
   shift(target)
 }
 window.addEventListener('pointerup',end)
 window.addEventListener('pointercancel',end)
 area.addEventListener('lostpointercapture',e=>{if(e.target===area)end(e)})
 area.addEventListener('click',e=>{
    if(e.detail&&stopped){e.preventDefault();stopped=false;return}
    const a=e.target.closest('.print')
    if(!a||e.ctrlKey||e.metaKey||e.shiftKey)return
    if(a.hasAttribute('data-current'))return
    e.preventDefault()
    const offset=wrap(items.indexOf(a)-pos+n/2)-n/2
    shift(pos+offset)
 })
 turns.forEach((btn,i)=>btn.onclick=()=>shift(aim+(i?1:-1)))
 zone.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.target.closest('[data-film],.toSelection')||e.metaKey||e.ctrlKey||e.altKey)return
   e.preventDefault()
   if(e.target.closest('.print'))link.focus({preventScroll:true})
   let start=aim-wrap(aim)
   shift(e.key==='Home'?start:e.key==='End'?start+n-1:aim+(e.key==='ArrowRight'?1:-1))
 })
 reduce.addEventListener('change',()=>{over=null;area.classList.remove('hovering');schedule()})
 for(const el of items){
   const image=el.firstElementChild
   if(!image.complete&&!image.naturalWidth){
    el.style.opacity='0'
    image.addEventListener('load',()=>{el.style.opacity=''},{once:true})
   }
 }
 area.classList.add('active')
 fit()
 new ResizeObserver(fit).observe(area)
 if(!reduce.matches&&!location.hash&&!document.hidden&&scrollY<20){
   opening=1
   draw()
   const first=items.filter(a=>Math.abs(Number(a.dataset.slot))<=2).map(a=>a.firstElementChild.decode())
   Promise.race([Promise.allSettled(first),new Promise(done=>setTimeout(done,380))]).then(()=>{
     if(!opening||drag)return
     entered=performance.now();schedule()
   })
 }
 const obs=new ResizeObserver(entries=>{
   for(const {target}of entries){
     const im=target.firstElementChild, travel=im.offsetHeight-target.clientHeight
     target.style.setProperty('--pageHeight',target.clientHeight+'px')
     target.style.setProperty('--duration',clamp(travel/108,5,21)+'s')
   }
 })
 document.querySelectorAll('.paperWindow').forEach(win=>{
    const im=win.querySelector('img')
    im.onload=()=>{obs.unobserve(win);obs.observe(win)}
    obs.observe(win)
 })
})()

