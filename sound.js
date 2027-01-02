(()=>{
const db=supabase.createClient(URL_,KEY);
let audio;addEventListener('pointerdown',()=>{try{audio||=new AudioContext();audio.resume()}catch{}});
function beep(){
 if(audio)for(const d of [0,.3,.6]){const o=audio.createOscillator();o.frequency.value=880;o.connect(audio.destination);o.start(audio.currentTime+d);o.stop(audio.currentTime+d+.18)}
 navigator.vibrate?.([200,100,200]);
}
const sw=window.ServiceWorkerRegistration?.prototype, show=sw?.showNotification;
if(show)sw.showNotification=function(...a){beep();return show.apply(this,a)};
const rung=new Set();
setInterval(async()=>{
 const {data:{session}}=await db.auth.getSession();if(!session)return;
 const day=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
 const r=await db.from('tokens').select().eq('customer_id',session.user.id).eq('day',day).in('status',['waiting','serving']);
 for(const t of r.data||[]){
  const n=t.status==='serving'?0:(await db.rpc('ahead',{t:t.id})).data;
  if(n==null||n>1)continue;
  const key=t.id+t.status;if(rung.has(key))continue;rung.add(key);
  const body=t.status==='serving'?`Token ${t.number}: it is your turn`:`Token ${t.number}: you are next`;
  const reg=window.Notification?.permission==='granted'&&await navigator.serviceWorker?.getRegistration();
  if(reg)reg.showNotification('QUBEE',{body});else beep();
 }
},8000);
})();
