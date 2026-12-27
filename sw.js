/* Muslim Deeper — cache untuk pemakaian offline */
const V='md-v224',CORE=['./','index.html','manifest.webmanifest','icons/logo.png','icons/icon-192-v2.png','icons/icon-512-v2.png','icons/apple-touch-icon-v2.png','data/quran-v2.json','data/mushaf-v4.json','data/mushaf-id.json','data/kota.json','data/kitab-jalalain.json','data/kitab-ibnukatsir.json','data/kitab-safinah.json','data/kitab-fathulqarib.json','data/kitab-fathulmuin.json','data/kitab-minhaj.json','data/kitab-tuhfah.json','data/kitab-arbain.json','data/kitab-hikam.json','data/kitab-riyadh.json','data/kitab-nihayah.json','data/kitab-tuhfahmuhtaj.json','data/kitab-mughni.json','data/kitab-majmu.json','data/kitab-raudhah.json','data/kitab-iqna.json','data/kitab-ianah.json','data/kitab-nihayatuzzain.json','data/kitab-badai.json','data/kitab-isyraf.json','data/kitab-dasuqi.json','data/kitab-kasysyaf.json','fonts/lpmq.woff2','fonts/sch-400.woff2','fonts/sch-700.woff2','fonts/amiri-quran.woff2','fonts/pjs-latin.woff2','fonts/pjs-latinext.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'no-cache'}))))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V&&x.startsWith('md-v')).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;
 if(r.url.startsWith('https://static-cdn.tarteel.ai/')){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open('md-mushaf').then(x=>x.put(r,c))}return res})));return}
 if(new URL(r.url).origin!==location.origin)return;
 if(r.url.includes('/unduh/'))return;
 /* data kitab diminta dengan ?v=<versi halaman>: bila versinya lain dari simpanan ini, ambil yang baru dari server (sekali rilis langsung sampai) */
 const u=new URL(r.url),kv=/\/data\/kitab-/.test(u.pathname)&&u.searchParams.get('v');
 if(kv){const polos=u.origin+u.pathname,simpan=()=>caches.open(V).then(x=>x.match(polos)),jala=()=>fetch(polos,{cache:'no-cache'}).then(res=>{if(!res.ok)throw new Error(res.status);const c=res.clone();caches.open(V).then(x=>x.put(polos,c));return res});
  e.respondWith('md-v'+kv===V?simpan().then(m=>m||jala()):jala().catch(()=>simpan().then(m=>m||caches.match(polos)).then(m=>m||Response.error())));return}
 const static_=/\/(fonts|data|icons)\//.test(r.url);
 e.respondWith(static_?caches.match(r).then(m=>m||fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res})):
  /* halaman selalu dicek ke server, tidak memakai simpanan browser (GitHub Pages: 10 menit) */
  fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))))});
/* mengetuk pemberitahuan membuka aplikasi */
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(c=>c.length?c[0].focus():self.clients.openWindow('./')))});
