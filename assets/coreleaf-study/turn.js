(() => {
 'use strict'
 const q=(s,r=document)=>r.querySelector(s),many=s=>[...document.querySelectorAll(s)]
 const plate=q('.clPlate'),spin=q('.clSpin'),drag=q('.clStage'),turn=q('.clTools input'),names=q('.clTools select')
 const still=q('img',spin),canvas=q('canvas',spin),art=canvas.getContext('2d'),shell=new Image()
 const swatches=many('[data-swatch]'),packs=many('[data-pack] img')
 const bar=q('.clAxis')
 bar.onclick=()=>{
  const on=bar.getAttribute('aria-pressed')!=='true'
  bar.setAttribute('aria-pressed',String(on))
  plate.classList.toggle('clAligned',on)
  q('span',bar).textContent=on?'−':'+'
 }
 // Reproject the existing front artwork using the orthographic camera of the spun metal render.
 const W=canvas.width,H=canvas.height,R=H/4*1.005,bend=.19,half=.99
 const shade=art.createLinearGradient(W/2-R,0,W/2+R,0)
 for(const [x,c] of [[0,'#000c'],[.11,'#1727115e'],[.32,'#fff1'],[.55,'#0000'],[.8,'#251d101a'],[.92,'#0c100853'],[1,'#000b']])shade.addColorStop(x,c)
 const columns=[]
 for(let x=Math.ceil(W/2-R);x<W/2+R-.5;x++){
  const a=Math.asin((x+.5-W/2)/R)
  columns.push([x,a,H/2+R*Math.cos(a)*Math.sin(bend)])
 }
 let label,queued=false,activeIndex=-1,request=0,loaded=false
 function paint(){
  queued=false
  if(!label||!shell.naturalWidth)return
  const i=activeIndex,angle=Number(turn.value)*Math.PI/180
  const isPale=i%3===2||i===9
  const w=1920,s=H/4*Math.cos(bend)
  art.clearRect(0,0,W,H)
  for(const [x,a,base] of columns){
   const u=.5+(a-angle)/(2*half)
   if(u<=0||u>=1)continue
   const radius=.092,end=Math.max(0,radius-Math.min(u,1-u)*2*half)
   const cut=radius-Math.sqrt(Math.max(0,radius*radius-end*end))
   const arc=4*u*(1-u),y=.19+.0027*arc-(isPale?.0075:0),h=.328+.0047*arc+(isPale?.01:0)
   const sx=(.41+u*.2255)*w
   const width=Math.min(8,w*.226/(2*half*R*Math.cos(a)))
   art.drawImage(label,sx-width/2-778,(y+h*cut/2.306)*w-340,width,h*(1-2*cut/2.306)*w,x,base-s*(.851-cut),1,s*(2.306-2*cut))
  }
  art.globalCompositeOperation='source-atop'
  art.fillStyle=shade
  art.fillRect(0,0,W,H)
  art.globalCompositeOperation='destination-over'
  art.drawImage(shell,0,0,W,H)
  art.globalCompositeOperation='source-over'
  canvas.hidden=false
  spin.classList.add('clDrawn')
 }
 const update=()=>{
  const v=turn.valueAsNumber
  turn.setAttribute('aria-valuetext',v?Math.abs(v)+' degrees '+(v>0?'right':'left'):'Front view')
  if(!queued){queued=true;requestAnimationFrame(paint)}
 }
 const initialize=async()=>{
  const i=Number(names.value),ticket=++request
  const img=new Image();img.src=packs[i].parentNode.dataset.texture
  img.loading='eager'
  if(!shell.src)shell.src=spin.dataset.shell
  try{
   await Promise.all([img.decode(),shell.decode()])
   if(ticket!==request)return
   loaded=true;label=img;activeIndex=i
   plate.style.setProperty('--label',swatches[i].dataset.hex)
   still.alt='CoreLeaf tin with the '+swatches[i].dataset.name+' arched label'
   update()
  }catch{
   if(ticket===request){
    names.value=String(activeIndex>=0?activeIndex:6)
    if(!loaded)plate.classList.add('clFallback')
   }
  }
 }
 const observer=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){observer.disconnect();initialize()}
 },{rootMargin:'540px'})
 observer.observe(plate)
 names.onchange=initialize
 turn.oninput=update
 q('.clReset').onclick=()=>{turn.value=0;update()}
 let start=null
 drag.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')||e.button!==0||!e.isPrimary)return
  start=[e.clientX,turn.valueAsNumber]
  drag.setPointerCapture(e.pointerId)
 })
 drag.addEventListener('pointermove',e=>{
  if(!start||!drag.hasPointerCapture(e.pointerId))return
  turn.value=Math.round(start[1]+(e.clientX-start[0])*150/spin.clientWidth)
  update()
 })
 drag.addEventListener('lostpointercapture',()=>start=null)
 drag.addEventListener('dblclick',e=>{if(!e.target.closest('button'))q('.clReset').click()})
 const weight=q('#clThickness')
 weight.oninput=()=>{
  q('.clLetters').style.fontWeight=weight.value
  q('.clType output').textContent=weight.value
 }
 const proof=q('.clProof'),studies=q('#compare-pouches'),pair=q('.clPair')
 function refreshProof(){
  const direction=Number(q('[data-choice][aria-pressed=true]').dataset.choice)
  const tone=q('[data-tone][aria-pressed=true]').dataset.tone
  const compareTo=direction===0?3:0
  pair.firstChild.textContent=proof.hidden?(compareTo===3?'Compare with the arch ':'Compare with the first study '):'Back to studies '
  const ids=[direction,compareTo].sort()
  if(proof.hidden)return
  const titles=['Type first','Botanical illustration','Striped border','Arched window']
  ;[...proof.querySelectorAll('figure')].forEach((el,k)=>{
   const id=ids[k],source=q('[data-id="'+id+'-'+tone+'"]'),target=q('button',el)
   q('figcaption',el).textContent='0'+(1+id)+'  /  '+titles[id]
   target.dataset.art=source.dataset.art
   target.dataset.caption=source.dataset.caption
   target.setAttribute('aria-label',source.getAttribute('aria-label'))
   q('img',target).src=source.dataset.art
   q('img',target).alt=q('img',source).alt
  })
 }
 pair.onclick=()=>{
  proof.hidden=!proof.hidden
  pair.setAttribute('aria-expanded',String(!proof.hidden))
  studies.classList.toggle('clComparing',!proof.hidden)
  q('span',pair).textContent=proof.hidden?'+':'−'
  refreshProof()
 }
 const observeStudy=new MutationObserver(refreshProof)
 many('[data-choice],[data-tone]').forEach(el=>observeStudy.observe(el,{attributes:true,attributeFilter:['aria-pressed']}))
 refreshProof()
 const compare=q('.compare-toggle'),jumps=many('.clPick')
 jumps.forEach(button=>button.onclick=()=>{
  if(compare.getAttribute('aria-pressed')==='true')compare.click()
  swatches[Number(button.dataset.edition)].click()
  q('.picker').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  if(button.matches(':focus-visible'))compare.focus({preventScroll:true})
 })
})()
