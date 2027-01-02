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
async function tools(box){
 const {data:{session}}=await db.auth.getSession();if(!session)return;
 const own=await db.from('businesses').select().eq('owner',session.user.id).order('name');
 const x=own.data?.find(y=>String(y.id)===localStorage.getItem('biz'))||own.data?.[0];if(!x)return;
 const p=await db.from('qubee_plans').select().eq('business_id',String(x.id)).gte('until',today());
 if(p.error||!p.data.length){box.innerHTML='<p>🔒 Booking history, analytics and QR code unlock after you subscribe.</p>';return}
 const since=new Date(Date.now()-29*864e5).toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const t=await db.from('tokens').select().eq('business_id',x.id).gte('day',since).order('day',{ascending:false}).order('number').limit(1000);
 if(t.error){box.textContent=t.error.message;return}
 const n=s=>t.data.filter(y=>y.status===s).length;
 box.innerHTML=`<div class="qp"><b>Last 30 days: ${esc(x.name)}</b><br>Total tokens: ${t.data.length}<br>Served: ${n('done')}<br>Cancelled: ${n('cancelled')}<br>Skipped: ${n('skipped')}</div>
 <div class="qp"><details><summary><b>Customer booking history</b></summary>${t.data.map(y=>`<p>${esc(y.day)}, token ${esc(y.number)}, ${esc(y.status)}</p>`).join('')||'<p>No bookings yet.</p>'}</details></div>
 <div class="qp"><b>Scan to join the queue</b><div class="qr"></div></div>`;
 const link=location.origin+location.pathname+'?join='+encodeURIComponent(x.id),qr=box.querySelector('.qr');
 const make=()=>new QRCode(qr,{text:link,width:220,height:220});
 if(window.QRCode)make();else{const j=document.createElement('script');j.src='https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js';j.onload=make;document.head.append(j)}
}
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
async function draw(){
 const shop=document.getElementById('shop');
 if(shop&&!shop.querySelector('#qplans')&&shop.querySelector('h2')?.textContent==='My businesses')
  shop.insertAdjacentHTML('beforeend',`<div id="qtools"></div><div id="qplans">${cards()}</div>`);
 const tb=shop?.querySelector('#qtools');if(tb&&!tb.dataset.on){tb.dataset.on=1;tools(tb)}
 join();
 if(!document.body.classList.contains('customer'))return;
 await load();
 const home=document.getElementById('home'),hero=home?.querySelector('.hero');
 if(hero&&featured.length&&!home.querySelector('#qfeat'))
  hero.insertAdjacentHTML('afterend',`<div id="qfeat"><h2>★ Featured</h2>${featured.map(x=>`<div class="qp"><b>${esc(x.name)}</b><br>${esc(x.category)}<br><button data-act="view" data-v="${esc(x.id)}">View</button> <button data-act="book" data-v="${esc(x.id)}">Book token</button></div>`).join('')}</div>`);
}
setInterval(draw,1000);
})();
