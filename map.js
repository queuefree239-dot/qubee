(()=>{
const db=supabase.createClient(URL_,KEY), C='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
document.head.insertAdjacentHTML('beforeend',`<link rel="stylesheet" href="${C}leaflet.min.css">`);
const lib=document.createElement('script');lib.src=C+'leaflet.min.js';document.head.append(lib);
const box=document.createElement('section');document.querySelector('main').append(box);
const el=(tag,text,parent=box,cls)=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;parent.append(e);return e};
let who=null,map,note,list;
const here=()=>new Promise((ok,no)=>navigator.geolocation?navigator.geolocation.getCurrentPosition(p=>ok([p.coords.latitude,p.coords.longitude]),no,{timeout:10000}):no());
const km=(a,b)=>{const r=Math.PI/180,x=Math.sin((b[0]-a[0])*r/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin((b[1]-a[1])*r/2)**2;return 12742*Math.asin(Math.sqrt(x))};
function draw(center,zoom){
 if(map)map.remove();
 const d=el('div','');d.style.cssText='height:320px;border-radius:18px;margin:12px 0;position:relative;z-index:0';
 note.after(d);
 map=L.map(d).setView(center,zoom);
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(map);
}
async function nearby(){
 note.textContent='Finding you…';
 let me;try{me=await here()}catch{note.textContent='Allow location access in your browser, then try again.';return}
 const r=await db.from('businesses').select().eq('status','approved').not('lat','is',null);
 if(r.error){note.textContent=r.error.message;return}
 draw(me,13);L.circleMarker(me,{radius:9}).addTo(map).bindTooltip('You');
 list.textContent='';
 const bs=r.data.map(b=>({...b,d:km(me,[b.lat,b.lng])})).sort((a,b)=>a.d-b.d);
 note.textContent=bs.length?'Nearest first':'No business has added its location yet.';
 for(const b of bs){
  const tip=document.createElement('span');tip.textContent=b.name;
  L.circleMarker([b.lat,b.lng],{radius:10,color:'#e11d74'}).addTo(map).bindPopup(tip);
  const row=el('div','',list,'row');el('b',b.name,row);el('p',`${b.category}, ${b.d.toFixed(1)} km away`,row);
  el('button','Book token',row).onclick=async()=>{const x=await db.rpc('book',{b:b.id});note.textContent=x.error?x.error.message:'Token booked. See "My tokens today".';note.scrollIntoView()};
 }
}
async function pick(){
 note.textContent='Finding you…';
 let at=[20.59,78.96],zoom=4;try{at=await here();zoom=17}catch{}
 draw(at,zoom);let spot=null,pin;
 note.textContent='Tap the map on your business, then save.';list.textContent='';
 map.on('click',e=>{spot=e.latlng;if(pin)pin.setLatLng(spot);else pin=L.circleMarker(spot,{radius:10,color:'#e11d74'}).addTo(map)});
 el('button','Save location',list).onclick=async()=>{
  if(!spot){note.textContent='Tap the map first.';return}
  const x=await db.rpc('set_location',{a:spot.lat,o:spot.wrap().lng});
  note.textContent=x.error?x.error.message:'Location saved.';
 };
}
async function check(){
 const {data:{session}}=await db.auth.getSession(), id=session?.user.id||'';
 if(id===who)return;who=id;box.textContent='';if(map){map.remove();map=null}
 if(!id)return;
 const p=await db.from('profiles').select().eq('id',id).single();
 if(p.error){who=null;return}
 if(p.data.is_admin)return;
 const owner=p.data.role==='owner';
 el('h2',owner?'Business location':'Near you');
 el('button',owner?'Set location on map':'Show nearby businesses').onclick=()=>window.L?(owner?pick():nearby()):note.textContent='Map is still loading. Try again.';
 note=el('p','');list=el('div','');
}
setInterval(check,2000);
})();
