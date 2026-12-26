(()=>{
'use strict'
const q=(s,r=document)=>r.querySelector(s),all=(s,r=document)=>Array.from(r.querySelectorAll(s))
const clamp=n=>Math.min(4,Math.max(0,n))
const number=n=>String(n+1).padStart(2,'0')
function choices(selector,update,first=0){
 const buttons=all(selector+' button')
 function select(i,focus=false){
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)))
  update(i,buttons[i])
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
function scrub(selector,panels){
 const label=q(selector),input=q('input',label)
 function move(){
  const percent=input.valueAsNumber/10
  input.style.setProperty('--pct',percent+'%')
  input.setAttribute('aria-valuetext',Math.round(percent)+'%')
  q('output',label).textContent=Math.round(percent)+'%'
  panels().forEach(panel=>{
   panel.style.setProperty('--scroll',percent+'%')
   panel.style.setProperty('--offset',panel.clientHeight*percent/100+'px')
  })
 }
 input.addEventListener('input',move)
 const observer=new ResizeObserver(move)
 panels().forEach(panel=>observer.observe(panel))
 move()
 return val=>{input.value=val;move()}
}
const views=all('.igView'),desktop=scrub('.igDepth',()=>all('.igDesktop'))
let selectedPage=0,isMobile=matchMedia('(max-width:760px)').matches
function showPage(){
 views.forEach((v,j)=>{
  v.hidden=j!==selectedPage
  q('.igDesktop',v).hidden=isMobile
  q('.mobileScreen',v).hidden=!isMobile
 })
 q('.igViews').classList.toggle('phoneMode',isMobile)
 // Land on the size selection and quantity when the visitor follows the gas route.
 desktop(selectedPage===3&&!isMobile?58:0)
}
const selectPage=choices('.igSelect',i=>{selectedPage=i;showPage()})
choices('.sizes',i=>{isMobile=!!i;showPage()},Number(isMobile))
choices('.igWays',i=>{
 all('.answer').forEach((v,j)=>v.hidden=j!==i)
 all('.locationShot button').forEach((v,j)=>v.hidden=j!==i)
 all('.routeWindow img').forEach((v,j)=>v.hidden=j!==i)
 q('.query span').textContent=i?'CO₂':'Welding supplies'
 q('.query').setAttribute('aria-label',i?'View the CO₂ product page':'View the welding page')
})
q('.query').addEventListener('click',()=>selectPage(q('.answer').hidden?3:2))
all('.igFollow').forEach((a,i)=>a.addEventListener('click',()=>{
 selectPage(i?3:2)
 q('.igSelect button[aria-pressed=true]').focus({preventScroll:true})
}))

// Move each layout by its own travel distance. A full turn of the slider reaches the footer on every phone.
scrub('.igSync',()=>all('.igHandset'))
const row=q('.igRow')
let selected=1,down
const pick=choices('.igPick',i=>{
 selected=i
 row.style.setProperty('--snap',(-29.5082-28.7*(i-1))+'%')
},1)
row.addEventListener('touchstart',e=>{down=e.touches[0]},{passive:true})
row.addEventListener('touchend',e=>{
 if(!down)return
 const dx=e.changedTouches[0].clientX-down.clientX,dy=e.changedTouches[0].clientY-down.clientY
 if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy))pick(Math.min(2,Math.max(0,selected-Math.sign(dx))))
 down=null
},{passive:true})
all('.igHandset').forEach((b,i)=>b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))pick(i)}))
choices('.igPath',i=>{
 all('.igPhoto button').forEach((el,k)=>el.hidden=k!==i)
 q('.igPurchase').hidden=!!i
 q('.igQuestion').hidden=!i
})
let selectedStep=1
const go=q('.sampleEnd button')
const changeStep=choices('.igSteps',i=>{
 selectedStep=i
 q('.sampleOrder').dataset.step=i
 q('.sampleOrder .lineItem small').textContent=['Added to basket','Sample order','Check your order'][i]+'   /   0.6 L'
 q('.igSample small').textContent=i===2?'Subtotal':'Quantity'
 go.textContent=['Review basket →','Continue to checkout →','Back to basket ←'][i]
 all('.igOrder').forEach((el,k)=>el.hidden=k!==i)
},1)
go.addEventListener('click',()=>changeStep(selectedStep===1?2:1))
let qty=1
const [less,more]=all('.igSample button'),[units,total]=all('.igSample output')
function adjust(d){
 qty=Math.max(1,Math.min(99,qty+d))
 less.disabled=qty===1;more.disabled=qty===99
 units.textContent=qty; q('.reviewLine strong').textContent=qty+' × $249.00'
 total.textContent=(qty*249).toLocaleString('en-US',{style:'currency',currency:'USD'})
}
less.addEventListener('click',()=>adjust(-1))
more.addEventListener('click',()=>adjust(1))
choices('.igSwatch',(i,b)=>{
 const ink=q('.igInk')
 ink.style.setProperty('--swatch',b.dataset.value)
 ink.style.color=i>=3?'#fff':'#041421'
 q('.igValue b').textContent=b.dataset.name
 q('.igValue span').textContent=b.dataset.value
})
})()
