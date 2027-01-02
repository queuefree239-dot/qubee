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
 <div class="qp"><b>QR code poster</b><input id="ptitle" maxlength="30" placeholder="Title"><input id="pline" maxlength="40" placeholder="Your message"><label>Colour <input id="pcol" type="color" value="#4c1d95"></label><canvas id="poster" width="600" height="800" style="width:100%;max-width:300px;display:block;margin:8px 0"></canvas><button id="pdown">⬇ Download</button> <button id="pshare">📤 Share</button><p id="pmsg" role="status"></p></div><div class="qr" hidden></div>`;
 el.querySelector('select').onchange=e=>{pick=e.target.value;open_(el.parentElement)};
 const link=location.origin+location.pathname+'?join='+encodeURIComponent(x.id),qr=el.querySelector('.qr');
 const $=i=>el.querySelector(i),c=$('#poster'),title=$('#ptitle'),line=$('#pline');
 title.value=x.name.slice(0,30);line.value='Scan to join the queue';
 const paint=()=>{const g=c.getContext('2d'),code=qr.querySelector('canvas');if(!code)return;
  g.fillStyle=$('#pcol').value;g.fillRect(0,0,600,800);g.fillStyle='#fff';g.fillRect(60,170,480,480);g.drawImage(code,90,200,420,420);
  g.textAlign='center';g.font='bold 44px system-ui';g.fillText(title.value,300,105,560);g.font='30px system-ui';g.fillText(line.value,300,710,560);g.font='bold 24px system-ui';g.fillText('QUBEE',300,765)};
 for(const i of ['#ptitle','#pline','#pcol'])$(i).oninput=paint;
 const file=()=>new Promise(r=>c.toBlob(b=>r(new File([b],'qubee-qr.png',{type:'image/png'})),'image/png'));
 const save=f=>{const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click()};
 let ready=null;const prep=()=>file().then(f=>ready=f);
 $('#pdown').onclick=async()=>save(await file());
 $('#pshare').onclick=async()=>{const f=ready;if(f&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f],text:link})}catch{}}else if(f){save(f);$('#pmsg').textContent='Sharing is not supported here, so the poster was downloaded.'}};
 for(const i of ['#ptitle','#pline','#pcol'])$(i).addEventListener('change',prep);
 const make=()=>{new QRCode(qr,{text:link,width:420,height:420,correctLevel:QRCode.CorrectLevel.M});paint();prep()};
 if(window.QRCode)make();else{const j=document.createElement('script');j.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';j.onload=make;document.head.append(j)}
}
async function subs(el){
 const {list,plans}=await mine();
 el.innerHTML='<div class="qp"><b>Your subscription</b>'+(list.map(x=>{const p=plans.find(y=>y.business_id===String(x.id));return`<p>${esc(x.name)}: ${p?`${p.plan==='premium'?'Premium ₹2,999':'Growth ₹999'}, until ${esc(p.until)}`:'No plan'}</p>`}).join(''))+'</div>'+cards();
}
function open_(box){
 box.dataset.qt=tab;
 box.querySelectorAll('#qtabs button').forEach(k=>k.style.opacity=k.dataset.qt===tab?1:.55);
 const el=box.querySelector('#qview');el.innerHTML=tab==='biz'?'':'<p>Loading…</p>';
 if(tab!=='biz')(tab==='chart'?chart:subs)(el).catch(e=>el.textContent=e.message);
}
document.head.insertAdjacentHTML('beforeend','<style>#shop[data-qt=chart]>:not(#qtabs):not(#qview),#shop[data-qt=sub]>:not(#qtabs):not(#qview){display:none}#qview select{width:100%}</style>');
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
     const {data:{session}}=await db.auth.getSession();
     const t=await db.from('tokens').select('number,businesses(name)').eq('customer_id',session.user.id).eq('business_id',id).eq('day',today()).order('number',{ascending:false}).limit(1);
     const y=t.data?.[0],text=y?`Token ${y.number} booked at ${y.businesses?.name||'this business'}`:'Your token is booked';
     say('✅ '+text);notify(text);close.textContent='OK';return;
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
   shop.insertAdjacentHTML('afterbegin','<div id="qtabs"><button data-qt="biz">🏪 Businesses</button> <button data-qt="chart">📊 Chart</button> <button data-qt="sub">👑 Subscription</button></div>');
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
const shut=s=>!!s&&(!s.is_open||s.closed_days.includes(dow()));
let map={},at=0,viewed=null,building=false;
document.addEventListener('click',e=>{const t=e.target.closest('[data-act="view"]');if(t)viewed=t.dataset.v},true);
async function load(){
 if(Date.now()-at<15000)return;at=Date.now();
 const r=await db.from('qubee_status').select();if(r.error)return;
 map=Object.fromEntries(r.data.map(x=>[x.business_id,x]));
}
async function panel(shop){
 const {data:{session}}=await db.auth.getSession();if(!session)return;
 const r=await db.from('businesses').select().eq('owner',session.user.id).order('name');if(r.error)return;
 if(shop.querySelector('#qsched'))return;
 const box=document.createElement('div');box.id='qsched';
 for(const x of r.data){
  const id=String(x.id),s={is_open:true,closed_days:[],...map[id]};
  const d=document.createElement('div');d.className='qp';
  const draw=()=>{d.innerHTML=`<b></b><p style="color:${shut(s)?'#dc2626':'#059669'}">● ${shut(s)?'Closed now':'Open now'}</p><button data-o>${s.is_open?'Close business':'Open business'}</button>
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
 const css=Object.values(map).filter(shut).map(s=>`.shop:has([data-v="${s.business_id}"])::before,#qfeat .qp:has([data-v="${s.business_id}"])::before{content:"● Closed now";color:#dc2626;font-weight:800;display:block}`).join('');
 if(st.textContent!==css)st.textContent=css;
 const head=document.querySelector('.vc .top2');
 if(head&&viewed){
  const old=head.parentElement.querySelector('.qbadge'),closed=shut(map[viewed]);
  if(closed&&!old)head.insertAdjacentHTML('afterend','<p class="qbadge" style="color:#dc2626;font-weight:800">● Closed now. Booking is not available.</p>');
  if(!closed&&old)old.remove();
 }
},1000);
})();
