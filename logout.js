addEventListener('click',async e=>{
 const b=e.target.closest?.('[data-o="out"],[data-k="out"],[data-a="logout"],[data-act="logout"]');
 if(!b)return;
 e.stopImmediatePropagation();e.preventDefault();b.textContent='Logging out…';
 try{await Promise.race([supabase.createClient(URL_,KEY).auth.signOut({scope:'local'}),new Promise(r=>setTimeout(r,3000))])}catch{}
 Object.keys(localStorage).filter(k=>k.startsWith('sb-')).forEach(k=>localStorage.removeItem(k));
 location.reload();
},true);
