(()=>{
const db=supabase.createClient(URL_,KEY),main=document.querySelector('main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const add=(tag,id,parent=document.body)=>{const e=document.createElement(tag);e.id=id;parent.append(e);return e};
document.head.insertAdjacentHTML('beforeend',`<style>.x-full{position:fixed;inset:0;z-index:200;background:#f7f6ff;overflow:auto;padding:20px}
#care{position:fixed;right:14px;bottom:80px;z-index:50;border-radius:30px}.msg{background:#fff;border-radius:14px;padding:8px 12px;margin:6px 40px 6px 0;overflow-wrap:anywhere}.msg.me{background:#e6defc;margin:6px 0 6px 40px}
.x-full input,#admin input{width:100%;box-sizing:border-box;font:inherit;padding:12px;margin:6px 0}</style>`);
let uid=null,timer=null,who='Customer',users=[],mails=[];
async function chat(user,asAdmin,title){
 const o=add('div','chat');o.className='x-full';
 o.innerHTML=`<button>Back</button><h2>${esc(title)}</h2><div></div><input maxlength="500" placeholder="Type your message"><button>Send</button><p></p>`;
 const [back,send]=o.querySelectorAll('button'),list=o.querySelector('div'),box=o.querySelector('input'),note=o.querySelector('p');
 const load=async()=>{const r=await db.from('support').select().eq('user_id',user).order('id',{ascending:false}).limit(100);if(r.error){note.textContent=r.error.message;return}
  list.innerHTML=r.data.reverse().map(m=>`<div class="msg ${m.from_admin===asAdmin?'me':''}">${esc(m.body)}</div>`).join('')||'<p>Tell us your problem. We will reply here.</p>'};
 back.onclick=()=>{clearInterval(timer);o.remove();if(asAdmin)panel()};
 send.onclick=async()=>{const body=box.value.trim();if(!body)return;send.disabled=true;const r=await db.from('support').insert({user_id:user,from_admin:asAdmin,body});send.disabled=false;if(r.error){note.textContent=r.error.message;return}box.value='';load()};
 load();timer=setInterval(load,4000);
}
async function panel(){
 let a=document.getElementById('admin');if(!a)a=add('section','admin',main);
 const u=await db.rpc('admin_users'),m=await db.from('support').select().order('id',{ascending:false}).limit(500);
 if(u.error||m.error){a.textContent=(u.error||m.error).message;return}
 users=u.data;mails=m.data;
 a.innerHTML=`<h2>Accounts</h2><button data-k="tab" data-v="customer">Customers (${users.filter(x=>x.role==='customer').length})</button> <button data-k="tab" data-v="owner">Businesses (${users.filter(x=>x.role==='owner').length})</button>`+
 users.filter(x=>x.role===(who==='Customer'?'customer':'owner')).map(x=>`<div class="row"><b>${esc(x.name||'No name yet')}</b><br>${esc(x.email)}${x.business?'<br>'+esc(x.business):''}<br>
 <button data-k="chat" data-v="${x.id}">Chat${mails.find(y=>y.user_id===x.id)?.from_admin===false?' (new)':''}</button> <button data-k="del" data-v="${x.id}">Delete</button>
 <input type="password" placeholder="New password (8+)" aria-label="New password"><button data-k="pw" data-v="${x.id}">Set new password</button></div>`).join('')+
 `<h2>My password</h2><input id="mypw" type="password" placeholder="New password (8+)"><button data-k="mine">Change my password</button><p role="status"></p>`;
 a.onclick=async e=>{const t=e.target.closest('button');if(!t)return;const {k,v}=t.dataset,say=s=>a.querySelector('[role=status]').textContent=s;let r;
  if(k==='tab'){who=v==='owner'?'Owner':'Customer';return panel()}
  if(k==='chat')return chat(v,true,users.find(x=>x.id===v).email);
  if(k==='del'){if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to delete forever';return}r=await db.rpc('admin_delete',{u:v});if(!r.error)return panel()}
  if(k==='pw')r=await db.rpc('admin_password',{u:v,p:t.previousElementSibling.value});
  if(k==='mine'){const p=document.getElementById('mypw').value;if(p.length<8)return say('Use 8 or more characters.');r=await db.auth.updateUser({password:p})}
  if(r){const text=r.error?r.error.message:'Done.';say(text);t.textContent=r.error?text:'Done'}
 };
}
function askName(){
 const o=add('div','askname');o.className='x-full';
 o.innerHTML='<h2>Welcome to QUBEE</h2><p>Enter your name to continue.</p><input maxlength="60" placeholder="Your full name"><button>Continue</button><p></p>';
 o.querySelector('button').onclick=async()=>{const n=o.querySelector('input').value.trim(),msg=o.querySelector('p:last-child');if(n.length<2){msg.textContent='Enter your name.';return}
  const r=await db.rpc('set_name',{n});if(r.error){msg.textContent=r.error.message;return}o.remove()};
}
let busy=false;
async function check(){
 if(busy)return;busy=true;
 try{
  const {data:{session}}=await db.auth.getSession(),id=session?.user.id||null;
  if(id===uid)return;
  for(const i of ['care','chat','askname','admin'])document.getElementById(i)?.remove();clearInterval(timer);
  if(!id){uid=null;return}
  const p=await db.from('profiles').select().eq('id',id).single();if(p.error)return;uid=id;
  if(p.data.is_admin)return panel();
  const c=add('button','care');c.textContent='Customer care';c.onclick=()=>chat(id,false,'Customer care');
  if(!p.data.name)askName();
 }finally{busy=false}
}
setInterval(check,1500);
})();
