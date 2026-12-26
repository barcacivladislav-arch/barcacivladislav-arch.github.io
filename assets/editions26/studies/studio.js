(()=>{
 const q=(s,p=document)=>p.querySelector(s),all=(s,p=document)=>[...p.querySelectorAll(s)]
 const rooms=all('.roomRail button')
 rooms.forEach((b,j)=>{
  const change=()=>{
   for(const other of rooms)other.setAttribute('aria-pressed',String(other===b))
   q('.roomRow span').textContent='0'+(j+1)+' / 06   '+b.getAttribute('aria-label')
   const a=q('.roomRow button')
   a.dataset.tour6='ecommerce-tour:'+(j===0?'2':'1')
   a.textContent=j===0?'Open the living room ↘':'See in catalogue ↘'
  }
  b.onclick=change
  b.onkeydown=e=>{
   const n={ArrowRight:j+1,ArrowLeft:j-1,Home:0,End:rooms.length-1}[e.key]
   if(n!==undefined){e.preventDefault();const target=rooms[(n+rooms.length)%rooms.length];target.focus({preventScroll:true});target.click()}
  }
 })
})()

;(()=>{
 const el=document.querySelector('.arkWalk')
 if(!el)return
 const btns=[...el.querySelectorAll('.bays button')],title=el.querySelector('h3'),p=el.querySelector('p'),reset=el.querySelector('.resetArk'),initial=[title.textContent,p.textContent]
 let active=null
 function pick(b){
  active=active===b?null:b
  btns.forEach(k=>k.setAttribute('aria-pressed',String(k===active)))
  title.textContent=active?.getAttribute('aria-label')||initial[0]
  p.textContent=active?.dataset.explanation||initial[1]
  const board=el.querySelector('.bays'),detail=el.querySelector('.bayDetail')
  const k=btns.indexOf(active),start=[0,24,51.8,76.3][k],width=[24,27.8,24.5,23.7][k]
  board.classList.toggle('studied',!!active)
  if(active){
   board.style.setProperty('--pos',start+'%')
   board.style.setProperty('--span',width+'%')
   detail.style.setProperty('--start',(-start*100/width)+'%')
   detail.style.setProperty('--factor',(10000/width)+'%')
   detail.style.aspectRatio=(14.01*width)+'/440'
  }
  detail.hidden=!active
  reset.hidden=!active
 }
 reset.onclick=()=>{active?.focus({preventScroll:true});pick(null)}
 btns.forEach((b,j)=>{
  b.onclick=()=>pick(b)
  b.onkeydown=e=>{
   if(e.key==='Escape')pick(null)
   const k={ArrowRight:j+1,ArrowLeft:j-1,Home:0,End:btns.length-1}[e.key]
   if(k!==undefined){e.preventDefault();const n=btns[(k+btns.length)%btns.length];n.focus({preventScroll:true});if(n!==active)pick(n)}
  }
 })
})()
;(()=>{
 const slider=document.getElementById('distance16')
 if(!slider)return
 const view=document.querySelector('.gateView')
 function approach(){
  const t=slider.valueAsNumber/100
  view.style.setProperty('--mag',String(1+t*.48))
  view.style.setProperty('--pan',(.75*t)+'%')
  slider.setAttribute('aria-valuetext',t===0?'Across the street':t===1?'At the gate':Math.round(t*100)+'% closer to the gate')
 }
 slider.addEventListener('input',approach)
 approach()
})()
