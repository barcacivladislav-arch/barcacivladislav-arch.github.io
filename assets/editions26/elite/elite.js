(()=>{
 'use strict'
 const q=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)]
 const narrow=matchMedia('(max-width:760px)')
 const motion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'
 const wrap=(i,n)=>(i%n+n)%n
 const indexLabel=(i,n)=>[i+1,n].map(v=>String(v).padStart(2,'0')).join(' / ')
 function tabs(selector,display){
   const bar=q(selector),buttons=all('button',bar)
   let index=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')
   function choose(n,focus=false){
     index=wrap(n,buttons.length)
     buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===index)))
     const b=buttons[index]
     if(focus)b.focus({preventScroll:true})
     const bounds=bar.getBoundingClientRect(),r=b.getBoundingClientRect()
     if(r.right>bounds.right-2 || r.left<bounds.left+2)bar.scrollBy({left:r.x-bounds.x-bounds.width/2+r.width/2,behavior:motion()})
     display(index)
   }
   buttons.forEach((btn,i)=>{
    btn.onclick=()=>choose(i)
    btn.onkeydown=e=>{
     const x={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:buttons.length-1}
     if(!Object.hasOwn(x,e.key))return
     e.preventDefault();choose(x[e.key],true)
    }
   })
   display(index)
   return shift=>choose(index+shift)
 }
 function arrows(root,action){
   const buttons=all('.ehTools button',q(root))
   buttons.forEach((b,i)=>b.onclick=()=>action(i?1:-1))
 }
 function panels(list,n){list.forEach((el,k)=>el.hidden=n!==k)}
 const views=all('.ehViews'),range=q('#ehRead'),stage=q('.ehStage')
 let part=0
 function align(){
   const value=range.valueAsNumber/1000
   for(const view of all('.ehView',views[part])){
     const img=q('img',view),box=view.getBoundingClientRect()
     if(!box.width)continue
     const inset=parseFloat(view.style.getPropertyValue('--crop'))
     const width=box.width/(1-2*inset)
     const height=width*Number(img.getAttribute('height'))/Number(img.getAttribute('width'))
     const trim=inset*width
     const reserve=view.classList.contains('ehMobile')?.13*box.width:0
     const offset=trim+value*Math.max(height-2*trim+reserve-box.height,0)
     img.style.width=width+'px'
     img.style.left=-trim+'px'
     img.style.setProperty('--read',-offset+'px')
   }
   const progress=Math.round(value*100)+'%'
   q('.ehScrub output').textContent=progress
   range.style.setProperty('--percent',progress)
   range.setAttribute('aria-valuetext',progress+' through the layouts')
 }
 const book=tabs('.ehSteps',i=>{
   part=i
   panels(views,i);panels(all('.ehStep'),i)
   q('.ehDeskBar .ehTools>span').textContent=indexLabel(i,views.length)
   range.value='0'
   align()
 })
 function deviceLabels(){
   q('.ehScrub label').textContent=narrow.matches?'Scroll phone layout':'Scroll both layouts'
   all('.ehDesktop').forEach(button=>button.tabIndex=narrow.matches?-1:0)
   align()
 }
 deviceLabels()
 narrow.addEventListener('change',deviceLabels)
 range.oninput=align
 arrows('.ehDeskBar',book)
 all('.ehQuick button').forEach((b,k)=>b.onclick=()=>book(k?1:-1))
 new ResizeObserver(align).observe(stage)
 all('.ehExpand button').forEach((b,k)=>b.onclick=()=>all('button',views[part])[k].click())
 const light=q('.ehLight')
 light.onclick=()=>{
   const on=q('.ehSign').classList.toggle('lit')
   light.setAttribute('aria-pressed',String(on))
   q('span',light).textContent=on?'Back to daylight':'Light the house'
 }
 tabs('.ehHistory',n=>{panels(all('.ehVariant'),n);panels(all('.ehReason'),n)})
 // Story sets display four across on desktop and a swipeable strip on phones.
 const rolls=all('.ehRoll')
 let strip
 const changeSeries=tabs('.ehSeries',n=>{
   panels(rolls,n);strip=q('.ehStrip',rolls[n])
   strip.scrollTo({left:0,behavior:'instant'})
 })
 const distance=rail=>rail.children[1].getBoundingClientRect().x-rail.children[0].getBoundingClientRect().x
 const go=(rail,left)=>rail.scrollTo({left,behavior:motion()})
 arrows('.ehCityBar',dir=>{
   const atStart=strip.scrollLeft<2
   const atEnd=strip.scrollWidth-strip.clientWidth-strip.scrollLeft<2
   if((atEnd&&dir===1)||(atStart&&dir===-1)){
     changeSeries(dir)
     if(dir<0)strip.scrollTo({left:strip.scrollWidth,behavior:'instant'})
   }else go(strip,strip.scrollLeft+dir*distance(strip))
 })
 const ticket=q('.ehTicket'),action=q('.ehDetach')
 function separate(on){
   ticket.setAttribute('aria-pressed',String(on))
   ticket.setAttribute('aria-label',on?'Rejoin the conference ticket':'Separate the discount stub from the conference ticket')
   action.firstChild.nodeValue=on?'Join the two halves ':'Pull the ticket apart '
 }
 let point,dragged=false
 ticket.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   point={x:e.clientX,y:e.clientY,id:e.pointerId}
   dragged=false
   ticket.setPointerCapture(e.pointerId)
 }
 ticket.onpointermove=e=>{
   if(point?.id!==e.pointerId||dragged)return
   const x=Math.abs(e.clientX-point.x)
   if(x>18&&x>Math.abs(e.clientY-point.y)){
     dragged=true
     separate(ticket.getAttribute('aria-pressed')!=='true')
   }
 }
 ticket.onlostpointercapture=()=>{point=null}
 const toggle=()=>separate(ticket.getAttribute('aria-pressed')!=='true')
 ticket.onclick=e=>{if(!dragged||e.detail===0)toggle();dragged=false}
 action.onclick=toggle
 const gallery=q('.ehWindow'),length=gallery.children.length
 const current=()=>Math.min(length-1,Math.max(0,Math.round(gallery.scrollLeft/distance(gallery))))
 arrows('.ehPostcards',dir=>go(gallery,wrap(current()+dir,length)*distance(gallery)))
 gallery.addEventListener('scroll',()=>{
   q('.ehPostcards .ehTools>span').textContent=indexLabel(current(),length)
 },{passive:true})
})()
