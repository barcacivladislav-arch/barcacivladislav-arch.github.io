(() => {
 'use strict';
 const one=s=>document.querySelector('.bc '+s),all=s=>[...document.querySelectorAll('.bc '+s)];
 const scene=(s,i)=>all(s).forEach((el,k)=>el.hidden=k!==i);
 const position=el=>el.style.setProperty('--ct',((el.value-el.min)/(el.max-el.min)*100)+'%');
 const selected=s=>all(s+' button').findIndex(el=>el.getAttribute('aria-pressed')==='true');
 const cargo=()=>scene('.bcCargo button',selected('.bcPaint')+3*selected('.bcPosition'));
 for(const group of all('.bcOptions')){
  const set=group.closest('[data-set]');
  const choices=[...group.querySelectorAll('button')];
  choices.forEach((button,index)=>button.addEventListener('click',()=>{
   choices.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===index)));
   if(!set){cargo();return}
   set.dataset.set=String(index);
   if(set.matches('.bcPosters')){
    scene('.bcMessage',index);scene('.bcLightbox button',index);
    one('.bcIndex').textContent='0'+(index+1)+' / 03';
   }else if(set.matches('.bcIcon'))scene('.bcPhone img',index);
  }));
 }
 // A short tap still opens the original artwork. A horizontal drag cycles the design.
 for(const [area,buttons] of [['.bcLightbox','.bcPosters .bcOptions'],['.bcFeed .bcZoom','.bcFeed .bcOptions'],['.bcPhone','.bcIcon .bcOptions'],['.bcCargo','.bcPaint']]){
  const surface=one(area),set=all(buttons+' button');
  let down=null,suppress=0;
  surface.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||e.pointerType==='mouse')return;
   down=[e.clientX,e.clientY];suppress=0;
  });
  surface.addEventListener('pointercancel',()=>down=null);
  surface.addEventListener('pointerup',e=>{
   if(!down)return;
   const dx=e.clientX-down[0],dy=e.clientY-down[1];
   down=null;
   if(Math.abs(dx)>Math.max(32,Math.abs(dy)*1.3)){
    suppress=performance.now()+350;
    set[(selected(buttons)+set.length-Math.sign(dx))%set.length].click();
   }
  });
  surface.addEventListener('click',e=>{
   if(e.detail&&performance.now()<suppress){e.preventDefault();e.stopImmediatePropagation()}
  },true);
 }
 if('IntersectionObserver' in window){
  const atTop=new IntersectionObserver(entries=>{
   if(entries[0].isIntersecting)document.querySelectorAll('#project-contents-list div a.on').forEach(el=>el.classList.remove('on'));
  },{rootMargin:'0px 0px -80% 0px'});
  atTop.observe(document.querySelector('#context'));
 }
 const size=one('#bioSize6')
 size.addEventListener('input',()=>position(size))
 position(size)
 const base='/assets/bioc-light/'
 const local=['localhost','127.0.0.1'].includes(location.hostname)
 const videos=all('video[data-bio]')
 for(const v of videos){
  const area=v.closest('[data-sequence]'),kind=v.dataset.bio
  const by=selector=>area.querySelector(selector)
  const play=by('.sunPlay'),range=by('.sunDial input'),drag=by('[data-drag]')
  const fps=kind==='sun'?24:kind==='form'?22:21
  let src,request=0,raf=0,started=false,grab=null,pending=false
  const label=(txt,active=false)=>{
   play.classList.toggle('active',active)
   play.querySelector('span').textContent=txt
   play.setAttribute('aria-label',txt===play.dataset.name?txt:txt+' · '+play.dataset.name)
  }
  function update(n){
   if(!range)return
   range.value=Math.round(n)
   position(range)
   let text=''
   for(const b of area.querySelectorAll('[data-stop]')){
    const yes=Number(b.dataset.stop)===range.valueAsNumber
    b.setAttribute('aria-pressed',String(yes))
    if(yes)text=b.textContent
   }
   range.setAttribute('aria-valuetext',text||Math.round(100*range.valueAsNumber/range.max)+'%')
  }
  if(range)update(range.value)
  function animate(){
   update(v.currentTime*fps)
   if(!v.paused)raf=requestAnimationFrame(animate)
  }
  function attach(){
   const w=matchMedia('(max-width:760px)').matches?896:1600
   const url=base+kind+'-'+w+'.mp4'
   return new Promise(async(resolve,reject)=>{
    try{
     let path=url
     if(local){
      // The local portfolio server responds to range requests with the entire file.
      const res=await fetch(url)
      if(!res.ok)throw Error(res.status)
      path=URL.createObjectURL(await res.blob())
     }
     v.addEventListener('loadedmetadata',resolve,{once:true})
     v.addEventListener('error',reject,{once:true})
     v.preload='auto'
     v.muted=true
     v.src=path
     v.load()
    }catch(e){reject(e)}
   })
  }
  async function load(frame){
   const ticket=++request
   v.pause()
   pending=true
   play.classList.add('busy')
   play.setAttribute('aria-busy','true')
   try{
    if(!src)src=attach()
    await src
    if(ticket!==request)return
    started=true
    if(frame!=null){
     v.currentTime=frame/fps
     label(play.dataset.name)
    }else{
     if(v.ended||v.currentTime>=v.duration-.055||v.currentTime===0)v.currentTime=0
     await v.play()
    }
   }catch(e){
    if(ticket===request&&e.name!=='AbortError'){
     src=null
     label('Retry')
     v.classList.remove('ready')
    }
   }finally{
    if(ticket===request){pending=false;play.classList.remove('busy');play.removeAttribute('aria-busy')}
   }
  }
  function pause(){
   request++;v.pause();pending=false
   play.classList.remove('busy');play.removeAttribute('aria-busy')
  }
  play.addEventListener('click',()=>{if(v.paused&&!pending)load(null);else pause()})
  v.addEventListener('seeked',()=>{if(started)v.classList.add('ready')})
  v.addEventListener('playing',()=>{
   v.classList.add('ready');label('Pause',true)
   cancelAnimationFrame(raf)
   if(range)animate()
  })
  v.addEventListener('pause',()=>{
   cancelAnimationFrame(raf)
   label(v.ended?'Replay':play.dataset.name)
  })
  v.addEventListener('ended',()=>{
   if(range)update(range.max)
   else v.classList.remove('ready')
   label('Replay')
  })
  if(range){
   const seek=n=>{update(n);load(range.valueAsNumber)}
   range.addEventListener('input',()=>seek(range.valueAsNumber))
   for(const button of area.querySelectorAll('[data-stop]'))button.addEventListener('click',()=>seek(Number(button.dataset.stop)))
   drag.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    grab={x:e.clientX,y:e.clientY,start:range.valueAsNumber}
    drag.setPointerCapture(e.pointerId)
   })
   drag.addEventListener('pointermove',e=>{
    if(!grab||!e.isPrimary)return
    const diff=e.clientX-grab.x
    if(Math.abs(diff)<4||Math.abs(diff)<Math.abs(e.clientY-grab.y))return
    const next=Math.max(0,Math.min(+range.max,Math.round(grab.start+diff*range.max/(drag.clientWidth*.55))))
    if(next!==range.valueAsNumber)seek(next)
   })
   drag.addEventListener('lostpointercapture',()=>grab=null)
  }
  if(kind==='feed')for(const b of area.querySelectorAll('.bcOptions button'))b.addEventListener('click',pause)
  new IntersectionObserver(rows=>{if(!rows[0].isIntersecting&&(!v.paused||pending))pause()}).observe(v)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
  document.addEventListener('click',e=>{if(e.target.closest('[data-art],[data-reel]'))pause()},true)
 }
})()

