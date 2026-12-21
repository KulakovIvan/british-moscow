const el=id=>document.getElementById(id),panel=el('panel'),main=document.querySelector('main'),map=L.map('map',{crs:L.CRS.Simple,minZoom:-5,maxZoom:1,zoomSnap:.125,zoomDelta:.75,maxBounds:[[-3500,-700],[700,4300]],maxBoundsViscosity:.95}),b=[[-2800,0],[0,3600]],layer=L.layerGroup().addTo(map)
L.imageOverlay('base.png',b,{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | <a href="https://dev.kartfak.ru/bndmoscow/">Границы</a>'}).addTo(map)
let active=0,rows=data
const esc=x=>String(x||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),link=(u,v)=>/^https?:\/\//.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(v)+'</a>':esc(v),badge=t=>'<span class="pin p'+(t.n<13?0:t.n<16?1:2)+(t.mapped==0?' approx':'')+(active==t.n?' on':'')+'">'+t.n+'</span>'
function fit(){map.invalidateSize();map.fitBounds(b,{padding:[10,14],animate:false});if(map.getSize().x<600)map.setZoom(-2.2,{animate:false})}
fit()
function draw(){
layer.clearLayers()
let a=locate(rows.map(t=>{let p=map.latLngToLayerPoint([-t.y,t.x]);return [p.x,p.y]}),40)
rows.forEach((t,i)=>{let {a:x,b:y,x:u,y:v}=a[i],l=map.layerPointToLatLng([u,v])
if(Math.hypot(x-u,y-v)>16){L.polyline([[-t.y,t.x],l],{weight:1.5,color:'#081d3b',interactive:false}).addTo(layer);L.circleMarker([-t.y,t.x],{radius:2,fillOpacity:1,color:'#081d3b',interactive:false}).addTo(layer)}
L.marker(l,{title:t.title,alt:t.title,icon:L.divIcon({html:badge(t),className:'tag',iconSize:[34,34]})}).on('click',()=>go(t.n)).addTo(layer)})}
function go(n){location.hash='n'+n}
function big(img){let v=el('viewer'),p=v.querySelector('img');p.src=img;p.className='';v.querySelector('a').href=img;v.showModal()}
function show(){active=Number(location.hash.slice(2));let t=data[active-1];panel.hidden=!t
if(!t){draw();return}
main.classList.remove('full');el('expand').textContent='Развернуть';map.invalidateSize()
panel.innerHTML='<nav><button onclick="closeCard()">К списку</button>'+badge(t)+'<button onclick="focusMap()">На карте</button></nav><button class="photo" onclick="big(\''+t.photo+'\')"><img src="'+t.photo+'" alt="'+esc(t.title)+'"></button><section><small>'+link(t.imageurl,t.credit)+'</small><h2>'+esc(t.title)+'</h2><b>'+esc(t.period)+' / '+esc(t.event)+'</b><p>'+esc(t.address)+'</p><small class="'+(t.mapped==0?'warn':'')+'">'+(t.mapped==0?'Условная точка. В расчёты не входит.':t.precision=='site'?'Ориентир площадки':'Здание')+' &nbsp; '+link('https://yandex.ru/maps/213/moscow/?ll='+t.lon+'%2C'+t.lat+'&z=17&pt='+t.lon+','+t.lat,'Яндекс Карты')+'</small><h3>'+esc(t.participants)+'</h3><b>'+esc(t.role)+'</b><p>'+esc(t.judgement)+'</p><p>'+esc(t.scope)+'</p><h3>Подтверждения</h3>'+t.proof.map((e,i)=>'<div class="proof">'+link(e.url,e.doc)+'<small>'+esc(e.part)+'</small><button onclick="big(\''+e.img+'\')"><img src="'+e.img+'" alt="Фрагмент источника '+(i+1)+'">Увеличить фрагмент</button></div>').join('')+'<p><button onclick="go('+(t.n%51+1)+')">Следующий объект</button></p></section>'
panel.scrollTop=0;map.setView([-t.y,t.x],Math.max(map.getZoom(),-1.6),{animate:false});draw()}
function closeCard(){history.replaceState(null,'',location.pathname+location.search);show()}
function focusMap(){let t=data[active-1];closeCard();el('query').value=t.n;filter();map.setView([-t.y,t.x],-.5,{animate:false})}
function norm(s){return s.toLowerCase().replaceAll('ё','е').replace(/[«»"]/g,'')}
function filter(){let q=norm(el('query').value.trim().replace(/^№\s*/,'')),w=el('when').value,r=el('role').value
rows=data.filter(t=>(!w||t.period==w)&&(!r||t.role==r)&&(/^\d+$/.test(q)?t.n==Number(q):norm([t.title,t.address,t.participants,t.event,t.judgement].join(' ')).includes(q)))
el('count').textContent='Показано '+rows.length+' из 51'
el('list').innerHTML=rows.map(t=>'<button onclick="go('+t.n+')">'+badge(t)+'<span><b>'+esc(t.title)+'</b><small>'+esc(t.participants)+'</small></span><img loading="lazy" alt="" src="'+t.photo+'"></button>').join('')||'<p style="padding:18px">Совпадений нет. Измените запрос или сбросьте фильтры.</p>'
draw();if(rows.length===1)map.panTo([-rows[0].y,rows[0].x],{animate:false})}
for(let v of new Set(data.map(t=>t.role)))el('role').add(new Option(v,v))
for(let k of ['when','role','query'])el(k).oninput=filter
el('fit').onclick=()=>{el('when').value=el('role').value=el('query').value='';closeCard();filter();map.fitBounds(b,{padding:[8,8],animate:false});draw()}
el('expand').onclick=()=>{main.classList.toggle('full');el('expand').textContent=main.classList.contains('full')?'Список':'Развернуть';map.invalidateSize();draw()}
map.on('zoomend resize',draw);window.onhashchange=show;filter();show()
