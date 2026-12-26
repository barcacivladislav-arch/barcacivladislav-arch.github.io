(()=>{
 const q=(sel,r=document)=>r.querySelector(sel),all=(sel,r=document)=>[...r.querySelectorAll(sel)]
 const light=q('.endLight')
 if(light){
  const slider=q('input',light)
  const setTime=()=>{light.style.setProperty('--night',slider.valueAsNumber/100);slider.setAttribute('aria-valuetext',slider.value=== '0'?'Daylight':slider.value==='100'?'Dusk':slider.value+'% towards dusk')}
  slider.addEventListener('input',setTime);setTime()
 }
 const slider=(sel,fn)=>{
   const root=q(sel);if(!root)return
   const range=q('input[type=range]',root),update=()=>fn(range.valueAsNumber,root,range)
   range.addEventListener('input',update);update()
 }
 slider('.capitalFold',(n,el)=>el.style.setProperty('--dist',-n*.46+'px'))
 slider('.likeRepeat',(n,el)=>q('pattern',el).setAttribute('patternTransform','rotate(-11) scale('+(0.27+n*.009)+')'))
 slider('.leafWipe',(n,el)=>el.style.setProperty('--pct',n+'%'))
 all('.leafLegend button').forEach(b=>b.onclick=()=>{
  const r=q('.leafWipe input');r.value=b.dataset.side;r.dispatchEvent(new Event('input'))
 })
 const vid=q('.eLeaflet video')
 if(vid){
  const load=new IntersectionObserver(events=>{
   if(!events.some(e=>e.isIntersecting))return
   load.disconnect()
   fetch(vid.dataset.leaflet).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(b=>{
    const url=URL.createObjectURL(b);vid.src=url
    window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(url)})
   }).catch(()=>{vid.src=vid.dataset.leaflet})
  },{rootMargin:'750px'})
  load.observe(vid)
  const seek=n=>{if(vid.readyState&&isFinite(vid.duration))vid.currentTime=Math.max(0,vid.duration-.055)*n/100}
  vid.addEventListener('loadedmetadata',()=>seek(q('.eLeaflet input').valueAsNumber))
  slider('.eLeaflet',seek)
 }
 const rail=q('.waveLine')
 if(rail){
  const items=all(':scope>div',rail)
  let index=0
  rail.addEventListener('scroll',()=>{
   index=Math.round(rail.scrollLeft/(rail.scrollWidth-rail.clientWidth)*(items.length-1))
   q('.waveNav span').textContent='0'+(index+1)+' / 0'+items.length
  },{passive:true})
  all('.waveNav button').forEach((btn,j)=>btn.onclick=()=>{
   const k=(index+items.length+(j?1:-1))%items.length
   rail.scrollTo({left:k*(rail.scrollWidth-rail.clientWidth)/(items.length-1),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
  })
 }
 function pick(selector,callback){
  const btns=all(selector)
  btns.forEach((b,j)=>{
    b.onclick=()=>{
     btns.forEach(k=>k.setAttribute('aria-pressed',String(k===b)))
     callback(j,b)
    }
    b.onkeydown=e=>{
     const n={ArrowRight:j+1,ArrowDown:j+1,ArrowLeft:j-1,ArrowUp:j-1,Home:0,End:btns.length-1}[e.key]
     if(n!==undefined){
       e.preventDefault();const next=btns[(n+btns.length)%btns.length]
       next.focus({preventScroll:true});next.click()
       if(next.parentElement.scrollWidth>next.parentElement.clientWidth+3)next.parentElement.scrollLeft=next.offsetLeft-next.parentElement.offsetLeft-16
     }
    }
  })
 }
 function reveal(sel,i){all(sel).forEach((el,j)=>{el.hidden=i!==j})}
 pick('.fitIndex button',(j,b)=>{
   reveal('.fitIndex p',j)
   q('.fitPhone img').style.transform='translateY(-'+100*b.dataset.y/9178+'%)'
 })
 if(q('.fitIndex'))q('.fitIndex button:nth-child(2)').click()
 function openIssue(j){
  reveal('.issuePage',j)
  const page=all('.issuePage')[j],viewport=q('.issueScroll',page)
  if(!viewport.dataset.placed){
   viewport.scrollTop=innerWidth>720 ? viewport.clientWidth*([564,516,533,563,562,506,499][j]/406) : 0
   viewport.dataset.placed='1'
  }
 }
 pick('.issueIndex button',openIssue)
 if(q('.issueIndex'))openIssue(0)
 pick('.orderStrip button',j=>reveal('[data-order]',j))
 const story=q('.cityStories')
 if(story){
  let group=0,index=0
  function move(j){
   index=(j+4)%4
   reveal('.guestSet',group)
   const current=all('.guestSet')[group],items=all('button',current),img=q('img',items[index])
   items.forEach((t,k)=>{q('img',t).loading='eager';t.setAttribute('aria-pressed',String(k===index))})
   const hero=q('.guestHero')
   hero.dataset.art=img.src;hero.dataset.caption=img.alt+' · '+(index+1)
   q('img',hero).src=img.src;q('img',hero).alt=img.alt
   q('.storyBtn span').textContent='0'+(index+1)+' / 04'
  }
  pick('.guestTypes button',j=>{group=j;move(0)})
  all('.guestSet').forEach(group=>all('button',group).forEach((b,j)=>b.onclick=()=>move(j)))
  all('.storyBtn button').forEach((b,j)=>b.onclick=()=>move(index+(j?1:-1)))
  let x=0,y=0
  story.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
  story.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5)move(index+(dx<0?1:-1))},{passive:true})
 }
 for(const frame of all('.issueScroll,.mailBody>div')){
  let id,t
  function stop(){clearTimeout(t);cancelAnimationFrame(id)}
  frame.addEventListener('pointerenter',e=>{
   stop()
   if(e.pointerType!=='mouse'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
   t=setTimeout(()=>{
    let start=performance.now(),offset=frame.scrollTop
    function step(now){
     if(!frame.offsetWidth)return
     frame.scrollTop=offset+(now-start)*.042
     if(frame.scrollTop+frame.clientHeight<frame.scrollHeight-1)id=requestAnimationFrame(step)
    }
    id=requestAnimationFrame(step)
   },650)
  })
  for(const ev of ['pointerleave','pointerdown','wheel','keydown','focusin'])frame.addEventListener(ev,stop,{passive:true})
 }
})();