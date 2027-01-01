(()=>{
const db=supabase.createClient(URL_,KEY), main=document.querySelector('main');
const lib=document.createElement('script');lib.src='https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js';document.head.append(lib);lib.onload=()=>render();
document.head.insertAdjacentHTML('beforeend',`<style>
main.home-on #app,main.home-on>section:not(#home){display:none}main.home-on.map-tab>section:not(#home){display:block}
#home{padding-bottom:90px}body:has(main.home-on)>header{display:none}
.hero{background:#5b25b5;margin:-16px -16px 0;padding:18px 16px 14px;border-radius:0 0 28px 28px;color:#fff}.hero .top b{color:#fff}
.av{width:44px;height:44px;border-radius:50%;background:#9b6bf2;color:#fff;display:grid;place-items:center;font-weight:700}
.top b small{font-size:13px;font-weight:400}.top b{line-height:1.2}
.av{overflow:hidden;flex:none}#home button.av{padding:0;border:0;margin:0;min-height:44px;background:#9b6bf2}.av img{width:100%;height:100%;object-fit:cover}.big-av{width:140px;height:140px;font-size:48px}.pp{position:relative;display:block;width:140px;margin:12px auto;cursor:pointer}.pp input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0}.pp .cam{position:absolute;right:0;bottom:2px;width:44px;height:44px;border-radius:50%;background:#25a366;color:#fff;border:3px solid #fff;display:grid;place-items:center;box-sizing:border-box;pointer-events:none}.pp:focus-within{outline:3px solid #e11d74;outline-offset:4px;border-radius:50%}.mid{text-align:center}
.me{display:flex;align-items:center;gap:14px}.me .pp{margin:8px 0;flex:none}.me small,.me b{display:block;overflow-wrap:anywhere}
.menu{background:#fff;border:1px solid #e4dff5;border-radius:18px;padding:6px 14px;margin:12px 0}.menu h3{margin:8px 0;font-size:18px}
#home .mi{display:flex;justify-content:space-between;width:100%;background:none;color:inherit;border:0;margin:0;padding:12px 0}#home .mi[data-v=logout]{color:#c0262d}
html.dark body.customer{background:#120d1f;color:#f1edff}html.dark body.customer :is(.menu,.row,.shop,nav){background:#1e1733;color:#f1edff;border-color:#352a55}
html.dark body.customer :is(#home .svc,#home .tile){color:#f1edff}
html.dark body.customer :is(.top b,#home nav button,#home .link){color:#d9ccff}html.dark body.customer #home nav button[aria-current=true]{color:#fff}html.dark body.customer #home .mi[data-v=logout]{color:#ff8b8b}
.me .dp,.me .pp{width:96px}.me .face.av,.me .big-av{width:96px!important;height:96px!important;font-size:38px}html.dark body.customer #home .tile{background:#1e1733}
.shop img.own,#ov img.own{width:32px;height:32px;border-radius:50%;object-fit:cover;vertical-align:middle;margin-right:8px}
.hd{display:flex;justify-content:space-between;align-items:center}#home .link{background:none;color:#5b25b5;border:0}
.strip{display:flex;gap:12px;overflow-x:auto;padding-bottom:6px}
#home .svc{flex:none;background:none;color:#1c1440;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0;font-size:14px}
.svc span{width:62px;height:62px;border-radius:50%;background:#ece7fb;color:#5b25b5;display:grid;place-items:center}
.shop{background:#fff;border-radius:20px;padding:10px;margin:8px 0;display:flex;flex-direction:column;gap:4px;box-shadow:0 2px 12px #2a106615}
.strip .shop{flex:0 0 230px}.shop img,.shop .noimg{width:100%;height:140px;object-fit:cover;border-radius:14px}
.noimg{background:#ece7fb;color:#5b25b5;display:grid;place-items:center;font-size:42px;font-weight:800}
.offer{flex:0 0 90%;display:flex;gap:10px;align-items:center;justify-content:space-between;background:#5b25b5;color:#fff;border-radius:18px;padding:16px;box-sizing:border-box}
.offer h3{margin:4px 0;font-size:24px}.offer img,.offer .noimg{width:110px;height:110px;object-fit:cover;border-radius:14px;flex:none}
#home .offer button{background:#9b6bf2;border-radius:30px}.top{display:flex;align-items:center;gap:8px}.top b{flex:1;font-size:24px;color:var(--a);display:flex;align-items:center;gap:8px}
#home .ic{background:#fff;color:var(--a);border:1px solid #ddd6f3}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
#home .tile{display:flex;flex-direction:column;align-items:center;gap:6px;background:#fff;color:#1c1440;border:1px solid #e4dff5;margin:0;padding:14px 4px}
.tile svg{color:var(--a);width:30px;height:30px}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;background:#fff;border-top:1px solid #ddd6f3;padding-bottom:env(safe-area-inset-bottom);z-index:10}
#home nav button{flex:1;display:flex;flex-direction:column;align-items:center;background:none;color:#6b6685;border:0;margin:0;padding:8px 2px;font-size:12px}
#home nav button[aria-current=true]{color:#5b25b5;font-weight:700}#home nav[hidden],.top[hidden]{display:none}
#home .sbar{width:100%;display:flex;align-items:center;gap:10px;background:#fff;color:#6b6685;border:1.5px solid #cfc8ec;border-radius:30px;margin:10px 0}
.sh{display:flex;gap:8px;align-items:center}.sh input{flex:1}
.chips{display:flex;gap:6px;overflow-x:auto;padding:8px 0}
#home .chip{flex:none;background:#fff;color:var(--a);border:1.5px solid var(--a);border-radius:30px}#home .chip.on{background:var(--a);color:#fff}</style>`);
const home=document.createElement('section');home.id='home';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ico=n=>`<i data-lucide="${n}"></i>`;
const b=(act,val,html,cls='')=>`<button class="${cls}" data-act="${act}" data-v="${val}">${html}</button>`;
let topic='',tab='home',cat='',q='',uid=null,email='',photo='',note='',run=0;
const cats=[['Hospital','hospital'],['Clinic','stethoscope'],['Salon','scissors'],['Diagnostics','flask-conical'],['Bank','landmark'],['More','grid-2x2']];
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
async function list(){
 const r=await db.from('businesses').select().eq('status','approved').order('name');if(r.error)throw r.error;
 const rows=r.data.filter(x=>(!cat||(cat==='More'?['Restaurant','Other'].includes(x.category):x.category===cat))&&(x.name+' '+x.category).toLowerCase().includes(q.toLowerCase()));
 return rows.map(card).join('')||'<p>No businesses found.</p>';
}
const face=()=>photo?`<img src="${esc(photo)}" alt="">`:esc((email[0]||'Q').toUpperCase());
const cam='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>';
const pic=x=>x.photo?`<img src="${esc(x.photo)}" alt="" loading="lazy">`:`<div class="noimg">${esc(x.name[0])}</div>`;
const own=x=>x.owner_photo?`<img class="own" src="${esc(x.owner_photo)}" alt="Owner" loading="lazy">`:'';
const card=x=>`<div class="shop">${pic(x)}<b>${own(x)}${esc(x.name)}</b><small>${esc(x.address||x.category)}</small>${b('view',x.id,'Details & reviews')}${b('book',x.id,'Book token')}</div>`;
async function offers(){
 const r=await db.from('businesses').select().eq('status','approved').not('offer','is',null);if(r.error)throw r.error;
 return r.data.map(x=>`<div class="offer"><div><small>${esc(x.name)}</small><h3>${esc(x.offer)}</h3>${b('book',x.id,'Book now')}</div>${pic(x)}</div>`).join('');
}
async function tokens(active){
 let s=db.from('tokens').select('*,businesses(name)').eq('customer_id',uid);
 if(active)s=s.eq('day',today()).in('status',['waiting','serving','held']);
 const r=await s.order('day',{ascending:false}).limit(50);if(r.error)throw r.error;
 let h='';
 for(const t of r.data){let extra='';
  if(active&&t.status==='waiting'){const a=await db.rpc('ahead',{t:t.id});extra=`, ${a.data??0} ahead, about ${(a.data??0)*10} min`}
  h+=`<div class="row"><b>${esc(t.businesses?.name||'')}</b><span class="n">${t.number}</span>${t.status}${extra}<br>${active?b('cancel',t.id,'Cancel token'):t.day}</div>`}
 return h||`<p>${active?'No active tokens. Book one from Home.':'No bookings yet.'}</p>`;
}
let sub='',uname='';
const item=(k,label,extra='')=>b('menu',k,`<span>${label}</span><span>${extra||'›'}</span>`,'mi');
const isDark=()=>{try{return localStorage.getItem('qdark')==='1'}catch{return false}};
const paintDark=on=>document.documentElement.classList.toggle('dark',on);paintDark(isDark());
function profile(){
 const back=b('menu','','← Profile','ic');
 if(sub==='edit')return back+`<h2>Edit profile</h2><input id="pn" maxlength="40" placeholder="Your name" aria-label="Your name" value="${esc(uname)}">${b('savename','','Save','ic')}`;
 if(sub==='password')return back+`<h2>Change password</h2><input id="np" type="password" placeholder="New password (8+ characters)" aria-label="New password">${b('savepass','','Save password','ic')}`;
 if(sub==='help')return back+`<h2>Help / FAQs</h2><div class="row"><b>How do I book?</b><br>Open a business and tap Book token.</div><div class="row"><b>How do I cancel?</b><br>Open Booking and tap Cancel token.</div>`;
 return `<div class="me"><label class="pp"><span class="av big-av">${face()}</span><span class="cam">${cam}</span><input id="hf" type="file" accept="image/*" aria-label="Add or change profile photo"></label><div>${uname?`<b>${esc(uname)}</b>`:''}<small>${esc(email)}</small></div></div>
 <div class="menu"><h3>Account</h3>${item('edit','Edit profile')}${item('password','Change password')}${item('history','Booking history')}</div>
 <div class="menu"><h3>Settings</h3>${item('dark','Dark mode',isDark()?'On':'Off')}${item('alerts','Notifications')}</div>
 <div class="menu"><h3>Support</h3>${item('help','Help / FAQs')}</div>
 <div class="menu">${item('logout','Log out',' ')}${item('invite','Invite your friends')}</div>`;
}
async function menu(k){
 if(k==='history'){tab='history';return}
 if(k==='dark'){const on=!isDark();try{localStorage.setItem('qdark',on?'1':'0')}catch{}paintDark(on);return}
 if(k==='alerts'){note=window.Notification?'Alerts: '+await Notification.requestPermission():'This browser has no alerts.';return}
 if(k==='logout'){await db.auth.signOut();location.reload();return}
 if(k==='invite'){const url=location.origin+location.pathname,text='Skip the queue. Book your token on QUBEE:';
  try{if(navigator.share)await navigator.share({title:'QUBEE',text,url});else{await navigator.clipboard.writeText(text+' '+url);note='Invite link copied. Paste it to your friends.'}}
  catch(e){if(e.name!=='AbortError')note='Share this link: '+url}
  return}
 sub=k;
}
async function render(){
 if(!uid)return;const me=++run;let body='';
 try{
  if(tab==='home'){const o=await offers();body=`${o?`<div class="hd"><h2>Special offers</h2>${b('tab','offers','See all','link')}</div><div class="strip">${o}</div>`:''}
   <h2>Services</h2><div class="strip">${cats.map(c=>b('topic',c[0],`<span>${ico(c[1])}</span>${c[0]}`,'svc')).join('')}</div>
   <div class="hd"><h2>Explore businesses</h2>${b('search','','See all','link')}</div><div id="hl" class="strip">${await list()}</div>${b('tab','map',ico('map-pin')+' Nearby on map','ic')}`}
  if(tab==='map')body='';
  if(tab==='search')body=`<div class="sh">${b('back','',ico('arrow-left'),'ic')}<input id="hq" type="search" placeholder="${topic?'Search in '+esc(topic==='More'?'more services':topic):'Type a name or service'}" aria-label="Search" value="${esc(q)}">${b('go','','Search')}</div>
   ${topic?`<h2>${topic==='More'?'More services':esc(topic)}</h2>`:`<div class="chips">${['',...cats.map(c=>c[0])].map(c=>b('cat',c,c||'All',c===cat?'chip on':'chip')).join('')}</div>`}<div id="hl">${await list()}</div>`;
  if(tab==='active')body='<h2>Active tokens</h2>'+await tokens(true)+b('tab','history','Booking history','ic');
  if(tab==='history')body='<h2>Booking history</h2>'+await tokens(false);
  if(tab==='offers')body='<h2>Offers</h2>'+(await offers()||'<p>No offers right now.</p>');
  if(tab==='profile')body=profile();
 }catch(e){body=`<p>${esc(e.message)}</p>`}
 if(me!==run)return;
 const nav=[['home','house','Home'],['search','search','Search'],['active','calendar-check','Booking'],['profile','user-round','Profile']];
 const h=new Date().getHours(), hi=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 home.innerHTML=`<div class="${tab==='home'?'hero':''}"><div class="top"><button class="av" data-act="tab" data-v="profile" aria-label="My profile">${face()}</button><b><small>${hi}</small>QUBEE</b>${b('tab','active',ico('bell'),'ic')}</div>${tab==='home'?b('search','',ico('search')+'<span>Search hospitals, clinics, salons…</span>','sbar'):''}</div><p>${esc(note)}</p>${body}<nav>${nav.map(n=>`<button data-act="${n[0]==='search'?'search':'tab'}" data-v="${n[0]}" aria-current="${tab===n[0]}">${ico(n[1])}${n[2]}</button>`).join('')}</nav>`;
 home.querySelector('.top button[data-v=active]').setAttribute('aria-label','Notifications');
 main.classList.toggle('map-tab',tab==='map');window.lucide?.createIcons();
 if(tab==='search'){home.querySelector('.top').hidden=true;home.querySelector('nav').hidden=true;home.querySelector('[data-act=back]').setAttribute('aria-label','Back');const i=document.getElementById('hq');if(!topic)i.focus();i.setSelectionRange(q.length,q.length)}
}
home.onclick=async e=>{const el=e.target.closest('button');if(!el)return;const {act,v}=el.dataset;note='';
 if(act==='tab')sub='';
 if(act==='menu'){await menu(v);render();return}
 if(act==='savename'){const n=document.getElementById('pn').value.trim(),r=await db.auth.updateUser({data:{name:n}});if(r.error)note=r.error.message;else{uname=n;sub='';note='Saved.'}}
 if(act==='savepass'){const pw=document.getElementById('np').value;if(pw.length<8)note='Use 8 or more characters.';else{const r=await db.auth.updateUser({password:pw});if(r.error)note=r.error.message;else{sub='';note='Password changed.'}}}
 if(act==='tab')tab=v;
 if(act==='search'||act==='topic'){tab='search';q='';topic=cat=act==='topic'?v:'';history.pushState({s:1},'')}
 if(act==='back'){history.back();return}
 if(act==='cat')cat=v;
 if(act==='go'){find();return}
 if(act==='view'){view(v);return}
 if(act==='book'){el.disabled=true;const r=await db.rpc('book',{b:v});if(r.error)note=r.error.message;else tab='active'}
 if(act==='cancel'){const r=await db.rpc('set_status',{t:+v,s:'cancelled'});if(r.error)note=r.error.message}
 if(act==='alerts')note=window.Notification?'Alerts: '+await Notification.requestPermission():'This browser has no alerts.';
 if(act==='logout'){await db.auth.signOut();location.reload();return}
 render();
};
addEventListener('popstate',()=>{if(tab==='search'){tab='home';q='';cat='';topic='';render()}});
home.onchange=async e=>{if(e.target.id!=='hf'||!e.target.files[0])return;note='Saving photo…';render();
 try{photo=await setAvatar(e.target.files[0]);note='Photo saved.'}catch(err){note=err.message}render()};
home.oninput=async e=>{if(e.target.id!=='hq')return;q=e.target.value;try{const h=await list();document.getElementById('hl').innerHTML=h}catch{}};
async function check(){
 const s=document.getElementById('bc');if(s&&![...s.options].some(o=>o.value==='Hospital'))s.add(new Option('Hospital'),0);
 const {data:{session}}=await db.auth.getSession(), id=session?.user.id||null;
 if(id===uid)return;
 if(!id){uid=null;home.remove();main.classList.remove('home-on','map-tab');return}
 const p=await db.from('profiles').select().eq('id',id).single();if(p.error)return;
 uid=id;email=session.user.email;photo=session.user.user_metadata?.avatar||'';uname=session.user.user_metadata?.name||'';
 if(p.data.role==='customer'&&!p.data.is_admin){main.prepend(home);main.classList.add('home-on');render()}
 else{home.remove();main.classList.remove('home-on','map-tab')}
}
setInterval(check,1500);
const CATS=['Hospital','Clinic','Salon','Diagnostics','Restaurant','Bank','Other'];
document.head.insertAdjacentHTML('beforeend',`<style>main.owner-biz>section:not(#shop){display:none}main.add-mode>#app{display:none}
#shop input,#shop select,#ov textarea{width:100%;margin:6px 0;box-sizing:border-box;font:inherit}
.gal{display:flex;gap:8px;overflow-x:auto}.gal img{height:170px;border-radius:14px}.gal div{flex:none;text-align:center}
.mp{height:260px;border-radius:14px;margin:8px 0;position:relative;z-index:0}
#ov{position:fixed;inset:0;z-index:100;background:#f7f6ff;overflow:auto;padding:16px}#ov>div{max-width:520px;margin:auto}
.star{background:#fff;color:#b45309;border:1px solid #ddd6f3;font-size:24px}</style>`);
const gal=a=>`<div class="gal">${(a||[]).map(u=>`<div><img src="${esc(u)}" alt="Business photo"></div>`).join('')}</div>`;
const pin=(el,at,zoom)=>{const m=L.map(el).setView(at,zoom);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; OpenStreetMap contributors'}).addTo(m);return m};
async function upload(file){
 const img=await createImageBitmap(file),k=Math.min(1,1000/Math.max(img.width,img.height)),c=document.createElement('canvas');
 c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.8)),path=`${uid}/${Date.now()}-${Math.random().toString(36).slice(2)}.jpg`;
 const r=await db.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'});if(r.error)throw r.error;
 return db.storage.from('photos').getPublicUrl(path).data.publicUrl;
}
let seen=null,ticking=false;
async function ownerTick(){
 if(ticking)return;ticking=true;
 try{await ownerCheck()}finally{ticking=false}
}
async function ownerCheck(){
 const {data:{session}}=await db.auth.getSession(),id=session?.user.id||null;
 if(id===seen&&(!id||document.getElementById('shop')||!main.classList.contains('owner-biz')))return;
 document.getElementById('shop')?.remove();main.classList.remove('owner-biz','add-mode');
 if(!id){seen=null;return}
 const p=await db.from('profiles').select().eq('id',id).single();if(p.error)return;
 seen=id;if(p.data.role!=='owner'||p.data.is_admin)return;
 const r=await db.from('businesses').select().eq('owner',id).maybeSingle();if(r.error){seen=null;return}
 const box=document.createElement('section');box.id='shop';main.append(box);main.classList.add('owner-biz');
 r.data?summary(box,r.data):form(box,null);
}
function summary(box,x){
 main.classList.remove('add-mode');
 box.innerHTML=`<div class="row">${gal(x.photos)}<b>${esc(x.name)}</b><br>${esc(x.phone||'No phone yet')}<br>${esc(x.address||'')}<br><button>Edit business</button></div>`;
 box.querySelector('button').onclick=()=>form(box,x);
}
function form(box,x){
 if(!x)main.classList.add('add-mode');
 let photos=[...(x?.photos||[])],spot=x?.lat!=null?[x.lat,x.lng]:null,map,dot;
 const v=k=>esc(x?.[k]||'');
 box.innerHTML=`<h2>${x?'Edit business':'Add your business'}</h2><input name="n" maxlength="80" placeholder="Business name" value="${v('name')}">
 ${x?'':`<select name="c">${CATS.map(c=>`<option>${c}</option>`).join('')}</select>`}
 <input name="p" type="tel" maxlength="15" placeholder="Phone number" value="${v('phone')}"><input name="a" maxlength="120" placeholder="Address" value="${v('address')}"><input name="o" maxlength="60" placeholder="Offer (optional)" value="${v('offer')}">
 <label>Photos (1 to 5)<input name="f" type="file" accept="image/*" multiple></label><div class="gal"></div>
 <p>Tap the map on your exact entrance.</p><div class="mp"></div><button data-k="me">Use my current location</button>
 <button data-k="save">Save business</button>${x?'<button data-k="back">Cancel</button>':'<button data-k="out">Log out</button>'}<p role="status"></p>`;
 const q=n=>box.querySelector(`[name=${n}]`),say=t=>box.querySelector('[role=status]').textContent=t;
 const thumbs=()=>{box.querySelector('.gal').innerHTML=photos.map((u,i)=>`<div><img src="${esc(u)}" alt=""><br><button data-del="${i}">Remove</button></div>`).join('')};thumbs();
 const place=at=>{spot=at;if(dot)dot.setLatLng(at);else dot=L.circleMarker(at,{radius:11,color:'#e11d74',fillOpacity:.9}).addTo(map)};
 const start=()=>{if(!window.L)return setTimeout(start,500);map=pin(box.querySelector('.mp'),spot||[20.59,78.96],spot?17:4);if(spot)place(spot);map.on('click',e=>{const w=e.latlng.wrap();place([w.lat,w.lng])})};start();
 box.onclick=async e=>{
  const t=e.target.closest('button');if(!t)return;const k=t.dataset.k;
  if(t.dataset.del){photos.splice(+t.dataset.del,1);thumbs();return}
  if(k==='back')return summary(box,x);
  if(k==='out'){await db.auth.signOut();location.reload();return}
  if(k==='me'){say('Finding you…');navigator.geolocation.getCurrentPosition(g=>{const at=[g.coords.latitude,g.coords.longitude];map.setView(at,18);place(at);say('Check the pink dot and tap to correct it.')},()=>say('Allow location access, or tap the map.'),{enableHighAccuracy:true,timeout:15000});return}
  if(k!=='save')return;
  const name=q('n').value.trim(),phone=q('p').value.trim(),files=[...q('f').files],total=photos.length+files.length;
  if(name.length<2)return say('Enter your business name.');
  if(!/^[+0-9 ]{7,15}$/.test(phone))return say('Enter a valid phone number.');
  if(total<1||total>5)return say('Add between 1 and 5 photos.');
  if(!spot)return say('Mark your location on the map.');
  t.disabled=true;say('Saving…');
  try{
   for(const f of files)photos.push(await upload(f));q('f').value='';thumbs();
   if(!x){const n=await db.from('businesses').insert({name,category:q('c').value}).select().single();if(n.error)throw n.error;x=n.data}
   const s=await db.rpc('save_biz',{n:name,ph:phone,a:q('a').value.trim(),o:q('o').value.trim(),pics:photos,la:spot[0],lo:spot[1]});if(s.error)throw s.error;
   document.getElementById('shop').remove();seen=null;setTimeout(ownerTick);
  }catch(err){say(err.message);t.disabled=false}
 };
}
setInterval(ownerTick,2000);
async function approved(){const r=await db.from('businesses').select().eq('status','approved');if(r.error)throw r.error;return r.data}
async function find(){
 const t=q.trim().toLowerCase();if(!t){note='Type a business name.';return render()}
 let all;try{all=await approved()}catch(e){note=e.message;return render()}
 const hit=all.filter(x=>x.name.toLowerCase().includes(t)),one=hit.find(x=>x.name.toLowerCase()===t)||(hit.length===1&&hit[0]);
 if(!one){note=hit.length?'Several matches. Tap Details on the one you want.':'No business found with that name.';cat=topic='';return render()}
 await view(one.id);
 const m=document.querySelector('#ov .mp');
 if(m)m.scrollIntoView({block:'center'});else document.querySelector('#ov [role=status]').textContent='This business has not added its location yet.';
}
home.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='hq'){e.preventDefault();find()}});
async function view(id){
 const r=await db.from('businesses').select().eq('id',id).single();if(r.error){note=r.error.message;return render()}
 const x=r.data,rv=await db.from('reviews').select().eq('business_id',id).order('created_at',{ascending:false}).limit(100);
 const list=rv.data||[],avg=list.length?(list.reduce((s,y)=>s+y.rating,0)/list.length).toFixed(1):null,mine=list.find(y=>y.customer_id===uid);
 let stars=mine?.rating||0;
 document.getElementById('ov')?.remove();
 const o=document.createElement('div');o.id='ov';
 o.innerHTML=`<div><button data-k="close">Back</button>${gal(x.photos)}<h2>${own(x)}${esc(x.name)}</h2><p>${avg?`★ ${avg} (${list.length})`:'No ratings yet'}<br>${esc(x.category)}<br>${esc(x.address||'')}</p>
 ${x.phone?`<p><a href="tel:${esc(x.phone)}">Call ${esc(x.phone)}</a></p>`:''}
 ${x.lat!=null?`<div class="mp"></div><p><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}">Get directions</a></p>`:''}
 <button data-k="book">Book token</button><h2>Your rating</h2>${[1,2,3,4,5].map(n=>`<button class="star" data-s="${n}" aria-label="${n} stars">☆</button>`).join('')}
 <textarea maxlength="300" rows="3" placeholder="Write a comment">${esc(mine?.comment||'')}</textarea><button data-k="send">Post review</button><p role="status"></p>
 <h2>Comments</h2>${list.map(y=>`<div class="row">${'★'.repeat(y.rating)}<br>${esc(y.comment||'')}</div>`).join('')||'<p>No comments yet.</p>'}</div>`;
 document.body.append(o);
 const paint=()=>o.querySelectorAll('[data-s]').forEach(s=>s.textContent=+s.dataset.s<=stars?'★':'☆');paint();
 if(x.lat!=null&&window.L){const at=[x.lat,x.lng];L.circleMarker(at,{radius:11,color:'#e11d74',fillOpacity:.9}).addTo(pin(o.querySelector('.mp'),at,17))}
 o.onclick=async e=>{
  const t=e.target.closest('button');if(!t)return;const k=t.dataset.k,say=m=>o.querySelector('[role=status]').textContent=m;
  if(t.dataset.s){stars=+t.dataset.s;paint()}
  if(k==='close')o.remove();
  if(k==='book'){const b=await db.rpc('book',{b:id});if(b.error)return say(b.error.message);o.remove();tab='active';render()}
  if(k==='send'){if(!stars)return say('Tap a star first.');const s=await db.from('reviews').upsert({business_id:id,customer_id:uid,rating:stars,comment:o.querySelector('textarea').value.trim()});if(s.error)return say(s.error.message);view(id)}
 };
}

setInterval(()=>{if(home.isConnected&&tab==='active')render()},10000);
})();
