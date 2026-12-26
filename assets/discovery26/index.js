(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const filters=all('[data-tag]'),layouts=all('[data-layout]'),entries=all('.entry'),main=$('.files'),hero=$('.focusArt'),link=$('.goCase'),thumbs=all('.reelStrip button'),narrow=matchMedia('(max-width:740px)')
 let active,slot=-1,grid=false,serial=0,visible=[],hovering=false
 const mask=document.getElementById('disc'),filter=$('#catfilter')
 function openFilters(on){filter.setAttribute('aria-expanded',on);mask.hidden=!on}
 filter.onclick=()=>openFilters(mask.hidden)
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mask.hidden){openFilters(false);filter.focus()}})
 function paint(i){
   if(i===slot)return
   slot=(i+thumbs.length)%thumbs.length
   thumbs.forEach((v,j)=>v.setAttribute('aria-pressed',j===slot))
   const old=hero.lastElementChild,node=thumbs[slot].firstElementChild.cloneNode(),token=++serial
   node.loading='eager';node.src=active.querySelectorAll('img')[slot].src
   if(node.src===old.src){old.style.objectPosition=node.style.objectPosition;return}
   node.decode().then(()=>{
     if(token!==serial)return
     const images=hero.querySelectorAll('img')
     if(images.length>1)images[0].remove()
     hero.append(node);node.className='incoming'
     window.setTimeout(()=>{if(old!==hero.lastElementChild)old.remove()},485)
   }).catch(()=>{})
 }
 function focus(row){
   if(!row||grid||active===row)return
   active?.classList.remove('current');active=row;row.classList.add('current')
   const nm=row.querySelector('h2').textContent
   $('.previewDecision').textContent=row.querySelector('.decision').textContent
   hero.setAttribute('aria-label','Open '+nm)
   hero.href=link.href=row.href;link.querySelector('b').textContent=nm
   link.querySelector('span').textContent=row.querySelector('.scope').textContent
   row.querySelectorAll('img').forEach((img,j)=>{
     let small=thumbs[j].firstElementChild;small.style.objectPosition=img.style.objectPosition;small.src=img.dataset.thumb
     thumbs[j].setAttribute('aria-label',nm+' image '+(j+1))
   })
   slot=-1;paint(0)
 }
 
 const dividers=all('[data-divider]'),box=$('.entries'),initial=[...box.children]
 const anchors={'ark':'ark-development'}
 function show(){
   let q=new URLSearchParams(location.search),key=filters.find(b=>b.dataset.tag===q.get('type'))||filters[0]
   const type=key.dataset.tag,path=key.dataset.path,route=!!path,full=type==='all'
   main.classList.toggle('hasPath',route);main.classList.toggle('isFull',full)
   main.classList.toggle('hasStudy',type==='studies')
   grid=q.get('view')!=='list'
   main.classList.toggle('isGrid',grid)
   filters.forEach(v=>v.setAttribute('aria-pressed',v===key))
   $('#catfilter span').textContent=full||route||type==='studies'?'Filter':key.firstChild.textContent
   $('#selectionTitle').textContent=route?key.firstChild.textContent:type==='studies'?'Studies':'All work'
   $('.allBack').hidden=full
   layouts.forEach(v=>v.setAttribute('aria-pressed',v.dataset.layout===(grid?'grid':'list')))
   visible=[];active?.classList.remove('current');active=null
   if(route)visible=path.split(' ').map(id=>document.getElementById(id))
   else visible=entries.filter(a=>a.dataset.tags.split(' ').includes(type))
   for(const a of entries){
     a.hidden=!visible.includes(a)
     a.querySelectorAll('.plates img').forEach((img,j)=>img.hidden=j!==0)
     a.querySelectorAll('.meter i').forEach((mark,j)=>mark.classList.toggle('now',j===0))
     const u=new URL(a.href)
     if((route||type==='studies')&&!a.hidden){u.searchParams.set('selection',type);if(!grid)u.searchParams.set('layout','list');else u.searchParams.delete('layout')}
     else{u.searchParams.delete('selection');u.searchParams.delete('layout')}
     u.searchParams.delete('from')
     if(!a.hidden&&!route&&type!=='studies'&&(!full||!grid)){
       u.searchParams.set('from',type);u.searchParams.set('layout',grid?'grid':'list')
     }
     a.href=u.pathname+u.search
   }
   for(const x of dividers)x.hidden=!full
   box.replaceChildren(...(route?[...visible,...initial.filter(x=>!visible.includes(x))]:initial))
   for(const a of visible){
     const peers=full?visible.filter(t=>t.dataset.group===a.dataset.group):visible
     const i=peers.indexOf(a),len=peers.length
     const width=route||len===3?4:len===1?12:len===2?6:len%3===2&&i>=len-2?6:len%3===1&&i>=len-4?6:4
     a.style.setProperty('--span',width)
   }
   $('#sum').textContent=visible.reduce((sum,row)=>sum+Number(row.dataset.weight),0)
   const target=location.hash.slice(1)
   focus(visible.find(x=>x.id===(anchors[target]||target))||visible[0])
 }
 function select(k,v){
  const u=new URL(location.href);u.searchParams.set(k,v);u.hash=''
  if(k==='type'&&(filters.find(b=>b.dataset.tag===v)?.dataset.path||v==='studies'))u.searchParams.set('view','grid')
  history.replaceState(null,'',u);show()
 }
 filters.forEach(b=>b.onclick=()=>{select('type',b.dataset.tag);openFilters(false);filter.focus({preventScroll:true})})
 layouts.forEach(b=>b.onclick=()=>select('view',b.dataset.layout))
 function move(n){paint(slot+n)}
 thumbs.forEach((b,j)=>{
  b.onpointerenter=e=>{if(e.pointerType==='mouse')paint(j)}
  b.onclick=()=>paint(j)
  b.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1);thumbs[slot].focus()}}
 })
 let sx=0,sy=0,swiped=false
 hero.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;swiped=false},{passive:true})
 hero.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-sx;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-sy)*1.5){swiped=true;move(dx<0?1:-1)}},{passive:true})
 hero.onclick=e=>{if(swiped){e.preventDefault();swiped=false}}
 for(const a of entries){
   const imgs=[...a.querySelectorAll('img')],bars=[...a.querySelectorAll('i')],plate=a.firstElementChild
   function scrub(j){imgs[j].loading='eager';imgs.forEach((v,i)=>{v.hidden=i!==j;bars[i].classList.toggle('now',j===i)})}
   a.onfocus=()=>{if(a.matches(':focus-visible'))focus(a)}
   a.onpointerenter=e=>{if(e.pointerType==='mouse'&&!restoring){if(!grid)focus(a);else if(!a.dataset.motion||matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)imgs.forEach(x=>x.loading='eager')}}
   plate.onpointermove=e=>{if(!grid||e.pointerType!=='mouse'||(a.dataset.motion&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData))return
    const box=plate.getBoundingClientRect();scrub(Math.max(0,Math.min(4,Math.floor((e.clientX-box.left)*5/box.width))))
   }
   a.onblur=a.onpointerleave=()=>{if(grid)scrub(0)}
   a.onkeydown=e=>{
     if(grid){
       if(!['ArrowLeft','ArrowRight'].includes(e.key))return
       e.preventDefault()
       scrub((imgs.findIndex(el=>!el.hidden)+(e.key==='ArrowRight'?1:-1)+imgs.length)%imgs.length)
       return
     }
     if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();visible[(visible.indexOf(a)+(e.key==='ArrowDown'?1:-1)+visible.length)%visible.length].focus()}
     else if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1)}
   }
 }
 let raf=0
 function watch(){if(restoring||raf||grid||!narrow.matches||innerHeight<501)return
   raf=requestAnimationFrame(()=>{
    raf=0
    const edge=$('.folioPreview').getBoundingClientRect().bottom+10
    const first=visible.find(a=>a.getBoundingClientRect().bottom>edge+8)
    if(first)focus(first)
   })
 }
 window.addEventListener('scroll',watch,{passive:true})
 window.addEventListener('hashchange',()=>{let id=location.hash.slice(1);focus(visible.find(a=>a.id===(anchors[id]||id)))})
 function alignBookmark(){
  const hash=location.hash.slice(1)
  if(!hash)return
  const row=visible.find(a=>a.id===(anchors[hash]||hash))
  if(!row)return
  focus(row)
  if(!grid&&narrow.matches&&innerHeight>=501){
   const y=scrollY+row.getBoundingClientRect().top-$('.folioPreview').offsetHeight-5
   window.scrollTo({top:Math.max(0,y),behavior:'instant'})
  }
 }
 // A case link remembers the exact view in this tab. URL filters still work on their own.
 const bookmarkKey='vb.index.return'
 const type=()=>filters.find(el=>el.getAttribute('aria-pressed')==='true').dataset.tag
 let restoring=false
 function remember(ev){
  const clicked=ev.target.closest('a.entry,a.focusArt,a.goCase')
  if(!clicked||ev.defaultPrevented)return
  const row=clicked.matches('.entry')?clicked:active
  if(!row)return
  const snap={type:type(),grid,id:row.id,width:innerWidth,height:innerHeight,y:scrollY,from:row.pathname,slot,at:Date.now(),keys:ev.detail===0}
  try{sessionStorage.setItem(bookmarkKey,JSON.stringify(snap))}catch{}
 }
 main.addEventListener('click',remember,true)
 function restore(){
   let snap
   try{snap=JSON.parse(sessionStorage.getItem(bookmarkKey))}catch{}
   const h=location.hash.slice(1),hash=anchors[h]||h
   const sameView=snap&&snap.grid===grid&&snap.type===type()
   const row=sameView&&visible.find(x=>x.id===snap.id)
   const back=performance.getEntriesByType('navigation')[0]?.type==='back_forward'
   const fromCase=document.referrer&&new URL(document.referrer).pathname.startsWith('/work/')&&new URL(document.referrer).pathname!=='/work/'
   if(!row||Date.now()-snap.at>1800000||(!fromCase&&!back)||(hash&&hash!==row.id)||(!hash&&!back&&snap.type==='all'))return alignBookmark()
   restoring=true
   focus(row)
   if(!grid&&snap.slot>=0)paint(snap.slot)
   if(Math.abs(innerWidth-snap.width)<5&&Math.abs(innerHeight-snap.height)<160)scrollTo({top:snap.y,behavior:'instant'})
   else row.scrollIntoView({block:'center',behavior:'instant'})
   if(snap.keys)row.focus({preventScroll:true})
   requestAnimationFrame(()=>requestAnimationFrame(()=>{restoring=false}))
 }
 window.addEventListener('pageshow',ev=>{if(!ev.persisted)requestAnimationFrame(restore)})
 window.addEventListener('hashchange',()=>requestAnimationFrame(alignBookmark))
 window.addEventListener('resize',watch,{passive:true})
 show()
})()


