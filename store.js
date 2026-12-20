const products=[["Living Room","Alba Sofa",2890,"Bouclé","Ivory","96 in","112 in","A low crescent back wraps around a generous chaise."],["Dining Room","Orso Dining Table",1950,"Walnut","Brown","72 in","84 in","An oval top on a broad pedestal leaves room for extra chairs."],["Bedroom","Luna Bed",2190,"Bouclé","Ivory","Queen","King","A softly padded frame with a curved headboard for reading in bed."],["Home Office","Linea Desk",1280,"Walnut","Brown","48 in","60 in","A slim writing surface balanced on sculptural supports."],["Outdoor","Terra Lounge Chair",890,"Teak","Honey","Single","Pair","An angled timber frame with deep loose cushions."],["Home Décor","Onda Vase",145,"Ceramic","Sand","10 in","14 in","A round speckled vessel with a narrow opening for tall branches."]]
const domain='', variants=[] // Shopify domain and pairs of numeric variant IDs in catalog order
const one=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const dialog=one('dialog'),panel=one('[data-panel]')
let saved=JSON.parse(localStorage.getItem('arthur.saved')||'[]'),cart=JSON.parse(localStorage.getItem('arthur.cart')||'{}')
function sync(){
localStorage.setItem('arthur.saved',JSON.stringify(saved))
localStorage.setItem('arthur.cart',JSON.stringify(cart))
one('[data-count]').textContent=Object.values(cart).reduce((a,b)=>a+b,0)
all('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.includes(+b.dataset.save)))
}
function show(title,html){
one('dialog h2').textContent=title
panel.innerHTML=html
if(!dialog.open)dialog.showModal()
}
function basket(){
let total=0,lines=[],ready=!!domain
let rows=Object.entries(cart).map(([key,n])=>{
let [i,j]=key.split('-').map(Number),p=products[i],price=p[2]*(j+1)*n,id=variants[i]?.[j]
if(!id)ready=false
lines.push(id+':'+n)
total+=price
return '<div class="border-b py-4">'+p[1]+' · '+p[5+j]+' · $'+price+'<br><button aria-label="Decrease quantity" data-minus="'+key+'">−</button> '+n+' <button aria-label="Increase quantity" data-plus="'+key+'">+</button></div>'
}).join('')
show('Cart',total?rows+'<p class="my-5">Subtotal USD $'+total+'</p>'+(ready?'<a class="underline" href="https://'+domain+'/cart/'+lines.join(',')+'">Secure checkout →</a>':'Checkout is unavailable in this preview.'):'Your cart is empty. <a class="underline" href="shop.html">Shop furniture</a>')
}
one('[data-close]').onclick=()=>dialog.close()
one('[data-open="Cart"]').onclick=basket
one('[data-open="Account"]').onclick=()=>domain?location.assign('https://'+domain+'/account'):show('Account','Customer sign-in is unavailable in this preview.')
one('[data-open="Search"]').onclick=()=>{show('Search','<form action="shop.html"><input required name="q" aria-label="Search furniture" class="border p-3 w-full" placeholder="Try walnut"><button class="mt-4 underline">Search furniture →</button></form>');panel.querySelector('input').focus()}
function change(key,n){cart[key]=(cart[key]||0)+n;if(!cart[key])delete cart[key];sync();basket()}
panel.onclick=e=>{const d=e.target.dataset;if(d.plus)change(d.plus,1);if(d.minus)change(d.minus,-1)}
all('[data-add]').forEach(b=>b.onclick=()=>change(b.dataset.add+'-'+b.closest('article').querySelector('select').selectedIndex,1))
all('[data-save]').forEach(b=>b.onclick=()=>{let i=+b.dataset.save;saved=saved.includes(i)?saved.filter(x=>x!==i):saved.concat(i);sync();filter()})
const q=one('[data-query]'),params=new URLSearchParams(location.search),filters=all('[data-filter]')
function filter(){
if(!q)return
let [r,m,c,t]=filters,count=0
all('[data-item]').forEach(a=>{
let i=+a.dataset.item,p=products[i]
a.hidden=!!((params.has('saved')&&!saved.includes(i))||!p.join(' ').toLowerCase().includes(q.value.trim().toLowerCase())||(r.value&&r.value!==p[0])||(m.value&&m.value!==p[3])||(c.value&&c.value!==p[4])||(t.selectedIndex&&t.selectedIndex!==(p[2]<500?1:p[2]<=1500?2:3)))
if(!a.hidden)count++
})
one('[data-results]').textContent=count+' matching '+(count===1?'piece':'pieces')
}
if(q){
q.value=params.get('q')||''
if(params.has('saved'))one('[data-heading]').textContent='Wishlist'
if(params.has('room')&&products[+params.get('room')])filters[0].value=products[+params.get('room')][0]
q.oninput=filter;filters.forEach(f=>f.onchange=filter);filter()
}
sync()
all('main form').forEach(f=>{if(!f.getAttribute('action'))f.onsubmit=e=>{e.preventDefault();show('Preview only','This form is not connected yet. Nothing was sent.')}})
const hero=document.querySelector('[data-hero]')
if(hero){
let current=0
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let motion
if(!reduced.matches)import('https://cdn.jsdelivr.net/npm/motion@12/+esm').then(m=>{motion=m;m.scroll(m.animate(hero,{transform:['scale(1.06)','scale(1.06) translateY(2%)']}),{target:hero.parentNode,offset:['start start','end start']})}).catch(()=>{})
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
current=(current+Number(b.dataset.step)+3)%3
const a=document.querySelector('[data-feature]')
a.href='shop.html?room='+current
a.textContent=products[current][1]+' ↗'
document.querySelector('[data-slide]').textContent='0'+(current+1)
hero.src=current?'generated_images/rooms.png':'generated_images/villa.png'
hero.alt=products[current][0]
function positionSlide(){
const w=hero.parentNode.clientWidth,h=hero.parentNode.clientHeight,s=Math.max(w,h)
hero.style.maxWidth='none'
hero.style.width=current?3*s+'px':'100%'
hero.style.height=current?2*s+'px':'100%'
hero.style.left=current?(w-s)/2-current*s+'px':'0'
hero.style.top=current?(h-s)/2+'px':'0'
}
positionSlide()
window.onresize=positionSlide
if(motion&&!reduced.matches)motion.animate(hero,{opacity:[.6,1]},{duration:.5})
})
}