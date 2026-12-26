(() => {
 const q=new URLSearchParams(location.search),key=q.get('selection')
 const selections={"brand": {"name": "Brand & packaging", "items": [{"title": "Herbaris", "path": "/work/herbaris/edition/"}, {"title": "CoreLeaf", "path": "/work/coreleaf/"}, {"title": "CDL", "path": "/work/cdl/"}]}, "digital": {"name": "Digital & commerce", "items": [{"title": "Elite Homes", "path": "/work/elite-homes/"}, {"title": "Intergasses", "path": "/work/intergasses/"}, {"title": "COMOD", "path": "/work/comod/"}]}, "campaign": {"name": "Art direction & campaigns", "items": [{"title": "Capodopera 12", "path": "/work/capodopera/edition/"}, {"title": "SOPE", "path": "/work/sope/edition/"}, {"title": "Chariot", "path": "/work/chariot/"}]}, "studies": {"name": "Studies", "items": [{"title": "BioC", "path": "/work/bioc/"}, {"title": "Like Coffee", "path": "/work/like-coffee/"}, {"title": "CDL SNUS", "path": "/work/snus/"}]}}
 if(!Object.hasOwn(selections,key))return
 const {name,items}=selections[key]
 const index=items.findIndex(v=>v.path===location.pathname)
 if(index<0)return
 const layout=q.get('layout')==='list'?'list':'grid'
 const home='/work/?type='+key+'&view='+layout
 const entry=items[index+1]
 const next=entry?entry.path+'?selection='+key+(layout==='list'?'&layout=list':''):'/work/'
 const previous=document.querySelector('a.continueWork,a[data-next],a.next')
 const footer=document.querySelector('body>footer')
 if(!previous||!footer)return
 previous.style.setProperty('display','none','important')
 const indexLink=document.querySelector('header a.index')
 if(indexLink){
   indexLink.href=home
   if(indexLink.firstChild.nodeType===3)indexLink.firstChild.textContent='Selection '
   indexLink.setAttribute('aria-label','Back to '+name)
 }
 const nav=document.createElement('div')
 nav.className='readingOrder'
 nav.setAttribute('role','navigation')
 nav.setAttribute('aria-label',name+' projects')
 const parent=document.createElement('a'),count=document.createElement('span'),more=document.createElement('a')
 parent.href=home;parent.textContent='← '+name
 count.textContent=(index+1)+' / '+items.length
 more.href=next;more.textContent=entry?'Next · '+entry.title+' →':'All work →'
 nav.append(parent,count,more)
 const style=document.createElement('style')
 style.textContent=`
 body .readingOrder{position:relative;display:flex;align-items:center;justify-content:space-between;gap:1em;padding:2.1em 4vw;background:#fafaf8;color:#13151a;font:500 clamp(16px,1.35vw,24px)/1.3 Arial,sans-serif;letter-spacing:-.03em}
 .readingOrder a{color:inherit;text-decoration:none;font:inherit;letter-spacing:inherit}
 .readingOrder span{position:absolute;left:50%;transform:translateX(-50%);font-size:.86em;font-variant-numeric:tabular-nums}
 .readingOrder a:last-child{color:#203de0}
 .readingOrder a:is(:hover,:focus-visible){text-decoration:underline;text-underline-offset:.25em}
 @media(max-width:740px){body .readingOrder{align-items:flex-start;display:grid;grid-template-columns:1fr auto;padding:1.75em 5.3vw;gap:1.25em 1em}.readingOrder span{position:static;transform:none}.readingOrder a:last-child{grid-column:1/-1;font-size:1.33em}}
 `
 document.head.append(style)
 if(previous.matches('.next'))previous.before(nav)
 else footer.after(nav)
})()
