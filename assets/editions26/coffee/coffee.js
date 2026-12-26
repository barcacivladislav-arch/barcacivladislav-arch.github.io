(() => {
 'use strict'
 const one = selector => document.querySelector(selector)
 const logo = one('.lcLogo'), demo = one('.lcDemo')
 if (!logo || !demo) return
 const find = one('.lcFind'), stock = one('.lcStock')
 find.onclick = () => {
   const on = logo.classList.toggle('found')
   find.setAttribute('aria-pressed',String(on))
   find.textContent = on ? 'Show the letters' : 'Reveal the hearts'
 }
 stock.onclick = () => {
   const on = logo.classList.toggle('pale')
   stock.setAttribute('aria-pressed',String(on))
   stock.lastChild.nodeValue = on ? 'Dark background' : 'Light background'
 }

 const canvas = one('.lcCup'), range = one('#lcDensity')
 const choices = [...document.querySelectorAll('.lcCups button')]
 const W = 1728, H = 918, N = canvas.width
 const sheet = document.createElement('canvas')
 sheet.width=W
 sheet.height=H
 const ctx = canvas.getContext('2d',{willReadFrequently:true})
 const ink = sheet.getContext('2d',{willReadFrequently:true})
 let pixels, angles, lines, mixU, mixV, count=0, plate, frame, uv, mark
 let design=1, turn=0, pending=0, repaint=false, job=0

 // Invert the orthographic camera used for the three blank Blender renders.
 // Intersect each camera ray with the tapered paper. Exclude the lip of the lid.
 function projection(){
   const size = Math.ceil(N*N*.52)
   pixels = new Int32Array(size)
   angles = new Uint16Array(size)
   lines = new Int32Array(size)
   mixU = new Float32Array(size)
   mixV = new Float32Array(size)
   const m=.14, ca=1/Math.hypot(1,m), sa=m*ca, k=.1*m, a=1-k*k
   for(let j=0;j<N;j++){
     const v=2.12*(.5-(j+.5)/N), z0=.84+v/ca, r=.373+.1*z0
     for(let i=0;i<N;i++){
       const x=2.12*((i+.5)/N-.5), d=r*r-a*x*x
       if (d<0 || Math.abs(x)>.521) continue
       if (v>(1.462-.84)*ca - sa*Math.sqrt(.56*.56-x*x)) continue
       const y=(-r*k-Math.sqrt(d))/a, z=z0-m*y
       if(z<.018 || z>1.483) continue
       pixels[count]=4*(j*N+i)
       const u=(.5+Math.atan2(x,-y)/(2*Math.PI))*W-.5
       const t=Math.min(H-1,(1-(z-.018)/1.467)*H-.5)
       angles[count]=Math.floor(u)
       lines[count]=Math.min(H-2,Math.floor(t))*W
       mixU[count]=u-angles[count]
       mixV[count]=t-lines[count]/W
       count++
     }
   }
 }
 function paint(){
   pending=0
   if(!mark) return
   const columns=44-2*Number(range.value)
   if (repaint) {
     printCup(ink,mark,design,columns)
     uv=ink.getImageData(0,0,W,H).data
     repaint=false
   }
   const shift=W-Math.round(turn*W/360), data=frame.data
   for(let i=0;i<count;i++){
     // Bilinear sampling keeps the small motifs smooth as the paper turns.
     const p=pixels[i], col=(angles[i]+shift)%W
     const a=4*(lines[i]+col), b=col===W-1?a+4-W*4:a+4
     const c=a+W*4, d=b+W*4, x=mixU[i], y=mixV[i]
     for(let k=0;k<3;k++){
       const top=uv[a+k]+x*(uv[b+k]-uv[a+k])
       const bottom=uv[c+k]+x*(uv[d+k]-uv[c+k])
       const white=k===0?224:k===1?210:205
       data[p+k]=(top+y*(bottom-top))*plate[p+k]/white
     }
   }
   ctx.putImageData(frame,0,0)
   demo.dataset.ready='1'
   demo.dataset.cup=String(design)
   demo.removeAttribute('aria-busy')
 }
 function update(redraw=false){
   repaint ||= redraw
   if (!pending) pending=requestAnimationFrame(paint)
 }
 function rotate(deg){
   turn=((Math.round(deg)%360)+360)%360
   canvas.setAttribute('aria-valuenow',String(turn))
   canvas.setAttribute('aria-valuetext',turn===0?'Front view':turn+' degrees')
   update()
 }
 function resizePrint(){
   const n=Number(range.value)
   range.style.setProperty('--progress',n*100/14+'%')
   const info=design===2?Math.round(100*(1+(n-7)/27))+' percent':(44-2*n)+' motifs around the cup'
   range.setAttribute('aria-valuetext',n===7?'Original size, '+info:info)
   update(true)
 }
 function reset(){
   range.value='7'
   resizePrint()
   rotate(0)
 }
 const cache=new Map()
 function load(file){
   if(!cache.has(file)){
     const image=new Image()
     image.src=demo.dataset.root+file+'.webp'
     cache.set(file,image.decode().then(()=>image))
   }
   return cache.get(file)
 }
 function fallback(){
   const image=canvas.querySelector('img')
   demo.replaceChildren(image)
   image.style.cssText='width:100%;height:100%;object-fit:contain;position:absolute;inset:0'
   one('.lcAdjust').hidden=one('.lcCups').hidden=true
 }
 async function select(index){
   const token=++job
   mark=null
   design=[1,0,2][index]
   demo.setAttribute('aria-busy','true')
   choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(index===j)))
   one('.lcSetting label').textContent=design===2?'Heart size':'Pattern size'
   one('.lcScale span:first-child').textContent=design===2?'Small':'Fine'
   one('.lcScale span:last-child').textContent=design===2?'Large':'Bold'
   reset()
   try {
     const [paper,badge]=await Promise.all([load('paper-'+design),load(['d-3','d-2','d-5'][design])])
     if(token!==job)return
     if(!count)projection()
     ctx.drawImage(paper,0,0,N,N)
     plate=ctx.getImageData(0,0,N,N).data
     frame=ctx.getImageData(0,0,N,N)
     mark=badge
     repaint=true
     if(pending)cancelAnimationFrame(pending)
     paint()
   }catch(error){
     if(token===job)fallback()
   }
 }
 if(!ctx||!ink||typeof printCup!=='function')return fallback()
 choices.forEach((btn,i)=>{
   btn.onclick=()=>select(i)
   btn.onkeydown=e=>{
     if(e.key!=='ArrowLeft' && e.key!=='ArrowRight')return
     e.preventDefault()
     const next=(i+(e.key==='ArrowRight'?1:2))%3
     choices[next].focus()
     select(next)
   }
 })
 range.oninput=resizePrint
 one('.lcReset').onclick=reset
 one('.lcSpin button:first-child').onclick=()=>rotate(turn-20)
 one('.lcSpin button:last-child').onclick=()=>rotate(turn+20)
 canvas.onkeydown=e=>{
   const moves={ArrowLeft:-5,ArrowDown:-5,ArrowUp:5,ArrowRight:5,PageUp:30,PageDown:-30,Home:-turn,End:359-turn}
   if(!Object.hasOwn(moves,e.key))return
   e.preventDefault()
   rotate(turn+moves[e.key])
 }
 let drag=null
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   drag={id:e.pointerId,x:e.clientX,start:turn,width:canvas.getBoundingClientRect().width}
   canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(drag && drag.id===e.pointerId) rotate(drag.start+(e.clientX-drag.x)*260/drag.width)
 }
 canvas.onlostpointercapture=()=>{drag=null}
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{
     if(!entries.some(item=>item.isIntersecting))return
     observer.disconnect()
     if(!job)select(0)
   },{rootMargin:'1000px 0px'})
   observer.observe(demo)
 }else select(0)
})()
