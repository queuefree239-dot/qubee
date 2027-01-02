(()=>{
const db=supabase.createClient(URL_,KEY), main=document.querySelector('main');
const lib=document.createElement('script');lib.src='https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js';document.head.append(lib);lib.onload=()=>render();
document.head.insertAdjacentHTML('beforeend',`<style>
main.home-on #app,main.home-on>section:not(#home){display:none}main.home-on.map-tab>section:not(#home){display:block}
#home{padding-bottom:90px}body:has(main.home-on)>header{display:none}
.hero{background:#5b25b5;margin:-16px -16px 0;padding:18px 16px 14px;border-radius:0 0 28px 28px;color:#fff}.hero .top b{color:#fff}
.av{width:44px;height:44px;border-radius:50%;background:#9b6bf2;color:#fff;display:grid;place-items:center;font-weight:700}
.top b small{font-size:13px;font-weight:400}.top b{line-height:1.2}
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
let myPhoto='';
const isDark=()=>{try{return localStorage.getItem('qdark')==='1'}catch{return false}};
const paintDark=()=>document.documentElement.classList.toggle('qdark',isDark());paintDark();
const toggleDark=()=>{try{localStorage.setItem('qdark',isDark()?'0':'1')}catch{}paintDark()};
async function invite(){const url=location.origin+location.pathname,text='Skip the queue. Book your token on QUBEE:';
 try{if(navigator.share)await navigator.share({title:'QUBEE',text,url});else{await navigator.clipboard.writeText(text+' '+url);alert('Invite link copied. Paste it to your friends.')}}
 catch(e){if(e.name!=='AbortError')alert('Share this link: '+url)}}
navigator.serviceWorker?.register('sw.js').catch(()=>{});
async function notify(text){
 if(window.Notification?.permission!=='granted')return;
 try{const r=await navigator.serviceWorker.getRegistration();if(r){await r.showNotification('QUBEE',{body:text,vibrate:[200,100,200]});return}}catch{}
 try{new Notification(text)}catch{}
}
const askAlerts=()=>{try{if(window.Notification?.permission==='default')Notification.requestPermission()}catch{}};
const CAM='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" aria-hidden="true"><path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/></svg>';
const photoBox=(id,src,letter)=>`<label class="dp">${src?`<img class="face" src="${esc(src)}" alt="">`:`<span class="face">${esc(letter)}</span>`}<span class="cam">${CAM}</span><input id="${id}" type="file" accept="image/*" aria-label="Add or change my photo"></label>`;
const own=x=>x.owner_photo?`<img class="own" src="${esc(x.owner_photo)}" alt="Owner" loading="lazy">`:'';
document.head.insertAdjacentHTML('beforeend',`<style>html.qdark{filter:invert(.92) hue-rotate(180deg);background:#fff}
html.qdark :is(img,.leaflet-container,.cam){filter:invert(1) hue-rotate(180deg)}html.qdark .leaflet-container img{filter:none}
img.own{display:inline-block!important;width:30px!important;height:30px!important;border-radius:50%!important;object-fit:cover;vertical-align:middle;margin-right:8px}
.top .av img{width:100%;height:100%;object-fit:cover;border-radius:50%}</style>`);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ico=n=>`<i data-lucide="${n}"></i>`;
const b=(act,val,html,cls='')=>`<button class="${cls}" data-act="${act}" data-v="${val}">${html}</button>`;
let topic='',tab='home',cat='',q='',uid=null,email='',note='',run=0;
const cats=[['Hospital','hospital'],['Clinic','stethoscope'],['Salon','scissors'],['Diagnostics','flask-conical'],['Bank','landmark'],['More','grid-2x2']];
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
async function list(){
 const r=await db.from('businesses').select().eq('status','approved').order('name');if(r.error)throw r.error;
 const rows=r.data.filter(x=>(!cat||(cat==='More'?['Restaurant','Other'].includes(x.category):x.category===cat))&&(x.name+' '+x.category).toLowerCase().includes(q.toLowerCase()));
 return rows.map(card).join('')||'<p>No businesses found.</p>';
}
const pic=x=>x.photo?`<img src="${esc(x.photo)}" alt="" loading="lazy">`:`<div class="noimg">${esc(x.name[0])}</div>`;
const card=x=>`<div class="shop">${pic(x)}<b>${own(x)}${esc(x.name)}</b><small>${esc(x.address||x.category)}</small>${b('view',x.id,'Details & reviews')}${b('fav',x.id,'♡ Favourite','ic')}${b('book',x.id,'Book token')}</div>`;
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
async function render(){
 if(!uid)return;const me=++run;let body='';
 try{
  if(tab==='home'){const o=await offers();body=`${o?`<div class="hd"><h2>Special offers</h2>${b('tab','offers','See all','link')}</div><div class="strip">${o}</div>`:''}
   <div class="premium"><div><b>QUBEE Premium</b><br><small>Plans from ₹10 a month</small></div>${b('premium','','View plans')}</div>
   <h2>Services</h2><div class="strip">${cats.map(c=>b('topic',c[0],`<span>${ico(c[1])}</span>${c[0]}`,'svc')).join('')}</div>
   <div class="hd"><h2>Explore businesses</h2>${b('search','','See all','link')}</div><div id="hl" class="strip">${await list()}</div>`}
  if(tab==='map')body='';
  if(tab==='search')body=`<div class="sh">${b('back','',ico('arrow-left'),'ic')}<input id="hq" type="search" placeholder="${topic?'Search in '+esc(topic==='More'?'more services':topic):'Type a name or service'}" aria-label="Search" value="${esc(q)}">${b('go','','Search')}</div>
   ${topic?`<h2>${topic==='More'?'More services':esc(topic)}</h2>`:`<div class="chips">${['',...cats.map(c=>c[0])].map(c=>b('cat',c,c||'All',c===cat?'chip on':'chip')).join('')}</div>`}<div id="hl">${await list()}</div>`;
  if(tab==='active')body='<h2>Active tokens</h2>'+await tokens(true)+b('tab','history','Booking history','ic');
  if(tab==='history')body='<h2>Booking history</h2>'+await tokens(false);
  if(tab==='offers')body='<h2>Offers</h2>'+(await offers()||'<p>No offers right now.</p>');
  if(tab==='profile')body=await profilePage();
 }catch(e){body=`<p>${esc(e.message)}</p>`}
 if(me!==run)return;
 const nav=[['home','house','Home'],['search','search','Search'],['active','calendar-check','Booking'],['profile','user-round','Profile']];
 const h=new Date().getHours(), hi=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 home.innerHTML=`<div class="${tab==='home'?'hero':''}"><div class="top"><span class="av">${myPhoto?`<img src="${esc(myPhoto)}" alt="">`:esc((email[0]||'Q').toUpperCase())}</span><b><small>${hi}</small>QUBEE</b>${b('tab','active',ico('bell'),'ic')}</div>${tab==='home'?b('search','',ico('search')+'<span>Search hospitals, clinics, salons…</span>','sbar'):''}</div><p>${esc(note)}</p>${body}<nav>${nav.map(n=>`<button data-act="${n[0]==='search'?'search':'tab'}" data-v="${n[0]}" aria-current="${tab===n[0]}">${ico(n[1])}${n[2]}</button>`).join('')}</nav>`;
 home.querySelector('.top button').setAttribute('aria-label','Notifications');
 main.classList.toggle('map-tab',tab==='map');window.lucide?.createIcons();if(tab==='profile')home.querySelector('.top').hidden=true;
 if(tab==='search'){home.querySelector('.top').hidden=true;home.querySelector('nav').hidden=true;home.querySelector('[data-act=back]').setAttribute('aria-label','Back');const i=document.getElementById('hq');if(!topic)i.focus();i.setSelectionRange(q.length,q.length)}
}
home.onclick=async e=>{const el=e.target.closest('button');if(!el)return;const {act,v}=el.dataset;note='';
 if(act==='tab'){tab=v;sub=''}
 if(act==='premium'){tab='profile';sub='plan';render();return}
 if(act==='dark'){toggleDark();render();return}
 if(act==='invite'){invite();return}
 if(['sub','filter','big','fav','savepw','saveme'].includes(act)){try{await profileAct(act,v)}catch(e){note=e.message}render();return}
 if(act==='search'||act==='topic'){tab='search';q='';topic=cat=act==='topic'?v:'';history.pushState({s:1},'')}
 if(act==='back'){history.back();return}
 if(act==='cat')cat=v;
 if(act==='go'){find();return}
 if(act==='view'){view(v);return}
 if(act==='book'){askAlerts();el.disabled=true;const r=await db.rpc('book',{b:v});if(r.error)note=r.error.message;else tab='active'}
 if(act==='cancel'){const r=await db.rpc('set_status',{t:+v,s:'cancelled'});if(r.error)note=r.error.message}
 if(act==='alerts')note=window.Notification?'Alerts: '+await Notification.requestPermission():'This browser has no alerts.';
 if(act==='logout'){await db.auth.signOut();location.reload();return}
 render();
};
addEventListener('popstate',()=>{if(tab==='search'){tab='home';q='';cat='';topic='';render()}});
home.addEventListener('change',async e=>{if(e.target.id!=='cp'||!e.target.files[0])return;
 try{note='Saving photo…';const f=e.target.files[0];render();const photo=await upload(f);must(await db.from('customer_details').upsert({id:uid,photo}));myPhoto=photo;note='Photo saved.'}catch(err){note=err.message}render()});
let watching=false;
async function turnWatch(){
 if(!home.isConnected||!uid||watching)return;watching=true;
 try{
  const r=await db.from('tokens').select('*,businesses(name)').eq('customer_id',uid).eq('day',today()).in('status',['waiting','serving']);
  for(const t of r.data||[]){
   let stage='';
   if(t.status==='serving')stage='turn';
   else if(t.status==='waiting'){const a=await db.rpc('ahead',{t:t.id});if(!a.error&&Number(a.data)===0)stage='next'}
   if(!stage)continue;
   const key=`qn-${t.id}-${stage}`;if(localStorage.getItem(key))continue;localStorage.setItem(key,'1');
   const text=`${t.businesses?.name||'QUBEE'}: token ${t.number}. ${stage==='next'?'You are next. Please be ready.':'It is your turn now.'}`;
   note=text;notify(text);navigator.vibrate?.([200,100,200]);if(tab==='home'||tab==='active')render();
  }
 }catch{}finally{watching=false}
}
setInterval(turnWatch,8000);
home.oninput=async e=>{if(e.target.id!=='hq')return;q=e.target.value;try{const h=await list();document.getElementById('hl').innerHTML=h}catch{}};
async function check(){
 const s=document.getElementById('bc');if(s&&![...s.options].some(o=>o.value==='Hospital'))s.add(new Option('Hospital'),0);
 const {data:{session}}=await db.auth.getSession(), id=session?.user.id||null;
 if(id===uid)return;
 if(!id){uid=null;home.remove();main.classList.remove('home-on','map-tab');return}
 const p=await db.from('profiles').select().eq('id',id).single();if(p.error)return;
 uid=id;email=session.user.email;
 const cd=await db.from('customer_details').select().eq('id',id).maybeSingle();myPhoto=cd.data?.photo||'';
 if(p.data.role==='customer'&&!p.data.is_admin){main.prepend(home);main.classList.add('home-on');render()}
 else{home.remove();main.classList.remove('home-on','map-tab')}
}
setInterval(check,1500);
const CATS=['Hospital','Clinic','Salon','Diagnostics','Restaurant','Bank','Other'];
document.head.insertAdjacentHTML('beforeend',`<style>main.owner-biz>section:not(#shop):not(#dash){display:none}main.add-mode>#app{display:none}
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
document.head.insertAdjacentHTML('beforeend',`<style>.phead{display:flex;flex-direction:column;align-items:center;padding-bottom:40px}.phead .av{width:84px;height:84px;font-size:34px}.phead h2{color:#fff;margin:10px 0 0}
.pcard{background:#fff;border-radius:20px;margin:14px 0;overflow:hidden;box-shadow:0 4px 14px #3b0f8f14;position:relative}
.phead+.pcard{margin-top:-24px}#home .prow{width:100%;display:flex;align-items:center;gap:14px;background:#fff;color:#1c1440;border:0;border-bottom:1px solid #eeeafa;border-radius:0;margin:0;padding:16px;text-align:left}
.prow span{flex:1}.prow small{display:block;color:#6b6685;font-size:13px}.prow svg{color:#6d28d9}#home .prow.out,#home .prow.out svg{color:#b4232f}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>#care{display:none}
body:has(#home .pcard) #home .phead{border-radius:20px;margin:0}.grp,#dash .dr{background:#fff;color:#1c1440}#dash .dr{border-bottom:1px solid #eeeafa}#dash svg{color:#5b21b6}#onav svg{color:inherit}
.grp{border-radius:18px;margin:8px 0 16px;overflow:hidden}#dash .dr{display:flex;width:100%;gap:14px;align-items:center;border:0;border-radius:0;margin:0;padding:16px;text-align:left}.dr span{flex:1}
.me{display:flex;gap:12px;padding:14px;align-items:center}.me>span{width:52px;height:52px;border-radius:50%;background:#9b8cff;display:grid;place-items:center;font-size:24px;font-weight:800}
#dash.dark input{border-radius:30px}#dash .save{width:100%;background:#9b8cff;color:#111;border-radius:30px}
.now{background:#5b45e0;color:#fff;border-radius:14px;padding:14px;text-align:center}.run{float:left;background:#fff;color:#5b45e0;border-radius:6px;padding:2px 8px;font-size:13px}
.num{font-size:72px;font-weight:800;clear:both}.cnt{display:flex;border-top:1px solid #ffffff55;margin-top:10px;padding-top:8px}.cnt div{flex:1}.cnt b{display:block;font-size:26px}
.acts2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:12px 0}#dash .ab{margin:0;font-weight:700}#dash .a1{background:#e1dcfb;color:#3b2fa8}#dash .a2{background:#fff0e0;color:#b45309}#dash .a3{background:#fde4e4;color:#b4232f}#dash .a4{background:#5b45e0;color:#fff}
.qt{display:flex;margin-top:14px;background:#fff;border-radius:12px}#dash .qt button{flex:1;background:none;color:#555;border:0;border-bottom:3px solid transparent;border-radius:0;margin:0;padding:10px 2px}#dash .qt button.on{color:#5b45e0;border-color:#5b45e0}
.tk{display:flex;gap:10px;align-items:center;background:#fff;border-radius:12px;padding:10px;margin:8px 0}.tk>span,.tk img{width:46px;height:46px;border-radius:50%;object-fit:cover;background:#ece8fb;display:grid;place-items:center;font-weight:800}.tk div{flex:1}.tk small{display:block;color:#666}</style>`);
const DIAL='IN91,AF93,AL355,DZ213,AD376,AO244,AG1268,AR54,AM374,AU61,AT43,AZ994,BS1242,BH973,BD880,BB1246,BY375,BE32,BZ501,BJ229,BT975,BO591,BA387,BW267,BR55,BN673,BG359,BF226,BI257,CV238,KH855,CM237,CA1,CF236,TD235,CL56,CN86,CO57,KM269,CG242,CD243,CR506,CI225,HR385,CU53,CY357,CZ420,DK45,DJ253,DM1767,DO1809,EC593,EG20,SV503,GQ240,ER291,EE372,SZ268,ET251,FJ679,FI358,FR33,GA241,GM220,GE995,DE49,GH233,GR30,GD1473,GT502,GN224,GW245,GY592,HT509,HN504,HK852,HU36,IS354,ID62,IR98,IQ964,IE353,IL972,IT39,JM1876,JP81,JO962,KZ7,KE254,KI686,KW965,KG996,LA856,LV371,LB961,LS266,LR231,LY218,LI423,LT370,LU352,MO853,MG261,MW265,MY60,MV960,ML223,MT356,MH692,MR222,MU230,MX52,FM691,MD373,MC377,MN976,ME382,MA212,MZ258,MM95,NA264,NR674,NP977,NL31,NZ64,NI505,NE227,NG234,KP850,MK389,NO47,OM968,PK92,PW680,PS970,PA507,PG675,PY595,PE51,PH63,PL48,PT351,QA974,RO40,RU7,RW250,KN1869,LC1758,VC1784,WS685,SM378,ST239,SA966,SN221,RS381,SC248,SL232,SG65,SK421,SI386,SB677,SO252,ZA27,KR82,SS211,ES34,LK94,SD249,SR597,SE46,CH41,SY963,TW886,TJ992,TZ255,TH66,TL670,TG228,TO676,TT1868,TN216,TR90,TM993,TV688,UG256,UA380,AE971,GB44,US1,UY598,UZ998,VU678,VA39,VE58,VN84,YE967,ZM260,ZW263';
const country=new Intl.DisplayNames(['en'],{type:'region'});
const phoneBox=(n,label,val)=>{const m=/^\+(\d+) (.*)$/.exec(val||'');let picked=false;
 const o=DIAL.split(',').map(s=>{const c=s.slice(0,2),d=s.slice(2),sel=!picked&&d===(m?m[1]:'91');if(sel)picked=true;return `<option value="${d}"${sel?' selected':''}>${esc(country.of(c))} +${d}</option>`}).join('');
 return `<label>${label}<div style="display:flex;gap:6px"><select name="${n}c" style="width:45%">${o}</select><input name="${n}" type="tel" maxlength="14" placeholder="Number" value="${esc(m?m[2]:val||'')}"></div></label>`};
let seen=null,ticking=false;
async function ownerTick(){if(ticking)return;ticking=true;try{await ownerCheck()}finally{ticking=false}}
async function ownerCheck(){
 const {data:{session}}=await db.auth.getSession(),id=session?.user.id||null;
 if(id===seen&&(!id||document.getElementById('shop')||!main.classList.contains('owner-biz')))return;
 for(const i of ['shop','dash','onav'])document.getElementById(i)?.remove();main.classList.remove('owner-biz','add-mode');known=null;
 if(!id){seen=null;return}
 const p=await db.from('profiles').select().eq('id',id).single();if(p.error)return;
 seen=id;if(p.data.role!=='owner'||p.data.is_admin)return;
 const r=await db.from('businesses').select().eq('owner',id).order('name'),c=await db.from('owner_contacts').select().eq('id',id).maybeSingle();
 const box=document.createElement('section');box.id='shop';main.append(box);main.classList.add('owner-biz');
 if(r.error||c.error){box.textContent=(r.error||c.error).message;return}
 const ctx={list:r.data,contact:c.data,paid:!!p.data.subscribed_until&&p.data.subscribed_until>=today()};
 ctx.list.length?dashStart(ctx):form(box,ctx,null);
}
function summary(box,ctx){
 main.classList.remove('add-mode');box.onclick=null;
 const cur=ctx.list.find(x=>x.id===localStorage.getItem('biz'))||ctx.list[0],max=ctx.paid?5:2,full=ctx.list.length>=max;
 box.innerHTML=`<h2>My businesses</h2><p>${ctx.paid?'Paid plan':'Free plan'}: ${ctx.list.length} of ${max} businesses used</p>`+
 ctx.list.map((x,i)=>`<div class="row">${x.logo?`<img src="${esc(x.logo)}" alt="" style="width:56px;height:56px;border-radius:50%;object-fit:cover">`:''}<br><b>${esc(x.name)}</b><br>${esc(x.category)}, ${esc(x.status)}<br>${esc(x.phone||'')}<br>${esc(x.hours||'')}<br>${x===cur?'<p>Selected in Dashboard</p>':`<button data-use="${i}">Manage queue</button>`}<button data-edit="${i}">Edit</button></div>`).join('')+
 `<button data-k="add">+ Add another business</button><p role="status">${full?(ctx.paid?'Your paid plan allows 5 businesses.':'Free plan allows 2 businesses. Subscribe to add up to 5.'):''}</p>`;
 box.onclick=e=>{const t=e.target.closest('button');if(!t)return;
  if(t.dataset.use){localStorage.setItem('biz',ctx.list[+t.dataset.use].id);ownerTab('dash')}
  if(t.dataset.edit)form(box,ctx,ctx.list[+t.dataset.edit]);
  if(t.dataset.k==='add'&&!full)form(box,ctx,null);
 };
}
function form(box,ctx,x){
 main.classList.toggle('add-mode',!x);
 let photos=[...(x?.photos||[])],spot=x?.lat!=null?[x.lat,x.lng]:null,map,dot;
 const v=k=>esc(x?.[k]||''),[from,to]=(x?.hours||'09:00 - 18:00').split(' - ');
 box.innerHTML=`<h2>${x?'Edit business':'Add business'}</h2>
 ${ctx.contact?'':`<h3>Owner details</h3><input name="who" maxlength="60" placeholder="Your full name">${phoneBox('me','Your mobile number','')}`}
 <h3>Business information</h3><input name="n" maxlength="80" placeholder="Business name" value="${v('name')}">
 ${x?'':`<select name="c">${CATS.map(c=>`<option>${c}</option>`).join('')}</select>`}
 ${phoneBox('p','Business phone',x?.phone)}<input name="a" maxlength="120" placeholder="Business address" value="${v('address')}">
 <label>Opens<input name="h1" type="time" value="${esc(from)}"></label><label>Closes<input name="h2" type="time" value="${esc(to)}"></label>
 <input name="o" maxlength="60" placeholder="Offer (optional)" value="${v('offer')}">
 <label>Logo${x?.logo?' (choose to replace)':''}<input name="lg" type="file" accept="image/*"></label>
 <label>Photos (1 to 5)<input name="f" type="file" accept="image/*" multiple></label><div class="gal"></div>
 <p>Tap the map on your exact entrance.</p><div class="mp"></div><button data-k="loc">Use my current location</button>
 <button data-k="save">${x?'Save changes':'Submit for approval'}</button>${ctx.list.length?'<button data-k="back">Cancel</button>':'<button data-k="out">Log out</button>'}<p role="status"></p>`;
 const q=n=>box.querySelector(`[name=${n}]`),say=t=>box.querySelector('[role=status]').textContent=t;
 const thumbs=()=>{box.querySelector('.gal').innerHTML=photos.map((u,i)=>`<div><img src="${esc(u)}" alt=""><br><button data-del="${i}">Remove</button></div>`).join('')};thumbs();
 const place=at=>{spot=at;if(dot)dot.setLatLng(at);else dot=L.circleMarker(at,{radius:11,color:'#e11d74',fillOpacity:.9}).addTo(map)};
 const start=()=>{if(!window.L)return setTimeout(start,500);map=pin(box.querySelector('.mp'),spot||[20.59,78.96],spot?17:4);if(spot)place(spot);map.on('click',e=>{const w=e.latlng.wrap();place([w.lat,w.lng])})};start();
 const number=n=>{const d=q(n).value.replace(/[\s-]/g,'');return /^\d{5,14}$/.test(d)?`+${q(n+'c').value} ${d}`:null};
 box.onclick=async e=>{
  const t=e.target.closest('button');if(!t)return;const k=t.dataset.k;
  if(t.dataset.del){photos.splice(+t.dataset.del,1);thumbs();return}
  if(k==='back')return summary(box,ctx);
  if(k==='out'){await db.auth.signOut();location.reload();return}
  if(k==='loc'){say('Finding you…');navigator.geolocation.getCurrentPosition(g=>{const at=[g.coords.latitude,g.coords.longitude];map.setView(at,18);place(at);say('Check the pink dot.')},()=>say('Allow location access, or tap the map.'),{enableHighAccuracy:true,timeout:15000});return}
  if(k!=='save')return;
  const name=q('n').value.trim(),phone=number('p'),files=[...q('f').files],total=photos.length+files.length;
  if(!ctx.contact&&(q('who').value.trim().length<2||!number('me')))return say('Enter your full name and mobile number.');
  if(name.length<2)return say('Enter your business name.');
  if(!phone)return say('Enter a valid business phone number.');
  if(total<1||total>5)return say('Add between 1 and 5 photos.');
  if(!spot)return say('Mark your location on the map.');
  t.disabled=true;say('Saving…');
  try{
   const ok=r=>{if(r.error)throw r.error;return r.data};
   if(!ctx.contact){const c={id:uid,full_name:q('who').value.trim(),mobile:number('me')};ok(await db.from('owner_contacts').insert(c));ctx.contact=c}
   for(const f of files)photos.push(await upload(f));q('f').value='';thumbs();
   const lg=q('lg').files[0]?await upload(q('lg').files[0]):x?.logo||null;
   if(!x){x=ok(await db.from('businesses').insert({name,category:q('c').value}).select().single());ctx.list.push(x)}
   ok(await db.rpc('save_business',{b:x.id,n:name,ph:phone,a:q('a').value.trim(),o:q('o').value.trim(),h:q('h1').value+' - '+q('h2').value,lg,pics:photos,la:spot[0],lo:spot[1]}));
   document.getElementById('shop').remove();seen=null;setTimeout(ownerTick);
  }catch(err){say(err.message);t.disabled=false}
 };
}
let otab='dash',octx=null,known=null,alerts=[],drawing=false;
const age=d=>d?Math.floor((Date.now()-new Date(d))/31557600000):null;
let asub='',qtab='next',lasth='',serving=null;
const seenStatus=new Map(),logs=[],label={waiting:'Waiting',serving:'Serving',done:'Completed',held:'On hold',skipped:'No show',cancelled:'Cancelled'};
const clock=()=>new Date().toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
setInterval(()=>{const e=document.getElementById('stime');if(!e)return;const t=serving?Math.floor((Date.now()-(+localStorage.getItem('qs-'+serving)||Date.now()))/1000):0;
 e.textContent=[t/3600,t/60%60,t%60].map(n=>String(Math.floor(n)).padStart(2,'0')).join(':')},1000);
const switcher=cur=>`<select id="sw" aria-label="Switch business">${octx.list.map(x=>`<option value="${x.id}"${x===cur?' selected':''}>${esc(x.name)}</option>`).join('')}</select>`;
function dashStart(ctx){
 lasth='';asub='';
 octx=ctx;const d=document.createElement('section');d.id='dash';main.append(d);
 const n=document.createElement('nav');n.id='onav';main.append(n);
 d.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const {o,v,s}=t.dataset;let r;t.disabled=true;
  if(o==='next')r=await db.rpc('call_next',{b:v});
  if(o==='walk')r=await db.rpc('book',{b:v});
  if(o==='set')r=await db.rpc('set_status',{t:+v,s});
  if(o==='alerts')alert1=window.Notification?await Notification.requestPermission():'not supported';
  if(o==='out'){t.disabled=false;if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to log out';return}await db.auth.signOut();location.reload();return}
  if(o==='asub')asub=v;
  if(o==='dark')toggleDark();
  if(o==='invite')invite();
  if(o==='qtab')qtab=v;
  if(o==='biz'){ownerTab('biz');return}
  if(o==='addbiz'){ownerTab('biz');document.querySelector('#shop [data-k=add]')?.click();return}
  if(o==='savename'){r=await db.rpc('set_name',{n:document.getElementById('an').value});if(!r.error)asub=''}
  if(o==='savepw'){const p=document.getElementById('ap').value;r=p.length<8?{error:{message:'Use 8 or more characters.'}}:await db.auth.updateUser({password:p});if(!r.error)asub=''}
  t.disabled=false;await dash();if(r?.error)d.insertAdjacentHTML('afterbegin',`<p>${esc(r.error.message)}</p>`);
 };
 d.onchange=async e=>{if(e.target.id==='op'&&e.target.files[0]){
   try{await setAvatar(e.target.files[0]);await dash()}catch(err){d.insertAdjacentHTML('afterbegin',`<p>${esc(err.message)}</p>`)}return}
  if(e.target.id==='sw'){localStorage.setItem('biz',e.target.value);dash()}};
 n.onclick=e=>{const t=e.target.closest('button');if(t)ownerTab(t.dataset.t)};
 ownerTab('dash');
}
let alert1='';
function ownerTab(t){
 otab=t;const s=document.getElementById('shop'),d=document.getElementById('dash');
 s.hidden=t!=='biz';d.hidden=t==='biz';if(t==='biz')summary(s,octx);else dash();
 document.getElementById('onav').innerHTML=[['dash','layout-dashboard','Dashboard'],['note','bell','Notifications'],['biz','store','Businesses'],['acc','user-round','Account']].map(x=>`<button data-t="${x[0]}" aria-current="${x[0]===t}">${ico(x[1])}${x[2]}</button>`).join('');
 window.lucide?.createIcons();
}
async function dash(){
 const d=document.getElementById('dash');if(!d||drawing)return;drawing=true;
 try{
  const cur=octx.list.find(x=>x.id===localStorage.getItem('biz'))||octx.list[0],queues={};
  for(const x of octx.list.filter(x=>x.status==='approved'))queues[x.id]=must(await db.rpc('queue_people',{b:x.id}));
  const ids=Object.values(queues).flat().map(q=>q.id);
  for(const x of octx.list)for(const q of queues[x.id]||[])if(known&&!known.has(q.id)&&q.customer){const text=`${x.name}: ${q.full_name||'A customer'} booked token ${q.number}`;alerts.unshift(text);notify(text)}
  known=new Set(ids);
  let h='';
  if(otab==='note')h=`<h2>Notifications</h2><button data-o="alerts">Turn on alerts</button><p>${alert1?'Alerts: '+alert1:''}</p>`+(alerts.map(a=>`<div class="pcard oc">${esc(a)}</div>`).join('')||'<p>No new bookings since you opened the app.</p>');
  else if(otab==='acc'){
   const me=must(await db.from('profiles').select().eq('id',uid).single()),name=me.name||email.split('@')[0],pic=(await db.auth.getSession()).data.session?.user.user_metadata?.avatar;
   const row=(o,icon,text,cls='')=>`<button class="dr ${cls}" data-o="${o}">${ico(icon)}<span>${text}</span>${ico('chevron-right')}</button>`,back=t=>`<button class="dr" data-o="asub" data-v="">‹ Back</button><h2>${t}</h2>`;
   if(asub==='edit')h=back('Edit profile')+`<input id="an" maxlength="60" value="${esc(name)}" aria-label="Your name"><input value="${esc(email)}" disabled aria-label="Email"><button class="save" data-o="savename">Save</button>`;
   else if(asub==='pw')h=back('Privacy & Security')+`<input id="ap" type="password" placeholder="New password (8+)"><button class="save" data-o="savepw">Change password</button><p>You see a customer's name, photo, date of birth and gender only while their token is active.</p>`;
   else if(asub==='help')h=back('Help Center')+'<div class="grp oc"><p><b>Queue:</b> tap Next call to serve the next token.</p><p><b>New business:</b> it opens after admin approval.</p></div>';
   else h=`<h2 style="text-align:center">Profile</h2>${photoBox('op',pic,name[0].toUpperCase())}<div class="grp me"><div><b>${esc(name)}</b><br><small>${esc(email)}</small></div></div><small>General</small>
    <div class="grp">${row('alerts','bell','Notification: '+(window.Notification?.permission==='granted'?'On':'Off'))}${row('asub" data-v="edit','user','Edit profile')}${row('biz','store','Manage businesses')}${row('addbiz','building','Add new business')}${row('asub" data-v="pw','shield','Privacy & Security')}</div>
    <small>Support</small><div class="grp">${row('asub" data-v="help','headphones','Help Center')}</div><div class="grp">${row('dark','moon',isDark()?'Dark mode: On':'Dark mode: Off')}${row('out','power','Logout')}${row('invite','share-2','Invite your friends')}</div>`;
  }else{
   const q=queues[cur.id]||[];
   if(cur.status!=='approved')h=switcher(cur)+`<p>This business is ${esc(cur.status)}. The queue opens after admin approval.</p>`;
   else{
    const all=must(await db.from('tokens').select().eq('business_id',cur.id).eq('day',today()).order('number'));
    const now=all.find(t=>t.status==='serving'),wait=all.filter(t=>t.status==='waiting'),by=x=>all.filter(t=>t.status===x);
    serving=now?now.id:null;if(now&&!localStorage.getItem('qs-'+now.id))localStorage.setItem('qs-'+now.id,Date.now());
    for(const t of all){const was=seenStatus.get(t.id);if(was&&was!==t.status)logs.unshift({b:cur.id,text:`${label[t.status]||t.status}: token ${t.number}`,at:clock()});seenStatus.set(t.id,t.status)}
    const who=t=>{const p=q.find(x=>x.id===t.id);return p?(p.customer?p.full_name||'Customer':'Walk-in'):'–'};
    const person=t=>{const p=q.find(x=>x.id===t.id);if(!p)return'';
     return `<div class="tk">${p.photo?`<img src="${esc(p.photo)}" alt="">`:`<span>${t.number}</span>`}<div><b>${t.number}. ${esc(who(t))}</b><small>${esc([p.gender,p.dob?`Born ${p.dob} (${age(p.dob)} years)`:''].filter(Boolean).join(' · '))}</small></div></div>`};
    const act=(l,x,c)=>`<button class="ab ${c}" data-o="set" data-v="${now?.id}" data-s="${x}"${now?'':' disabled'}>${l}</button>`;
    const tabs=[['next','Next call'],['served','Served'],['hold','Hold token'],['noshow','No-show']];
    const rows={next:wait,served:by('done'),hold:by('held'),noshow:by('skipped')}[qtab];
    const table=rows.length?`<table><tr><th>Token</th><th>Customer</th><th>Status</th>${qtab==='hold'?'<th>Action</th>':''}</tr>${rows.map(t=>`<tr><td><b>${t.number}</b></td><td>${esc(who(t))}</td><td><span class="pill">${label[t.status]||t.status}</span></td>${qtab==='hold'?`<td><button data-o="set" data-v="${t.id}" data-s="waiting">Resume</button></td>`:''}</tr>`).join('')}</table>`:'<p>No tokens here.</p>';
    const est=new Date(Date.now()+600000).toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
    h=switcher(cur)+`<div class="desk"><div>
     <div class="now"><span class="run">● ${now?'Running':'Waiting to call'}</span><div class="num">${now?now.number:'–'}</div>
      <div class="times"><div>Serving time<b id="stime">00:00:00</b></div><div>Next estimated time<b>${est}</b></div></div>
      <div class="cnt"><div><b>${all.length}</b>Total tokens</div><div><b style="color:#86efac">${by('done').length}</b>Total served</div><div><b style="color:#fcd34d">${wait.length}</b>Total waiting</div></div></div>
     <div class="panel">${now?person(now):''}<div class="acts2">${act('▷ Complete','done','a1')}${act('‖ Hold','held','a2')}${act('✕ No show','skipped','a3')}<button class="ab a4" data-o="next" data-v="${cur.id}">Next call</button></div>
      <button data-o="walk" data-v="${cur.id}">+ Walk-in token</button>
      <h3>Activity log</h3><div class="log">${logs.filter(l=>l.b===cur.id).slice(0,20).map(l=>`<p><b>${l.text}</b><small>${l.at}</small></p>`).join('')||'<p>Actions appear here while the app is open.</p>'}</div></div></div>
     <div><div class="qt">${tabs.map(x=>`<button data-o="qtab" data-v="${x[0]}" class="${x[0]===qtab?'on':''}">${x[1]}</button>`).join('')}</div>
      <div class="panel"><h3>${tabs.find(x=>x[0]===qtab)[1]}</h3>${table}${qtab==='next'?rows.map(person).join(''):''}</div></div></div>`;
   }
  }
  d.className=otab==='acc'?'dark':'';
  if(h!==lasth){lasth=h;d.innerHTML=h;window.lucide?.createIcons()}
 }catch(e){d.textContent=e.message}finally{drawing=false}
}
setInterval(()=>{if(document.getElementById('dash'))dash()},6000);
document.head.insertAdjacentHTML('beforeend',`<style>main.owner-biz>#app{display:none}body:has(main.owner-biz)>header{display:none}main.owner-biz{padding-bottom:100px}
#onav button{flex:1;display:flex;flex-direction:column;align-items:center;background:none;color:#6b6685;border:0;margin:0;font-size:12px}#onav button[aria-current=true]{color:#1d3fae}
#sw{width:100%;font-size:20px;border-radius:14px;padding:10px;margin:6px 0}.stats{display:flex;gap:8px;text-align:center}.stats div{flex:1;background:#ffffff26;border-radius:14px;padding:8px}.stats b{display:block;font-size:30px}
#dash .big{display:block;width:100%;min-height:64px;font-size:22px}.oc{padding:14px}.person{display:flex;gap:12px;align-items:center}.person img,.person span{width:60px;height:60px;border-radius:50%;object-fit:cover;background:#dbe2ff;display:grid;place-items:center;font-weight:800;font-size:24px}.person div{flex:1}.person small{display:block}.person strong{font-size:40px;color:#1d3fae}
#dash .outbtn{width:100%;background:#fff;color:#b4232f;border:1.5px solid #b4232f}</style>`);
document.head.insertAdjacentHTML('beforeend',`<style>main.owner-biz{max-width:1200px!important}
.desk{display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}@media(min-width:900px){.desk{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}
.desk .now{text-align:center}.times{display:flex;justify-content:center;gap:24px;margin:8px 0}.times b{display:block;font-size:20px}
.panel{background:#fff;border:1px solid #e4e1f5;border-radius:12px;padding:12px;margin:10px 0}.panel h3{margin:6px 0}
.log{max-height:180px;overflow:auto;font-size:14px}.log p{display:flex;justify-content:space-between;gap:8px;margin:4px 0}
.panel table{width:100%;border-collapse:collapse;font-size:14px}.panel th,.panel td{border-bottom:1px solid #eeeafa;padding:8px 4px;text-align:left;overflow-wrap:anywhere}
.pill{background:#dcfce7;color:#166534;border-radius:20px;padding:2px 8px;white-space:nowrap}
html.qdark .panel{background:#fff}
.premium{display:flex;justify-content:space-between;align-items:center;gap:8px;background:#fff7e6;color:#5b3a00;border:1.5px solid #f59e0b;border-radius:16px;padding:12px;margin:12px 0}
.plan .tag{float:right;font-size:12px}.plan .n small{font-size:14px;font-weight:400}</style>`);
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
let sub='',filter='Active';
if(localStorage.getItem('big'))document.body.style.zoom='1.15';
const must=r=>{if(r.error)throw r.error;return r.data};
const item=(act,v,icon,title,text,cls='prow')=>b(act,v,ico(icon)+`<span>${title}${text?`<small>${text}</small>`:''}</span>`+ico('chevron-right'),cls);
async function profilePage(){
 const me=must(await db.from('customer_details').select().eq('id',uid).maybeSingle())||{};
 myPhoto=me.photo||'';
 const name=esc(me.full_name||email.split('@')[0]),head=t=>b('sub','','‹ Back','ic')+`<h2>${t}</h2>`;
 if(sub==='info')return head('Personal Information')+`<input id="pn" maxlength="60" placeholder="Full name" value="${esc(me.full_name||'')}">
  <input id="pm" type="tel" maxlength="20" placeholder="Mobile, e.g. +91 9876543210" value="${esc(me.mobile||'')}"><input value="${esc(email)}" disabled aria-label="Email">
  <label>Date of birth<input id="pd" type="date" value="${esc(me.dob||'')}"></label><label>Gender<select id="pg" style="width:100%"><option value="">Choose</option>${['Male','Female','Other'].map(g=>`<option${me.gender===g?' selected':''}>${g}</option>`).join('')}</select></label><label>Profile photo<input id="pp" type="file" accept="image/*"></label>${b('saveme','','Save')}`;
 if(sub==='book'){const all=must(await db.from('tokens').select('*,businesses(name)').eq('customer_id',uid).order('day',{ascending:false}).limit(100));
  const live=t=>['waiting','serving','held'].includes(t.status)&&t.day===today();
  const rows=all.filter(t=>filter==='Active'?live(t):filter==='Completed'?t.status==='done':filter==='Cancelled'?t.status==='cancelled':true);
  return head('My Bookings & Tokens')+`<div class="chips">${['Active','Completed','Cancelled','History'].map(f=>b('filter',f,f,f===filter?'chip on':'chip')).join('')}</div>`+
  (rows.map(t=>`<div class="row"><b>${esc(t.businesses?.name||'')}</b><span class="n">${t.number}</span>${t.status}, ${t.day}<br>${live(t)?b('cancel',t.id,'Cancel token'):''}</div>`).join('')||'<p>Nothing here yet.</p>')}
 if(sub==='fav'){const ids=must(await db.from('favourites').select()).map(f=>f.business_id),list=(await approved()).filter(x=>ids.includes(x.id));
  return head('Favourite Businesses')+(list.map(card).join('')||'<p>Tap ♡ on a business to save it here.</p>')}
 if(sub==='plan'){const plans=[['Free','₹0','Your plan',['Token booking','Turn alerts while the app is open']],
   ['QUBEE Plus','₹10','Budget friendly',['Everything in Free','Ad-free experience','Advanced queue tracking','Queue history','Priority customer support']],
   ['QUBEE Premium','₹20','Popular',['Everything in Plus','Multiple saved businesses','Advanced notifications','Personalised recommendations','Detailed queue history']],
   ['QUBEE Pro','₹30','Best experience',['Everything in Premium','Exclusive customer rewards','Special festival offers','Enhanced customer support','Exclusive membership benefits']]];
  return head('Premium plans')+plans.map((p,i)=>`<div class="row plan"><span class="tag">${p[2]}</span><b>${p[0]}</b><span class="n">${p[1]}<small> / month</small></span><ul>${p[3].map(f=>`<li>${f}</li>`).join('')}</ul>${i?'<button disabled>Coming soon</button>':''}</div>`).join('')+'<p>No payment is taken now.</p>'}
 if(sub==='note')return head('Notifications')+`<p>Status: ${window.Notification?.permission||'not supported'}. Alerts work while the app is open.</p>${b('alerts','','Turn on alerts')}`;
 if(sub==='help')return head('Help & Support')+[['How do I book?','Open a business and tap Book token.'],['How do I cancel?','Open My Bookings & Tokens, then Cancel token.'],['Is the wait time exact?','No. It is an estimate of 10 minutes per person ahead.']].map(q=>`<div class="row"><b>${q[0]}</b><br>${q[1]}</div>`).join('');
 if(sub==='safe')return head('Privacy & Security')+`<p>Your name, mobile and date of birth are visible only to your account and the app administrator of the database. When you book a token, that business sees your name, photo, date of birth and gender while the token is active. A profile photo is reachable by anyone who has its link.</p><input id="pw" type="password" placeholder="New password (8+ characters)">${b('savepw','','Change password')}`;
 if(sub==='set')return head('App Settings')+b('big','',localStorage.getItem('big')?'Use normal text size':'Use larger text');
 return `<div class="hero phead">${photoBox('cp',me.photo,(me.full_name||email)[0].toUpperCase())}<h2>${name}</h2><small>${esc(email)}</small></div>
 <div class="pcard">${item('sub','info','user-round-pen','Personal Information','Name, mobile number, email, profile photo and date of birth.')}
 ${item('sub','book','ticket','My Bookings & Tokens','Active tokens, booking history, cancelled and completed bookings.')}${item('sub','fav','heart','Favourite Businesses')}
 ${item('sub','plan','crown','My Subscription','Free, ₹10, ₹20 and ₹30 customer plans.')}${item('sub','note','bell','Notifications')}${item('sub','help','headphones','Help & Support')}
 ${item('sub','safe','shield-check','Privacy & Security')}${item('sub','set','settings','App Settings')}${item('dark','','moon',isDark()?'Dark mode: On':'Dark mode: Off')}${item('logout','','log-out','Logout','','prow out')}${item('invite','','share-2','Invite your friends')}</div>`;
}
async function profileAct(act,v){
 const $=i=>document.getElementById(i);
 if(act==='sub')sub=v;
 if(act==='filter')filter=v;
 if(act==='big'){localStorage.getItem('big')?localStorage.removeItem('big'):localStorage.setItem('big','1');document.body.style.zoom=localStorage.getItem('big')?'1.15':''}
 if(act==='fav'){const r=await db.from('favourites').insert({business_id:v});if(r.error?.code==='23505'){must(await db.from('favourites').delete().eq('business_id',v));note='Removed from favourites.'}else{must(r);note='Saved to favourites.'}}
 if(act==='savepw'){const p=$('pw').value;if(p.length<8)throw Error('Use 8 or more characters.');must(await db.auth.updateUser({password:p}));note='Password changed.'}
 if(act==='saveme'){const row={id:uid,full_name:$('pn').value.trim()||null,mobile:$('pm').value.trim()||null,dob:$('pd').value||null,gender:$('pg').value||null},f=$('pp').files[0];
  if(f)row.photo=await upload(f);must(await db.from('customer_details').upsert(row));note='Saved.';sub=''}
}
function openNow(h){if(!h)return'';const[a,z]=h.split(' - '),n=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit'});
 const open=a<=z?n>=a&&n<z:n>=a||n<z;return `<b style="color:${open?'#0f7a45':'#b4232f'}">${open?'Open now':'Closed'}</b><br>${esc(h)}`}
async function view(id){
 const r=await db.from('businesses').select().eq('id',id).single();if(r.error){note=r.error.message;return render()}
 const x=r.data,rv=await db.from('reviews').select().eq('business_id',id).order('created_at',{ascending:false}).limit(100);
 const fv=await db.from('favourites').select().eq('business_id',id);let loved=!!fv.data?.length;
 const list=rv.data||[],avg=list.length?(list.reduce((s,y)=>s+y.rating,0)/list.length).toFixed(1):null,mine=list.find(y=>y.customer_id===uid);
 let stars=mine?.rating||0;const pics=x.photos||[],map=`https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}`;
 const act=(k,icon,text,cls='')=>`<button data-k="${k}" class="${cls}">${ico(icon)}<span>${text}</span></button>`;
 document.getElementById('ov')?.remove();
 const o=document.createElement('div');o.id='ov';
 o.innerHTML=`<div class="vw"><div class="vh">${act('close','arrow-left','')}<b>${esc(x.category)} details</b>${act('share','share-2','')}</div>
 ${pics.length?`<div class="slides">${pics.map(u=>`<img src="${esc(u)}" alt="Business photo">`).join('')}</div><div class="dots">${pics.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}
 <div class="vc"><div class="top2">${x.logo?`<img class="lg" src="${esc(x.logo)}" alt="">`:`<span class="lg">${esc(x.name[0])}</span>`}<div><h2>${own(x)}${esc(x.name)}</h2>${avg?`★ ${avg} (${list.length} review${list.length>1?'s':''})`:'No ratings yet'}<br><small class="tag">${esc(x.category)}</small></div>
 <button data-k="love" class="heart" aria-label="Favourite">${loved?'♥':'♡'}</button></div><div class="facts"><div>${ico('shield-check')}<br>Approved</div><div>${openNow(x.hours)||'Hours not added'}</div><div>${ico('map-pin')}<br>${esc(x.address||'See map')}</div></div></div>
 <div class="two">${x.phone?`<a class="go" href="tel:${esc(x.phone.replace(/ /g,''))}">${ico('phone')} Call ${esc(x.phone)}</a>`:''}${x.lat!=null?`<a href="${map}" target="_blank" rel="noopener">${ico('navigation')} Directions</a>`:''}</div>
 ${x.lat!=null?'<div class="mp"></div>':''}${x.offer?`<div class="vc"><b>Offer</b><br>${esc(x.offer)}</div>`:''}
 <div class="vc acts">${act('book','calendar-plus','Book token')}${act('reviews','file-text','Reviews')}${act('share','share-2','Share')}${act('rate','star','Rate')}</div>
 <p role="status"></p><h2 id="rate">Your rating</h2>${[1,2,3,4,5].map(n=>`<button class="star" data-s="${n}" aria-label="${n} stars">☆</button>`).join('')}
 <textarea maxlength="300" rows="3" placeholder="Write a comment">${esc(mine?.comment||'')}</textarea><button data-k="send">Post review</button>
 <h2 id="revs">Comments</h2>${list.map(y=>`<div class="row">${'★'.repeat(y.rating)}<br>${esc(y.comment||'')}</div>`).join('')||'<p>No comments yet.</p>'}</div>`;
 document.body.append(o);window.lucide?.createIcons();
 const paint=()=>o.querySelectorAll('[data-s]').forEach(s=>s.textContent=+s.dataset.s<=stars?'★':'☆');paint();
 const sl=o.querySelector('.slides');if(sl)sl.onscroll=()=>{const n=Math.round(sl.scrollLeft/sl.clientWidth);o.querySelectorAll('.dots i').forEach((d,i)=>d.classList.toggle('on',i===n))};
 if(x.lat!=null&&window.L){const at=[x.lat,x.lng];L.circleMarker(at,{radius:11,color:'#e11d74',fillOpacity:.9}).addTo(pin(o.querySelector('.mp'),at,17))}
 o.onclick=async e=>{
  const t=e.target.closest('button');if(!t)return;const k=t.dataset.k,say=m=>o.querySelector('[role=status]').textContent=m;
  if(t.dataset.s){stars=+t.dataset.s;paint()}
  if(k==='close')o.remove();
  if(k==='rate'||k==='reviews')o.querySelector(k==='rate'?'#rate':'#revs').scrollIntoView({behavior:'smooth'});
  if(k==='share'){const text=`${x.name}${x.lat!=null?' '+map:''}`;try{if(navigator.share)await navigator.share({title:x.name,text});else{await navigator.clipboard.writeText(text);say('Copied.')}}catch{}}
  if(k==='love'){const q=loved?await db.from('favourites').delete().eq('business_id',id):await db.from('favourites').insert({business_id:id});if(q.error)return say(q.error.message);loved=!loved;t.textContent=loved?'♥':'♡'}
  if(k==='book'){askAlerts();const q=await db.rpc('book',{b:id});if(q.error){say(q.error.message);return}o.remove();tab='active';render()}
  if(k==='send'){if(!stars)return say('Tap a star first.');const q=await db.from('reviews').upsert({business_id:id,customer_id:uid,rating:stars,comment:o.querySelector('textarea').value.trim()});if(q.error)return say(q.error.message);view(id)}
 };
}
document.head.insertAdjacentHTML('beforeend',`<style>#ov{padding:0 12px 30px}.vh{display:flex;align-items:center;gap:10px;background:#3b0f8f;color:#fff;margin:0 -12px 12px;padding:10px 12px}.vh b{flex:1;font-size:20px}.vh button{background:none;color:#fff;border:0}
.slides{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;border-radius:18px}.slides img{width:100%;flex:none;height:220px;object-fit:cover;scroll-snap-align:start}
.dots{text-align:center;margin:6px}.dots i{display:inline-block;width:9px;height:9px;border-radius:50%;background:#d5cdf0;margin:0 4px}.dots i.on{background:#5b21b6}
.vc{background:#fff;border-radius:20px;padding:14px;margin:10px 0;box-shadow:0 4px 14px #3b0f8f1a}.top2{display:flex;gap:12px;align-items:flex-start}.top2 div{flex:1}.top2 h2{margin:0}
.lg{width:78px;height:78px;border-radius:50%;object-fit:cover;background:#5b21b6;color:#fff;display:grid;place-items:center;font-size:34px;border:5px solid #e4dcfb}
.tag{background:#ece8fb;border-radius:20px;padding:2px 12px}#ov .heart{background:none;color:#5b21b6;border:0;font-size:32px;padding:0}
.facts{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:14px;border-top:1px solid #eee9fa;margin-top:12px;padding-top:10px}.facts svg{color:#5b21b6}
.two{display:flex;gap:8px}.two a{flex:1;text-align:center;padding:14px;border-radius:30px;background:#fff;color:#1c1440;text-decoration:none;font-weight:700;box-shadow:0 4px 14px #3b0f8f1a}.two a.go{flex:1.6;background:#4c1d95;color:#fff}
.acts{display:grid;grid-template-columns:repeat(4,1fr);padding:6px}#ov .acts button{display:flex;flex-direction:column;align-items:center;background:none;color:#4c1d95;border:0;padding:8px 0;font-size:13px}</style>`);

setInterval(()=>{if(home.isConnected&&tab==='active')render()},10000);
})();
