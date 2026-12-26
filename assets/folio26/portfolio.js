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
if($('.wall')){
 const space=$('.rotunda'),tiles=all('.tile'),total=tiles.length,label=$('#current'),counter=$('#number'),wrap=x=>((x+total)%total+total)%total
 let pos=0,aim=0,id=0,gap=0,step=0,down=null,suppress=false,cur=-1
 function draw(){
  const index=wrap(Math.round(pos))
  if(index!==cur){
   cur=index;label.textContent=tiles[index].dataset.label;label.href=tiles[index].href
   counter.textContent=String(index+1).padStart(2,'0')+' / '+total
  }
  let angle=narrow.matches?.126:.081,rad=step/angle
  tiles.forEach((v,j)=>{
   const dx=wrap(j-pos+total/2)-total/2
   let far=Math.abs(dx)>Math.ceil(innerWidth/step/2)+1
   v.style.visibility=far?'hidden':'visible'
   v.tabIndex=j===index?0:-1
   if(far)return
   let theta=dx*angle,x=rad*Math.sin(theta),y=rad*(Math.cos(theta)-1)+step*(narrow.matches?.035:.105)
   v.style.transform='translate3d(calc(-50% + '+x.toFixed(2)+'px),calc(-50% + '+y.toFixed(2)+'px),0) rotate('+(-theta)+'rad)'
  })
 }
 function measure(){
  gap=innerWidth*(narrow.matches?.061:.0195);step=tiles[0].offsetWidth+gap;draw()
 }
 function animate(){
  pos=slow.matches||Math.abs(aim-pos)<.002?aim:pos+(aim-pos)*.135
  draw();if(pos!==aim)id=requestAnimationFrame(animate)
 }
 function seek(target){cancelAnimationFrame(id);aim=Math.round(target);animate()}
 $('#prevTile').onclick=()=>seek(aim-1);$('#nextTile').onclick=()=>seek(aim+1)
 $('.hero').onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();seek(aim+(e.key==='ArrowRight'?1:-1));if(e.target.closest('.tile'))label.focus({preventScroll:true})
 }
 space.ondragstart=e=>e.preventDefault()
 space.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  $('.wall').style.animation='none'
  cancelAnimationFrame(id);suppress=false;down={id:e.pointerId,x:e.clientX,prev:e.clientX,time:e.timeStamp,speed:0,base:pos}
 }
 space.onpointermove=e=>{
  if(!down||down.id!==e.pointerId)return
  let dx=e.clientX-down.x
  if(!suppress&&Math.abs(dx)<6)return
  if(!suppress){space.setPointerCapture(e.pointerId);space.classList.add('moving');suppress=true}
  const dt=e.timeStamp-down.time
  if(dt>0)down.speed=.42*down.speed+.58*(down.prev-e.clientX)/dt
  down.time=e.timeStamp;down.prev=e.clientX;pos=down.base-dx/step;draw()
 }
 function finish(e){
  if(!down||e.pointerId!==down.id)return
  const impulse=(e.timeStamp-down.time<90&&e.type!=='pointercancel')?Math.max(-2,Math.min(2,down.speed*170/step)):0
  let shift=pos-down.base
  let target=pos+impulse
  if(suppress&&Math.abs(shift)>.17&&Math.abs(target-down.base)<.5)target=down.base+Math.sign(shift)
  down=null;space.classList.remove('moving');seek(target)
 }
 space.onpointerup=space.onpointercancel=space.onlostpointercapture=finish
 space.addEventListener('click',e=>{if(suppress&&e.detail){e.preventDefault();e.stopPropagation()}suppress=false},true)
 window.addEventListener('pointerup',finish);window.addEventListener('resize',measure);measure()
 $('[data-film]').onclick=()=>{
  let v=document.createElement('video');v.src=$('[data-film]').dataset.reel;v.playsInline=true;v.controls=true;v.autoplay=true
  $('#next').hidden=$('#previous').hidden=$('#modalPause').hidden=true
  openView('Vladislav Barcaci · Showreel',v)
 }
 const peekers=all('.preview')
 peekers.forEach(el=>{
  const v=$('video',el),link=el.parentElement
  function play(){
   if(slow.matches||!matchMedia('(hover:hover)').matches)return
   if(!v.getAttribute('src'))v.src=v.dataset.clip
   v.play().then(()=>{if(!v.paused)el.classList.add('playing')}).catch(()=>{})
  }
  function stop(){el.classList.remove('playing');v.pause()}
  link.addEventListener('mouseenter',play);link.addEventListener('mouseleave',stop);link.onfocus=play;link.onblur=stop
 })
 const modes=all('[data-view]');modes.forEach((b,j)=>b.onclick=()=>{select(modes,j);$('.archive').classList.toggle('list',!!j)})
}
function switchMedia(keys,frames){
 const controls=all(keys),views=all(frames)
 controls.forEach((v,i)=>v.onclick=()=>{select(controls,i);views.forEach((el,j)=>el.hidden=j!==i)})
}
switchMedia('.benchBar button','.benchViews figure')
switchMedia('.formatKeys button','.inContext figure')
if($('.studies')){
 const links=all('.topics a'),studies=all('.study')
 function focusPractice(index,change){
  links.forEach((link,j)=>{
   link.classList.toggle('chosen',index===j)
   if(index===j)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current')
   studies[j].hidden=j!==index;all(".practiceNotes p")[j].hidden=j!==index
  })
  if(change&&location.hash!==links[index].hash)history.pushState(null,'',links[index].hash)
 }
 const fromHash=()=>focusPractice(Math.max(0,links.findIndex(x=>x.hash===location.hash)),false)
 window.addEventListener('hashchange',fromHash)
 links.forEach((link,i)=>{
  link.onclick=e=>{if(e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();focusPractice(i,true)}
  link.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp'].includes(e.key))return
   e.preventDefault();const ix=(links.length+i+(e.key==='ArrowDown'?1:-1))%links.length
   links[ix].focus({preventScroll:true});focusPractice(ix,true)
  }
 })
 fromHash()
 if(location.hash&&links.some(x=>x.hash===location.hash))window.addEventListener('load',()=>requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'})),{once:true})
 all('.study').forEach(row=>{
  const btns=all('.picks button',row),views=all('figure',row)
  btns.forEach((b,i)=>b.onclick=()=>{
   select(btns,i);views.forEach((v,j)=>v.hidden=i!==j)
  })
 })
 const ob=new ResizeObserver(r=>r.forEach(e=>e.target.style.setProperty('--box',e.contentRect.height+'px')))
 all('.paper,.siteview').forEach(v=>ob.observe(v))
}
if(!$('#issues'))return
const records=JSON.parse($('#data').textContent),shelf=$('#issues'),more=$('#show'),key=$('#client'),cat=$('#type'),input=$('#query'),clear=$('#clear'),pause=$('.pause'),src='/assets/folio26/mail/'
const featured=['chariot3','sope0','herbaris3','capodopera0','klintensiv4','etic4','medicam35','sope10','capodopera7','herbaris27','chariot8','klintensiv1','sope12','herbaris0','capodopera11','etic1']
const lookup=new Map(records.map(v=>[v.id,v]))
const ranked=[...featured.map(n=>lookup.get(n)),...records.filter(v=>!featured.includes(v.id))]
let paused=slow.matches,shown=0,filtered=[],current,origin
function motion(){
 pause.setAttribute('aria-pressed',paused)
 pause.textContent=$('#modalPause').textContent=paused?'Play GIFs':'Pause GIFs'
 all('[data-gif]').forEach(x=>{x.hidden=paused;if(!paused&&x.closest('dialog,.visible')&&!x.hasAttribute('src'))x.src=src+x.dataset.gif})
}
pause.onclick=$('#modalPause').onclick=()=>{paused=!paused;motion()};motion()
const observe=new IntersectionObserver(entries=>entries.forEach(e=>{
 const card=e.target
 if(!e.isIntersecting){card.classList.remove('visible');return}
 card.classList.add('visible')
 all('[data-gif]',card).forEach(n=>{if(!paused&&!n.hasAttribute('src'))n.src=src+n.dataset.gif})
}),{rootMargin:'160px'})
function build(v,compact){
 const r=document.createElement('span');r.className='roll'
 for(const [name,w,h] of v.imgs){
  let x=new Image();x.width=w;x.height=h;x.alt='';x.decoding='async'
  if(compact)x.loading='lazy'
  x.src=src+(compact?'s':'')+name;r.append(x)
 }
 for(const [gif,css] of v.motion){
  let x=new Image();x.dataset.gif=gif;x.alt='';x.style.cssText=css;x.hidden=paused
  if(!compact&&!paused)x.src=src+gif
  r.append(x)
 }
 return r
}
function make(v){
 let item=document.createElement('button');item.type='button';item.className='issue'
 item.innerHTML='<span class="window"></span><span class="read"></span><small></small>'
 $('.read',item).append(v.title,$('.newshead .icon').cloneNode(true))
 $('.read svg',item).innerHTML='<path d="M4 20 20 4M5 4h15v15"/>'
 $('small',item).textContent=v.brand+' · '+v.type
 const box=$('.window',item),r=build(v,true);box.append(r);observe.observe(item)
 let frame=0,t=0,y=0
 function paint(pos){
  const max=Math.max(0,r.offsetHeight-box.clientHeight)
  y=Math.min(max,Math.max(0,pos));r.style.transform='translateY('+(-y)+'px)';box.style.setProperty('--read',max?100*y/max+'%':'0%');return y<max
 }
 function play(now){
  if(paused||pop.open||!item.isConnected)return
  if(now>t){if(!paint(y+Math.min(now-t,48)*Math.max(40,box.clientWidth*.19)/1000))return;t=now}
  frame=requestAnimationFrame(play)
 }
 function reset(){
  cancelAnimationFrame(frame);r.style.transition=slow.matches?'none':'transform .48s ease';paint(0)
 }
 item.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||paused)return
  r.style.transition='none';t=performance.now()+360;frame=requestAnimationFrame(play)
 }
 item.onpointerleave=reset
 item.onwheel=e=>{
  if(e.ctrlKey||Math.abs(e.deltaY)<Math.abs(e.deltaX)||!y||e.deltaY>0&&y>=r.offsetHeight-box.clientHeight-1)return
  cancelAnimationFrame(frame);e.preventDefault();paint(y+e.deltaY*(e.deltaMode===1?20:1))
 }
 item.onclick=()=>{reset();origin=item;showIssue(v,true)}
 shelf.append(item)
}
function append(limit){
 filtered.slice(shown,limit).forEach(make);shown=Math.min(limit,filtered.length)
 more.hidden=shown===filtered.length;more.textContent='Show '+Math.min(filtered.length-shown,12)+' more'
 $('#count').textContent=shown+' of '+filtered.length+' emails'
}
more.onclick=()=>{const first=shown;append(first+12);shelf.children[first]?.focus({preventScroll:true})}
function sync(){
 const url=new URL(location.href)
 for(const [k,v]of Object.entries({client:key.value,type:cat.value,q:input.value.trim(),issue:current?.id,series:collection===null?null:collection+1})){
  if(v)url.searchParams.set(k,v);else url.searchParams.delete(k)
 }
 history.replaceState(null,'',url)
}
function update(count=shelf.classList.contains("compact")?24:12){
 observe.disconnect();shelf.replaceChildren();shown=0
 const term=input.value.trim().toLowerCase()
 filtered=ranked.filter(v=>(!key.value||v.key===key.value)&&(!cat.value||v.type===cat.value)&&(!term||[v.title,v.brand,v.type].join(' ').toLowerCase().includes(term)))
 clear.hidden=!key.value&&!cat.value&&!term
 append(count)
 if(!filtered.length)shelf.innerHTML='<p class="empty">No emails match these filters. Try another client or clear the filters.</p>'
 sync()
}
key.onchange=cat.onchange=input.oninput=()=>update()
clear.onclick=()=>{key.value=cat.value=input.value='';update();key.focus()}
let queue=null,collection=null
const group=()=>queue||filtered
const collections=all('[data-series]')
function launchSeries(i){
 collection=i
 queue=collections[i].dataset.series.split(' ').map(k=>lookup.get(k))
}
collections.forEach((el,i)=>el.onclick=()=>{
 launchSeries(i);origin=el;showIssue(queue[0],true)
})
all('[data-cover]').forEach(el=>{
 el.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey)return
  e.preventDefault();origin=el;const v=lookup.get(el.dataset.cover)
  queue=records.filter(x=>x.key===v.key);showIssue(v,true)
 }
})
const sizes=all('.density button')
function size(i){
 shelf.classList.toggle('compact',i===1);select(sizes,i)
 if(i===1&&shown<24)append(24)
}
sizes.forEach((el,i)=>el.onclick=()=>size(i))
function showIssue(v,write){
 current=v;$('#modalPause').hidden=!v.motion.length
 const list=group()
 $('#previous').hidden=$('#next').hidden=list.length<2
 const order=collection===null?'':(list.indexOf(v)+1)+' / '+list.length+'  ·  '
 openView(order+v.brand+' · '+v.title,build(v,false));if(write)sync()
}
function step(n){
 const list=group()
 if(!current||list.length<2)return
 const i=list.indexOf(current);showIssue(list[(i+n+list.length)%list.length],true)
}
dismiss=()=>{current=null;collection=null;queue=null;sync();origin?.focus({preventScroll:true});origin=null}

// Keep the featured covers within reach on a narrow screen.
const runway=$('.runway'),covers=all('[data-cover]')
let center=3,startX=0,startY=0,tapStart=0,oneFinger=false
function centerCover(index){
 center=(covers.length+index)%covers.length
 covers.forEach((v,i)=>{
  const n=(i-center+10)%7-3
  v.style.setProperty('--n',n)
  v.style.setProperty('--layer',5-Math.abs(n));v.classList.toggle('edge',Math.abs(n)===3)
 })
}
centerCover(3)
runway.addEventListener('touchstart',e=>{
 tapStart=performance.now();oneFinger=e.touches.length===1;startX=e.touches[0].clientX;startY=e.touches[0].clientY
},{passive:true})
runway.addEventListener('touchend',e=>{
 const touch=e.changedTouches[0],x=touch.clientX-startX
 if(!narrow.matches||!oneFinger||e.touches.length)return
 const y=touch.clientY-startY,cover=e.target.closest('[data-cover]')
 if(cover&&Math.hypot(x,y)<9&&performance.now()-tapStart<510&&e.cancelable){
  e.preventDefault();cover.click();return
 }
 if(Math.abs(x)<36||Math.abs(x)<Math.abs(y))return
 centerCover(center+(x>0?-1:1))
},{passive:false})
covers.forEach((a,i)=>{
 a.addEventListener('focus',()=>{if(narrow.matches&&a.matches(':focus-visible'))centerCover(i)})
 a.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault();covers[(i+(e.key==='ArrowRight'?1:-1)+7)%7].focus({preventScroll:true})
 })
})
narrow.addEventListener('change',()=>centerCover(3))
$('#previous').onclick=()=>step(-1);$('#next').onclick=()=>step(1)
pop.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}
let params=new URLSearchParams(location.search)
function setOpt(el,v){if([...el.options].some(o=>o.value===v))el.value=v}
setOpt(key,params.get('client'));setOpt(cat,params.get('type'));input.value=params.get('q')||''
const initial=lookup.get(params.get('issue'))
const setIndex=Number(params.get('series'))-1
if(initial&&collections[setIndex]?.dataset.series.split(' ').includes(initial.id))launchSeries(setIndex)
if(initial&&!queue&&!params.has('client'))key.value=initial.key
update()
if(initial){if(!queue&&!filtered.includes(initial)){key.value=initial.key;cat.value=input.value='';update()}showIssue(initial,true)}
})();