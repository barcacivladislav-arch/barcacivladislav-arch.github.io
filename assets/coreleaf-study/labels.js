(()=>{
 'use strict'
 const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s))
 const panel=$('.brand-panel'),picker=$('.picker'),shots=all('[data-id]'),info=all('.description p'),samples=all('[data-pack]')
 // Local preview serves the whole file without byte ranges. Give the player a seekable URL.
 const trigger=$('[data-reel]'),openFilm=trigger.onclick,source=trigger.dataset.reel
 let filmURL
 const prepare=()=>filmURL??=fetch(source).then(res=>{
   if(!res.ok)throw Error(res.status)
   return res.blob()
 }).then(blob=>URL.createObjectURL(blob)).catch(()=>source)
 const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 for(const trigger of all('[data-reel]')){
 const openFilm=trigger.onclick
 if(local)trigger.addEventListener('pointerdown',prepare,{once:true})
 trigger.onclick=async()=>{
  if(trigger.hasAttribute('aria-busy')||$('dialog').open)return
  trigger.setAttribute('aria-busy','true')
  if(local)trigger.dataset.reel=await prepare()
  trigger.removeAttribute('aria-busy')
  openFilm()
  trigger.dataset.reel=source
  const movie=$('#canvas video')
  if(movie&&trigger.dataset.time){
   const seek=()=>{movie.currentTime=Number(trigger.dataset.time)}
   if(movie.readyState)seek()
   else movie.addEventListener('loadedmetadata',seek,{once:true})
  }
  if(movie){movie.muted=false;if(movie.paused)movie.play().catch(()=>{});movie.setAttribute('aria-label','CoreLeaf, The Green One. 58 seconds. Packaging, identity and art direction.')}
 }
 }
 let fixed=-1,current=0
 function radio(key,update){
  const btn=all('[data-'+key+']')
  let at=btn.findIndex(el=>el.getAttribute('aria-pressed')==='true')
  const pick=(ix,move=false)=>{
   let next=(ix+btn.length)%btn.length
   if(key==='swatch'&&next===fixed){
    const shift=ix<at?-1:1
    next=(next+shift+btn.length)%btn.length
   }
   at=next
   btn.forEach((v,j)=>v.setAttribute('aria-pressed',j===at))
   update(at,btn[at])
   if(move)btn[at].focus({preventScroll:true})
  }
  btn.forEach((v,j)=>{
   v.addEventListener('click',()=>pick(j))
   v.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    e.preventDefault()
    pick(e.key==='Home'?0:e.key==='End'?btn.length-1:at+(['ArrowLeft','ArrowUp'].includes(e.key)?-1:1),true)
   })
  })
  return step=>pick(at+step)
 }
 function swipe(el,advance){
  let x,y
  el.addEventListener('touchstart',e=>{x=e.touches.length===1?e.touches[0].clientX:null;y=e.touches[0].clientY},{passive:true})
  el.addEventListener('touchend',e=>{
   if(x===null||e.touches.length)return
   const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
   if(Math.abs(dx)>50&&Math.abs(dx)>1.4*Math.abs(dy))advance(dx<0?1:-1)
  },{passive:true})
  el.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   advance(e.key==='ArrowRight'?1:-1)
   el.querySelector('.chosen,button:not([hidden]):not(.pinned)').focus({preventScroll:true})
  })
 }
 radio('view',(i,b)=>panel.dataset.view=b.dataset.view)
 let choice=0,tone=0
 function load(item){
  const image=item.querySelector('img')
  if(!image.dataset.file)return
  image.srcset=image.dataset.sources;image.src=image.dataset.file
  delete image.dataset.file
 }
 function show(){
  shots.forEach(s=>s.hidden=s.dataset.id!==choice+'-'+tone)
  load(shots.find(el=>!el.hidden))
  info.forEach((n,j)=>n.hidden=j!==choice)
 }
 const advance=radio('choice',i=>{choice=i;show()})
 radio('tone',i=>{tone=i;show()})
 swipe($('#study-photo'),advance)
 const choices=all('[data-swatch]'),compare=$('.compare-toggle')
 function showPair(){
  for(const [j,item] of samples.entries()){
   item.hidden=j!==current&&j!==fixed
   if(!item.hidden)load(item)
   item.classList.toggle('pinned',j===fixed)
   item.classList.toggle('chosen',j===current)
  }
 }
 for(const [i,el] of samples.entries()){
  const {name,hex,ink}=choices[i].dataset
  const tag=document.createElement('span')
  tag.className='legend'
  tag.style.backgroundColor=hex
  tag.style.color=ink
  tag.textContent=name
  const code=document.createElement('span')
  code.textContent=hex
  tag.append(code)
  el.append(tag)
 }
 compare.addEventListener('click',()=>{
  const active=fixed<0
  fixed=active?current:-1
  picker.classList.toggle('compare',active)
  choices.forEach((v,i)=>{v.disabled=i===fixed})
  compare.setAttribute('aria-pressed',active)
  compare.querySelector('span').textContent=active?'Single view':'Compare labels'
  if(active)sample(1)
  else showPair()
 })
 const sample=radio('swatch',(i,b)=>{
  current=i
  const {name,hex,ink}=b.dataset
  picker.style.setProperty('--tone',hex)
  picker.style.setProperty('--type',ink)
  showPair()
  $('.count').textContent=String(i+1).padStart(2,'0')+' / 10'
  let title=$('.sample-copy h3'),prefix=document.createElement('span')
  prefix.textContent=name.split(' ')[0]
  title.replaceChildren(prefix,' '+name.slice(name.indexOf(' ')+1))
  $('.sample-copy output').textContent=hex
 })
 swipe($('#selected-pack'),sample)
 all('[data-change]').forEach(v=>v.onclick=()=>sample(Number(v.dataset.change)))
})()