(()=>{
'use strict'
const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s))
const clamp=(n,lo=0,hi=1)=>Math.min(hi,Math.max(lo,n))
const mobile=matchMedia('(max-width:760px)'),quiet=matchMedia('(prefers-reduced-motion:reduce)')
function choice(selector,update,first=0){
 const buttons=all(selector+' button')
 function select(i,focus=false){
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
  update(i)
  if(focus)buttons[i].focus({preventScroll:true})
 }
 buttons.forEach((b,k)=>{
  b.addEventListener('click',()=>select(k))
  b.addEventListener('keydown',e=>{
   const n={ArrowLeft:k-1,ArrowRight:k+1,Home:0,End:buttons.length-1}[e.key]
   if(n===undefined)return
   e.preventDefault();select((n+buttons.length)%buttons.length,true)
  })
 })
 select(first)
 return select
}
const reveal=(s,i)=>all(s).forEach((el,k)=>el.hidden=i!==k)
// The clear aperture on the model is 90% of the width. Sample the full banner at the centre of the mirror.
const stage=q('.mdStage'),mirror=q('.mdMirror'),lens=q('.mdLens'),detail=q('span',lens)
const panels=all('.mdPanel'),variant=q('.mdVariant'),tool=q('.mdTool'),guide=q('.mdGuide span')
const closeups=[[.729,.63],[.437,.76],[.783,.654],[.666,.34],[.779,.595],[.636,.374]]
const rests=[[.619,.407],[.60,.692],[.716,.457],[.691,.496],[.785,.55],[.664,.45]]
let x=.669,y=.546,power=1.84,index=0,format=0,alt=0,visual
function aim(){
 const box=stage.getBoundingClientRect(),art=visual.getBoundingClientRect()
 const hole=mirror.clientWidth*.9
 if(!box.width||mirror.hidden||!art.width)return
 const l=art.left-box.left,t=art.top-box.top
 const X=clamp(x*art.width,hole/(2*power),art.width-hole/(2*power))
 const Y=clamp(y*art.height,hole/(2*power),art.height-hole/(2*power))
 x=X/art.width;y=Y/art.height
 mirror.style.setProperty('--mx',l+X+'px');mirror.style.setProperty('--my',t+Y+'px')
 mirror.style.setProperty('--angle',x>.71?'29deg':'-29deg')
 detail.style.backgroundSize=art.width*power+'px '+art.height*power+'px'
 detail.style.backgroundPosition=(hole/2-X*power)+'px '+(hole/2-Y*power)+'px'
}
function render(){
 stage.dataset.format=String(format)
 reveal('.mdPanel',index);reveal('.mdCaption',index)
 variant.hidden=![0,2].includes(index)
 variant.textContent=index===0?'Blue studio':'Light version'
 variant.setAttribute('aria-pressed',String(!!alt))
 const buttons=all('.mdVisual',panels[index])
 visual=buttons[format+alt*2]
 buttons.forEach(b=>b.hidden=b!==visual)
 detail.style.backgroundImage='url("'+visual.dataset.art+'")'
 ;[x,y]=(format?closeups:rests)[index]
 power=1.84;aim()
}
const setFormat=choice('.mdFormat',i=>{format=i;render()},Number(mobile.matches))
choice('.mdRail',i=>{index=i;alt=0;render()})
variant.onclick=()=>{alt=1-alt;render()}
q('.mdExpand').onclick=()=>visual.click()
tool.onclick=()=>{
 mirror.hidden=!mirror.hidden
 tool.setAttribute('aria-pressed',String(!mirror.hidden))
 q('span',tool).textContent=mirror.hidden?'off':'on'
 guide.textContent=mirror.hidden?'Select an image to enlarge it':'Drag the mirror over the artwork'
 aim()
}
new ResizeObserver(aim).observe(stage)
let hold=null,swallow=false
lens.addEventListener('pointerdown',e=>{
 if(e.button!==0)return
 const box=visual.getBoundingClientRect()
 hold={left:e.clientX,top:e.clientY,x,y,box}
 swallow=false;lens.setPointerCapture(e.pointerId)
})
lens.addEventListener('pointermove',e=>{
 if(!hold||!lens.hasPointerCapture(e.pointerId))return
 const dx=e.clientX-hold.left,dy=e.clientY-hold.top
 if(Math.hypot(dx,dy)<4&&!swallow)return
 swallow=true;x=hold.x+dx/hold.box.width;y=hold.y+dy/hold.box.height;aim()
})
lens.addEventListener('lostpointercapture',()=>hold=null)
lens.addEventListener('click',e=>{
 if(!swallow||!e.detail){power=power===1.84?2.8:1.84;aim()}
 swallow=false
})
lens.addEventListener('keydown',e=>{
 const dir={ArrowUp:[0,-.08],ArrowDown:[0,.08],ArrowLeft:[-.04,0],ArrowRight:[.04,0]}[e.key]
 if(!dir)return
 e.preventDefault();x+=dir[0];y+=dir[1];aim()
})
function offset(el,amount){
 el.style.setProperty('--pan',amount*100+'%')
 el.style.setProperty('--shift',el.clientHeight*amount+'px')
}
function progress(input,v){
 input.value=Math.round(1000*v)
 input.style.setProperty('--pct',(100*v)+'%')
 input.setAttribute('aria-valuetext',Math.round(100*v)+'%')
}
// Each letter can scroll at reading speed, be scrubbed manually or opened in the full-size reader.
function letter(b,input){
 let raf,last,ratio=0,enter=0
 const move=v=>{ratio=clamp(v);offset(b,ratio);if(input)progress(input,ratio)}
 const stop=()=>{cancelAnimationFrame(raf);enter=0}
 function tick(t){
  if(quiet.matches||document.hidden||document.querySelector('dialog[open]')||!b.clientWidth){stop();return}
  const dist=q('img',b).clientHeight-b.clientHeight
  if(t>last&&dist>0){move(ratio+Math.min(60,t-last)*Math.max(47,b.clientWidth*.162)/dist/1000);last=t}
  if(ratio<1)raf=requestAnimationFrame(tick)
 }
 b.addEventListener('pointerenter',e=>{
  if(e.pointerType!=='mouse'||quiet.matches)return
  stop();enter=1;b.style.transition='none';q('img',b).style.transition='none'
  last=performance.now()+430;raf=requestAnimationFrame(tick)
 })
 b.addEventListener('pointerleave',()=>{
  if(!enter)return
  stop()
  if(!input){q('img',b).style.transition='';move(0)}
 })
 b.addEventListener('click',stop)
 if(input)input.addEventListener('input',()=>{stop();move(input.valueAsNumber/1000)})
 new ResizeObserver(()=>move(ratio)).observe(b)
}
all('.mdFeature').forEach(el=>{
 const b=q('.mdReader',el)
 letter(b,q('input',el))
 q('.mdPager button',el).onclick=()=>b.click()
})
all('.mdMail').forEach(el=>letter(el,null))
const story=choice('.mdStoryTabs',i=>{
 q('.mdStories').dataset.theme=i
 reveal('.mdFeature',i)
},1)
all('[data-story]').forEach(a=>a.addEventListener('click',()=>story(Number(a.dataset.story))))
choice('.mdKinds',i=>reveal('.mdCollection',i))
// Map each chapter to a measured point in the desktop and phone originals. Interpolate between matching sections.
const wide=q('.mdWide'),phone=q('.mdNarrow'),range=q('.mdSync input')
const coordinates=[[0,0],[.589,2.4],[1.08,4.81],[2.12,10.48],[3.58,18.64],[3.942,20.217]]
const points=coordinates.map(pair=>pair.map((pos,k)=>pos/coordinates.at(-1)[k]))
let current=0
const selectZone=choice('.mdZones',i=>show(points[i][0]))
function show(position){
 current=position
 const i=clamp(points.findIndex(row=>row[0]>position)-1,0,4)
 const k=position>=1?4:i
 const [a,c]=points[k],[b,d]=points[k+1]
 offset(wide,position);offset(phone,c+(position-a)/(b-a)*(d-c))
 progress(range,current)
 q('.mdSync output').textContent=Math.round(100*position)+'%'
 all('.mdZones button').forEach((el,j)=>el.setAttribute('aria-pressed',String(j===k)))
 reveal('.mdExplanation p',k)
}
range.addEventListener('input',()=>show(range.valueAsNumber/1000))
const fit=new ResizeObserver(()=>show(current));fit.observe(phone);fit.observe(wide)
const device=choice('.mdDevice',i=>{
 q('.mdStageWrap').dataset.device=i
 ;[wide,phone].forEach((el,j)=>el.tabIndex=mobile.matches&&i!==j?-1:0)
})
mobile.addEventListener('change',()=>{setFormat(Number(mobile.matches));device(0)})
})()
