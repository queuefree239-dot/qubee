(()=>{
const db=supabase.createClient(URL_,KEY), main=document.querySelector('main');
const lib=document.createElement('script');lib.src='https://cdn.jsdelivr.net/npm/lucide@0.460.0/dist/umd/lucide.min.js';document.head.append(lib);lib.onload=()=>render();
document.head.insertAdjacentHTML('beforeend',`<style>
.home-on #app,.home-on main>section:not(#home){display:none}.home-on.map-tab main>section:not(#home){display:block}
#home{padding-bottom:90px}.top{display:flex;align-items:center;gap:8px}.top b{flex:1;font-size:24px;color:var(--a);display:flex;align-items:center;gap:8px}
#home .ic{background:#fff;color:var(--a);border:1px solid #ddd6f3}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
#home .tile{display:flex;flex-direction:column;align-items:center;gap:6px;background:#fff;color:#1c1440;border:1px solid #e4dff5;margin:0;padding:14px 4px}
.tile svg{color:var(--a);width:30px;height:30px}
nav{position:fixed;left:0;right:0;bottom:0;display:flex;background:#fff;border-top:1px solid #ddd6f3;padding-bottom:env(safe-area-inset-bottom);z-index:10}
#home nav button{flex:1;display:flex;flex-direction:column;align-items:center;background:none;color:#6b6685;border:0;margin:0;padding:8px 2px;font-size:12px}
#home nav button[aria-current=true]{color:var(--a)}</style>`);
const home=document.createElement('section');home.id='home';
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ico=n=>`<i data-lucide="${n}"></i>`;
const b=(act,val,html,cls='')=>`<button class="${cls}" data-act="${act}" data-v="${val}">${html}</button>`;
let tab='home',cat='',q='',uid=null,email='',note='',run=0;
const cats=[['Hospital','hospital'],['Clinic','stethoscope'],['Salon','scissors'],['Diagnostics','flask-conical'],['Bank','landmark'],['More','grid-2x2']];
const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
async function list(){
 const r=await db.from('businesses').select().eq('status','approved').order('name');if(r.error)throw r.error;
 const rows=r.data.filter(x=>(!cat||(cat==='More'?['Restaurant','Other'].includes(x.category):x.category===cat))&&(x.name+' '+x.category).toLowerCase().includes(q.toLowerCase()));
 return rows.map(x=>`<div class="row"><b>${esc(x.name)}</b><br>${esc(x.category)}<br>${b('book',x.id,'Book token')}</div>`).join('')||'<p>No businesses found.</p>';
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
  if(tab==='home')body=`<input id="hq" type="search" placeholder="Search businesses" aria-label="Search businesses" value="${esc(q)}">
   <div class="grid">${cats.map(c=>b('cat',c[0],ico(c[1])+(c[0]==='More'?'More services':c[0]),'tile')).join('')}</div>
   ${b('tab','map',ico('map-pin')+' Location: nearby businesses','ic')}<h2>${cat?esc(cat):'Explore'}</h2>${cat?b('cat','','Show all','ic'):''}<div id="hl">${await list()}</div>`;
  if(tab==='map')body='';
  if(tab==='active')body='<h2>Active tokens</h2>'+await tokens(true);
  if(tab==='history')body='<h2>Booking history</h2>'+await tokens(false);
  if(tab==='offers')body='<h2>Offers</h2><p>No offers right now.</p>';
  if(tab==='profile')body=`<h2>Profile</h2><p>${esc(email)}</p>${b('alerts','','Turn on alerts','ic')}${b('logout','','Log out','ic')}`;
 }catch(e){body=`<p>${esc(e.message)}</p>`}
 if(me!==run)return;
 const nav=[['home','house','Home'],['active','ticket','Active'],['history','history','History'],['offers','gift','Offers'],['profile','user-round','Profile']];
 home.innerHTML=`<div class="top"><b>${ico('hexagon')}QUBEE</b>${b('tab','active',ico('bell'),'ic')}</div><p>${esc(note)}</p>${body}<nav>${nav.map(n=>`<button data-act="tab" data-v="${n[0]}" aria-current="${tab===n[0]}">${ico(n[1])}${n[2]}</button>`).join('')}</nav>`;
 home.querySelector('.top button').setAttribute('aria-label','Notifications');
 document.body.classList.toggle('map-tab',tab==='map');window.lucide?.createIcons();
}
home.onclick=async e=>{const el=e.target.closest('button');if(!el)return;const {act,v}=el.dataset;note='';
 if(act==='tab')tab=v;
 if(act==='cat')cat=v;
 if(act==='book'){el.disabled=true;const r=await db.rpc('book',{b:v});if(r.error)note=r.error.message;else tab='active'}
 if(act==='cancel'){const r=await db.rpc('set_status',{t:+v,s:'cancelled'});if(r.error)note=r.error.message}
 if(act==='alerts')note=window.Notification?'Alerts: '+await Notification.requestPermission():'This browser has no alerts.';
 if(act==='logout'){await db.auth.signOut();location.reload();return}
 render();
};
home.oninput=async e=>{if(e.target.id!=='hq')return;q=e.target.value;try{const h=await list();document.getElementById('hl').innerHTML=h}catch{}};
async function check(){
 const s=document.getElementById('bc');if(s&&![...s.options].some(o=>o.value==='Hospital'))s.add(new Option('Hospital'),0);
 const {data:{session}}=await db.auth.getSession(), id=session?.user.id||null;
 if(id===uid)return;
 if(!id){uid=null;home.remove();document.body.classList.remove('home-on','map-tab');return}
 const p=await db.from('profiles').select().eq('id',id).single();if(p.error)return;
 uid=id;email=session.user.email;
 if(p.data.role==='customer'&&!p.data.is_admin){main.prepend(home);document.body.classList.add('home-on');render()}
 else{home.remove();document.body.classList.remove('home-on','map-tab')}
}
setInterval(check,1500);
setInterval(()=>{if(home.isConnected&&tab==='active')render()},10000);
})();
