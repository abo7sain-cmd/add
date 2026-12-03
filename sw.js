// يحفظ صفحة الشاشة وملفاتها لتعمل عند انقطاع الإنترنت
const V='school-screen-v1';
const PRE=['1.html','firebase-config.js','bell.js'];
const HOSTS=['www.gstatic.com','fonts.googleapis.com','fonts.gstatic.com'];
self.addEventListener('install',e=>{
 self.skipWaiting();
 e.waitUntil(caches.open(V).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET')return;
 if(u.origin!==location.origin&&HOSTS.indexOf(u.hostname)<0)return;
 e.respondWith(caches.open(V).then(c=>{
  const net=fetch(r).then(res=>{if(res&&(res.status===200||res.type==='opaque'))c.put(r,res.clone());return res});
  const cached=()=>c.match(r,{ignoreSearch:true});
  const slow=new Promise(ok=>setTimeout(()=>ok(null),4000)).then(cached);
  return Promise.race([net.catch(()=>cached().then(m=>m||Promise.reject())),slow]).then(res=>res||net);
 }));
});
