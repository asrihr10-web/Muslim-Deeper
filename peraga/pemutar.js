/* Pemutar peragaan 3D per gerakan. Dimuat index.html saat gambar peragaan pertama kali diketuk.
   Gambarnya: <figure class="prg" data-prg="s5"> atau "w3-1-3" (w = wudhu, s = sholat, nomor adegan, bagian awal, bagian akhir). */
(()=>{
const DASAR='peraga/',klem=(x,a,b)=>Math.min(b,Math.max(a,x)),naskah={},panggung={};
const muat=f=>naskah[f]=naskah[f]||new Promise((ok,no)=>{const s=document.createElement('script');s.src=DASAR+f;s.onload=ok;s.onerror=()=>{s.remove();delete naskah[f];no(new Error('muat'))};document.head.append(s)});
/* satu kanvas untuk wudhu, satu untuk sholat; kanvasnya dipindah ke gambar yang sedang diputar */
async function siapkan(j){if(panggung[j])return panggung[j];await muat('three.min.js');await muat('bentuk.js');const nm=j==='w'?'wudhu':'sholat';await muat(nm+'.js');
 if(panggung[j])return panggung[j];
 const c=document.createElement('canvas');c.setAttribute('role','img');let P;try{P=PERAGA[nm](c)}catch(e){console.error(e);throw new Error('gl')}
 P.kanvas=c;sentuh(P);return panggung[j]=P}
function sentuh(P){const c=P.kanvas,J=new Map();let jd=0;
 c.onpointerdown=e=>{J.set(e.pointerId,[e.clientX,e.clientY]);c.setPointerCapture(e.pointerId);jd=0};
 c.onpointermove=e=>{const p=J.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];J.set(e.pointerId,[e.clientX,e.clientY]);
  if(J.size===1){P.orb.az-=dx*.009*(kini&&kini.o.kiri?-1:1);if(e.pointerType==='mouse')P.orb.el+=dy*.006}
  else{const[a,b]=[...J.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(jd)P.orb.z=klem(P.orb.z*jd/d,.45,1.6);jd=d}if(kini)kini.perlu=true};
 c.onpointerup=c.onpointercancel=e=>{J.delete(e.pointerId);jd=0};
 /* dua jari untuk memperbesar tidak ikut menggulir halaman */
 c.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false})}

let kini=null; // gambar yang sedang dipakai: {f, P, A, L, a, b, t, jam, main, laju, o}
const tampak=new IntersectionObserver(E=>{for(const e of E)if(kini&&e.target===kini.f)kini.terlihat=e.isIntersecting});
function lepas(){if(!kini)return;const{f,P}=kini;kini=null;tampak.unobserve(f);P.kanvas.remove();f.classList.remove('main');for(const s of['.prgt','.prgk'])f.querySelector(s)?.remove()}
async function mulai(f){if(kini&&kini.f===f)return;lepas();const[id,x,y]=f.dataset.prg.split('-'),j=id[0],v=f.querySelector('.prgv');f.classList.add('muat');f.querySelector('.prge')?.remove();let P;
 try{P=await siapkan(j)}catch(e){f.classList.remove('muat');const p=document.createElement('p');p.className='prge';p.setAttribute('role','status');p.textContent=e.message==='gl'?'HP ini belum bisa menampilkan 3D.':'Belum bisa dimuat. Periksa sambungan internet, lalu ketuk lagi.';f.append(p);return}
 f.classList.remove('muat');if(!f.isConnected||f.classList.contains('vid')||(kini&&kini.f===f))return;lepas();
 const n=+id.slice(1),A=P.ADEGAN[n],L=A.LANGKAH.slice(x?+x:0,x?+(y||x)+1:undefined),a=L[0].a,b=L[L.length-1].b;
 Object.assign(P.orb,{az:0,el:0,z:1});P.buka(n);P.kanvas.setAttribute('aria-label',`Peragaan 3D: ${A.jdl}. Geser untuk memutar, cubit untuk memperbesar.`);
 v.querySelector('img').after(P.kanvas);
 v.insertAdjacentHTML('beforeend',`<div class="prgt" aria-hidden="true">${A.TANDA.map(t=>`<span>${t.t}</span>`).join('')}</div>`);
 f.insertAdjacentHTML('beforeend',`<div class="prgk">${L.length>1?`<div class="prgl" role="group" aria-label="Bagian gerakan">${L.map((l,i)=>`<button type="button" data-prl="${i}"><i><b></b></i>${l.nm}</button>`).join('')}</div>`:''}<p class="prgj"></p><p class="prgd"></p><div class="anb"><button type="button" class="pri" data-prm>Jeda</button><button type="button" data-prp aria-pressed="false">Pelan</button>${P.sudut?`<button type="button" data-prs>${P.sudut[0]}</button>`:A.sisi?`<button type="button" data-prs>${A.sisi} kiri</button>`:''}<button type="button" data-prf aria-label="Simpan foto">⬇ Foto</button></div></div>`);
 kini={f,P,A,L,a,b,t:a,jam:0,main:true,laju:1,o:{sudut:0,kiri:false},ke:-1,terlihat:true,perlu:true,w:0,
  tanda:[...f.querySelectorAll('.prgt span')],tb:[...f.querySelectorAll('.prgl button')]};
 f.classList.add('main');tampak.observe(f);ukur();gambar();requestAnimationFrame(putar)}
function ukur(){const{P,f}=kini,v=f.querySelector('.prgv'),w=v.clientWidth,h=v.clientHeight;if(!w||(kini.w===w&&kini.h===h))return;kini.w=w;kini.h=h;P.ren.setSize(w,h,false);
 P.cam.aspect=w/h;P.cam.fov=2*Math.atan(Math.tan(18*Math.PI/180)*h/Math.min(h,w*1.1))*180/Math.PI;P.cam.updateProjectionMatrix()}
function gambar(){const k=kini,{P,L,t,w,h}=k;P.gambar(t,k.jam,k.o);
 P.kanvas.style.opacity=k.main?klem(Math.min((t-k.a)/.3,(k.b-t)/.3),0,1):1;
 let i=L.findIndex(l=>t<l.b);if(i<0)i=L.length-1;
 if(i!==k.ke){k.ke=i;const l=L[i];k.f.querySelector('.prgj').textContent=l.j;k.f.querySelector('.prgd').innerHTML=`<b>${l.h}.</b> ${l.k}`;k.tb.forEach((b,j)=>j===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'))}
 k.tb.forEach((b,j)=>{b.querySelector('b').style.width=klem((t-L[j].a)/(L[j].b-L[j].a),0,1)*100+'%'});
 k.A.TANDA.forEach((x,j)=>{const e=k.tanda[j],on=t>=x.a&&t<=x.b;e.style.opacity=on?1:0;if(!on)return;const v=x.p().project(P.cam),lw=e.offsetWidth,lh=e.offsetHeight;
  e.style.transform=`translate(${klem((v.x+1)/2*w+(x.dx||22),6,Math.max(6,w-lw-6))}px,${klem((1-v.y)/2*h+(x.dy||-44),6,h-lh-6)}px)`})}
let lalu=0;
function putar(n){const k=kini;if(!k)return;if(!k.f.isConnected){lepas();return}const dt=Math.min(.05,(n-lalu)/1000||0);lalu=n;
 /* berhenti menggambar saat tidak terlihat: langkah dilipat, digulir, atau halaman ditutup */
 if(k.terlihat&&k.f.offsetParent){ukur();if(k.main){k.jam+=dt*(k.laju<1?.6:1);k.t+=dt*k.laju;if(k.t>=k.b)k.t=k.a}if(k.main||k.perlu){k.perlu=false;gambar()}}
 if(!window.__henti)requestAnimationFrame(putar)}
const tulis=()=>{kini.f.querySelector('[data-prm]').textContent=kini.main?'Jeda':'Putar';kini.perlu=true};
document.addEventListener('click',e=>{const f=e.target.closest('.prgk')?.closest('.prg'),b=e.target.closest('button');if(!f||!b||!kini||kini.f!==f)return;const k=kini,d=b.dataset;
 if('prl'in d){k.t=k.L[+d.prl].a+.31;Object.assign(k.P.orb,{az:0,el:0,z:1});k.main=true;tulis()}
 else if('prm'in d){k.main=!k.main;tulis()}
 else if('prp'in d){const v=k.laju===1;k.laju=v?.45:1;b.setAttribute('aria-pressed',v)}
 else if('prs'in d){Object.assign(k.P.orb,{az:0,el:0,z:1});if(k.P.sudut){k.o.sudut=(k.o.sudut+1)%k.P.sudut.length;b.textContent=k.P.sudut[k.o.sudut]}else{k.o.kiri=!k.o.kiri;b.textContent=k.A.sisi+(k.o.kiri?' kanan':' kiri');k.t=k.a}k.perlu=true}
 else if('prf'in d){gambar();k.P.kanvas.toBlob(q=>q&&anSimpan(q,`muslim-deeper-${k.A.nm.toLowerCase().replace(/[^a-z]+/g,'-')}.png`))}});
window.prgMulai=mulai;window.prgLepas=lepas;
window.prgUji={siapkan,at(t){kini.t=t;kini.jam=t;kini.main=false;kini.perlu=true;ukur();gambar()},get kini(){return kini}};
})();
