(()=>{
const db=supabase.createClient(URL_,KEY);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
document.head.insertAdjacentHTML('beforeend',`<style>.qp{background:#fff;border:2px solid #c9c3e6;border-radius:16px;padding:14px;margin:10px 0;color:#1c1440}
.qp b.price{display:block;font-size:30px}.qp.pro{border-color:#8b5cf6}.qp small{color:#92400e}
#qfeat{padding:0 16px}#qfeat .qp{border-color:#f59e0b}</style>`);
const PLANS=[
 ['Growth','₹999','',[['Token and queue management',1],['Customer booking history'],['WhatsApp notifications (message charges extra)'],['Business performance analytics'],['Customer ratings and feedback',1],['Offers and discounts',1],['Priority support'],['Staff accounts'],['QR code to join the queue']]],
 ['Premium','₹2,999','pro',[['Everything in Growth'],['Featured listing at the top',1],['Multiple business branches'],['Advanced analytics'],['Appointment scheduling'],['Customer retention insights'],['Custom branding and page'],['Advanced staff permissions'],['Export reports'],['Automatic reminders'],['Dedicated support'],['Promotional campaigns']]]];
const cards=()=>'<h2>Business plans</h2>'+PLANS.map(([n,p,c,f])=>`<div class="qp ${c}"><b>${n}</b><b class="price">${p}<small> / month</small></b><ul>${f.map(([t,ready])=>`<li>${t}${ready||t.startsWith('Everything')?'':' <small>(Coming soon)</small>'}</li>`).join('')}</ul></div>`).join('')+'<p>To upgrade, message Customer care.</p>';

let featured=[],loaded=0;
async function load(){
 if(Date.now()-loaded<30000)return;loaded=Date.now();
 const today=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const p=await db.from('qubee_plans').select().eq('plan','premium').gte('until',today);
 if(p.error||!p.data.length){featured=[];return}
 const r=await db.from('businesses').select().eq('status','approved').in('id',p.data.map(x=>x.business_id));
 featured=r.data||[];
}
async function draw(){
 const shop=document.getElementById('shop');
 if(shop&&!shop.querySelector('#qplans')&&shop.querySelector('h2')?.textContent==='My businesses')
  shop.insertAdjacentHTML('beforeend',`<div id="qplans">${cards()}</div>`);
 if(!document.body.classList.contains('customer'))return;
 await load();
 const home=document.getElementById('home'),hero=home?.querySelector('.hero');
 if(hero&&featured.length&&!home.querySelector('#qfeat'))
  hero.insertAdjacentHTML('afterend',`<div id="qfeat"><h2>★ Featured</h2>${featured.map(x=>`<div class="qp"><b>${esc(x.name)}</b><br>${esc(x.category)}<br><button data-act="view" data-v="${esc(x.id)}">View</button> <button data-act="book" data-v="${esc(x.id)}">Book token</button></div>`).join('')}</div>`);
}
setInterval(draw,1000);
})();
