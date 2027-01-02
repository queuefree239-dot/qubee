(()=>{
const db=supabase.createClient(URL_,KEY);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.head.insertAdjacentHTML('beforeend',`<style>.qp{background:#fff;border:2px solid #c9c3e6;border-radius:16px;padding:14px;margin:10px 0;color:#1c1440}
.qp b.price{display:block;font-size:30px}.qp.pro{border-color:#8b5cf6}.qp small{color:#92400e}
#qfeat{padding:0 16px}#qfeat .qp{border-color:#f59e0b}</style>`);
const PLANS=[
 ['Growth','₹999','',[['Token and queue management',1],['Customer booking history',1],['Business performance analytics',1],['Customer ratings and feedback',1],['Offers and discounts',1],['Priority support'],['Staff accounts'],['QR code to join the queue',1],['Shown at the top for customers',1]]],
 ['Premium','₹2,999','pro',[['Everything in Growth'],['Multiple business branches'],['Advanced analytics'],['Appointment scheduling'],['Customer retention insights'],['Custom branding and page'],['Advanced staff permissions'],['Export reports'],['Automatic reminders'],['Dedicated support'],['Promotional campaigns']]]];
const cards=()=>'<h2>Business plans</h2>'+PLANS.map(([n,p,c,f])=>`<div class="qp ${c}"><b>${n}</b><b class="price">${p}<small> / month</small></b><ul>${f.map(([t,ready])=>`<li>${t}${ready||t.startsWith('Everything')?'':' <small>(Coming soon)</small>'}</li>`).join('')}</ul></div>`).join('')+'<p>To upgrade, message Customer care.</p>';

let featured=[],loaded=0;
async function load(){
 if(Date.now()-loaded<30000)return;loaded=Date.now();
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const p=await db.from('qubee_plans').select().in('plan',['growth','premium']).order('plan',{ascending:false}).gte('until',today);
 if(p.error||!p.data.length){featured=[];return}
 const r=await db.from('businesses').select().eq('status','approved').in('id',p.data.map(x=>x.business_id));
 const ids=p.data.map(x=>x.business_id);featured=(r.data||[]).sort((a,b)=>ids.indexOf(String(a.id))-ids.indexOf(String(b.id)));
}

const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
let tab='biz',pick=null;
const ymd=ago=>new Date(Date.now()-ago*864e5).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
async function mine(){
 const {data:{session}}=await db.auth.getSession();if(!session)return{list:[],plans:[]};
 const o=await db.from('businesses').select().eq('owner',session.user.id).order('name');
 if(o.error)throw o.error;
 const p=await db.from('qubee_plans').select().in('business_id',o.data.map(x=>String(x.id))).gte('until',today());
 if(p.error)throw p.error;
 return{list:o.data,plans:p.data};
}
async function chart(el){
 const {list,plans}=await mine(),paid=list.filter(x=>plans.some(p=>p.business_id===String(x.id)));
 if(!paid.length){el.innerHTML='<div class="qp">🔒 The chart unlocks with the ₹999 or ₹2,999 plan.</div>';return}
 const x=paid.find(y=>String(y.id)===(pick||localStorage.getItem('biz')))||paid[0];
 let rows=[];
 for(let from=0;;from+=1000){
  const t=await db.from('tokens').select().eq('business_id',x.id).gte('day',ymd(29)).order('day',{ascending:false}).order('number').range(from,from+999);
  if(t.error)throw t.error;rows=rows.concat(t.data);if(t.data.length<1000)break}
 const days=[6,5,4,3,2,1,0].map(ymd),count=(d,done)=>rows.filter(r=>r.day===d&&(!done||r.status==='done')).length;
 const max=Math.max(1,...days.map(d=>count(d)));
 const bar=(v,c,px)=>`<div style="text-align:center;font-size:12px">${v}<div style="width:14px;height:${v*px}px;background:${c}"></div></div>`;
 const now=rows.filter(r=>r.day>=ymd(6)).length,before=rows.filter(r=>r.day>=ymd(13)&&r.day<ymd(6)).length;
 const growth=before?`${now>=before?'▲':'▼'} ${Math.abs(Math.round((now-before)*100/before))}% compared with the 7 days before`:'No earlier week to compare yet';
 const done=rows.filter(r=>r.status==='done'),people=new Set(done.map(r=>r.customer_id).filter(Boolean)).size;
 el.innerHTML=`<select>${paid.map(y=>`<option value="${esc(y.id)}" ${y===x?'selected':''}>${esc(y.name)}</option>`).join('')}</select>
 <div class="qp"><b>Last 7 days</b><br><span style="color:#6d28d9">■</span> Tokens booked <span style="color:#059669">■</span> Completed
 <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:8px">${days.map(d=>`<div><div style="display:flex;align-items:flex-end;gap:2px">${bar(count(d),'#6d28d9',120/max)}${bar(count(d,1),'#059669',120/max)}</div><div style="font-size:11px;text-align:center">${d.slice(8)}/${d.slice(5,7)}</div></div>`).join('')}</div><p>${growth}</p></div>
 <div class="qp"><b>Last 30 days</b><br>Tokens booked: ${rows.length}<br>Tokens completed: ${done.length}<br>Customers served: ${people}<br>Cancelled: ${rows.filter(r=>r.status==='cancelled').length}</div>
 <div class="qp"><details><summary><b>Booking history</b></summary>${rows.map(r=>`<p>${esc(r.day)}, token ${esc(r.number)}, ${esc(r.status)}</p>`).join('')||'<p>No bookings yet.</p>'}</details></div>
 <div class="qp"><b>QR code poster</b><input id="ptitle" maxlength="30" placeholder="Title"><input id="pline" maxlength="40" placeholder="Your message"><label>Style <select id="pst"><option value="square">Squares</option><option value="dot">Dots</option><option value="round">Rounded</option></select></label><label><input id="pgr" type="checkbox" style="width:auto"> Two-colour blend</label><label>Colour <input id="pcol" type="color" value="#4c1d95"></label><canvas id="poster" width="600" height="800" style="width:100%;max-width:300px;display:block;margin:8px 0"></canvas><button id="pdown">⬇ Download</button> <button id="pshare">📤 Share</button><p id="pmsg" role="status"></p></div><div class="qr" hidden></div>`;
 el.querySelector('select').onchange=e=>{pick=e.target.value;open_(el.parentElement)};
 const link=location.origin+location.pathname+'?join='+encodeURIComponent(x.id),qr=el.querySelector('.qr');
 const $=i=>el.querySelector(i),c=$('#poster'),title=$('#ptitle'),line=$('#pline');
 title.value=x.name.slice(0,30);line.value='Scan to join the queue';
 let m=null;const paint=()=>{const g=c.getContext('2d'),code=qr.querySelector('canvas');if(!code||!m)return;
  g.fillStyle=$('#pcol').value;g.fillRect(0,0,600,800);g.fillStyle='#fff';g.fillRect(60,170,480,480);const n=m.getModuleCount(),z=420/n,y=$('#pst').value;
  if($('#pgr').checked){const gr=g.createLinearGradient(90,200,510,620);gr.addColorStop(0,$('#pcol').value);gr.addColorStop(1,'#1d4ed8');g.fillStyle=gr}else g.fillStyle=$('#pcol').value;
  for(let r=0;r<n;r++)for(let k=0;k<n;k++){if(!m.isDark(r,k))continue;
   const eye=(r<7&&(k<7||k>=n-7))||(r>=n-7&&k<7),X=90+k*z,Y=200+r*z;
   if(eye||y==='square'||!g.roundRect)g.fillRect(X,Y,z+.5,z+.5);
   else{g.beginPath();if(y==='dot')g.arc(X+z/2,Y+z/2,z*.46,0,7);else g.roundRect(X,Y,z,z,z*.35);g.fill()}}
  g.fillStyle='#fff';
  g.textAlign='center';g.font='bold 44px system-ui';g.fillText(title.value,300,105,560);g.font='30px system-ui';g.fillText(line.value,300,710,560);g.font='bold 24px system-ui';g.fillText('QUBEE',300,765)};
 for(const i of ['#ptitle','#pline','#pcol','#pst','#pgr'])$(i).oninput=paint;
 const file=()=>new Promise(r=>c.toBlob(b=>r(new File([b],'qubee-qr.png',{type:'image/png'})),'image/png'));
 const save=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
 let ready=null;const prep=()=>file().then(f=>ready=f);
 $('#pdown').onclick=async()=>save(await file());
 $('#pshare').onclick=async()=>{const f=ready;if(f&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:link})}catch{}}else if(f){save(f);$('#pmsg').textContent='Sharing is not supported here, so the poster was downloaded.'}};
 for(const i of ['#ptitle','#pline','#pcol','#pst','#pgr'])$(i).addEventListener('change',prep);
 const make=()=>{m=new QRCode(qr,{text:link,width:420,height:420,correctLevel:QRCode.CorrectLevel.H})._oQRCode;paint();prep()};
 if(window.QRCode)make();else{const j=document.createElement('script');j.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';j.onload=make;document.head.append(j)}
}
const CC='IN91 AF93 AL355 DZ213 AD376 AO244 AG1268 AR54 AM374 AU61 AT43 AZ994 BS1242 BH973 BD880 BB1246 BY375 BE32 BZ501 BJ229 BT975 BO591 BA387 BW267 BR55 BN673 BG359 BF226 BI257 CV238 KH855 CM237 CA1 CF236 TD235 CL56 CN86 CO57 KM269 CG242 CD243 CR506 CI225 HR385 CU53 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 ER291 EE372 SZ268 ET251 FJ679 FI358 FR33 GA241 GM220 GE995 DE49 GH233 GR30 GD1473 GT502 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 ID62 IR98 IQ964 IE353 IL972 IT39 JM1876 JP81 JO962 KZ7 KE254 KI686 KW965 KG996 LA856 LV371 LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MR222 MU230 MX52 FM691 MD373 MC377 MN976 ME382 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NZ64 NI505 NE227 NG234 KP850 MK389 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 PE51 PH63 PL48 PT351 QA974 RO40 RU7 RW250 KN1869 LC1758 VC1784 WS685 SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 LK94 SD249 SR597 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TO676 TT1868 TN216 TR90 TM993 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 YE967 ZM260 ZW263';
const STATES='Andhra Pradesh,Arunachal Pradesh,Assam,Bihar,Chhattisgarh,Goa,Gujarat,Haryana,Himachal Pradesh,Jharkhand,Karnataka,Kerala,Madhya Pradesh,Maharashtra,Manipur,Meghalaya,Mizoram,Nagaland,Odisha,Punjab,Rajasthan,Sikkim,Tamil Nadu,Telangana,Tripura,Uttar Pradesh,Uttarakhand,West Bengal,Andaman and Nicobar Islands,Chandigarh,Dadra and Nagar Haveli and Daman and Diu,Delhi,Jammu and Kashmir,Ladakh,Lakshadweep,Puducherry'.split(',');
async function me(el){
 const {data:{session}}=await db.auth.getSession();if(!session)return;
 const r=await db.from('owner_details').select().eq('id',session.user.id).maybeSingle();if(r.error)throw r.error;
 const d=r.data||{},v=k=>esc(d[k]||''),w='style="width:100%;box-sizing:border-box"';
 let names;try{names=new Intl.DisplayNames(['en'],{type:'region'})}catch{}
 const codes=CC.split(' ').map(c=>{const iso=c.slice(0,2),n=c.slice(2);return`<option value="${iso}" ${iso===(d.country||'IN')?'selected':''} data-n="${n}">+${n} ${esc(names?.of(iso)||iso)}</option>`}).join('');
 const photo=session.user.user_metadata?.avatar;
 el.innerHTML=`<div class="qp"><h2>Personal details</h2><h3>01. Owner information</h3>
 ${photo?`<img src="${esc(photo)}" alt="" style="width:100px;height:100px;border-radius:50%;object-fit:cover">`:''}
 <label>Profile photo (optional)<input name="ph" type="file" accept="image/*" ${w}></label>
 <label>Full name *<input name="full_name" maxlength="60" value="${v('full_name')}" ${w}></label>
 <label>Mobile number *<select name="country" ${w}>${codes}</select><input name="mobile" type="tel" inputmode="numeric" maxlength="14" value="${v('mobile')}" ${w}></label>
 <label>Email address *<input name="email" type="email" value="${esc(d.email||session.user.email||'')}" ${w}></label>
 <label>Date of birth<input name="dob" type="date" max="${today()}" value="${v('dob')}" ${w}></label>
 <label>Gender (optional)<select name="gender" ${w}>${['','Male','Female','Other'].map(g=>`<option value="${g}" ${g===(d.gender||'')?'selected':''}>${g||'Select'}</option>`).join('')}</select></label>
 <h3>02. Address details</h3>
 <label>Address<input name="address" maxlength="150" value="${v('address')}" ${w}></label>
 <label>City *<input name="city" maxlength="60" value="${v('city')}" ${w}></label>
 <label>State *<input name="state" list="qstates" maxlength="60" value="${v('state')}" ${w}></label><datalist id="qstates">${STATES.map(x=>`<option value="${x}">`).join('')}</datalist>
 <label>PIN / ZIP code<input name="pin" maxlength="12" value="${v('pin')}" ${w}></label>
 <button>Save details</button><p role="status"></p></div>`;
 const f=n=>el.querySelector(`[name=${n}]`),say=t=>el.querySelector('[role=status]').textContent=t,save=el.querySelector('button');
 save.onclick=async e=>{
  e.stopPropagation();
  const row={id:session.user.id};
  for(const k of ['full_name','country','mobile','email','dob','gender','address','city','state','pin'])row[k]=f(k).value.trim();
  row.mobile=row.mobile.replace(/[\s-]/g,'');row.dob=row.dob||null;
  row.dial_code='+'+f('country').selectedOptions[0].dataset.n;
  if(!row.full_name||!row.city||!row.state)return say('Enter your name, city and state.');
  if(!/^\d{4,14}$/.test(row.mobile)||(row.country==='IN'&&row.mobile.length!==10))return say('Enter a correct mobile number.');
  if(!/^\S+@\S+\.\S+$/.test(row.email))return say('Enter a correct email.');
  save.disabled=true;say('Saving…');
  try{
   const s=await db.from('owner_details').upsert(row);if(s.error)throw s.error;
   if(f('ph').files[0])await setAvatar(f('ph').files[0]);
   say('Saved ✅');
  }catch(err){say(err.message)}
  save.disabled=false;
 };
}
async function subs(el){
 const {list,plans}=await mine();
 el.innerHTML='<div class="qp"><b>Your subscription</b>'+(list.map(x=>{const p=plans.find(y=>y.business_id===String(x.id));return`<p>${esc(x.name)}: ${p?`${p.plan==='premium'?'Premium ₹2,999':'Growth ₹999'}, until ${esc(p.until)}`:'No plan'}</p>`}).join(''))+'</div>'+cards();
}
function open_(box){
 box.dataset.qt=tab;
 box.querySelectorAll('#qtabs button').forEach(k=>k.style.opacity=k.dataset.qt===tab?1:.55);
 const el=box.querySelector('#qview');el.innerHTML=tab==='biz'?'':'<p>Loading…</p>';
 if(tab!=='biz')(tab==='chart'?chart:tab==='me'?me:subs)(el).catch(e=>el.textContent=e.message);
}
document.head.insertAdjacentHTML('beforeend','<style>#shop[data-qt=chart]>:not(#qtabs):not(#qview),#shop[data-qt=sub]>:not(#qtabs):not(#qview),#shop[data-qt=me]>:not(#qtabs):not(#qview){display:none}#qview select{width:100%}</style>');
const q=new URLSearchParams(location.search).get('join');
if(q)sessionStorage.setItem('join',q);
let asking=false;
async function join(){
 const id=sessionStorage.getItem('join');
 if(!id||asking||!document.body.classList.contains('customer'))return;
 asking=true;
 const r=await db.from('businesses').select().eq('id',id).eq('status','approved').maybeSingle();
 if(!r.data){sessionStorage.removeItem('join');asking=false;return}
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:300;background:#f7f6ff;padding:20px;color:#1c1440';
 o.innerHTML=`<h2>Join the queue</h2><p>${esc(r.data.name)}</p><button>Book token</button> <button>Close</button><p></p>`;
 document.body.append(o);
 const [yes,no]=o.querySelectorAll('button');
 const done=()=>{sessionStorage.removeItem('join');o.remove();asking=false};
 no.onclick=done;
 yes.onclick=async()=>{yes.disabled=true;const b=await db.rpc('book',{b:id});if(b.error){o.querySelector('p:last-child').textContent=b.error.message;yes.disabled=false}else{done();location.replace(location.pathname)}};
}
const hidden=()=>{try{return localStorage.getItem('qfeat-off')==='1'}catch{return false}};
document.addEventListener('click',e=>{
 if(!e.target.closest('[data-qx],[data-act="book"],[data-a="book"]'))return;
 try{localStorage.setItem('qfeat-off','1')}catch{}
 setTimeout(()=>document.getElementById('qfeat')?.remove());
},true);
function paidOnly(){
 let st=document.getElementById('qcss');if(!st){st=document.createElement('style');st.id='qcss';document.head.append(st)}
 const ids=featured.map(x=>`[data-v="${x.id}"]`).join(',')||'#qnone';
 const css=`#home .offer:not(:has(${ids})){display:none}
#home .hd:has(+.strip>.offer):not(:has(+.strip :is(${ids}))){display:none}
#home:has(#hq:placeholder-shown):has(.chip.on[data-v=""]) #hl .shop:not(:has(${ids})){display:none}`;
 if(st.textContent!==css)st.textContent=css;
}
function lockOffer(shop){
 const i=shop?.querySelector('input[name=o]');if(!i||i.dataset.q)return;
 i.dataset.q=1;i.disabled=true;i.placeholder='🔒 Offers need a paid plan';
 mine().then(({plans})=>{if(plans.length){i.disabled=false;i.placeholder='Offer (optional)'}}).catch(()=>delete i.dataset.q);
}
let booking=null,myName=null;
async function booked(){
 if(booking!==null||hidden())return;booking=false;
 const {data:{session}}=await db.auth.getSession();if(!session){booking=null;return}
 const r=await db.from('tokens').select('id').eq('customer_id',session.user.id).limit(1);
 if(r.data?.length){try{localStorage.setItem('qfeat-off','1')}catch{}document.getElementById('qfeat')?.remove()}
}
function header(){
 const top=document.querySelector('#home .top'),b=top?.querySelector('b small');if(!b)return;
 const h=new Date().getHours(),hi=h<12?'Good morning':h<17?'Good afternoon':'Good evening';
 const text=hi+(myName?', '+myName:'');if(b.textContent!==text)b.textContent=text;
 if(myName===null){myName='';db.auth.getSession().then(async({data:{session}})=>{if(!session){myName=null;return}
  const p=await db.from('profiles').select().eq('id',session.user.id).single();myName=p.data?.name||''})}
 const bell=top.querySelector('[data-act="tab"][data-v="active"]');
 if(bell&&!top.querySelector('#qscan')){
  const k=document.createElement('button');k.id='qscan';k.className='ic';k.textContent='📷';k.setAttribute('aria-label','Scan QR code');k.style.marginLeft='auto';
  bell.style.marginLeft='0';bell.before(k);k.onclick=scan;
 }
}
function lib(){return window.jsQR?Promise.resolve():new Promise((ok,no)=>{const j=document.createElement('script');j.src='https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js';j.onload=ok;j.onerror=no;document.head.append(j)})}
async function notify(text){
 try{if(Notification.permission!=='granted')return;
  const r=await navigator.serviceWorker?.getRegistration();
  if(r)await r.showNotification('QUBEE',{body:text,vibrate:[200,100,200]});else new Notification(text)}catch{}
}
async function scan(){
 window.Notification?.requestPermission?.();
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:400;background:#111;color:#fff;padding:20px;text-align:center;overflow:auto';
 o.innerHTML='<h2>Scan business QR</h2><video playsinline muted style="width:100%;max-width:420px;border-radius:16px"></video><p role="status">Point the camera at the QR code.</p><button>Close</button>';
 document.body.append(o);
 const v=o.querySelector('video'),say=t=>o.querySelector('[role=status]').textContent=t,close=o.querySelector('button');
 let stream,on=true,booked_=false;
 const stop=()=>{on=false;stream?.getTracks().forEach(t=>t.stop())};
 close.onclick=()=>{stop();o.remove();if(booked_)location.reload()};
 try{
  await lib();
  stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});
  if(!on)return stop();
  v.srcObject=stream;await v.play();
 }catch{say('Camera could not open. Allow camera permission and use Chrome.');return}
 const c=document.createElement('canvas'),g=c.getContext('2d',{willReadFrequently:true});
 const tick=async()=>{
  if(!on)return;
  if(v.videoWidth){
   c.width=v.videoWidth;c.height=v.videoHeight;g.drawImage(v,0,0);
   const code=jsQR(g.getImageData(0,0,c.width,c.height).data,c.width,c.height);
   if(code){
    let id=null;try{const u=new URL(code.data);if(u.origin===location.origin&&u.pathname===location.pathname)id=u.searchParams.get('join')}catch{}
    if(id){
     stop();v.remove();say('Booking your token…');
     const r=await db.rpc('book',{b:id});if(r.error){say(r.error.message);return}
     booked_=true;
     o.remove();return;
    }
    say('This is not a QUBEE business QR code.');
   }
  }
  setTimeout(tick,250);
 };
 tick();
}
async function draw(){
 lockOffer(document.getElementById('shop'));
 const shop=document.getElementById('shop');
 if(shop&&!shop.querySelector('#qtabs')){
  if(shop.querySelector('h2')?.textContent==='My businesses'){
   shop.insertAdjacentHTML('afterbegin','<div id="qtabs"><button data-qt="biz">🏪 Businesses</button> <button data-qt="chart">📊 Chart</button> <button data-qt="sub">👑 Subscription</button> <button data-qt="me">👤 My details</button></div>');
   shop.insertAdjacentHTML('beforeend','<div id="qview"></div>');
   shop.querySelector('#qtabs').onclick=e=>{const k=e.target.closest('button');if(k){e.stopPropagation();tab=k.dataset.qt;open_(shop)}};
   open_(shop);
  }else delete shop.dataset.qt;
 }
 join();
 if(!document.body.classList.contains('customer'))return;
 header();
 await booked();
 await load();
 paidOnly();
 const home=document.getElementById('home'),hero=home?.querySelector('.hero');
 if(hero&&featured.length&&!hidden()&&!home.querySelector('#qfeat'))
  hero.insertAdjacentHTML('afterend',`<div id="qfeat"><h2>★ Featured <button data-qx aria-label="Close" style="float:right">✕</button></h2>${featured.map(x=>`<div class="qp">${x.logo||x.photos?.[0]||x.photo?`<img src="${esc(x.logo||x.photos?.[0]||x.photo)}" alt="" style="width:100%;height:140px;object-fit:cover;border-radius:12px">`:''}<b>${esc(x.name)}</b><br>${esc(x.category)}<br><button data-act="view" data-v="${esc(x.id)}">View</button> <button data-act="book" data-v="${esc(x.id)}">Book token</button></div>`).join('')}</div>`);
}
setInterval(draw,1000);
})();
(()=>{
const db=supabase.createClient(URL_,KEY),DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const dow=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'})).getDay();
let hrs={};
const outside=h=>{const m=/^(\d{1,2}):(\d\d) - (\d{1,2}):(\d\d)$/.exec(h||'');if(!m)return false;const d=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'})),t=d.getHours()*60+d.getMinutes(),a=+m[1]*60+ +m[2],z=+m[3]*60+ +m[4];return a===z?false:a<z?t<a||t>=z:t<a&&t>=z};
const shut=(s,id)=>outside(hrs[id??s?.business_id])||(!!s&&(!s.is_open||s.closed_days.includes(dow())));
let map={},at=0,viewed=null,building=false;
document.addEventListener('click',e=>{const t=e.target.closest('[data-act="view"]');if(t)viewed=t.dataset.v},true);
async function load(){
 if(Date.now()-at<15000)return;at=Date.now();
 const r=await db.from('qubee_status').select();if(r.error)return;
 map=Object.fromEntries(r.data.map(x=>[x.business_id,x]));
 const h=await db.from('businesses').select('id,hours');if(h.data)hrs=Object.fromEntries(h.data.map(x=>[String(x.id),x.hours]));
}
async function panel(shop){
 const {data:{session}}=await db.auth.getSession();if(!session)return;
 const r=await db.from('businesses').select().eq('owner',session.user.id).order('name');if(r.error)return;
 if(shop.querySelector('#qsched'))return;
 const box=document.createElement('div');box.id='qsched';
 for(const x of r.data){
  const id=String(x.id),s={is_open:true,closed_days:[],...map[id]};
  const d=document.createElement('div');d.className='qp';
  const draw=()=>{d.innerHTML=`<b></b><p style="color:${shut(s,id)?'#dc2626':'#059669'}">● ${shut(s,id)?'Closed now':'Open now'}</p><button data-o>${s.is_open?'Close business':'Open business'}</button>
   <p><b>Weekly schedule</b> (tick your closed days)</p>${DAYS.map((n,i)=>`<label style="display:inline-block;margin:4px 8px 4px 0"><input type="checkbox" value="${i}" style="width:auto" ${s.closed_days.includes(i)?'checked':''}> ${n}</label>`).join('')}
   <p>Open ${7-s.closed_days.length} days, closed ${s.closed_days.length} days a week.</p><p role="status"></p>`;d.querySelector('b').textContent=x.name};
  const save=async next=>{
   const w=await db.from('qubee_status').upsert({business_id:id,is_open:next.is_open,closed_days:next.closed_days});
   if(!w.error){Object.assign(s,next);map[id]={...s}}
   draw();d.querySelector('[role=status]').textContent=w.error?w.error.message:'Saved';
  };
  d.onclick=e=>{if(e.target.closest('[data-o]')){e.stopPropagation();save({is_open:!s.is_open,closed_days:s.closed_days})}};
  d.onchange=()=>save({is_open:s.is_open,closed_days:[...d.querySelectorAll('input:checked')].map(i=>+i.value)});
  draw();box.append(d);
 }
 shop.querySelector('#qview').before(box);
}
setInterval(async()=>{
 await load();
 const shop=document.getElementById('shop');
 if(shop?.querySelector('#qview')&&!shop.querySelector('#qsched')&&!building){building=true;try{await panel(shop)}finally{building=false}}
 let st=document.getElementById('qshut');if(!st){st=document.createElement('style');st.id='qshut';document.head.append(st)}
 const closedIds=[...new Set([...Object.keys(map),...Object.keys(hrs)])].filter(i=>shut(map[i],i));
 const css=closedIds.map(i=>`[data-act="book"][data-v="${i}"],[data-a="book"][data-id="${i}"]{display:none!important}.shop:has([data-v="${i}"])::before,#qfeat .qp:has([data-v="${i}"])::before{content:"● Closed now";color:#dc2626;font-weight:800;display:block}`).join('');
 if(st.textContent!==css)st.textContent=css;
 const head=document.querySelector('.vc .top2');
 if(head&&viewed){
  const old=head.parentElement.querySelector('.qbadge'),closed=shut(map[viewed],viewed);
  if(closed&&!old)head.insertAdjacentHTML('afterend','<p class="qbadge" style="color:#dc2626;font-weight:800">● Closed now. Booking is not available.</p>');
  if(!closed&&old)old.remove();
 }
 const ov=document.getElementById('ov'),bk=ov?.querySelector('[data-k="book"]');
 if(bk&&viewed){const c=shut(map[viewed],viewed);bk.style.display=c?'none':'';
  if(c&&!ov.querySelector('.qov'))bk.parentElement.insertAdjacentHTML('beforebegin','<p class="qov" style="color:#dc2626;font-weight:800">● Closed now. Booking opens in business hours.</p>');
  if(!c)ov.querySelector('.qov')?.remove()}
 const rv=ov?.querySelector('#revs');
 if(rv&&!ov.querySelector('.qsum')){
  const n=[...ov.querySelectorAll('#revs ~ .row')].map(r=>(r.textContent.match(/^★+/)||[''])[0].length).filter(Boolean);
  if(n.length)rv.insertAdjacentHTML('afterend',`<div class="qsum"><p><b style="font-size:32px">${(n.reduce((a,b)=>a+b,0)/n.length).toFixed(1)} ★</b> ${n.length} review${n.length>1?'s':''}</p>${[5,4,3,2,1].map(k=>{const q=Math.round(n.filter(v=>v===k).length*100/n.length);return`<div style="display:flex;gap:8px;align-items:center">${k}★<div style="flex:1;height:8px;background:#8884;border-radius:4px"><div style="width:${q}%;height:8px;background:#7c3aed;border-radius:4px"></div></div>${q}%</div>`}).join('')}</div>`);
 }
},1000);
})();
(()=>{
const db=supabase.createClient(URL_,KEY),app=document.getElementById('app'),msg=document.getElementById('msg');
const back=location.origin+location.pathname,recovery=location.hash.includes('type=recovery');
document.head.insertAdjacentHTML('beforeend',`<style>body.qlg{background:#f6f3ff;color:#0f0630}body.qlg header{display:none}
#qlogin{max-width:420px;margin:auto;text-align:center;position:relative}#qlogin .logo{display:block;margin:8px auto 0}
#qlogin h1{font-size:52px;margin:0}#qlogin .card{background:#fff;border-radius:28px;padding:20px;box-shadow:0 8px 30px #3b0f8f1f;margin-top:18px}
#qlogin input{width:100%;box-sizing:border-box;border:2px solid #e4ddf7;border-radius:20px;padding:15px;margin:6px 0;background:#fff;color:#0f0630}
#qlogin button{width:100%;border-radius:24px;padding:14px;margin:6px 0;background:linear-gradient(90deg,#8a1cf0,#5a10c4);color:#fff;border:0;font-weight:700}
#qlogin .tabs{display:flex}#qlogin .tabs button,#qlogin .link{background:none;color:#6b5f8a;border-radius:0}
#qlogin .tabs .on{color:#7c14e6;border-bottom:4px solid #7c14e6}#qlogin .alt{background:#fff;color:#0f0630;border:2px solid #c9a6f5}
#qlogin .link{color:#7c14e6}#qlogin .moon{position:absolute;right:0;top:0;width:48px;border-radius:50%}
body.qlg.qdark{background:#120c26;color:#fff}body.qlg.qdark .card{background:#1e1638}body.qlg.qdark input{background:#120c26;color:#fff}</style>`);
const view=()=>`<div id="qlogin"><button class="moon" data-k="moon" aria-label="Dark mode">☾</button>
<svg class="logo" width="110" height="110" viewBox="0 0 100 100" fill="none" stroke="#7c14e6" stroke-linecap="round" aria-hidden="true"><circle cx="46" cy="46" r="32" stroke-width="18"/><path d="M52 55L86 88" stroke-width="16"/></svg>
<h1>Qubee</h1><p>Your Gateway to a Smarter Community</p>
<svg width="100%" height="36" viewBox="0 0 400 36" preserveAspectRatio="none" fill="none" stroke-width="7" aria-hidden="true"><path d="M0 6Q100 22 200 10T400 8" stroke="#ff9933"/><path d="M0 16Q100 32 200 20T400 18" stroke="#ddd"/><path d="M0 26Q100 42 200 30T400 28" stroke="#138808"/></svg>
<div class="card"><div class="tabs"><button data-k="in" class="on">Log in</button><button data-k="up">Sign up</button></div>
<input id="em" type="email" placeholder="✉ Email" aria-label="Email"><input id="pw" type="password" placeholder="🔒 Password (8+ characters)" aria-label="Password"><button class="link" data-k="eye">Show password</button>
<div data-in><button data-a="login">Log in →</button></div>
<div data-up hidden><button data-a="signup" data-id="customer">Sign up as customer</button><button data-a="signup" data-id="owner">Sign up as business</button></div>
<p>or</p><button class="alt" data-k="google">Sign in with Google</button><button class="alt" data-k="apple">Sign in with Apple</button></div>
<button class="link" data-k="forgot">Forgot Password?</button><p>Be a part of Qubee 💜</p></div>`;
async function act(k,box){
 const $=s=>box.querySelector(s);
 if(k==='moon')return document.body.classList.toggle('qdark');
 if(k==='eye'){const p=$('#pw');p.type=p.type==='password'?'text':'password';return}
 if(k==='in'||k==='up'){$('[data-in]').hidden=k==='up';$('[data-up]').hidden=k==='in';box.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));return}
 if(k==='forgot'){const em=$('#em').value.trim();if(!em)return msg.textContent='Type your email first.';
  const r=await db.auth.resetPasswordForEmail(em,{redirectTo:back});return msg.textContent=r.error?r.error.message:'Check your email for the reset link.'}
 const name=k==='google'?'Google':'Apple';
 const s=await fetch(URL_+'/auth/v1/settings',{headers:{apikey:KEY}}).then(r=>r.json()).catch(()=>null);
 if(!s?.external?.[k])return msg.textContent=name+' sign in is not switched on yet.';
 const r=await db.auth.signInWithOAuth({provider:k,options:{redirectTo:back}});if(r.error)msg.textContent=r.error.message;
}
function check(){
 const old=app.querySelector('#em'),on=!!old;
 document.body.classList.toggle('qlg',on);
 if(!on||app.querySelector('#qlogin'))return;
 app.innerHTML=view();app.after(msg);
 const box=app.querySelector('#qlogin');
 box.querySelectorAll('[data-k]').forEach(b=>b.onclick=e=>{e.stopPropagation();act(b.dataset.k,box)});
}
new MutationObserver(check).observe(app,{childList:true});check();
if(recovery){
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:500;background:#f6f3ff;color:#0f0630;padding:20px';
 o.innerHTML='<h2>Set a new password</h2><input type="password" placeholder="New password (8+)" style="width:100%;box-sizing:border-box"><button>Save</button><p></p>';
 document.body.append(o);
 o.querySelector('button').onclick=async()=>{const p=o.querySelector('input').value,n=o.querySelector('p');
  if(p.length<8)return n.textContent='Use 8 or more characters.';
  const r=await db.auth.updateUser({password:p});if(r.error)return n.textContent=r.error.message;o.remove();
 };
}
})();
(()=>{
const db=supabase.createClient(URL_,KEY),esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let open=null,busy=false;
async function alert_(text){try{if(Notification.permission!=='granted')return;const r=await navigator.serviceWorker?.getRegistration();if(r)await r.showNotification('QUBEE',{body:text,vibrate:[300,100,300]});else new Notification(text)}catch{}}
function ticket(y){
 let o=document.getElementById('qticket');
 if(!o){o=document.createElement('div');o.id='qticket';o.style.cssText='position:fixed;inset:0;z-index:450;background:#f6f3ff;color:#0f0630;padding:24px;text-align:center;overflow:auto';document.body.append(o)}
 o.innerHTML=`<div style="font-size:64px">✅</div><h2>Token Booked!</h2><p>${esc(y.name)}</p><p>Your token number</p><div style="font-size:56px;font-weight:800;color:#fff;background:#4c1d95;border-radius:20px;padding:12px">${esc(y.number)}</div><p style="font-size:22px">${y.status==='serving'?'It is your turn now':y.ahead?`${y.ahead} ahead of you, about ${y.ahead*10} minutes`:'You are next'}</p><button>Done</button>`;
 o.querySelector('button').onclick=()=>{open=null;o.remove()};
}
setInterval(async()=>{
 if(busy||!document.body.classList.contains('customer'))return;busy=true;
 try{
  const r=await db.rpc('my_queue');if(r.error)return;
  const seen=get('qseen'),next=get('qnext')||[];
  for(const y of r.data){
   if(seen&&!seen.includes(y.id))open=y.id;
   if(y.status!=='serving'&&y.ahead<=1&&!next.includes(y.id)){next.push(y.id);alert_(`Token ${y.number} at ${y.name}: you are next in line`)}
  }
  put('qseen',[...new Set([...(seen||[]),...r.data.map(y=>y.id)])].slice(-100));put('qnext',next.slice(-100));
  const y=r.data.find(x=>x.id===open);if(y)ticket(y);else if(open){open=null;document.getElementById('qticket')?.remove()}
 }finally{busy=false}
},5000);
})();
