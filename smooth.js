(()=>{
const root=document.documentElement,main=document.querySelector('main');
document.head.insertAdjacentHTML('beforeend',`<style>html.wait main>#app{display:none}
html.wait main::after{content:'';display:block;width:44px;height:44px;margin:30vh auto;border-radius:50%;border:5px solid #ddd6f3;border-top-color:#5b21b6;animation:spin .8s linear infinite}
@keyframes spin{to{transform:rotate(360deg)}}</style>`);
let since=0,gaveUp=false;
function check(){
 const logged=Object.keys(localStorage).some(k=>k.startsWith('sb-')&&k.endsWith('-auth-token'));
 const ready=!logged||main.classList.contains('owner-biz')||main.classList.contains('home-on')||document.getElementById('admin');
 if(ready){since=0;gaveUp=false}else{since||=Date.now();if(Date.now()-since>8000)gaveUp=true}
 root.classList.toggle('wait',!ready&&!gaveUp);
}
new MutationObserver(check).observe(main,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
setInterval(check,200);check();
})();
