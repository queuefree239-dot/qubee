(()=>{
const main=document.querySelector('main');
const cover=document.createElement('div');cover.id='cover';cover.setAttribute('role','status');cover.setAttribute('aria-label','Loading');
cover.innerHTML='<i></i>';
document.head.insertAdjacentHTML('beforeend','<style>#cover{position:fixed;inset:0;z-index:150;background:#f7f6ff;display:grid;place-items:center}#cover[hidden]{display:none}#cover i{width:44px;height:44px;border-radius:50%;border:5px solid #ddd6f3;border-top-color:#5b21b6;animation:spin .8s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}</style>');
document.body.append(cover);
let readyAt=0,waitingSince=0,leaving=false;
const has=s=>!!document.querySelector(s);
function check(){
 const logged=Object.keys(localStorage).some(k=>k.startsWith('sb-')&&k.endsWith('-auth-token'));
 const ready=!leaving&&(logged
  ?has('#admin')||has('main.home-on #home nav')||has('main.owner-biz #dash>*')||has('main.owner-biz.add-mode #shop>*')
  :has('#em'));
 const now=Date.now();
 if(ready){readyAt||=now;waitingSince=0}else{readyAt=0;waitingSince||=now}
 // settle briefly before revealing; never stay stuck longer than 8 seconds
 const show=ready?now-readyAt<300:now-waitingSince<8000;
 if(cover.hidden===show)cover.hidden=!show;
}
addEventListener('click',e=>{if(e.target.closest?.('[data-o="out"],[data-k="out"],[data-a="logout"],[data-act="logout"]')){leaving=true;cover.hidden=false;waitingSince=Date.now()}},true);
new MutationObserver(check).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
setInterval(check,100);check();
})();
