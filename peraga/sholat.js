/* Peragaan 3D sholat: tokoh, letak badan, dan jalan cerita tiap gerakan. Dipakai pemutar.js. */
PERAGA.sholat=kanvas=>{
const{DATA_TANGAN,DATA_KAKI,DATA_KEPALA,Tangan,Bagian,uraiB64,kapsulDunia,geoBagian}=PERAGA;
// Alat bantu, panggung (dinding, bak, keran), kulit tangan, dan air. Dipakai semua adegan.
const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI;
const klem=(x,a,b)=>Math.min(b,Math.max(a,x)),halus=x=>{x=klem(x,0,1);return x*x*(3-2*x)};
const salin=o=>JSON.parse(JSON.stringify(o));
const geser=(p,x,y,z)=>{p=salin(p);p.pos[0]+=x;p.pos[1]+=y;p.pos[2]+=z;return p};
function ruasWaktu(K,t){let i=0;while(i<K.length-1&&K[i+1][0]<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)];return[a[1],b[1],b===a?0:halus((t-a[0])/(b[0]-a[0]))]}
const nilai=(L,n,t)=>{if(!L[n])return 0;const[a,b,u]=ruasWaktu(L[n],t);return a+(b-a)*u};
const campur=(a,b,u)=>typeof a==='number'?a+(b-a)*u:Array.isArray(a)?a.map((v,i)=>campur(v,b[i],u)):Object.fromEntries(Object.keys(a).map(k=>[k,campur(a[k],b[k],u)]));
// Kulit tangan, kaki, dan kepala (sama dengan halaman wudhu).
const lin=h=>new T.Color(h).convertSRGBToLinear();
/* ---------- kulit dan tampilan air ---------- */
const D=DATA_TANGAN,kukuP=[4,9,14,19,24].map(i=>V(...D.sendi[i])),kukuR=[4,9,14,19,24].map(i=>{const m=new T.Matrix3();m.set(...D.putar[i]);return m});
function kulit(utama){const u={muka:{value:-.2},gosok:{value:0},sela:{value:0},warna:{value:1},utama:{value:utama?1:0},kp:{value:kukuP},kr:{value:kukuR},wk:{value:0}};
 const m=new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,skinning:true,envMapIntensity:.75});m.userData.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader='attribute float sela;varying float vS;varying vec3 vR;varying vec3 vN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvS=sela;vR=position;vN=normal;');
  q.fragmentShader='uniform float muka,gosok,sela,warna,utama,wk;uniform vec3 kp[5];uniform mat3 kr[5];varying float vS;varying vec3 vR;varying vec3 vN;float basah;\n'+q.fragmentShader
  .replace('#include <color_fragment>',`
   vec3 k=diffuseColor.rgb;
   float tel=smoothstep(.1,-.75,vN.y)*(1.-smoothstep(-.02,.02,vR.z));k=mix(k,k*vec3(1.18,1.02,1.0),tel);
   float bt=sin(vR.x*310.+sin(vR.z*190.)*1.7)*sin(vR.z*240.+vR.y*280.);k*=1.+.025*bt;
   float kk=0.;for(int i=0;i<5;i++){vec3 l=(vR-kp[i])*kr[i];float w=i==0?.0066:(i==4?.0046:.0055);vec2 e=vec2(l.x/w,(l.z+.0005)/(w*1.25));float r=pow(pow(abs(e.x),2.6)+pow(abs(e.y),2.6),1./2.6);if(l.y>.0012){kk=max(kk,1.-smoothstep(.93,1.02,r));k*=1.-.22*(1.-smoothstep(.0,.13,abs(r-1.03)));}}
   k=mix(k,vec3(.78,.52,.42),kk*.8);
   float sd=atan(vR.y+.012,vR.x),gl=.005*sin(sd*3.+wk*1.6)+.003*sin(sd*7.-wk*2.1);
   basah=1.-smoothstep(muka-.012,muka+.012,vR.z+gl);
   float ibu=step(vR.x,-.0265)*step(-.09,vR.z),ok=mix(sela,gosok,ibu),kering=vS*(1.-smoothstep(0.,1.,ok*1.3+(ibu>.5?0.:(vR.z+.10)*-2.*(1.-ok))));
   kering=clamp(kering,0.,1.);
   float sampai=basah;basah*=1.-kering;
   k*=1.-.12*basah;
   k=mix(k,vec3(.0,.33,.70),.74*basah*warna*utama*(1.-.45*kk));
   k=mix(k,vec3(.95,.24,.015),.85*kering*sampai*warna*utama);
   diffuseColor.rgb=k;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,basah);roughnessFactor=mix(roughnessFactor,.28,kk*.8);')};
 return m}
const kukuF=[1,2,3,4,5].map(n=>{let i=-1;DATA_KAKI.tulang.forEach((s,k)=>{if(s.startsWith('toe'+n+'-'))i=k});const b=V(...DATA_KAKI.ujung[i]),d=b.clone().sub(V(...DATA_KAKI.sendi[i])).normalize();
 const x=V(0,1,0).cross(d).normalize(),y=d.clone().cross(x),m=new T.Matrix3();m.set(x.x,y.x,d.x,x.y,y.y,d.y,x.z,y.z,d.z);return{p:b.addScaledVector(d,-.0085),m}});
function kulitKaki(){const u={muka:{value:0},sela:{value:0},balik:{value:0},warna:{value:1},wk:{value:0},kp:{value:kukuF.map(k=>k.p)},kr:{value:kukuF.map(k=>k.m)}};
 const m=new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,skinning:true,envMapIntensity:.75});m.userData.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader='attribute float tanda,urut,jalan;varying float vT,vU,vJ;varying vec3 vR,vN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tanda;vU=urut;vJ=jalan;vR=position;vN=normal;');
  q.fragmentShader='uniform float muka,sela,balik,warna,wk;uniform vec3 kp[5];uniform mat3 kr[5];varying float vT,vU,vJ;varying vec3 vR,vN;float basah;\n'+q.fragmentShader
  .replace('#include <color_fragment>',`
   vec3 k=diffuseColor.rgb;k=mix(k,k*vec3(1.2,1.06,1.02),smoothstep(-.2,-.8,vN.y));
   k*=1.+.02*sin(vR.x*300.+sin(vR.z*190.)*1.7)*sin(vR.z*240.+vR.y*260.);
   float kk=0.;for(int i=0;i<5;i++){vec3 l=(vR-kp[i])*kr[i];float w=i==0?.0082:(i==4?.0037:.0048);vec2 e=vec2(l.x/w,l.z/(w*(i==0?1.05:.95)));float r=pow(pow(abs(e.x),2.8)+pow(abs(e.y),2.8),1./2.8);
     if(l.y>.001){kk=max(kk,1.-smoothstep(.92,1.02,r));k*=1.-.25*(1.-smoothstep(.0,.13,abs(r-1.03)));}}
   k=mix(k,vec3(.80,.55,.45),kk*.8);
   float sd=atan(vR.x,vR.z),gl=.008*sin(sd*3.+wk*1.6)+.005*sin(vR.x*90.-wk*2.1);
   basah=1.-smoothstep(muka-.016,muka+.016,vJ+gl);
   float un=vU>3.5?vU:mix(vU,3.-vU,balik),kering=clamp(vT*(1.-smoothstep(un+.25,un+.9,sela)),0.,1.),sampai=basah;basah*=1.-kering;
   k*=1.-.12*basah;k=mix(k,vec3(0.,.33,.70),.74*basah*warna*(1.-.45*kk));k=mix(k,vec3(.95,.24,.015),.85*kering*sampai*warna);diffuseColor.rgb=k;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.2,basah);roughnessFactor=mix(roughnessFactor,.28,kk*.8);')};
 return m}
function kulitKepala(){const u={muka:{value:-.1},tepi:{value:0},usap:{value:9},kuping:{value:0},warna:{value:1},wk:{value:0},batas:{value:0}};
 const m=new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,skinning:true,envMapIntensity:.7});m.userData.u=u;
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,u);
  q.vertexShader='attribute float tanda,urut,jalan,rambut,telinga,wajah;varying float vT,vU,vJ,vH,vE,vW;varying vec3 vR,vN;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvT=tanda;vU=urut;vJ=jalan;vH=rambut;vE=telinga;vW=wajah;vR=position;vN=normal;');
  q.fragmentShader=`uniform float muka,tepi,usap,kuping,warna,wk,batas;varying float vT,vU,vJ,vH,vE,vW;varying vec3 vR,vN;float basah,rbt;
  float garis(float a){float X[12];float Y[12];
   X[0]=0.;X[1]=.45;X[2]=.8;X[3]=1.;X[4]=1.2;X[5]=1.38;X[6]=1.5;X[7]=1.62;X[8]=2.;X[9]=2.3;X[10]=2.7;X[11]=3.15;
   Y[0]=.1;Y[1]=.101;Y[2]=.094;Y[3]=.07;Y[4]=.062;Y[5]=.045;Y[6]=.036;Y[7]=.035;Y[8]=.03;Y[9]=-.02;Y[10]=-.045;Y[11]=-.052;
   float r=Y[11];for(int i=0;i<11;i++){if(a>=X[i]&&a<X[i+1])r=mix(Y[i],Y[i+1],smoothstep(0.,1.,(a-X[i])/(X[i+1]-X[i])));}return r;}\n`+q.fragmentShader
  .replace('#include <color_fragment>',`
   vec3 k=diffuseColor.rgb;k*=1.+.015*sin(vR.x*310.+sin(vR.y*190.)*1.7)*sin(vR.z*240.+vR.y*280.);
   float az=atan(abs(vR.x),vR.z+.012),hl=garis(az),ser=.0012*sin(vR.x*900.)*sin(vR.z*1100.+vR.y*400.);
   rbt=smoothstep(-.001,.004,vR.y-hl+ser)*(1.-smoothstep(.25,.6,vE));
   float urat=.5+.5*sin(atan(vR.x,vR.z+.02)*190.+vR.y*60.);
   k=mix(k,vec3(.018,.014,.012)*(.75+.6*urat),rbt);
   float g1=.012*sin(vR.x*70.+wk*1.6)+.008*sin(vR.x*150.-wk*2.1);
   float mw=vW*(1.-smoothstep(muka-.03,muka+.03,vJ+g1));
   float kering=clamp(vT*(1.-smoothstep(vU+.2,vU+.9,tepi)),0.,1.)*mw;mw*=1.-kering;
   float sudut=atan(vR.y-.03,vR.z);float hw=rbt*smoothstep(-.06,.06,(usap>4.?-1.:usap-(vR.z>0.||vR.y>.03?sudut:sudut+6.2832))+g1*3.)*(1.-smoothstep(.085,.1,abs(vR.x)));
   float ew=vE*smoothstep(0.,.3,kuping-.8*clamp((.06-vR.y)/.09,0.,1.));
   basah=max(mw,max(hw,ew));
   k*=1.-.1*basah;k=mix(k,vec3(0.,.33,.70),.70*max(mw,ew)*warna);k=mix(k,vec3(.0,.20,.50),.8*hw*warna);
   k=mix(k,vec3(.95,.24,.015),.85*max(kering,vT*batas)*warna);diffuseColor.rgb=k;`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,rbt);roughnessFactor=mix(roughnessFactor,.24,basah);')};
 return m}
// Ruang sholat: lantai, sajadah, dinding dengan mihrab.
const ren=new T.WebGLRenderer({canvas:kanvas,antialias:true});
ren.setPixelRatio(Math.min(devicePixelRatio||1,2));ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.03,30);
scene.background=new T.Color(0x2f6f78);scene.fog=new T.Fog(0x2f6f78,4.5,9);
{const e=new T.Scene();e.add(new T.Mesh(new T.SphereGeometry(5,16,10),new T.MeshBasicMaterial({color:lin(0x8fa9a6),side:T.BackSide})));
 const jd=(x,y,z,w,h,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 jd(-3,3,1.5,2.6,2,new T.Color(6,5.4,4.6));jd(3,2.6,-2,1.2,2.4,new T.Color(2.4,2.8,3));const pg=new T.PMREMGenerator(ren);scene.environment=pg.fromScene(e,.03).texture}
scene.add(new T.HemisphereLight(0xffffff,0xc9a27c,.22));
const sun=new T.DirectionalLight(0xfff0d8,.72);sun.position.set(-1.4,3.2,1.9);sun.target.position.set(0,.4,.35);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-1.15,right:1.15,top:1.35,bottom:-1.25,near:.5,far:6});sun.shadow.bias=-.0004;sun.shadow.normalBias=.009;sun.shadow.radius=3;scene.add(sun,sun.target);
const lukis=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t};
const bintang=(x,cx,cy,r,w)=>{x.fillStyle=w;for(const q of[0,PI/4]){x.save();x.translate(cx,cy);x.rotate(q);x.fillRect(-r,-r,2*r,2*r);x.restore()}};
const ubin=(a,b,c,d,n,m)=>{const t=lukis(256,256,x=>{x.fillStyle=a;x.fillRect(0,0,256,256);bintang(x,128,128,66,b);bintang(x,128,128,60,c);bintang(x,128,128,24,d);for(const[p,q]of[[0,0],[256,0],[0,256],[256,256]]){bintang(x,p,q,50,b);bintang(x,p,q,45,a)}});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,m);return t};
{const l=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshStandardMaterial({map:ubin('#cdbf9f','#bba97f','#d8ccb0','#b79a5c',34,34),roughness:.6,envMapIntensity:.5}));l.rotation.x=-PI/2;l.receiveShadow=true;scene.add(l);
 const d=new T.Mesh(new T.PlaneGeometry(9,4),new T.MeshStandardMaterial({map:ubin('#1a5f69','#5f9a9c','#1b6d77','#b98f4e',22,10),roughness:.5}));d.position.set(0,2,2.75);d.rotation.y=PI;scene.add(d);
 // mihrab: lengkung lancip berbingkai kuningan
 const lk=(w,h)=>{const s=new T.Shape();s.moveTo(-w,0);s.lineTo(w,0);s.lineTo(w,h);s.quadraticCurveTo(w*.98,h+w*.85,0,h+w*1.45);s.quadraticCurveTo(-w*.98,h+w*.85,-w,h);s.lineTo(-w,0);return s};
 [[.74,1.55,0xb98f4e,2.735],[.68,1.55,0xefe6d2,2.72],[.55,1.45,0x0f3d45,2.705]].forEach(([w,h,c,z])=>{const m=new T.Mesh(new T.ShapeGeometry(lk(w,h),24),new T.MeshStandardMaterial({color:lin(c),roughness:.6}));m.position.set(0,0,z);m.rotation.y=PI;scene.add(m)})}
// sajadah
const SJ={z0:-.30,z1:1.22,w:.80};
{const t=lukis(512,972,x=>{x.fillStyle='#7d2433';x.fillRect(0,0,512,972);x.strokeStyle='#e3c98b';x.lineWidth=6;x.strokeRect(20,20,472,932);x.lineWidth=2;x.strokeRect(58,58,396,856);
  for(let i=0;i<9;i++)for(const y of[39,933])bintang(x,64+i*48,y,8,'#e3c98b');for(let i=0;i<17;i++)for(const u of[39,473])bintang(x,u,90+i*49.5,8,'#e3c98b');
  x.beginPath();x.moveTo(100,880);x.lineTo(100,330);x.quadraticCurveTo(105,190,256,105);x.quadraticCurveTo(407,190,412,330);x.lineTo(412,880);x.closePath();x.fillStyle='#1c4a50';x.fill();x.lineWidth=6;x.stroke();
  x.globalAlpha=.5;for(let r=0;r<5;r++)for(let c=0;c<3+(r%2);c++)bintang(x,256+(c-(2+(r%2))/2)*92,440+r*92,13,'#c9a55a');x.globalAlpha=1;bintang(x,256,270,34,'#e3c98b');bintang(x,256,270,22,'#7d2433')});
 const m=new T.Mesh(new T.PlaneGeometry(SJ.w,SJ.z1-SJ.z0),new T.MeshStandardMaterial({map:t,roughness:.95,envMapIntensity:.4,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.set(-PI/2,0,PI);m.position.set(0,.003,(SJ.z0+SJ.z1)/2);m.receiveShadow=true;scene.add(m)}
const orb={az:0,el:0,z:1};
function kamera(tgt,az,el,jr){az+=orb.az;el=klem(el+orb.el,.02,1.45);jr*=orb.z*1.06;cam.position.set(tgt.x+Math.sin(az)*Math.cos(el)*jr,Math.max(.05,tgt.y+Math.sin(el)*jr),tgt.z+Math.cos(az)*Math.cos(el)*jr);cam.lookAt(tgt)}
// Tokoh sholat: badan, sarung, dan lengan dari kain yang dibentuk ulang tiap gambar; kepala, tangan, dan kaki dari bentuk rinci.
// Menghadap kiblat = +Z. Kanan tokoh = -X. Satuan meter.
const PJ={siku:.27,atas:.245};
const kainBaju=new T.MeshStandardMaterial({color:lin(0xe9e2d0),roughness:.95,envMapIntensity:.55,side:T.DoubleSide});
const kainSarung=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#24506e';x.fillRect(0,0,256,256);
 const g=(w,a,l)=>{x.fillStyle=w;for(const[p,q]of l){x.globalAlpha=a;x.fillRect(p,0,q,256);x.fillRect(0,p,256,q)}};g('#12324a',.55,[[0,70]]);g('#8fb8cf',.5,[[92,10],[150,4]]);g('#e8d6a4',.75,[[112,4],[128,4]]);x.globalAlpha=1;
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.encoding=T.sRGBEncoding;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.9,envMapIntensity:.55,side:T.DoubleSide})})();
// selubung kain: nr cincin x (ns+1) titik
class Kain{constructor(nr,ns,bahan,balik){this.nr=nr;this.ns=ns;const g=this.g=new T.BufferGeometry(),n=nr*(ns+1),ix=[],uv=[];this.p=new Float32Array(n*3);g.setAttribute('position',new T.BufferAttribute(this.p,3));
  for(let i=0;i<nr;i++)for(let k=0;k<=ns;k++){uv.push(k/ns*8,i/nr*6);if(i&&k<ns){const b=i*(ns+1)+k,d=b-ns-1;balik?ix.push(d,d+1,b,d+1,b+1,b):ix.push(d,b,d+1,d+1,b,b+1)}}
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);this.mesh=new T.Mesh(g,bahan);this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.frustumCulled=false}
 isi(i,k,x,y,z){const o=(i*(this.ns+1)+k)*3;this.p[o]=x;this.p[o+1]=y;this.p[o+2]=z}
 jadi(){const g=this.g;g.attributes.position.needsUpdate=true;g.computeVertexNormals();const n=g.attributes.normal,s=this.ns;for(let i=0;i<this.nr;i++){const a=i*(s+1),b=a+s,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}n.needsUpdate=true}}
const sisip=(R,t)=>{let i=0;while(i<R.length-2&&R[i+1][0]<=t)i++;const a=R[i],b=R[i+1],u=klem((t-a[0])/(b[0]-a[0]),0,1);return a.map((v,k)=>v+(b[k]-v)*u)};
// cincin badan: jarak dari pinggul sepanjang punggung, lebar, tebal, geser ke depan, pangkat bentuk
const CB=[[-.09,.186,.142,.020,.9],[-.03,.180,.138,.022,.9],[.06,.172,.126,.026,.88],[.17,.178,.122,.034,.86],[.30,.190,.118,.034,.86],[.369,.203,.108,.029,.86],[.404,.198,.100,.025,.86],[.427,.178,.093,.023,.86],[.444,.145,.088,.025,.88],[.456,.105,.083,.027,.92],[.463,.075,.078,.029,1],[.469,.069,.073,.029,1],[.507,.064,.066,.025,1],[.514,.060,.062,.025,1]];
const CS=[[0,.10,.114],[1,.082,.121],[1.5,.088,.104],[2,.070,.078],[2.5,.068,.078],[2.97,.070,.080]];
class Sholat{
 constructor(){const g=this.g=new T.Group();
  this.badan=new Kain(44,72,kainBaju);this.sarung=new Kain(60,72,kainSarung);this.sarung.g.setDrawRange(21*72*6,1e9);this.lengan=[0,1].map(()=>new Kain(34,28,kainBaju,1));
  for(const k of[this.badan,this.sarung,...this.lengan])g.add(k.mesh);
  const mT=kulit(false);mT.userData.u.muka.value=-1;mT.userData.u.warna.value=0;this.mT=mT;
  this.tangan=[0,1].map(i=>{const t=new Tangan(mT);if(i)t.mesh.scale.x=-1;g.add(t.mesh);return t});
  const mF=kulitKaki();mF.userData.u.muka.value=-1;mF.userData.u.warna.value=0;
  this.kaki=[0,1].map(i=>{const t=new Bagian(DATA_KAKI,mF);if(i)t.mesh.scale.x=-1;t.b[0].position.set(0,0,0);g.add(t.mesh);return t});
  {[this.kaki[0],this.kaki[1]].forEach(k=>{const a=k.mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y<.15)continue;const u=1-.45*halus((y-.15)/.09);a.setX(i,.0166+(a.getX(i)-.0166)*u);a.setZ(i,.0045+(a.getZ(i)-.0045)*u)}})}
  // tulang tungkai bawah (0) dipindah supaya kaki berputar di pergelangan
  const mH=kulitKepala();mH.userData.u.muka.value=-1;mH.userData.u.warna.value=0;
  this.kepala=new Bagian(DATA_KEPALA,mH);const kg=this.kg=new T.Group();kg.add(this.kepala.mesh);g.add(kg);
  {const a=this.kepala.mesh.geometry.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i);if(y>-.055)continue;const x=a.getX(i)/.054,z=(a.getZ(i)+.022)/.056,r=Math.hypot(x,z),u=halus((-.055-y)/.045);if(r>1&&a.getZ(i)<.045){const f=1+(1/r-1)*u;a.setX(i,x*f*.054);a.setZ(i,z*f*.056-.022)}}this.kepala.mesh.geometry.deleteAttribute('normal');this.kepala.mesh.geometry.computeVertexNormals()}
  // peci: tidak menutup dahi
  {const R=[[.106,1.0],[.112,1.035],[.15,.995],[.180,.945],[.186,.91],[.187,.83],[.182,.77],[.184,0]],n=64,p=[],ix=[];R.forEach(([y,s],i)=>{for(let k=0;k<=n;k++){const a=k/n*2*PI,c=Math.cos(a),d=Math.sin(a),m=y-(1-d)*.011*(i<3?1:.6);p.push(c*.074*s,m,-.006+d*.0935*s);if(i&&k<n){const b=i*(n+1)+k,e=b-n-1;ix.push(e,b,e+1,e+1,b,b+1)}}});
   const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(p,3));ge.setIndex(ix);ge.computeVertexNormals();const m=new T.Mesh(ge,new T.MeshStandardMaterial({color:lin(0x17161c),roughness:.95,envMapIntensity:.5,side:T.DoubleSide}));m.castShadow=true;this.peci=m;kg.add(m)}
  this.leher=new Kain(8,40,new T.MeshStandardMaterial({color:lin(0xc98d68),roughness:.6,envMapIntensity:.7}),1);g.add(this.leher.mesh);
  const kc=new T.MeshStandardMaterial({color:lin(0xb58b4a),roughness:.35,metalness:.6});this.kancing=[.484,.404,.345,.285].map(s=>{const b=new T.Mesh(new T.SphereGeometry(.0048,12,8),kc);b.userData.s=s;g.add(b);return b});
 }
 // titik pada punggung: s = jarak dari pinggul
 tulang(p,s){const L=.53,n=12;let y=p.P[1],z=p.P[2];const u=klem(s/L,0,1),th=t=>p.c+(p.d-p.c)*halus(t);if(s<0){y+=s*Math.cos(p.c);z+=s*Math.sin(p.c);return[y,z,p.c]}
  const h=s/n;for(let i=0;i<n;i++){const a=th((i+.5)/n*u);y+=h*Math.cos(a);z+=h*Math.sin(a)}return[y,z,th(u)]}
 pasang(p){this.p=p;const px=p.P[0],M=new T.Matrix4(),q=new T.Quaternion(),q2=new T.Quaternion(),X=V(1,0,0);
  const pt=(s,x,f)=>{const[y,z,a]=this.tulang(p,s);return V(px+x,y-f*Math.sin(a),z+f*Math.cos(a))};
  for(const b of this.kancing){const s=b.userData.s,r=sisip(CB,s);b.position.copy(pt(s,0,r[3]+r[2]+.001))}
  // kepala
  const[ny,nz,na]=this.tulang(p,.53),kp=p.k,ah=na*.45+kp*.55;this.kg.quaternion.setFromEuler(new T.Euler(kp,p.tl||0,0,'XYZ'));
  const poros=V(px,ny+.03*Math.cos(ah),nz+.03*Math.sin(ah));/* putaran di leher */
  this.kg.position.copy(poros).add(V(0,.060,.020).applyQuaternion(q.setFromEuler(new T.Euler(kp,(p.tl||0)*.35,0,'XYZ'))));this.kg.position.addScaledVector(V(0,-Math.sin(na),Math.cos(na)),.024);
  {const L=this.leher,a=pt(.47,0,.028),b=V(0,-.040,-.022).applyQuaternion(this.kg.quaternion).add(this.kg.position),d=b.clone().sub(a).normalize(),u=V(1,0,0);u.addScaledVector(d,-u.dot(d)).normalize();const w=d.clone().cross(u);for(let i=0;i<8;i++){const t=i/7,c=a.clone().lerp(b,t),r=.0535-.004*Math.sin(t*PI);for(let k=0;k<=40;k++){const q=k/40*2*PI;L.isi(i,k,c.x+(u.x*Math.cos(q)+w.x*Math.sin(q))*r,c.y+(u.y*Math.cos(q)+w.y*Math.sin(q))*r,c.z+(u.z*Math.cos(q)+w.z*Math.sin(q))*r)}}L.jadi()}
  // kaki
  const gari=[[],[]];
  this.kaki.forEach((k,i)=>{const F=p.kaki[i],x=i?1:-1,qf=q.setFromEuler(new T.Euler(F[4],F[3]*x,(F[5]||0)*x,'YXZ')).clone();
   const bola=V(-.004,-.0355,.128);bola.x*=-x*-1;const an=V(F[0],F[1],F[2]).sub(bola.clone().applyQuaternion(qf));k.an=an;
   const lt=V(...p.lutut[i]),d=lt.clone().sub(an).normalize();
   // sumbu tungkai mengikuti arah lutut, telapak mengikuti qf
   const sb=V(.0166,.1999,.0045).normalize();if(i)sb.x*=-1;const mx=V(1,0,0).applyQuaternion(qf),zz=mx.clone().cross(d).normalize(),xx=d.clone().cross(zz);M.makeBasis(xx,d,zz);const qs=q2.setFromRotationMatrix(M).multiply(new T.Quaternion().setFromUnitVectors(sb,V(0,1,0))).clone();
   k.mesh.position.copy(an);k.mesh.quaternion.copy(qs);const ql=qs.clone().invert().multiply(qf);if(i){ql.y*=-1;ql.z*=-1}
   k.b[0].position.set(.01665,.19988,.00447);k.b[1].quaternion.copy(ql);
   const tk=F[6]===undefined?klem(F[4],0,1.5):F[6];DATA_KAKI.tulang.forEach((n,j)=>{if(/toe\d-1/.test(n))k.b[j].quaternion.setFromAxisAngle(X,-tk*.92)});
   const h=V(px+x*.095,0,0),hh=pt(0,x*.095,-.01+.042*Math.sin(klem(p.c,0,1.6)));const ks=an.clone();if(i&&p.ks)ks.lerp(V(px+.12,.085,.02),p.ks);gari[i]=[pt(.09,x*.075,.02),hh,lt,ks]});
  // sarung: dua jalur tungkai dihaluskan, tiap cincin memeluk keduanya
  const S=this.sarung,jalur=gari.map(P=>{const N=S.nr,o=[];for(let i=0;i<N;i++){const t=2.97*i/(N-1),a=Math.min(2,Math.floor(t));o.push(P[a].clone().lerp(P[a+1],t-a))}for(let r=0;r<5;r++){const c=o.map(v=>v.clone());for(let i=1;i<N-1;i++)o[i].copy(c[i-1]).add(c[i+1]).multiplyScalar(.25).addScaledVector(c[i],.5)}return o});
  let ul=null;for(let i=0;i<S.nr;i++){const t=2.97*i/(S.nr-1),A=jalur[0][i],C=jalur[1][i],a=Math.max(0,i-1),b=Math.min(S.nr-1,i+1),d=jalur[0][b].clone().sub(jalur[0][a]).normalize().add(jalur[1][b].clone().sub(jalur[1][a]).normalize()).normalize();
   let u=C.clone().sub(A);u.addScaledVector(d,-u.dot(d));if(u.length()<.03&&ul)u=ul.clone().addScaledVector(d,-ul.dot(d));u.normalize();if(ul&&u.dot(ul)<0)u.negate();ul=u.clone();const w=u.clone().cross(d).normalize();
   let[,ru,rw]=sisip(CS,t);const lip=.05*halus((t-1.2)/1.2);
   for(let k=0;k<=S.ns;k++){const an=k/S.ns*2*PI,c=Math.cos(an),s=Math.sin(an),m=halus(c*2.2+.5),x0=A.clone().lerp(C,m),r=1+lip*Math.sin(an*9+t*1.5)*.5+lip*.4*Math.sin(an*5);x0.addScaledVector(u,c*ru*r).addScaledVector(w,s*rw*r);S.isi(i,k,x0.x,Math.max(.007,x0.y),x0.z)}}
  S.jadi();
  // badan: atas mengikuti punggung, ujung bawah baju mengikuti pinggang sarung
  const B=this.badan,NA=30,nb=B.nr-NA;for(let i=0;i<B.nr;i++){
   if(i<nb){const r=(1.24-1.12*i/(nb-1))/2.97*(S.nr-1),r0=Math.floor(r),fr=r-r0,o0=r0*(S.ns+1),o1=(r0+1)*(S.ns+1),v=[],m=V(0,0,0);for(let k=0;k<=B.ns;k++){const j=S.ns-k,a=(o0+j)*3,b=(o1+j)*3,q=V(S.p[a]+(S.p[b]-S.p[a])*fr,S.p[a+1]+(S.p[b+1]-S.p[a+1])*fr,S.p[a+2]+(S.p[b+2]-S.p[a+2])*fr);v.push(q);if(k<B.ns)m.addScaledVector(q,1/B.ns)}
    const tb=.011+.009*(1-i/(nb-1));v.forEach((q,k)=>{const e=q.clone().sub(m).normalize();q.addScaledVector(e,tb);B.isi(i,k,q.x,Math.max(.012,q.y),q.z)});continue}
   const t=(i-nb)/(NA-1),s=.125+.389*(t<.5?t*1.1:.55+(t-.5)*.9),[,rx,rz,f,e]=sisip(CB,s),[y,z,a]=this.tulang(p,s),ca=Math.cos(a),sa=Math.sin(a);
   for(let k=0;k<=B.ns;k++){const w=k/B.ns*2*PI,c=Math.cos(w),d=Math.sin(w),ff=f+Math.sign(d)*Math.pow(Math.abs(d),e)*rz;B.isi(i,k,px+Math.sign(c)*Math.pow(Math.abs(c),e)*rx,Math.max(.006,y-ff*sa),z+ff*ca)}}
  {const w=(B.ns+1)*3;for(let r=0;r<14;r++){const c=B.p.slice();for(let i=nb-7;i<nb+7;i++)for(let j=0;j<w;j++)B.p[i*w+j]=.5*c[i*w+j]+.25*(c[(i-1)*w+j]+c[(i+1)*w+j])}}B.jadi();
  // lengan
  this.tangan.forEach((t,i)=>{const H=p.tangan[i],x=i?1:-1,sh=pt(.402,x*.160,.012),w=V(...H.w),hd=V(...H.s).normalize();
   let dw=w.clone().sub(sh),l=dw.length();const L1=PJ.atas,L2=PJ.siku,lm=(L1+L2)*.995;if(l>lm){w.copy(sh).addScaledVector(dw,lm/l);dw=w.clone().sub(sh);l=lm}
   const n=dw.clone().normalize(),a=(L1*L1-L2*L2+l*l)/(2*l),h=Math.sqrt(Math.max(1e-6,L1*L1-a*a));hd.addScaledVector(n,-hd.dot(n)).normalize();const el=sh.clone().addScaledVector(n,a).addScaledVector(hd,h);
   const zz=el.clone().sub(w).normalize(),up=sh.clone().sub(el),yy=up.addScaledVector(zz,-up.dot(zz)).normalize(),xx=yy.clone().cross(zz);
   M.makeBasis(xx,yy,zz);const qm=new T.Quaternion().setFromRotationMatrix(M),sk=Math.acos(klem(sh.clone().sub(el).normalize().dot(zz),-1,1));
   // arah tangan: jari dan punggung tangan
   const qh=H.q.clone();let ql=qm.clone().invert().multiply(qh);if(i){ql.y*=-1;ql.z*=-1}
   if(ql.w<0){ql.x*=-1;ql.y*=-1;ql.z*=-1;ql.w*=-1}let pu=2*Math.atan2(ql.z,ql.w);const pin=H.pin||0;if(pu-pin>PI)pu-=2*PI;if(pu-pin<-PI)pu+=2*PI;
   t.pose({pos:[0,0,0],arah:[0,0,0],puntir:pu,perg:[0,0,0],siku:sk,jari:H.j});t.mesh.position.copy(w);t.mesh.quaternion.copy(qm);
   t.b[0].quaternion.setFromAxisAngle(V(0,0,1),-pu*.8).multiply(ql);
   const K=this.lengan[i],P=[pt(.415,x*.085,.012),sh,el,w.clone().addScaledVector(zz,.025)],N=K.nr,o=[];for(let r=0;r<N;r++){const tt=3*r/(N-1),b=Math.min(2,Math.floor(tt));o.push(P[b].clone().lerp(P[b+1],tt-b))}
   for(let r=0;r<3;r++){const c=o.map(v=>v.clone());for(let j=1;j<N-1;j++)o[j].copy(c[j-1]).add(c[j+1]).multiplyScalar(.25).addScaledVector(c[j],.5)}
   let ua=null;for(let r=0;r<N;r++){const tt=3*r/(N-1),d=o[Math.min(N-1,r+1)].clone().sub(o[Math.max(0,r-1)]).normalize();if(!ua)ua=Math.abs(d.y)<.9?V(0,1,0):V(0,0,1);ua.addScaledVector(d,-ua.dot(d)).normalize();const v=d.clone().cross(ua),rr=sisip([[0,.042],[.6,.060],[1,.068],[1.5,.066],[2,.060],[2.5,.052],[3,.043]],tt)[1];
    for(let k=0;k<=K.ns;k++){const an=k/K.ns*2*PI,rp=rr*(1+.03*Math.sin(an*4+tt*6)*halus((tt-1)*2)),c=Math.cos(an)*rp,s=Math.sin(an)*rp;K.isi(r,k,o[r].x+ua.x*c+v.x*s,Math.max(.006,o[r].y+ua.y*c+v.y*s),o[r].z+ua.z*c+v.z*s)}}
   K.jadi()});
  this.g.updateMatrixWorld(true)}
}
// arah tangan dari arah jari (j) dan arah punggung tangan (p)
const arahTangan=(j,p)=>{const z=V(...j).normalize().negate(),y=V(...p);y.addScaledVector(z,-y.dot(z)).normalize();return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(y.clone().cross(z),y,z))};
const JARI={
 rapat:[[0,.2,.2,-.6],[.03,.03,.02,-.13],[.02,.03,.02,-.03],[.03,.03,.02,.11],[.05,.04,.03,.27]],
 renggang:[[0,.1,.1,-.25],[.05,.08,.05,.12],[.04,.07,.05,.03],[.05,.08,.05,-.08],[.08,.1,.06,-.18]],
 lutut:[[.1,.2,.2,-.3],[.35,.45,.25,.2],[.35,.45,.25,.05],[.35,.45,.25,-.1],[.35,.45,.25,-.25]],
 paha:[[.05,.15,.1,0],[.16,.2,.1,.03],[.16,.2,.1,0],[.17,.2,.1,-.03],[.2,.22,.1,-.06]],
 pegang:[[.3,.3,.3,-.2],[.55,.6,.3,.03],[.6,.65,.35,0],[.65,.7,.35,-.02],[.7,.7,.35,-.04]],
 santai:[[.1,.2,.2,0],[.3,.35,.2,.02],[.38,.42,.25,0],[.45,.45,.28,-.02],[.5,.5,.3,-.04]],
 kepal:[[.55,.55,.35,.1],[.55,.7,.4,0],[1.35,1.6,.9,0],[1.4,1.6,.9,0],[1.4,1.6,.9,0]],
 tunjuk:[[.6,.55,.35,.1],[.22,.12,.06,0],[1.35,1.6,.9,0],[1.4,1.6,.9,0],[1.4,1.6,.9,0]]};
const cam2=(o)=>({w:[-o.w[0],o.w[1],o.w[2]],s:[-o.s[0],o.s[1],o.s[2]],f:[-o.f[0],o.f[1],o.f[2]],b:[-o.b[0],o.b[1],o.b[2]],j:o.j,pin:o.pin});
// tangan: w pergelangan, s arah siku, f arah jari, b arah punggung tangan. kaki: [x,y,z pangkal jari, putar, jungkit, miring, tekuk jari]
const KK=(x,y,z,yaw,pitch,roll,tk)=>[x,y,z,yaw,pitch,roll,tk];
const berdiriKaki=[KK(-.115,.0315,.128,-.06,0),KK(.115,.0315,.128,-.06,0)],jinjit=y=>[KK(-.115,.036,.128,0,y),KK(.115,.036,.128,0,y)];
const dua=o=>[o,cam2(o)];
const POSE={
 lepas:{P:[0,.857,0],c:0,d:.0,k:.03,kaki:berdiriKaki,lutut:[[-.112,.46,.02],[.112,.46,.02]],tangan:dua({w:[-.265,.80,.05],s:[-.5,0,-1],f:[.05,-1,.08],b:[-1,0,.15],j:'santai'})},
 takbir:{P:[0,.857,0],c:0,d:-.01,k:.03,kaki:berdiriKaki,lutut:[[-.112,.46,.02],[.112,.46,.02]],tangan:dua({w:[-.192,1.355,.03],s:[-.8,-1,-.1],f:[.0,1,.05],b:[-.15,.05,-1],j:'renggang'})},
 sedekap:{P:[0,.857,0],c:0,d:.03,k:.42,kaki:berdiriKaki,lutut:[[-.112,.46,.02],[.112,.46,.02]],tangan:[{w:[-.085,1.128,.212],s:[-1,-.45,-.15],f:[1,-.10,.02],b:[.0,.12,1],j:'pegang'},{w:[.035,1.105,.182],s:[1,-.5,-.1],f:[-1,.08,-.02],b:[0,.1,1],j:'paha'}]},
 ruku:{P:[0,.85,-.10],c:1.42,d:1.60,k:1.56,kaki:berdiriKaki,lutut:[[-.112,.465,.0],[.112,.465,.0]],tangan:dua({w:[-.135,.565,.085],s:[-1,.1,.1],f:[.02,-1,-.02],b:[-.1,.05,1],j:'lutut'})},
 jongkok:{P:[0,.52,.03],c:.38,d:.45,k:.35,kaki:jinjit(.75),lutut:[[-.12,.30,.42],[.12,.30,.42]],tangan:dua({w:[-.16,.42,.33],s:[-1,0,-.6],f:[.02,-.3,1],b:[0,1,.2],j:'paha'})},
 lutut:{P:[0,.47,.42],c:.12,d:.2,k:.3,kaki:jinjit(1.42),lutut:[[-.12,.078,.50],[.12,.078,.50]],tangan:dua({w:[-.17,.36,.53],s:[-1,0,-.8],f:[.03,-.75,.6],b:[0,.6,.8],j:'paha'})},
 telapak:{P:[0,.47,.40],c:1.35,d:1.62,k:1.2,kaki:jinjit(1.42),lutut:[[-.12,.078,.50],[.12,.078,.50]],tangan:dua({w:[-.20,.041,.83],s:[-1,.3,-.5],f:[.0,0,1],b:[0,1,0],j:'rapat'})},
 sujud:{P:[0,.435,.44],c:1.955,d:2.25,k:1.70,kaki:jinjit(1.42),lutut:[[-.13,.078,.50],[.13,.078,.50]],tangan:dua({w:[-.205,.041,.80],s:[-1,.55,-.35],f:[.0,0,1],b:[0,1,0],j:'rapat'})},
 iftirasy:{P:[.0,.205,.10],c:.03,d:.10,k:.42,kaki:[KK(-.125,.036,.128,0,1.42),KK(.035,.082,-.03,.25,3.05,0,0)],lutut:[[-.135,.082,.485],[.135,.082,.485]],tangan:dua({w:[-.135,.243,.315],s:[-1,-.1,-.7],f:[.03,-.22,1],b:[0,1,.2],j:'paha'})},
 tawarruk:{ks:1,P:[.055,.120,.06],c:.04,d:.10,k:.42,kaki:[KK(-.165,.036,.128,0,1.42),KK(-.285,.034,.235,1.65,2.95,-.5,0)],lutut:[[-.15,.095,.47],[.215,.082,.43]],tangan:dua({w:[-.135,.225,.30],s:[-1,-.1,-.7],f:[.03,-.18,1],b:[0,1,.2],j:'paha'})}};
{const tw=(n,o)=>{const p=salin(POSE[n]);o(p);return p};
 POSE.tunjukA=tw('iftirasy',p=>{p.tangan[0]={w:[-.135,.262,.31],s:[-1,-.1,-.7],f:[.05,-.16,1],b:[-.55,.85,0],j:'kepal'}});POSE.tunjukB=tw('tunjukA',p=>{p.tangan[0].j='tunjuk';p.k=.40});
 POSE.tawTunjukA=tw('tawarruk',p=>{p.tangan[0]={w:[-.135,.245,.295],s:[-1,-.1,-.7],f:[.05,-.14,1],b:[-.55,.85,0],j:'kepal'}});POSE.tawTunjukB=tw('tawTunjukA',p=>{p.tangan[0].j='tunjuk';p.k=.40});
 POSE.kanan=tw('tawTunjukB',p=>{p.tl=-1.3;p.k=.08});POSE.kiri=tw('tawTunjukB',p=>{p.tl=1.3;p.k=.08});POSE.lurus=tw('tawTunjukB',p=>{p.k=.12});
 POSE.takbirNiat=tw('lepas',p=>{p.k=.36});POSE.bangkit=tw('ruku',p=>{p.P=[0,.855,-.05];p.c=.75;p.d=.85;p.k=.8;p.tangan=dua({w:[-.24,.95,.30],s:[-1,-.6,-.2],f:[0,.6,.8],b:[-.1,.6,-.6],j:'renggang'})});
 POSE.qunut=tw('lepas',p=>{p.k=.36;p.tangan=dua({w:[-.10,1.13,.30],s:[-1,-1,-.35],f:[.12,.62,.78],b:[-.05,-.78,.62],j:'rapat'})});
 POSE.naikTelapak=tw('jongkok',p=>{p.P=[0,.45,.10];p.c=1.32;p.d=1.45;p.k=1.2;p.tangan=dua({w:[-.20,.041,.52],s:[-1,.3,-.5],f:[0,0,1],b:[0,1,0],j:'rapat'})})}
for(const k in POSE){const p=POSE[k];p.ks=p.ks||0;p.tl=p.tl||0;for(const F of p.kaki){F[5]=F[5]||0;if(F[6]==null)F[6]=klem(F[4],0,1.5)}for(const H of p.tangan){H.q=arahTangan(H.f,H.b);H.j=JARI[H.j];H.pin=H.pin||0}}
function campurTokoh(a,b,u){const o={};for(const k of['P','c','d','k','tl','ks','lutut','kaki'])o[k]=campur(a[k],b[k],u);o.tangan=a.tangan.map((A,i)=>{const B=b.tangan[i];return{w:campur(A.w,B.w,u),s:campur(A.s,B.s,u),q:A.q.clone().slerp(B.q,u),j:campur(A.j,B.j,u),pin:campur(A.pin,B.pin,u)}});return o}
const orang=new Sholat();scene.add(orang.g);
// Jalan gerakan sholat. K = [detik, nama letak badan]; kam = [detik, putar, tinggi, jarak, titik x, y, z].
const sendiS=(o,i)=>V(0,0,0).setFromMatrixPosition(o.matrixWorld);
const tangan=(s,i)=>letak3(orang.tangan[s].b[i]),kakiT=(s,n)=>letak3(orang.kaki[s].b[DATA_KAKI.tulang.indexOf(n+'.R')]),letak3=o=>V(0,0,0).setFromMatrixPosition(o.matrixWorld),kepalaT=(x,y,z)=>orang.kg.localToWorld(V(x,y,z)),titikB=(s,f)=>{const[y,z,a]=orang.tulang(orang.p,s);return V(orang.p.P[0],y-f*Math.sin(a),z+f*Math.cos(a))};
const ADEGAN=[
 {nm:'Niat',jdl:'Berdiri dan niat',akhir:14,K:[[0,'lepas'],[5,'lepas'],[6.4,'takbirNiat'],[12.6,'takbirNiat'],[14,'lepas']],
  kam:[[0,.95,.16,3.1,0,.86,.1],[6,.5,.14,2.7,0,.95,.1],[14,.35,.12,2.5,0,1,.1]],
  LANGKAH:[{a:0,b:5.6,nm:'Berdiri',j:'Berdiri tegak menghadap kiblat',h:'Wajib',k:'Punggung tegak. Dalam sholat fardhu, yang mampu wajib berdiri.'},
   {a:5.6,b:14,nm:'Niat',j:'Niat di dalam hati',h:'Wajib',x:'niat',k:'Contoh Dzuhur empat rakaat. Melafalkannya sebelum takbir hukumnya sunnah, niat di hati dibarengkan dengan takbiratul ihram.'}],
  TANDA:[{a:1,b:5,t:'Punggung tegak',p:()=>titikB(.25,.1)},{a:7,b:12.4,t:'Pandangan ke tempat sujud',p:()=>kepalaT(0,.03,.1)}]},
 {nm:'Takbir',jdl:'Takbiratul ihram',akhir:15,K:[[0,'lepas'],[.6,'lepas'],[2.6,'takbir'],[8.4,'takbir'],[10.6,'sedekap'],[15,'sedekap']],
  kam:[[0,.35,.12,2.5,0,1,.1],[2.6,.55,.08,1.25,0,1.4,.05],[5.2,1.35,.06,1.15,0,1.42,.03],[8.4,1.1,.08,1.3,0,1.36,.05],[11,.45,.22,1.05,0,1.16,.12],[15,-.35,.2,1,0,1.14,.14]],
  LANGKAH:[{a:0,b:8.6,nm:'Takbir',j:'Angkat kedua tangan sambil takbir',h:'Wajib',x:'takbir',k:'Yang wajib adalah ucapan takbirnya. Mengangkat tangan hukumnya sunnah: ujung jari sejajar bagian atas telinga, ibu jari sejajar cuping, telapak sejajar bahu, jari sedikit renggang.'},
   {a:8.6,b:15,nm:'Bersedekap',j:'Tangan kanan memegang tangan kiri',h:'Sunnah',k:'Letakkan keduanya di bawah dada dan di atas pusar.'}],
  TANDA:[{a:3,b:8,t:'Ujung jari, atas telinga',dy:-60,p:()=>tangan(1,14)},{a:3,b:8,t:'Ibu jari, cuping telinga',dx:-190,dy:30,p:()=>tangan(0,4)},{a:11.2,b:14.8,t:'Bawah dada, atas pusar',dy:50,p:()=>tangan(0,11)}]},
 {nm:'Bacaan',jdl:'Membaca Al-Fatihah',akhir:27,K:[[0,'sedekap'],[27,'sedekap']],
  kam:[[0,-.35,.2,1.7,0,1.1,.1],[9,-.9,.14,2.3,0,.95,.1],[18,.7,.12,2.4,0,.92,.1],[27,1.25,.12,2.7,0,.85,.15]],
  LANGKAH:[{a:0,b:9,nm:'Iftitah',j:'Doa iftitah',h:'Sunnah',x:'iftitah',k:'Dibaca pelan, hanya di rakaat pertama.'},
   {a:9,b:18,nm:'Al-Fatihah',j:'Ta‘awudz lalu Al-Fatihah',h:'Wajib',x:'fatihah',k:'Al-Fatihah wajib di setiap rakaat. Ta‘awudz sebelumnya dan ucapan amin sesudahnya hukumnya sunnah.'},
   {a:18,b:27,nm:'Surat',j:'Membaca surat',h:'Sunnah',x:'ikhlas',k:'Pada rakaat pertama dan kedua. Contohnya Al-Ikhlas.'}],TANDA:[{a:1,b:26,t:'Pandangan ke tempat sujud',dy:-70,p:()=>kepalaT(0,.03,.1)}]},
 {nm:'Ruku',jdl:'Ruku',akhir:19,K:[[0,'sedekap'],[.5,'sedekap'],[2,'takbir'],[2.8,'takbir'],[5,'ruku'],[19,'ruku']],
  kam:[[0,1.25,.12,2.7,0,.85,.15],[5,1.5,.1,2.7,0,.72,.22],[9.4,1.55,.08,2.4,0,.75,.25],[12,.75,.2,1.25,0,.55,.12],[19,.45,.3,1.2,0,.55,.12]],
  LANGKAH:[{a:0,b:5.2,nm:'Turun',j:'Angkat tangan, lalu membungkuk',h:'Sunnah',x:'takbir',k:'Takbir dimulai ketika badan mulai bergerak dan dipanjangkan sampai tiba di posisi ruku.'},
   {a:5.2,b:11,nm:'Ruku',j:'Punggung dan leher rata',h:'Wajib',x:'ruku',k:'Bacaannya sunnah, tiga kali. Yang wajib adalah membungkuk sampai telapak bisa mencapai lutut, lalu diam sejenak (tuma’ninah).'},
   {a:11,b:19,nm:'Lutut',j:'Telapak memegang lutut',h:'Sunnah',k:'Jari direnggangkan. Laki-laki menjauhkan siku dari lambungnya, perempuan merapatkannya.'}],
  TANDA:[{a:6,b:10.6,t:'Punggung rata',dy:-60,p:()=>titikB(.28,-.08)},{a:12,b:18.6,t:'Jari direnggangkan',dy:60,p:()=>tangan(0,14)}]},
 {nm:'I‘tidal',jdl:'I‘tidal',akhir:13,K:[[0,'ruku'],[.5,'ruku'],[2,'bangkit'],[3.6,'takbir'],[4.8,'takbir'],[6.6,'lepas'],[13,'lepas']],
  kam:[[0,1.45,.12,2.7,0,.75,.2],[4,1.05,.12,2.8,0,.9,.1],[13,.6,.12,2.8,0,.88,.1]],
  LANGKAH:[{a:0,b:5.4,nm:'Bangkit',j:'Bangkit sambil mengangkat tangan',h:'Wajib',x:'itidal1',k:'Bangkit ke posisi berdiri wajib. Bacaan dan mengangkat tangan hukumnya sunnah.'},
   {a:5.4,b:13,nm:'Tegak',j:'Berdiri tegak, diam sejenak',h:'Wajib',x:'itidal2',k:'Tuma’ninah dahulu sebelum turun sujud. Qunut Subuh dibaca di sini pada rakaat terakhir.'}],TANDA:[{a:7,b:12.6,t:'Tegak lagi',p:()=>titikB(.25,.1)}]},
 {nm:'Sujud',jdl:'Sujud',akhir:32,K:[[0,'lepas'],[.5,'lepas'],[2.4,'jongkok'],[4,'lutut'],[4.6,'lutut'],[6.2,'telapak'],[6.8,'telapak'],[8.2,'sujud'],[32,'sujud']],
  kam:[[0,1.3,.14,2.9,0,.8,.25],[4,1.35,.14,2.4,0,.45,.45],[8.4,1.45,.12,2.1,0,.28,.52],[13,1.35,.12,1.9,0,.26,.55],[15.5,1.0,.28,.95,.11,.07,.93],[20,.6,.42,.95,.09,.07,.93],[23,2.5,.25,.95,0,.14,.2],[26.5,2.1,.2,.85,0,.12,.16],[29,1.2,.3,2.1,0,.25,.5],[32,.9,.35,2.2,0,.25,.5]],
  LANGKAH:[{a:0,b:8.4,nm:'Turun',j:'Lutut dahulu, lalu telapak, lalu dahi',h:'Sunnah',x:'takbir',k:'Urutan turun ini sunnah. Dahi dan hidung diletakkan bersamaan.'},
   {a:8.4,b:14.4,nm:'Sujud',j:'Sujud, diam sejenak',h:'Wajib',x:'sujud',k:'Bacaannya sunnah, tiga kali. Dahi harus terbuka dan ditekan, dan pantat lebih tinggi daripada kepala.'},
   {a:14.4,b:21.6,nm:'Tangan',j:'Jari dirapatkan menghadap kiblat',h:'Sunnah',k:'Telapak tangan bagian dalam wajib menempel. Dahi tidak boleh tertutup peci atau rambut.'},
   {a:21.6,b:32,nm:'Kaki',j:'Telapak kaki ditegakkan',h:'Sunnah',k:'Jari-jari kaki bagian dalam wajib menempel. Kedua kaki berjarak kira-kira sejengkal.'}],
  TANDA:[{a:4,b:5,t:'1. Lutut',dy:50,p:()=>V(...orang.p.lutut[1])},{a:6.1,b:7,t:'2. Telapak',dy:50,p:()=>tangan(1,11)},{a:8.1,b:9.6,t:'3. Dahi dan hidung',dy:-70,p:()=>kepalaT(0,.08,.1)},
   {a:15.6,b:21,t:'Jari rapat',dy:46,p:()=>tangan(1,14)},{a:15.6,b:21,t:'Dahi dan hidung',dy:-70,dx:-60,p:()=>kepalaT(0,.08,.1)},{a:23,b:28,t:'Jari kaki menekuk ke kiblat',dy:56,p:()=>kakiT(0,'toe3-1')}]},
 {nm:'Duduk',jdl:'Duduk di antara dua sujud',akhir:27,K:[[0,'sujud'],[.5,'sujud'],[1.8,'telapak'],[3.6,'iftirasy'],[18.4,'iftirasy'],[20.2,'telapak'],[21.8,'sujud'],[27,'sujud']],
  kam:[[0,1.2,.25,2.2,0,.3,.45],[4,1.1,.2,2.1,0,.42,.3],[9,.6,.22,2,0,.42,.3],[11.6,-2.4,.42,.85,-.02,.1,.06],[16,-1.8,.3,.8,-.05,.1,.1],[19,-1.3,.2,2.1,0,.38,.4],[27,-1.2,.2,2.2,0,.3,.5]],
  LANGKAH:[{a:0,b:10,nm:'Duduk',j:'Duduk iftirasy, diam sejenak',h:'Wajib',x:'duduk',k:'Duduknya wajib, bentuk iftirasy dan bacaannya sunnah. Telapak tangan diletakkan dekat lutut.'},
   {a:10,b:18.2,nm:'Kaki',j:'Duduk di atas kaki kiri',h:'Sunnah',k:'Punggung kaki kiri menempel ke lantai. Telapak kaki kanan ditegakkan, jarinya menghadap kiblat.'},
   {a:18.2,b:27,nm:'Sujud lagi',j:'Sujud kedua',h:'Wajib',x:'sujud',k:'Caranya sama seperti sujud pertama.'}],
  TANDA:[{a:11.6,b:17.6,t:'Kaki kanan tegak',dy:-60,dx:0,p:()=>orang.kaki[0].an.clone()},{a:11.6,b:17.6,t:'Kaki kiri diduduki',dy:56,p:()=>kakiT(1,'toe3-1')}]},
 {nm:'Bangkit',jdl:'Bangkit ke rakaat berikutnya',akhir:14,K:[[0,'sujud'],[.4,'sujud'],[1.4,'telapak'],[2.8,'iftirasy'],[4.6,'iftirasy'],[6.4,'telapak'],[7.4,'naikTelapak'],[9.6,'lepas'],[11.4,'sedekap'],[14,'sedekap']],
  kam:[[0,1.2,.2,2.3,0,.35,.45],[6,1.35,.14,2.6,0,.5,.35],[9.6,1.1,.12,2.9,0,.85,.1],[14,.7,.12,2.8,0,.9,.1]],
  LANGKAH:[{a:0,b:5,nm:'Istirahat',j:'Duduk istirahat sebentar',h:'Sunnah',x:'takbir',k:'Duduk iftirasy sejenak setelah sujud kedua, sebelum berdiri.'},
   {a:5,b:14,nm:'Berdiri',j:'Berdiri bertumpu pada telapak',h:'Sunnah',k:'Berdiri untuk rakaat berikutnya wajib, bertumpu pada telapak tangan hukumnya sunnah. Lalu membaca Al-Fatihah lagi.'}],TANDA:[{a:6.4,b:8,t:'Bertumpu pada telapak',dy:46,p:()=>tangan(1,11)}]},
 {nm:'Tasyahud awal',jdl:'Tasyahud awal',akhir:22,K:[[0,'iftirasy'],[3,'iftirasy'],[4.2,'tunjukA'],[10.4,'tunjukA'],[11.2,'tunjukB'],[22,'tunjukB']],
  kam:[[0,.9,.2,2.2,0,.45,.3],[4.6,-.5,.35,1.0,-.06,.3,.36],[12,-.8,.3,.8,-.1,.27,.4],[17,-.35,.25,1.6,0,.42,.32],[22,.5,.2,2.1,0,.45,.3]],
  LANGKAH:[{a:0,b:10.2,nm:'Duduk',j:'Duduk iftirasy, jari kanan digenggam',h:'Sunnah',x:'tasyahud',k:'Dilakukan setelah rakaat kedua. Jari kiri dibuka, jari kanan digenggam kecuali telunjuk.'},
   {a:10.2,b:22,nm:'Telunjuk',j:'Angkat telunjuk saat “illallâh”',h:'Sunnah',x:'shalawatPendek',k:'Telunjuk sedikit condong, tetap terangkat, dan dipandang. Ujung ibu jari di bawah telunjuk. Lalu membaca shalawat.'}],
  TANDA:[{a:5,b:9.8,t:'Digenggam',p:()=>tangan(0,11)},{a:11.4,b:16.4,t:'Telunjuk diangkat',p:()=>tangan(0,9)}]},
 {nm:'Tasyahud akhir',jdl:'Tasyahud akhir',akhir:30,K:[[0,'tawarruk'],[7,'tawarruk'],[8.2,'tawTunjukA'],[14,'tawTunjukA'],[14.8,'tawTunjukB'],[30,'tawTunjukB']],
  kam:[[0,-.9,.2,2.2,0,.42,.3],[2.6,-1.7,.5,1.05,-.12,.12,.2],[7,-1.35,.45,1,-.14,.12,.24],[9.6,-.55,.3,1.5,0,.35,.3],[15,-.75,.3,.85,-.08,.25,.4],[21,-.2,.2,2,0,.42,.3],[30,.5,.2,2.2,0,.42,.3]],
  LANGKAH:[{a:0,b:8,nm:'Tawarruk',j:'Kaki kiri dikeluarkan ke kanan',h:'Sunnah',k:'Pantat menempel ke lantai, telapak kaki kanan tetap ditegakkan. Duduk seperti ini untuk tasyahud akhir.'},
   {a:8,b:19,nm:'Tasyahud',j:'Membaca tasyahud',h:'Wajib',x:'tasyahud',k:'Duduk dan bacaannya wajib. Telunjuk diangkat saat “illallâh”.'},
   {a:19,b:30,nm:'Shalawat',j:'Shalawat kepada Nabi',h:'Wajib',x:'shalawat',k:'Yang wajib shalawat kepada Nabi Muhammad. Lengkapnya shalawat Ibrahimiyah.'}],
  TANDA:[{a:2.4,b:7.6,t:'Kaki kiri keluar ke kanan',dy:50,p:()=>kakiT(1,'toe3-1')},{a:2.4,b:7.6,t:'Kaki kanan tegak',dy:-60,dx:0,p:()=>orang.kaki[0].an.clone()},{a:15,b:18.8,t:'Telunjuk diangkat',p:()=>tangan(0,9)}]},
 {nm:'Salam',jdl:'Salam',akhir:15,K:[[0,'tawTunjukB'],[1,'lurus'],[1.6,'lurus'],[3.8,'kanan'],[6,'kanan'],[7.6,'lurus'],[8,'lurus'],[10.2,'kiri'],[12.4,'kiri'],[14.2,'lurus'],[15,'lurus']],
  kam:[[0,.35,.16,1.9,0,.5,.25],[3.8,-.3,.14,1.6,0,.58,.2],[7.6,0,.14,1.7,0,.56,.2],[10.2,.3,.14,1.6,0,.58,.2],[15,.45,.16,2,0,.5,.25]],
  LANGKAH:[{a:0,b:7.4,nm:'Kanan',j:'Salam pertama, menoleh ke kanan',h:'Wajib',x:'salam',k:'Salam pertama wajib, paling sedikit “Assalâmu ‘alaikum”. Menoleh hukumnya sunnah, sampai pipi terlihat dari belakang.'},
   {a:7.4,b:15,nm:'Kiri',j:'Salam kedua, menoleh ke kiri',h:'Sunnah',x:'salam',k:'Mulai mengucap ketika wajah masih menghadap kiblat. Sholat selesai.'}],TANDA:[]},
 {nm:'Qunut',jdl:'Qunut',akhir:16,K:[[0,'lepas'],[.8,'lepas'],[2.8,'qunut'],[16,'qunut']],
  kam:[[0,.75,.14,2.8,0,.9,.1],[4,.7,.16,2.2,0,1.05,.15],[9,.5,.28,1.6,0,1.19,.2],[16,.6,.24,1.75,0,1.17,.18]],
  LANGKAH:[{a:0,b:16,nm:'Qunut',j:'Angkat kedua tangan setinggi dada',h:'Sunnah',k:'Dibaca sambil berdiri i‘tidal pada rakaat terakhir. Telapak menghadap ke atas, pandangan tetap ke tempat sujud.'}],TANDA:[{a:5,b:12,t:'Telapak ke atas',dy:-60,p:()=>tangan(1,12)}]},
 {nm:'Doa',jdl:'Doa sebelum salam',akhir:12,K:[[0,'tawTunjukB'],[12,'tawTunjukB']],kam:[[0,.75,.2,2.1,0,.46,.25],[12,.4,.18,1.8,0,.46,.25]],
  LANGKAH:[{a:0,b:12,nm:'Doa',j:'Tetap duduk tawarruk',h:'Sunnah',k:'Doa dibaca sesudah shalawat, sebelum mulai menoleh salam.'}],TANDA:[]}];
const SUDUT=[null,[PI/2,.12],[0,.14],[PI,.2]];let A;
return{ren,scene,cam,orb,ADEGAN,sudut:['Ganti sudut','Samping','Depan','Belakang'],
 buka(i){A=ADEGAN[i]},
 gambar(t,jam,o){const[a,b,u]=ruasWaktu(A.K,t),p=campurTokoh(POSE[a],POSE[b],u);p.d+=.006*Math.sin(jam*1.5);orang.pasang(p);
  const L=A.kam;let i=0;while(i<L.length-1&&L[i+1][0]<=t)i++;const m=L[i],n=L[Math.min(i+1,L.length-1)],v=m===n?0:halus((t-m[0])/(n[0]-m[0])),k=m.map((x,j)=>x+(n[j]-x)*v),s=SUDUT[o.sudut||0];
  if(s){const tg=p.P[1]>.6;kamera(V(0,klem(p.P[1]*.98,.36,.86),tg?.1:.42),s[0],s[1],tg?2.9:2.3)}else kamera(V(k[4],k[5],k[6]),k[1],k[2],k[3]);
  ren.render(scene,cam)}}};
