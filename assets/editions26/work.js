(()=>{
const all=(s,p=document)=>[...p.querySelectorAll(s)],one=(s,p=document)=>p.querySelector(s)
for(const set of all('[data-set6]')){
 const group=one('.choices6',set),bs=all('button',group)
 const show=(j,focus=false)=>{
  bs.forEach((b,k)=>b.setAttribute('aria-pressed',j===k))
  const parents=new Set(all('[data-pane6]',set).map(e=>e.parentNode))
  parents.forEach(parent=>all(':scope > [data-pane6]',parent).forEach((el,k)=>el.hidden=j!==k))
  if(focus)bs[j].focus({preventScroll:true})
  set.dataset.step6=j
 }
 bs.forEach((b,j)=>{
  b.onclick=()=>show(j)
  b.onkeydown=e=>{
   const next={ArrowLeft:(j+bs.length-1)%bs.length,ArrowRight:(j+1)%bs.length,Home:0,End:bs.length-1}[e.key]
   if(next!==undefined){e.preventDefault();show(next,true)}
  }
 })
}
if(one('.basketDemo')){
 let qty=1
 const [less,more]=all('.qty6 button')
 const update=delta=>{
  qty=Math.max(1,Math.min(99,qty+delta))
  less.disabled=qty===1;more.disabled=qty===99
  one('.qty6 output').textContent=one('.units').textContent=qty
  one('.bill6 strong span').textContent=(249*qty).toLocaleString('en-US',{style:'currency',currency:'USD'})
 }
 less.onclick=()=>update(-1)
 more.onclick=()=>update(1)
 one('.toBasket').onclick=()=>{update(0);setTimeout(()=>more.focus({preventScroll:true}),180)}
}
for(const button of all('[data-tour6]')){
 button.onclick=()=>{
  const [id,n]=button.dataset.tour6.split(':')
  const target=document.getElementById(id)
  const tab=all('[data-step]',target)[+n]
  if(tab){tab.click();tab.focus({preventScroll:true})}
  target.scrollIntoView({block:'start',behavior:'instant'})
 }
}
})()
for(const b of document.querySelectorAll('.pieceSix')) b.addEventListener('click',async()=>{
 document.querySelector('.readIssue6').click()
 const canvas=document.querySelector('#canvas'),im=canvas.querySelector('img')
 if(!im)return
 await im.decode().catch(()=>{})
 if(canvas.contains(im)) canvas.scrollTo({top:im.getBoundingClientRect().width*Number(b.dataset.offset6)/1000,behavior:'instant'})
})
for(const [id,index] of [['#booking-tour',1],['#website-tour',2]])document.querySelectorAll(id+' [data-step]')[index]?.click()

document.querySelector('#components .slider [data-dir]')?.click()

document.querySelector('.axisToggle')?.addEventListener('click',e=>{
 const button=e.currentTarget, on=button.getAttribute('aria-pressed')!=='true'
 button.setAttribute('aria-pressed',on)
 button.querySelector('span').textContent=on?'−':'+'
})
document.querySelector('.directions [data-choice="3"]')?.click()
for(const picker of document.querySelectorAll('[data-names6]')){
 const options=[...document.querySelectorAll(picker.dataset.names6)]
 const sync=()=>{
  const active=options.findIndex(b=>b.matches('.chosen,[aria-pressed=true]:not(.pinned)'))
  if(active!==-1)picker.selectedIndex=active
  const other=options.find(b=>b.disabled)
  picker.parentNode.nextElementSibling.textContent=other?'Alongside '+other.title:''
  options.forEach((b,j)=>picker.options[j].disabled=b===other)
 }
 const watcher=new MutationObserver(sync)
 options.forEach(b=>watcher.observe(b,{attributes:true,attributeFilter:['aria-pressed','class','disabled']}))
 sync()
 picker.onchange=()=>{options[picker.selectedIndex].click();sync()}
}


const size6=document.getElementById('bioSize6')
if(size6){
 const lab=document.querySelector('.leafLab6'),mode=lab.querySelector('button')
 const update=()=>{
  lab.style.setProperty('--demo',size6.value+'px')
  lab.querySelector('output').textContent=size6.value+' px'
  size6.setAttribute('aria-valuetext',size6.value+' pixels')
 }
 size6.addEventListener('input',update);update()
 mode.onclick=()=>{
  const dark=mode.getAttribute('aria-pressed')==='false'
  mode.setAttribute('aria-pressed',dark)
  mode.textContent=dark?'Blue surface':'Dark surface'
 }
}

