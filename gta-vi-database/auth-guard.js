/* EmiX.VI protected-area session gate.
   Runs before page interaction and redirects guests to the dedicated auth page. */
(()=> {
 const path=location.pathname;
 // Public pages must never be covered by the account gate. The interactive map is always public.
 if(path.endsWith('/auth.html')||path.endsWith('/index.html')||path.endsWith('/gta-vi-database/')||path.endsWith('/map.html')) return;
 let publicBrowsing=false;try{publicBrowsing=sessionStorage.getItem('emix-public-access')==='1'}catch(e){}
 if(publicBrowsing&&['/map.html','/vehicles.html','/news.html','/community.html'].some(s=>path.endsWith(s)))return;
 const root=document.documentElement;
 const style=document.createElement('style');
 style.textContent='html.emix-auth-pending body>*:not(#emix-auth-gate){visibility:hidden!important}#emix-auth-gate{position:fixed;inset:0;z-index:2147483647;display:grid;place-items:center;background:#08090d;color:#fff;font:14px Vazirmatn, sans-serif;text-align:center;padding:24px}#emix-auth-gate .box{max-width:360px;padding:24px;border:1px solid #ffffff24;border-radius:16px;background:#14151b}#emix-auth-gate a{display:inline-block;margin-top:12px;color:#ff7378}';
 document.head.appendChild(style);root.classList.add('emix-auth-pending');
 const gate=document.createElement('div');gate.id='emix-auth-gate';gate.innerHTML='<div class="box"><b>در حال بررسی حساب کاربری…</b><p>لطفاً چند لحظه صبر کن.</p></div>';
 const showError=()=>{gate.innerHTML='<div class="box"><b>اتصال احراز هویت برقرار نشد</b><p>اتصال اینترنت را بررسی و دوباره تلاش کن.</p><a href="./auth.html">رفتن به ورود و ثبت‌نام</a><p><a href="#" id="emix-auth-retry">تلاش دوباره</a></p></div>';gate.querySelector('#emix-auth-retry')?.addEventListener('click',e=>{e.preventDefault();location.reload()})};
 const mountGate=()=>{if(root.classList.contains('emix-auth-pending')&&!gate.isConnected)document.body.appendChild(gate)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountGate,{once:true});else mountGate();
 const loadScript=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)});
 const redirect=()=>{const next=location.pathname+location.search+location.hash;const base='./auth.html?next='+encodeURIComponent(next);gate.innerHTML='<div class="box"><b>🔒 پیام امنیتی EmiX.VI</b><p>برای استفاده از امکانات، وارد حساب شو یا ثبت‌نام کن. اگر فعلاً نمی‌خواهی، بعداً وارد شو.</p><a href="'+base+'">ورود / ثبت‌نام</a><button type="button" id="emix-auth-later">بعداً</button></div>';gate.querySelectorAll('a,button').forEach(el=>{el.style.display='inline-block';el.style.margin='8px 5px 0';el.style.padding='10px 15px';el.style.border='1px solid #ffffff30';el.style.borderRadius='9px';el.style.textDecoration='none';el.style.background=el.tagName==='BUTTON'?'#ffffff10':'#ff4fb8';el.style.color=el.tagName==='BUTTON'?'#fff':'#100d18';el.style.font='700 12px Vazirmatn,sans-serif';el.style.cursor='pointer'});gate.querySelector('#emix-auth-later').addEventListener('click',()=>{try{sessionStorage.setItem('emix-public-access','1')}catch(e){}root.classList.remove('emix-auth-pending');gate.remove()})};
 (async()=>{
  try{
   await loadScript('./supabase-config.js');
   await loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2');
   const cfg=window.EMIX_SUPABASE_CONFIG;
   if(!cfg?.url||!cfg?.anonKey||!window.supabase?.createClient)throw Error('Auth configuration unavailable');
   const client=window.supabase.createClient(cfg.url,cfg.anonKey);
   const {data,error}=await client.auth.getSession();
   if(error)throw error;
   if(!data?.session?.user){redirect();return}
   window.EMIX_AUTH_CLIENT=client;
   root.classList.remove('emix-auth-pending');
   gate.remove();
  }catch(error){console.error('EmiX.VI auth gate:',error);root.classList.remove('emix-auth-pending');gate.style.display='grid';showError()}
 })();
})();