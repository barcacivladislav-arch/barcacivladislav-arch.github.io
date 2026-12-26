;(function(){
 const tabs=[...document.querySelectorAll('#winter-emails .mailTabs button')], panels=[...document.querySelectorAll('#winter-emails .mailGroup')]
 function show(i,focus){
  i=(i+tabs.length)%tabs.length
  tabs.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===i)); panels[j].hidden=j!==i})
  panels[i].querySelector('.mailShelf').scrollLeft=0
  if(focus)tabs[i].focus({preventScroll:true})
 }
 tabs.forEach((b,i)=>{
  b.onclick=()=>show(i)
  b.onkeydown=e=>{
   const to={ArrowLeft:i-1,ArrowRight:i+1,Home:0,End:tabs.length-1}[e.key]
   if(to!==undefined){e.preventDefault();show(to,true)}
  }
 })
 const mq=matchMedia('(min-width:741px)'), controls=document.querySelector('.hbControls')
 function place(){
  if(mq.matches)document.querySelector('.packTitle').append(controls)
  else document.querySelector('.storyDown').before(controls)
 }
 mq.addEventListener('change',place)
 place()
 const opener=document.querySelector('#lift'),range=document.querySelector('#hinge'),box=document.querySelector('#boxPhoto'),still=box.querySelector('img')
 const cache=new Map(),quiet=matchMedia('(prefers-reduced-motion: reduce)')
 let frame=0,token=0,goal=null,down=null
 function load(n){
  if(!cache.has(n)){
   const img=new Image()
   img.src='/assets/house26/unbox/'+n+'.webp'
   cache.set(n,img.decode().then(()=>img,()=>null))
  }
  return cache.get(n)
 }
 function prepare(){
  load(32);load(0)
  if(!quiet.matches)for(let i=1;i<32;i++)load(i)
 }
 const io=new IntersectionObserver(entries=>{
  if(entries[0].isIntersecting){io.disconnect();if(!navigator.connection?.saveData)prepare()}
 },{rootMargin:'500px'})
 io.observe(box)
 function showFrame(n){
  frame=Math.min(32,Math.max(0,Math.round(n)))
  range.value=frame
  range.setAttribute('aria-valuetext',frame===32?'Fully open':frame?Math.round(frame/32*100)+'% open':'Closed')
  const close=goal===32||(goal===null&&frame>=16),title=close?'Close the box':'Open the box'
  opener.firstChild.nodeValue=title+' '
  opener.lastElementChild.textContent=close?'↙':'↗'
  box.setAttribute('aria-label',title)
  const index=frame
  load(index).then(img=>{
   if(img&&index===frame)still.src=img.src
  })
 }
 function manual(n){token++;goal=null;showFrame(n)}
 async function toggle(){
  const id=++token, start=frame, to=(goal??frame)>=16?0:32
  goal=to
  if(quiet.matches||navigator.connection?.saveData)return manual(to)
  prepare()
  await Promise.race([Promise.all(cache.values()),new Promise(resolve=>setTimeout(resolve,750))])
  const begin=performance.now(),duration=1450*Math.abs(to-start)/32
  function tick(now){
   if(id!==token)return
   const t=duration?Math.min(1,Math.max(0,(now-begin)/duration)):1
   showFrame(start+(to-start)*(.5-.5*Math.cos(Math.PI*t)))
   if(t<1)requestAnimationFrame(tick)
   else goal=null
  }
  requestAnimationFrame(tick)
 }
 range.oninput=()=>manual(+range.value)
 document.querySelector('#seeBox').onclick=()=>{
  manual(frame)
  openArt('Iarna de acasă · The complete ritual',['/assets/house26/unbox/'+frame+'.webp'])
 }
 opener.onclick=toggle
 box.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  down={x:e.clientX,from:frame,dragged:false}
  box.setPointerCapture(e.pointerId)
 }
 box.onpointermove=e=>{
  if(!down||!e.isPrimary)return
  const d=e.clientX-down.x
  if(!down.dragged&&Math.abs(d)<6)return
  down.dragged=true
  manual(down.from+d/box.clientWidth*48)
 }
 box.onpointercancel=()=>{down=null}
 box.onpointerup=()=>{if(down)down.finished=true}
 box.onclick=e=>{if(!e.detail||!down?.dragged)toggle();down=null}
 box.addEventListener('pointermove',()=>{if(down?.finished)down=null},true)
 document.querySelectorAll('[data-sheet]').forEach(button=>button.onclick=()=>{
  const side=button.dataset.sheet
  openArt('Christmas box · '+side+' artwork',['media/'+side+'.webp'])
 })
})()
