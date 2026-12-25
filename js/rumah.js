// Penampil rumah: enam tipe rumah berperabot, atap dan lantainya bisa dibuka, siang dan malam.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {ambil,urai,bahanUtama} from './tapak.js';
import {buatPegas,sudutDekat} from './pegas.js';
const tenang=matchMedia('(prefers-reduced-motion:reduce)').matches,campur=THREE.MathUtils.lerp;
const halus=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

export function buatRumah({kanvas,wadah,aset,pesan,pilihGedung=()=>{}}){
  const R=new THREE.WebGLRenderer({canvas:kanvas,antialias:true,alpha:true});
  R.setPixelRatio(Math.min(devicePixelRatio,1.75));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.8;
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.3,300);
  S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;
  const sun=new THREE.DirectionalLight(0xfff6ec,3.4);sun.position.set(-14,24,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;
  Object.assign(sun.shadow.camera,{left:-27,right:27,top:22,bottom:-22,near:1,far:80});S.add(sun);
  const isi=new THREE.HemisphereLight(0xffffff,0xb9c4a8,0);S.add(isi);
  const alas=new THREE.Mesh(new THREE.CircleGeometry(60,48).rotateX(-Math.PI/2),new THREE.ShadowMaterial({opacity:.18}));alas.position.y=-.14;alas.receiveShadow=true;S.add(alas);
  // lampu ruang untuk malam: jumlahnya tetap supaya bahan tidak perlu disusun ulang
  const lampu=Array.from({length:8},()=>{const l=new THREE.PointLight(0xffc98a,0,9,1.7);S.add(l);return l});
  const C=new OrbitControls(cam,kanvas);C.enableDamping=!tenang;C.dampingFactor=.08;C.maxPolarAngle=1.5;C.minDistance=4;C.maxDistance=110;C.enablePan=true;
  let maks=110;const bahan=bahanUtama(),simpan={},rig={x:0,y:3,z:0,d:40,a:-.42,e:.36},pegas=buatPegas(rig),{tuju}=pegas;
  let kini=null,lapis=3,unit='AB',terbang=false,tempo=1500,butuh=2,nomor=0,aktif=true,malam=0,malamKe=0,malamT=0,terangLampu=[];
  const gambar=(n=2)=>{butuh=Math.max(butuh,n)},bayang=()=>{R.shadowMap.needsUpdate=true;gambar()};C.addEventListener('change',()=>gambar());
  const pasang=()=>{const c=Math.cos(rig.e);cam.position.set(rig.x+rig.d*c*Math.sin(rig.a),rig.y+rig.d*Math.sin(rig.e),rig.z+rig.d*c*Math.cos(rig.a));C.target.set(rig.x,rig.y,rig.z);cam.lookAt(C.target)};
  const baca=()=>{const v=cam.position.clone().sub(C.target),d=v.length();Object.assign(rig,{x:C.target.x,y:C.target.y,z:C.target.z,d,a:Math.atan2(v.x,v.z),e:Math.asin(v.y/d)})};
  function gerak(t,lama=1500){if(!terbang){baca();pegas.diam()}Object.assign(tuju,t);tuju.a=sudutDekat(tuju.a,rig.a);if(tenang||!lama){Object.assign(rig,tuju);pegas.diam();terbang=false;pasang()}else{terbang=true;tempo=lama}gambar()}
  const hentikan=()=>{if(terbang){terbang=false;pegas.diam();C.update()}};
  kanvas.addEventListener('pointerdown',hentikan,true);
  // zoom dengan roda hanya setelah kanvas disentuh, supaya halaman tetap bisa digulir
  let roda=false,sisaZoom=0;addEventListener('pointerdown',e=>{roda=e.target==kanvas},true);
  wadah.addEventListener('wheel',e=>{if(e.target!=kanvas)return;e.stopImmediatePropagation();if(!roda)return;e.preventDefault();hentikan();sisaZoom=Math.max(-1.2,Math.min(1.2,sisaZoom+Math.max(-160,Math.min(160,e.deltaY*(e.deltaMode?28:1)))*(e.ctrlKey?.009:.0018)));gambar()},{capture:true,passive:false});
  function ukuran(){const w=wadah.clientWidth,h=wadah.clientHeight;if(!w||!h)return;R.setSize(w,h,false);
    // data-bebas "atas kanan bawah kiri" (px): bagian kanvas yang tidak tertutup panel; model dibingkai di situ, kanvas tetap penuh
    const[a,r,b,l]=(wadah.dataset.bebas||'0 0 0 0').split(' ').map(Number),W=Math.max(80,w-l-r),H=Math.max(80,h-a-b);cam.aspect=W/H;if(a||r||b||l)cam.setViewOffset(W,H,-l,-a,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix();gambar()}
  new ResizeObserver(()=>{ukuran();if(kini&&!roda)susun(0)}).observe(wadah);
  new IntersectionObserver(e=>{aktif=e.at(-1).isIntersecting;gambar()}).observe(wadah);

  // larut: bagian yang dibuka menghilang butir demi butir, bayangannya ikut menipis
  const BUTIR='if(uPudar>0.&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<uPudar)discard;';
  const larutkan=(m,u)=>{m.onBeforeCompile=s=>{s.uniforms.uPudar=u;s.fragmentShader='uniform float uPudar;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+BUTIR)};return m};
  function luar(tipe,varian){                 // bentuk luar dari model tapak, dipakai sambil menunggu interiornya
    const g=new THREE.Group(),nm='HOUSE_'+(tipe=='T3'?'T3_1Lt':tipe)+'_',W={T1:18,T2:15,T3:12}[tipe];
    const taruh=(n,x)=>{const a=aset[n],o=new THREE.Mesh(a.g,bahan);o.applyMatrix4(a.m);o.castShadow=o.receiveShadow=true;const u=new THREE.Group();u.add(o);u.position.x=x;g.add(u);return u};
    const unit={};if(varian=='Couple'){unit.A=taruh(nm+'Couple',-W/2);unit.B=taruh(nm+'Couple_mirror',W/2)}else unit.A=taruh(nm+'Hook_Kanan',0);
    return{g,unit,W:varian=='Couple'?W*2:W,D:14,tengah:varian=='Couple'?W/2:0,tinggi:tipe=='T3'?4.6:8}}
  // benda yang dipakai berulang (pohon, lampu, ruko) digambar sekaligus supaya ringan
  function gabung(o){const kel=new Map();o.updateWorldMatrix(true,true);const balik=o.matrixWorld.clone().invert();
    o.traverse(q=>{if(q.isMesh){const k=q.geometry.uuid+q.material.uuid;kel.has(k)?kel.get(k).push(q):kel.set(k,[q])}});
    for(const a of kel.values())if(a.length>1){const m=new THREE.InstancedMesh(a[0].geometry,a[0].material,a.length);a.forEach((q,i)=>{m.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(balik,q.matrixWorld));q.removeFromParent()});o.add(m)}}
  async function dalam(inn,kata='interior',banyak=false){
    const buf=await ambil(inn.glb,(()=>{let n=0;const saat=nomor;return k=>{n+=k;if(saat==nomor)pesan(`Loading ${kata} ${(n/1048576).toFixed(1)} MB`)}})());
    const {scene}=await urai(buf),g=new THREE.Group();g.add(scene);const bagian=[],lampuB=[];
    for(const u of'AB'){if(!scene.getObjectByName('UNIT_'+u))continue;
      for(const k of['ATAP','LANTAI_2','LANTAI_1','TAPAK']){const o=scene.getObjectByName(u+'_'+k);if(!o)continue;if(banyak)gabung(o);
        const pudar={value:0},salin=new Map(),dalamB=larutkan(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}),pudar);
        o.traverse(q=>{if(!q.isMesh)return;let m=salin.get(q.material);const kaca=q.material.transparent;
          if(!m){m=larutkan(q.material.clone(),pudar);salin.set(q.material,m);if(m.map)m.map.anisotropy=8;if(kaca)m.depthWrite=false;
            if(/_lampu$|_kap_lampu$/.test(m.name))lampuB.push([m,m.emissive.clone(),m.emissiveIntensity,m.name.endsWith('kap_lampu')?.9:2.6]);
            if(/kaca_gelap$/.test(m.name))lampuB.push([m,m.emissive.clone(),m.emissiveIntensity,.55])}
          q.material=m;q.customDepthMaterial=dalamB;q.castShadow=!kaca;q.receiveShadow=true});
        bagian.push({u,k,o,y0:o.position.y,pudar,naik:0,ada:1})}}
    const k=new THREE.Box3().setFromObject(scene);
    return{g,bagian,lampuB,inn,W:k.max.x-k.min.x,D:k.max.z-k.min.z,z:(k.max.z+k.min.z)/2,tinggi:k.max.y,tengah:Math.abs(inn.x||0),interior:true}}
  // bangunan fasilitas: ukuran bidang pandang, bayangan, dan lampu mengikuti besar bangunannya
  async function fasilitas(url,situs){
    const m=await dalam({glb:url},'3D model',!!situs),b=new THREE.Box3(),q=new THREE.Box3(),lt={};
    for(const x of m.bagian){q.setFromObject(x.o);if(x.k!='TAPAK')b.union(q);if(x.k.startsWith('LANTAI'))lt[x.k.at(-1)]=q.min.y}
    const lahan=Math.hypot(m.W,m.D)/2+1;Object.assign(m,{fas:true,lahan,W:b.max.x-b.min.x,D:b.max.z-b.min.z,z:(b.max.z+b.min.z)/2,tinggi:b.max.y,lt});m.url=url;m.rendah=m.tinggi<.3*Math.max(m.W,m.D);
    if(situs){const[a,c,d,e]=situs.b;Object.assign(m,{situs,lahan:situs.r,W:d-a,D:e-c,x:(a+d)/2,z:(c+e)/2});m.sasar=new THREE.Group();
      for(const t of situs.item){const s=new THREE.Shape(t.p.map(([x,z])=>new THREE.Vector2(x,-z))),q=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false}).rotateX(-Math.PI/2),sorotan);q.userData=t;const x=t.p.map(v=>v[0]),z=t.p.map(v=>v[1]);
        t.x=(Math.min(...x)+Math.max(...x))/2;t.z=(Math.min(...z)+Math.max(...z))/2;t.u=Math.min(...z);t.w=Math.min(Math.max(...x)-Math.min(...x),Math.max(...z)-Math.min(...z));q.visible=false;q.renderOrder=5;q.add(new THREE.LineSegments(new THREE.EdgesGeometry(q.geometry,30),garis));m.sasar.add(q)}
      m.g.add(m.sasar)}
    return m}
  // ---------- lokasi: semua bangunan sekaligus dari atas, tiap bangunan bisa dipilih ----------
  const sorotan=new THREE.MeshBasicMaterial({color:0x2f6bd8,transparent:true,opacity:.3,depthWrite:false}),garis=new THREE.LineBasicMaterial({color:0x1d4fb8});
  const papanNama=wadah.querySelector('.pin'),sinar=new THREE.Raycaster(),tunjuk=new THREE.Vector2(),vP=new THREE.Vector3();let nama=[],kena=null,tekanDi=null;
  const setinggi=t=>lapis==3?t.h:lapis==2?Math.min(t.h,9):Math.min(t.h,4.2);
  function sorot(t){if(t===kena)return;kena=t;for(const q of kini?.sasar?.children||[]){q.visible=!!t&&q.userData.i==t.i;q.scale.y=setinggi(q.userData)+.15}for(const n of nama)n.el.classList.toggle('pilih',!!t&&n.t.i==t.i);kanvas.style.cursor=t?'pointer':'';gambar()}
  function cari(e){if(!kini?.sasar)return null;const b=kanvas.getBoundingClientRect(),w=b.width,h=b.height;tunjuk.set((e.clientX-b.left)/w*2-1,1-(e.clientY-b.top)/h*2);sinar.setFromCamera(tunjuk,cam);
    for(const q of kini.sasar.children){q.scale.y=setinggi(q.userData);q.updateMatrixWorld()}return sinar.intersectObjects(kini.sasar.children,false)[0]?.object.userData||null}
  kanvas.addEventListener('pointermove',e=>{if(kini?.sasar&&!e.buttons&&e.pointerType!='touch')sorot(cari(e))});
  kanvas.addEventListener('pointerleave',()=>sorot(null));
  kanvas.addEventListener('pointerdown',e=>{tekanDi=e.isPrimary?[e.clientX,e.clientY,performance.now()]:null});
  kanvas.addEventListener('pointerup',e=>{const a=tekanDi;tekanDi=null;if(!a||!kini?.sasar||Math.hypot(e.clientX-a[0],e.clientY-a[1])>7||performance.now()-a[2]>600)return;const t=cari(e);if(t)pilihGedung(t.i)});
  function pasangNama(){kena=null;kanvas.style.cursor='';nama=[];papanNama.replaceChildren();if(!kini?.situs)return;const ada=new Set();
    // satu nama per jenis bangunan; ruko dan gazebo yang berulang tetap bisa diklik langsung di modelnya
    for(const t of[...kini.situs.item].sort((a,b)=>b.w-a.w)){if(t.i==null||ada.has(t.i))continue;ada.add(t.i);const semua=kini.situs.item.filter(x=>x.i==t.i);const b=document.createElement('button');b.textContent=t.n;b.onclick=()=>pilihGedung(t.i);b.onpointerenter=()=>sorot(t);b.onpointerleave=()=>sorot(null);b.onfocus=()=>sorot(t);b.onblur=()=>sorot(null);papanNama.append(b);nama.push({el:b,t,semua,l:0})}}
  function letakNama(){if(!nama.length)return;const w=wadah.clientWidth,h=wadah.clientHeight,pakai=[];const[a,r,b,l]=(wadah.dataset.bebas||'0 0 0 0').split(' ').map(Number);
    const titik=kini.situs.item.filter(t=>t.i!=null).map(t=>{vP.set(t.x,setinggi(t),t.z).project(cam);return[t.i,(vP.x+1)/2*w,(1-vP.y)/2*h]});
    for(const n of nama){n.l||=n.el.offsetWidth;let ok=false,x,y;   // kalau letaknya bertabrakan, coba di bangunan sejenis yang lain
      for(const t of n.semua){vP.set(t.x,setinggi(t),t.w>34?t.z:t.u).project(cam);x=Math.max(n.l/2+8,Math.min(w-n.l/2-8,(vP.x+1)/2*w));y=(1-vP.y)/2*h-(t.w>34?0:9);const k=[x-n.l/2-3,y-15,x+n.l/2+3,y+15];
        ok=vP.z<1&&Math.abs(vP.x)<1&&k[0]>l-60&&k[2]<w-r+60&&k[1]>a-40&&k[3]<h-b+40&&!pakai.some(p=>p[0]<k[2]&&p[2]>k[0]&&p[1]<k[3]&&p[3]>k[1])&&!titik.some(q=>q[0]!=t.i&&q[1]>k[0]&&q[1]<k[2]&&q[2]>k[1]&&q[2]<k[3]);if(ok){pakai.push(k);break}}
      n.el.classList.toggle('ada',ok);if(ok)n.el.style.transform=`translate(${(x-n.l/2).toFixed(1)}px,${(y-13).toFixed(1)}px)`}}
  // rumah dan fasilitas memakai penampil yang sama, jadi cahaya dan batas kamera disetel ulang tiap ganti model
  function cahaya(k){const r=k.lahan||27;alas.visible=!k.situs;if(!k.fas)lampu.forEach(l=>l.distance=9);sun.position.set(-14,24,18).multiplyScalar(Math.max(.4,r/27));Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:sun.position.length()+r*1.3});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.0011*r;
    alas.scale.setScalar(Math.max(1,r/24));maks=k.fas?Math.max(110,r*7):110;C.maxDistance=maks;cam.far=Math.max(300,maks*1.6);cam.updateProjectionMatrix()}
  const buang=k=>k.g.traverse(o=>{if(o.isLineSegments)o.geometry.dispose();if(!o.isMesh)return;if(o.material==sorotan){o.geometry.dispose();return}o.dispose?.();o.geometry.dispose();o.customDepthMaterial?.dispose();for(const q in o.material)if(o.material[q]?.isTexture)o.material[q].dispose();o.material.dispose()});
  const jarak=(L,H)=>{const v=2*Math.tan(cam.fov*Math.PI/360);return Math.max(L/(v*Math.min(cam.aspect,2.2)),H/v)};
  const cermin=()=>unit=='Kiri'?-1:1;
  // sasaran tiap bagian: naik (0..1) dan tampak (0..1)
  const sasaran=b=>({naik:b.k=='ATAP'&&lapis<3||b.k=='LANTAI_2'&&lapis<2?1:0,ada:unit.length<=2&&!unit.includes(b.u)?0:1});
  function susun(lama=1500){if(!kini)return;const k=kini,pasangan=k.tengah>0,dua=pasangan&&unit=='AB',x=!pasangan||dua?0:unit=='A'?-k.tengah:k.tengah,l=k.interior?lapis:3,buka=l<3;
    if(k.unit)for(const u in k.unit)k.unit[u].visible=!pasangan||unit.includes(u);
    if(!pasangan&&k.g.scale.x!=cermin()){k.g.scale.x=cermin();bayang()}
    if(k.situs){gerak({x:k.x,y:0,z:k.z,d:jarak(k.W*1.07,k.D*1.04),e:1.3,a:0},lama);aturLampu();sorot(null);return}
    const L=dua||!pasangan?k.W:k.W/2,y=buka?(l==1?.6:k.lt?.[2]+.6||3.2):k.tinggi*.42;
    gerak({x,y,z:buka?(k.z||0):.6,d:buka?jarak(L*1.16,k.D*1.12+1.5):jarak(L*1.22+(k.D*.35),k.tinggi*1.2+k.D*.42),e:buka?1.02:k.rendah?.56:.36,a:buka?-.14:(pasangan?-.42:-.5*cermin())},lama);
    aturLampu()}
  function aturLampu(){                        // taruh lampu di ruang terbesar pada lantai yang sedang tampak
    const L=[];terangLampu=[];if(kini?.situs){const t=[...kini.situs.item].filter(t=>t.h>3).sort((a,b)=>b.w-a.w).slice(0,8);for(const q of t)L.push([q.x,lapis==2?8.5:4,q.z,14+q.w*q.w*.12]);lampu.forEach((l,i)=>l.distance=t[i]?Math.max(9,t[i].w*1.1):9)}
    else if(kini?.fas){const lt=lapis==1||!kini.lt[2]?[1]:lapis==2?[2]:[1,2],n=8/lt.length,kol=kini.W>kini.D*2.2?n:n/2,bar=n/kol,W=kini.W*.8,D=kini.D*.7;
      for(const t of lt)for(let i=0;i<n;i++)L.push([((i%kol+.5)/kol-.5)*W,(kini.lt[t]||0)+3,(kini.z||0)+((Math.floor(i/kol)+.5)/bar-.5)*D,5+Math.min(26,W*D/n*.5)]);lampu.forEach(l=>l.distance=Math.max(9,W/kol*1.7))}
    if(kini?.interior&&kini.ruang){const lt=lapis==1?['1']:lapis==2?['2']:Object.keys(kini.ruang),us=kini.tengah?(unit=='AB'?['A','B']:[unit]):[unit],n=Math.floor(8/us.length/lt.length);
      for(const u of us)for(const t of lt)for(const r of[...(kini.ruang[t]||[])].sort((a,b)=>b.m-a.m).slice(0,n)){const[a,b,c,d]=r.k[0];let x=(a+b)/2-kini.tengah;if(u=='B')x=-x;if(u=='Kiri')x=-x;L.push([x,(kini.inn.tinggi[t]||.9)+1.15,-(c+d)/2,7+Math.min(9,r.m*.42)])}}
    lampu.forEach((l,i)=>{if(L[i])l.position.set(L[i][0],L[i][1],L[i][2]);terangLampu[i]=L[i]?.[3]||0});suasana()}
  const biru=new THREE.Color(0x8fb0ea),hangat=new THREE.Color(0xfff6ec),W=new THREE.Color();
  function suasana(){const n=malam,dlm=kini?.interior,luas=!!kini?.situs;sun.intensity=campur(dlm?3.4:3.6,luas?1.5:.5,n);sun.color.copy(hangat).lerp(biru,n);S.environmentIntensity=campur(.55,luas?.26:.1,n);isi.intensity=dlm?0:campur(3.1,.5,n);alas.material.opacity=campur(.18,.34,n);
    lampu.forEach((l,i)=>l.intensity=(terangLampu[i]||0)*n);if(dlm)for(const[m,w,k,t]of kini.lampuB){m.emissive.copy(w).lerp(W.set(0xffc27a),n);m.emissiveIntensity=campur(k,t,n)}gambar()}
  // bidang dekat kamera mengikuti jarak ke bangunan: makin jauh kamera, makin teliti kedalamannya, jadi permukaan tipis tidak berkedip
  const kotak=new THREE.Box3();
  const bidangDekat=()=>{const n=kotak.isEmpty()?.3:Math.max(.3,kotak.distanceToPoint(cam.position)*.75);if(Math.abs(n-cam.near)>.01*n){cam.near=n;cam.updateProjectionMatrix()}};
  let lalu=performance.now();
  R.setAnimationLoop(w=>{const dt=Math.max(0,Math.min(.05,(w-lalu)/1000));lalu=w;if(!aktif)return;
    if(terbang){pegas.maju(dt,tempo);if(pegas.sisa()<3e-4){Object.assign(rig,tuju);pegas.diam();terbang=false}pasang();gambar()}
    else{if(sisaZoom){const f=sisaZoom*(1-Math.exp(-dt*8));sisaZoom=Math.abs(sisaZoom-f)<.001?0:sisaZoom-f;const v=cam.position.clone().sub(C.target);v.setLength(Math.max(4,Math.min(maks,v.length()*Math.exp(f))));cam.position.copy(C.target).add(v);gambar()}C.update()}
    if(kini?.bagian){let ubah=false;for(const b of kini.bagian){const t=sasaran(b);for(const k of['naik','ada'])if(b[k]!=t[k]){const v=tenang?t[k]:b[k]+Math.sign(t[k]-b[k])*Math.min(Math.abs(t[k]-b[k]),dt/(k=='naik'?.95:.45));b[k]=v;ubah=true}}
      if(ubah){for(const b of kini.bagian){const n=halus(0,1,b.naik);b.o.position.y=b.y0+n*(b.k=='ATAP'?(lapis<2&&(!kini.fas||kini.lt[2])?6.4:4.2):3.6);b.pudar.value=Math.max(halus(.3,.95,b.naik),1-halus(0,1,b.ada));b.o.visible=b.pudar.value<.995}bayang()}}
    if(malamT!=malamKe){malamT=tenang?malamKe:malamT+Math.sign(malamKe-malamT)*Math.min(Math.abs(malamKe-malamT),dt/1.4);malam=halus(0,1,malamT);suasana()}
    if(butuh){butuh--;bidangDekat();R.render(S,cam);letakNama()}});
  // tukar model di balik pudaran singkat
  async function tukar(fn){const a=!tenang&&kini&&kanvas.animate;if(a)await kanvas.animate([{opacity:1},{opacity:0}],{duration:190,easing:'ease-in',fill:'forwards'}).finished;fn();
    if(a){kanvas.getAnimations().forEach(q=>q.cancel());kanvas.animate([{opacity:0},{opacity:1}],{duration:420,easing:'ease-out'})}}
  const taruh=(m,no)=>tukar(()=>{if(no!=nomor)return;if(kini)S.remove(kini.g);const awal=!kini;kini=m;S.add(m.g);cahaya(m);pasangNama();m.g.updateMatrixWorld(true);kotak.setFromObject(m.g);kotak.max.y+=6.5;kotak.expandByPoint(new THREE.Vector3(-kotak.min.x,0,0)).expandByPoint(new THREE.Vector3(-kotak.max.x,0,0));
    if(m.bagian)for(const b of m.bagian){Object.assign(b,sasaran(b));b.o.position.y=b.y0;b.pudar.value=Math.max(b.naik,1-b.ada);b.o.visible=b.pudar.value<.995}
    ukuran();susun(0);if(!tenang){rig.d*=1.16;rig.a-=.16;pegas.diam();terbang=false;pasang();susun(awal?1900:1500)}bayang()});
  return{
    async muat(tipe,varian,inn,ruang){const kunci=tipe+'_'+varian,no=++nomor;
      if(!simpan[kunci]){if(!inn||!kini){const l=luar(tipe,varian);if(!inn)simpan[kunci]=l;await taruh(l,no)}
        if(inn){pesan('Loading interior');wadah.classList.add('memuat');try{const m=await dalam(inn);m.ruang=ruang;simpan[kunci]=m}catch(e){console.error(e);if(no==nomor){pesan('The interior could not load. Try reloading the page.');wadah.classList.remove('memuat')}return}}}
      if(no!=nomor)return;pesan('');wadah.classList.remove('memuat');await taruh(simpan[kunci],no)},
    async muatFas(url,situs){const no=++nomor;       // model terakhir disimpan, yang lama dibuang supaya memori ponsel aman
      if(!simpan[url]){pesan('Loading 3D model');wadah.classList.add('memuat');try{simpan[url]=await fasilitas(url,situs)}catch(e){console.error(e);if(no==nomor){pesan('The 3D model could not load. The floor plan still works.');wadah.classList.remove('memuat')}return}}
      if(no!=nomor)return;pesan('');wadah.classList.remove('memuat');const m=simpan[url];delete simpan[url];simpan[url]=m;await taruh(m,no);
      for(const k of Object.keys(simpan).slice(0,-5))if(simpan[k]!=kini){buang(simpan[k]);delete simpan[k]}},
    atur(l,u){const balik=kini&&!kini.tengah&&(u=='Kiri')!=(unit=='Kiri');lapis=l;unit=u;if(balik&&kini.g.scale.x!=cermin())tukar(()=>susun(0));else susun()},
    ruang(kotak,lantai,tinggi,u){          // dekati satu ruang; koordinat denah unit A atau hook kanan, sisi lain dicerminkan
      if(!kini?.interior)return;if(kini.fas)tinggi=(kini.lt[lantai]||0)+.9;let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;for(const[a,b,c,d]of kotak){x0=Math.min(x0,a);x1=Math.max(x1,b);y0=Math.min(y0,c);y1=Math.max(y1,d)}
      let x=(x0+x1)/2-kini.tengah;if(u=='B'||u=='Kiri')x=-x;gerak({x,y:tinggi,z:-(y0+y1)/2,d:Math.min(jarak((x1-x0)*1.9,(y1-y0)*2.1+1.5),kini.fas?Math.max(jarak((x1-x0)*1.25,(y1-y0)*1.25+1.5),jarak(kini.W*1.16,kini.D*1.12+1.5)*.62):1e9),e:kini.fas?Math.max(1.02,Math.min(1.24,1.36-(y1-y0)*.03)):1.02,a:-.2},1400)},
    tampil:()=>kini?.url,
    malam(v){malamKe=v?1:0;gambar()},get sedangMalam(){return malamKe==1},
    dekatkan(f){if(!terbang)baca();gerak({d:Math.max(5,Math.min(maks*.9,(terbang?tuju.d:rig.d)*f))},800)},
    get diam(){return!terbang&&!butuh},S,R,cam}}
