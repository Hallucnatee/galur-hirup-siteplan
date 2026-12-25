// Panggung tapak v2: render Cycles seluruh kawasan (petak WebP) menggantikan model 3D web versi awal.
// Antarmukanya sama dengan buatTapak di js/tapak.js, jadi cerita, pencarian, pin, dan mode malam memakai kode yang sama.
// Gambar: ortografik, arah utara di atas, kamera menunduk 50 derajat. Koordinat bidang gambar dalam meter dari titik tengahnya:
//   U = x - 35,  V = (z - 2) sin50 - y cos50
import {ambil,urai,seragam,WARNA} from '../../js/tapak.js';
import {buatPegas} from '../../js/pegas.js';
import {BufferAttribute,BufferGeometry,Matrix4} from 'three';
export {WARNA};
const tenang=matchMedia('(prefers-reduced-motion:reduce)').matches,jari=matchMedia('(pointer:coarse)').matches;
const SIN=Math.sin(50*Math.PI/180),COS=Math.cos(50*Math.PI/180),SUDUT=2*Math.tan(15*Math.PI/180),PETAK='v2/tiles/';
const halus=t=>t*t*(3-2*t),jepit=(v,a,b)=>Math.min(b,Math.max(a,v));
const U=x=>x-35,V=(z,y=0)=>(z-2)*SIN-y*COS;
const dalam=(p,x,y)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!=(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])k=!k}return k};
const jalur=(daftar,y=0)=>{const p=new Path2D();for(const bidang of daftar)for(const r of bidang){r.forEach((q,i)=>i?p.lineTo(U(q[0]),V(q[1],y)):p.moveTo(U(q[0]),V(q[1],y)));p.closePath()}return p};
const heks=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),campur=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgba=(c,a=1)=>`rgba(${c.map(Math.round)},${a})`;

export async function buatTapak({kanvas,wadah,maju,data}){
  const [M,klik]=await Promise.all(['v2/map.json','v2/data/klik.json'].map(u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()})));
  const PXM=36,LU=M.w/PXM/2,LV=M.h/PXM/2,PENUH=new Set(M.full),BATAS=jari?16:30;
  const buat=k=>{const c=document.createElement('canvas');c.className=k;c.setAttribute('aria-hidden','true');kanvas.before(c);return c};
  const cPeta=buat('petaRender'),cAir=buat('petaAir'),gp=cPeta.getContext('2d',{alpha:false}),ga=cAir.getContext('2d'),g=kanvas.getContext('2d');
  const tertutup=()=>{const c=wadah.closest('.latar').classList;return c.contains('dalam')||c.contains('potret')};
  let lebar=1,tinggi=1,rasio=1,aktif=true;

  // ---------- petak gambar ----------
  const simpan={day:new Map,night:new Map};let urut=0,kotor=true,butuh=2;
  const gambar=(n=2)=>{butuh=Math.max(butuh,n);kotor=true};
  // petak dibaca di luar utas utama dan ditampilkan satu per bingkai, supaya guliran tidak tersendat
  const antre=[];
  function petak(mode,id){const c=simpan[mode];let e=c.get(id);
    if(!e){e={im:null,ok:false,u:0};c.set(id,e);
      e.siap=fetch(`${PETAK}${mode}/${id}.webp`).then(r=>{if(!r.ok)throw Error(id);return r.blob()}).then(b=>createImageBitmap(b)).then(im=>{if(c.get(id)!=e){im.close();return}e.im=im;antre.push(e)})
        .catch(()=>setTimeout(()=>{if(c.get(id)==e)c.delete(id);gambar(1)},4000))}
    e.u=++urut;return e}
  const dasar=mode=>{const a=[];for(const k of[M.max,M.max-1,M.max-2])for(let j=0;j<Math.ceil(M.h/M.t/2**k);j++)for(let i=0;i<Math.ceil(M.w/M.t/2**k);i++)a.push(petak(mode,`${k}_${i}_${j}`));return a};
  const buangLama=mode=>{const c=simpan[mode];if(c.size<=BATAS)return;const o=[...c].filter(([id])=>+id.split('_')[0]<M.max-2).sort((a,b)=>a[1].u-b[1].u);for(const[id,e]of o.slice(0,c.size-BATAS))if(e.u<urut-BATAS*2){c.delete(id);e.im?.close()}};

  // ---------- kamera: jarak d disamakan dengan kamera 30 derajat di web awal ----------
  const rig={x:35,y:0,z:2,d:1200,ox:0,oy:0},pegas=buatPegas(rig),{tuju,diam:diamkan}=pegas;
  const skala=(d=rig.d)=>tinggi/(SUDUT*d*Math.max(1,1.35*tinggi/lebar)),jarak=s=>tinggi/(SUDUT*s*Math.max(1,1.35*tinggi/lebar));
  const sMin=()=>Math.min(Math.max(lebar/LU/2,tinggi/LV/2),lebar/(LU*1.64)),sMaks=45;
  const asal=(r=rig,s=skala(r.d))=>[lebar*(.5+r.ox)-U(r.x)*s,tinggi*(.5+r.oy)-V(r.z,r.y)*s,s];   // letak titik (0,0) bidang gambar di layar
  const bersih=t=>{const o={...t};delete o.a;delete o.e;if(o.d)o.d=Math.max(o.d,jarak(sMaks));return o};     // arah dan sudut tunduk tetap, mengikuti gambarnya
  let terbang=false,tempo=1700,ikut=null,bebas=false;
  function ke(t,lama=1700){if(!terbang)diamkan();Object.assign(tuju,bersih(t));if(tenang||lama==0){Object.assign(rig,tuju);diamkan();terbang=false}else{tempo=lama;terbang=true}gambar()}
  const hentikan=()=>{if(terbang){terbang=false;diamkan()}};
  function batasi(){const s=jepit(skala(),sMin(),sMaks);rig.d=jarak(s);
    const atur=(v,pusat,L,l,geser)=>{const a=L*s*2<=l?0:L-l/2/s,b=Math.abs(geser)*l/s;return jepit(v,-a-b,a+b)};
    rig.x=atur(U(rig.x),0,LU,lebar,rig.ox)+35;rig.z=(atur(V(rig.z,rig.y),0,LV,tinggi,rig.oy)+rig.y*COS)/SIN+2;diamkan();gambar()}
  function zoomDi(f,px,py){const[a,b,s]=asal(),t=jepit(s*f,sMin(),sMaks),u=(px-a)/s,v=(py-b)/s;rig.d=jarak(t);
    rig.x=u-(px-lebar*(.5+rig.ox))/t+35;rig.z=(v-(py-tinggi*(.5+rig.oy))/t+rig.y*COS)/SIN+2;batasi()}
  const geserPx=(dx,dy)=>{const s=skala();rig.x-=dx/s;rig.z-=dy/s/SIN;batasi()};
  function ukuran(){const w=wadah.clientWidth,h=wadah.clientHeight;if(!w||!h)return;lebar=w;tinggi=h;rasio=Math.min(devicePixelRatio||1,jari?2:1.75);
    for(const c of[cPeta,cAir,kanvas]){c.width=Math.round(w*rasio);c.height=Math.round(h*rasio)}gambar()}

  // ---------- gerak bebas: seret, roda, cubit, papan tik ----------
  const titik=new Map;let cubit=0,laju=[0,0],lajuT=0,sisaZoom=0,pusatZoom=[0,0];
  const di=e=>{const r=kanvas.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  kanvas.addEventListener('pointerdown',e=>{if(!bebas||e.button>0)return;hentikan();laju=[0,0];sisaZoom=0;titik.set(e.pointerId,di(e));cubit=0;kanvas.setPointerCapture(e.pointerId);kanvas.classList.add('seret')});
  kanvas.addEventListener('pointermove',e=>{const o=titik.get(e.pointerId);if(!o){if(e.pointerType=='mouse')arahkan(cariKlik(...di(e)));return}
    const p=di(e);titik.set(e.pointerId,p);if(titik.size==1){geserPx(p[0]-o[0],p[1]-o[1]);const t=performance.now(),dt=Math.max(1,t-lajuT);lajuT=t;laju=laju.map((v,i)=>v*.6+(p[i]-o[i])/dt*.4)}
    else{const[a,b]=[...titik.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);geserPx((p[0]-o[0])/2,(p[1]-o[1])/2);if(cubit)zoomDi(d/cubit,(a[0]+b[0])/2,(a[1]+b[1])/2);cubit=d;laju=[0,0]}});
  const lepas=e=>{if(!titik.delete(e.pointerId))return;cubit=0;if(!titik.size){kanvas.classList.remove('seret');if(performance.now()-lajuT>70||tenang)laju=[0,0]}};
  kanvas.addEventListener('pointerup',lepas);kanvas.addEventListener('pointercancel',lepas);kanvas.addEventListener('pointerleave',()=>arahkan(null));
  wadah.addEventListener('wheel',e=>{if(!bebas||e.target!=kanvas)return;e.preventDefault();e.stopImmediatePropagation();hentikan();laju=[0,0];pusatZoom=di(e);
    const l=e.deltaY*(e.deltaMode==1?28:e.deltaMode==2?300:1);sisaZoom=jepit(sisaZoom-jepit(l,-160,160)*(e.ctrlKey?.009:.0024),-1.6,1.6);gambar()},{capture:true,passive:false});
  kanvas.addEventListener('keydown',e=>{if(!bebas)return;const k={ArrowLeft:[90,0],ArrowRight:[-90,0],ArrowUp:[0,90],ArrowDown:[0,-90]}[e.key];
    if(k){hentikan();geserPx(...k)}else if(e.key=='+'||e.key=='=')dekatkan(.6);else if(e.key=='-')dekatkan(1.65);else return;e.preventDefault()});
  const dekatkan=f=>ke({d:jepit((terbang?tuju.d:rig.d)*f,jarak(sMaks),jarak(sMin()))},800);

  // ---------- rumah dan bangunan di gambar ----------
  // siluet dari model yang sama dengan rendernya: [nama kavling atau fasilitas, tipe rumah, titik 0..1]
  const rumah=new Map(data.kavling.map(k=>[k.id,k])),fas=new Map(data.fasilitas.map(f=>[f.id,f]));
  const benda=klik.map(([id,t,p])=>{const q=p.map(([a,b])=>[(a-.5)*LU*2,(b-.5)*LV*2]),xs=q.map(v=>v[0]),ys=q.map(v=>v[1]),path=new Path2D();q.forEach((v,i)=>i?path.lineTo(...v):path.moveTo(...v));path.closePath();
    return{id,t,q,path,k:[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)]}});
  const siluet={T1:new Path2D,T2:new Path2D,T3:new Path2D},semuaRumah=new Path2D,semuaFas=new Path2D;for(const b of benda)if(b.t){siluet[b.t].addPath(b.path);semuaRumah.addPath(b.path)}else if(b.id!='PUSAT')semuaFas.addPath(b.path)
  const warnaRumah={T1:{},T2:{},T3:{}};
  function cariKlik(px,py,longgar=0){const[a,b,s]=asal(),u=(px-a)/s,v=(py-b)/s;
    for(let i=benda.length-1;i>=0;i--){const o=benda[i];if(u>=o.k[0]&&u<=o.k[2]&&v>=o.k[1]&&v<=o.k[3]&&dalam(o.q,u,v))return{o,u,v}}
    if(longgar){let r=longgar/s,o=null;for(const b of benda){const d=Math.hypot((b.k[0]+b.k[2])/2-u,(b.k[1]+b.k[3])/2-v);if(d<r){r=d;o=b}}if(o)return{o,u,v}}
    return{o:null,u,v}}
  const hasil=o=>o.t?{kavling:rumah.get(o.id)}:{fasilitas:fas.get(o.id)};
  function tunjuk(ev){const p=di(ev),h=cariKlik(...p);if(h.o)return hasil(h.o);const x=h.u+35,z=h.v/SIN+2;
    for(const f of data.fasilitas)if(f.lot?dalam(f.lot,x,z):Math.hypot(x-f.x,z-f.z)<f.r)return{fasilitas:f};
    for(const k of data.kavling)if(k.lot&&dalam(k.lot,x,z))return{kavling:k};
    for(const d of data.danau)if(dalam(d[0],x,z))return{danau:true};
    if(ev.pointerType=='touch'){const l=cariKlik(...p,20);if(l.o)return hasil(l.o)}   // jari: ambil yang terdekat
    return null}
  let diatas=null;function arahkan(h){const o=h?.o||null;if(o==diatas)return;diatas=o;gambar(1)}
  let pilihN=0,pilihKe=0,pilih=null,warnaPilih='#2f6bff';
  function tandai(lot,id){pilihKe=lot?1:0;if(lot){pilihN=tenang?1:0;pilih={lot:jalur([[lot]],.2),rumah:benda.find(b=>b.t&&b.id==id)}}gambar()}

  // ---------- lapisan penyorot ----------
  const lapis={},bidang=(nama,daftar,warna,y=0)=>{const l={path:jalur(daftar,Math.max(0,y>.4?.2:0)),c:warna,o:0};
    lapis[nama]={l,userData:{t:0},position:{},material:{color:{set(w){l.c=w;gambar()}}}}};
  bidang('AIR',[...data.sungai,...data.danau],WARNA.AIR);
  for(const t of['T1','T2','T3'])bidang(t,data.kavling.filter(k=>k.t==t&&k.lot).map(k=>[k.lot]),WARNA[t]);
  for(const k of['SP','PL'])bidang(k,data.fasilitas.filter(f=>f.id.startsWith(k)).map(f=>[f.lot]),WARNA[k]);
  for(const h of['H3','H2','H1'])bidang(h,data.jalan[h],WARNA[h],.52);
  const URUT=['RTH','T1','T2','T3','H3','H2','H1','SP','PL'];

  // ---------- aliran sungai: garis arus bergerak di permukaan air, disaring topeng air dari render (jembatan dan tajuk pohon tetap di atasnya) ----------
  let topeng=null;const muatTopeng=()=>{const im=new Image;im.src='v2/img/water.webp';im.decode().then(async()=>{topeng=jari?await createImageBitmap(im,{resizeWidth:im.width/2,resizeHeight:im.height/2}):im;gambar(1)}).catch(()=>{})};
  const arus=[],pitaAir=[];let panjangAir=1,deras=0,derasKe=0,majuAir=1,waktu=0;
  function pasangArus(alir){alir.forEach((p,n)=>{let s=0;const jl=p.map((q,i)=>{const a=p[Math.max(0,i-2)],b=p[Math.min(p.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(i)s+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);return{x:q[0],z:q[1],nx:-(b[1]-a[1])/l,nz:(b[0]-a[0])/l,A:q[2]-.6,B:q[3]-.6,s}});
      if(!n)panjangAir=s;pitaAir.push(jl.map(q=>({s:q.s-(n?40:0),a:[U(q.x-q.nx*q.A),V(q.z-q.nz*q.A,-.4)],b:[U(q.x+q.nx*q.B),V(q.z+q.nz*q.B,-.4)]})));
      for(let k=0;k<11;k++){let r=null;const tutup=()=>{if(r&&r.n>14)arus.push(r);r=null};let l=0,q0=null;
        for(const q of jl){const o=-17.5+k*3.5+1.5*Math.sin(q.s*.021+k*1.9)+.9*Math.sin(q.s*.047-k),t=[U(q.x+q.nx*o),V(q.z+q.nz*o,-.4)];if(q0)l+=Math.hypot(t[0]-q0[0],t[1]-q0[1]);q0=t;
          if(o<-q.A||o>q.B){tutup();continue}if(!r){r={k,s0:l,n:0,path:new Path2D,b:[1e9,1e9,-1e9,-1e9]};r.path.moveTo(...t)}else r.path.lineTo(...t);r.n=l-r.s0;r.b=[Math.min(r.b[0],t[0]),Math.min(r.b[1],t[1]),Math.max(r.b[2],t[0]),Math.max(r.b[3],t[1])]}
        tutup()}});muatTopeng();gambar()}
  function lukisAir(){ga.setTransform(1,0,0,1,0,0);ga.clearRect(0,0,cAir.width,cAir.height);const o=lapis.AIR.l.o;if(!topeng||o<=0&&deras<=0)return;
    const[a,b,s]=asal();ga.setTransform(s*rasio,0,0,s*rasio,a*rasio,b*rasio);
    if(o>0){ga.globalAlpha=o*.86;ga.fillStyle=lapis.AIR.l.c;ga.strokeStyle=lapis.AIR.l.c;ga.lineWidth=5;ga.lineJoin='round';ga.fill(lapis.AIR.l.path,'evenodd');ga.stroke(lapis.AIR.l.path)}   // dilebihkan 2,5 m, lalu tepinya dipotong topeng
    if(deras>0){ga.save();const depan=majuAir*panjangAir*1.04;
      if(majuAir<1){const p=new Path2D;for(const j of pitaAir){const q=j.filter(v=>v.s<=depan);if(q.length<2)continue;q.forEach((v,i)=>i?p.lineTo(...v.a):p.moveTo(...v.a));q.reverse().forEach(v=>p.lineTo(...v.b));p.closePath()}ga.clip(p)}
      ga.strokeStyle=rgba(campur([255,255,255],[169,210,255],malam));ga.lineWidth=Math.max(.42,1.05/s);ga.lineCap='butt';const kiri=-a/s,atas=-b/s,kanan=kiri+lebar/s,bawah=atas+tinggi/s,jarang=s<2.2;
      for(const r of arus){if(r.b[2]<kiri||r.b[0]>kanan||r.b[3]<atas||r.b[1]>bawah||jarang&&r.k%2)continue;const P=70+r.k*11,fase=(waktu*(.15+.021*r.k)-r.k*.37)*P;   // komet: ujung depan terang, ekornya memudar
        for(const[w,al]of[[.74,.16],[.54,.22],[.36,.3],[.19,.4]]){ga.globalAlpha=al*deras*(jarang?1:.9);ga.setLineDash([w*P,(1-w)*P]);ga.lineDashOffset=r.s0-fase-(.96-w)*P;ga.stroke(r.path)}}
      ga.setLineDash([]);
      if(majuAir<1&&pitaAir[0]){ga.fillStyle=ga.strokeStyle;const j=pitaAir[0];for(let i=1;i<j.length;i++){const f=1-(depan-j[i].s)/70;if(f<=0||f>1.02)continue;ga.globalAlpha=.7*halus(jepit(f,0,1))*deras;ga.beginPath();for(const v of[j[i-1].a,j[i].a,j[i].b,j[i-1].b])ga.lineTo(...v);ga.fill()}}
      ga.restore()}
    ga.globalAlpha=1;ga.globalCompositeOperation='destination-in';ga.drawImage(topeng,-LU,-LV,LU*2,LV*2);ga.globalCompositeOperation='source-over'}

  // ---------- suasana ----------
  let malam=0,malamKe=0,malamT=0,redup=0,redupKe=0,warnai=0,warnaiKe=0,kabut=0,kabutKe=0,latarS=[201,220,240],latarM=[10,23,51];
  const latarKini=()=>campur(latarS,latarM,malam);

  // ---------- melukis ----------
  function lukisPeta(){const[a,b,s]=asal(),w=cPeta.width,h=cPeta.height,bg=latarKini(),tutup=tertutup();
    gp.setTransform(1,0,0,1,0,0);gp.globalAlpha=1;gp.fillStyle=rgba(bg);gp.fillRect(0,0,w,h);gp.imageSmoothingQuality='low';
    const px=s/PXM,x0=a-LU*s,y0=b-LV*s,lv=jepit(Math.floor(Math.log2(1/(px*rasio))+.35),0,M.max);
    const tampak=(k,X=x0,Y=y0,p=px)=>{const t=M.t*2**k;return[Math.max(0,Math.floor(-X/p/t)),Math.min(Math.ceil(M.w/t)-1,Math.floor((lebar-X)/p/t)),Math.max(0,Math.floor(-Y/p/t)),Math.min(Math.ceil(M.h/t)-1,Math.floor((tinggi-Y)/p/t))]};
    const minta=(mode,k,[i0,i1,j0,j1])=>{for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)k||PENUH.has(i+'_'+j)?petak(mode,`${k}_${i}_${j}`):petak(mode,`1_${i>>1}_${j>>1}`)};
    const mode=(m,al)=>{if(al<=0)return;const c=simpan[m];dasar(m);if(!tutup){minta(m,lv,tampak(lv));
        if(terbang){const[A,B,S]=asal(tuju),p=S/PXM,l=jepit(Math.floor(Math.log2(1/(p*rasio))+.35),0,M.max);if(l<=lv+1)minta(m,l,tampak(l,A-LU*S,B-LV*S,p))}}   // petak di tujuan dimuat lebih dulu
      gp.globalAlpha=al;for(let k=M.max;k>=lv;k--){const t=M.t*2**k,[i0,i1,j0,j1]=tampak(k);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const e=c.get(`${k}_${i}_${j}`);if(!e?.ok)continue;
          const l=Math.round((x0+i*t*px)*rasio),u=Math.round((y0+j*t*px)*rasio),r=Math.round((x0+Math.min(M.w,(i+1)*t)*px)*rasio),d=Math.round((y0+Math.min(M.h,(j+1)*t)*px)*rasio);gp.drawImage(e.im,l,u,r-l,d-u)}}
      gp.globalAlpha=1;buangLama(m)};
    if(malam<1)mode('day',1);mode('night',malam);
    if(redup>0){gp.globalCompositeOperation='saturation';gp.globalAlpha=redup*.6;gp.fillStyle='#808080';gp.fillRect(0,0,w,h);gp.globalCompositeOperation='source-over';gp.globalAlpha=1}
    // tepi gambar melebur ke warna halaman, seperti lingkungan sekitar di web awal
    const pudar=(x1,y1,x2,y2,X,Y,W,H)=>{const q=gp.createLinearGradient(x1*rasio,y1*rasio,x2*rasio,y2*rasio);for(const[t,v]of[[0,1],[.25,.86],[.6,.32],[1,0]])q.addColorStop(t,rgba(bg,v));gp.fillStyle=q;gp.fillRect(X*rasio,Y*rasio,W*rasio,H*rasio)};
    const x1=x0+LU*2*s,y1=y0+LV*2*s,F=LU*2*s*.085,lb=m=>jepit(m*2.5,0,F),kx=Math.max(0,x0-1),ky=Math.max(0,y0-1),lx=Math.min(lebar,x1+1)-kx,ly=Math.min(tinggi,y1+1)-ky;let f;
    if(f=lb(x0))pudar(x0,0,x0+f,0,x0-1,ky,f+1,ly);if(f=lb(lebar-x1))pudar(x1,0,x1-f,0,x1-f,ky,f+1,ly);if(f=lb(y0))pudar(0,y0,0,y0+f,kx,y0-1,lx,f+1);if(f=lb(tinggi-y1))pudar(0,y1,0,y1-f,kx,y1-f,lx,f+1);
    if(redup>0){gp.globalAlpha=redup*(.5+.04*malam);gp.fillStyle=rgba(campur(bg,[246,250,255],.7*(1-malam)));gp.fillRect(0,0,w,h);gp.globalAlpha=1}   // tapak memucat seperti maket kertas, supaya lapisan berwarna terbaca
    if(kabut>0){const q=gp.createLinearGradient(0,0,0,h*.62);for(const[t,v]of[[0,.97],[.3,.8],[.58,.42],[.82,.1],[1,0]])q.addColorStop(t,rgba(bg,v*kabut));gp.fillStyle=q;gp.fillRect(0,0,w,h*.62)}}
  function lukisLapis(){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,kanvas.width,kanvas.height);const[a,b,s]=asal();g.setTransform(s*rasio,0,0,s*rasio,a*rasio,b*rasio);g.lineJoin='round';let ada=false;
    for(const n of URUT){const l=lapis[n]?.l;if(!l||l.o<=0)continue;ada=true;g.globalAlpha=l.o*.8;g.fillStyle=l.c;g.fill(l.path,'evenodd')}
    if(ada){g.globalCompositeOperation='destination-out';g.globalAlpha=.88;g.fill(semuaRumah);g.fill(semuaFas);g.globalCompositeOperation='source-over'}
    if(warnai>0){g.globalAlpha=1;g.globalCompositeOperation='destination-out';g.globalAlpha=warnai*.9;g.fill(semuaRumah);g.globalCompositeOperation='source-over';for(const t in siluet){const c=warnaRumah[t].c;g.globalAlpha=warnai*.7*c[3]/255;g.fillStyle=rgba(c.slice(0,3));g.fill(siluet[t]);g.globalAlpha=warnai*.55*(c[3]/255)**2;g.strokeStyle='#fff';g.lineWidth=Math.min(.5,.8/s);g.stroke(siluet[t])}}
    if(pilihN>0&&pilih){g.globalAlpha=.34*pilihN;g.fillStyle=warnaPilih;g.fill(pilih.lot);g.globalAlpha=pilihN;g.strokeStyle='#fff';g.lineWidth=5/s;g.stroke(pilih.lot);g.strokeStyle=warnaPilih;g.lineWidth=2.6/s;g.stroke(pilih.lot);
      g.globalCompositeOperation='destination-out';g.globalAlpha=1;g.fill(semuaRumah);g.globalCompositeOperation='source-over'}
    if(diatas&&diatas!=pilih?.rumah){g.globalAlpha=.16;g.fillStyle='#fff';g.fill(diatas.path);g.globalAlpha=.9;g.strokeStyle='#fff';g.lineWidth=2/s;g.stroke(diatas.path)}
    g.globalAlpha=1}

  // ---------- pin ----------
  const pin=[];let grupPin=new Set();
  function tambahPin(el,x,y,z,grup){pin.push({el,u:U(x),v:V(z,y),grup,l:0,n:0});pin.sort((a,b)=>b.v-a.v);wadah.querySelector('.pin').append(el)}
  function taruhPin(){const[a,b,s]=asal(),pakai=[];for(const p of pin){const x=a+p.u*s,y=b+p.v*s,ok=x>-60&&x<lebar+60&&y>-20&&y<tinggi+20,ada=ok&&grupPin.has(p.grup);p.el.classList.toggle('ada',ada);if(!ok)continue;
      let n=0;if(ada){p.l||=p.el.offsetWidth;for(let i=0;i<4;i++){const k=[x-16,y-n-36,x-12+p.l,y-n-8],t=pakai.find(q=>q[0]<k[2]&&q[2]>k[0]&&q[1]<k[3]&&q[3]>k[1]);if(!t){pakai.push(k);break}n=y-8-t[1]+1}}
      p.n=n;p.el.style.setProperty('--naik',n.toFixed(1)+'px');p.el.style.transform=`translate(${x.toFixed(1)}px,${(y-n).toFixed(1)}px)`}}

  // ---------- gelung ----------
  let lalu=performance.now();const kejar=(a,b,dt,t)=>{if(tenang)return b;const r=a+(b-a)*(1-Math.exp(-dt/t));return Math.abs(r-b)<.004?b:r};
  function gelung(w){requestAnimationFrame(gelung);const dt=jepit((w-lalu)/1000,0,.05);lalu=w;if(!aktif)return;
    {const e=antre.shift();if(e?.im){e.ok=true;gambar(1)}}
    if(ikut&&!bebas){const t=ikut(dt);if(t){const q=bersih(t);let beda=0;for(const k in q)beda=Math.max(beda,Math.abs(q[k]-tuju[k]));if(beda>1e-5){Object.assign(tuju,q);if(tenang){Object.assign(rig,tuju);diamkan();gambar()}else terbang=true}}}
    if(terbang){pegas.maju(dt,tempo,bebas?{d:Math.hypot(tuju.d,Math.hypot(tuju.x-rig.x,tuju.z-rig.z)*.75)}:null);if(pegas.sisa()<2e-4){Object.assign(rig,tuju);diamkan();terbang=false}gambar()}
    else if(bebas){if(sisaZoom){const f=sisaZoom*(tenang?1:1-Math.exp(-dt*9));sisaZoom=Math.abs(sisaZoom-f)<.0008?0:sisaZoom-f;zoomDi(Math.exp(f),...pusatZoom)}
      if(!titik.size&&(laju[0]||laju[1])){geserPx(laju[0]*dt*1000,laju[1]*dt*1000);const k=Math.exp(-dt*5);laju=laju.map(v=>Math.abs(v*k)<.01?0:v*k)}}
    if(malamT!=malamKe&&(!malamKe||simpan.night.get(`${M.max}_0_0`)?.ok||!petak('night',`${M.max}_0_0`))){malamT=tenang?malamKe:malamT+Math.sign(malamKe-malamT)*Math.min(Math.abs(malamKe-malamT),dt/1.2);malam=halus(malamT);seragam.uMalam.value=malam;gambar()}
    if(pilihN!=pilihKe){pilihN=kejar(pilihN,pilihKe,dt,.16);gambar()}
    {const k=bebas?0:kabutKe;if(kabut!=k){kabut=kejar(kabut,k,dt,.16);gambar()}}
    if(redup!=redupKe){redup=kejar(redup,redupKe,dt,.4);gambar()}
    if(warnai!=warnaiKe){warnai=kejar(warnai,warnaiKe,dt,.3);gambar()}
    for(const t in warnaRumah){const c=warnaRumah[t];if(c.t&&c.t.some((v,i)=>v!=c.c[i])){c.c=c.c.map((v,i)=>{const r=tenang?c.t[i]:v+(c.t[i]-v)*(1-Math.exp(-dt/.14));return Math.abs(r-c.t[i])<.6?c.t[i]:r});gambar()}}
    for(const k in lapis){const m=lapis[k];if(m.l.o!=m.userData.t){m.l.o=kejar(m.l.o,m.userData.t,dt,.26);gambar()}}
    let air=false;if(deras!=derasKe){deras=kejar(deras,derasKe,dt,.35);air=true}if(deras>0&&!tenang&&!tertutup()){waktu+=dt;air=true}
    if(kotor){kotor=false;lukisPeta();lukisLapis();taruhPin();air=true}if(butuh)butuh--;if(air)lukisAir()}

  // ---------- mulai ----------
  // model bentuk luar rumah tetap diperlukan penampil isi rumah, jadi dimuat di belakang layar
  const aset={};let asetnya=null;const siapAset=()=>asetnya??=ambil('model/tapak.gltf.json').then(urai).then(({scene})=>{scene.updateMatrixWorld(true);scene.traverse(o=>{if(!o.isMesh)return;const n=o.name||o.parent.name;if(!n.startsWith('HOUSE'))return;
      const q=o.geometry;if(!q.attributes.normal){const a=new Int8Array(q.attributes.position.count*3);for(let i=1;i<a.length;i+=3)a[i]=127;q.setAttribute('normal',new BufferAttribute(a,3,true))}aset[n]={g:q,m:o.matrixWorld.clone()}})})
    .catch(e=>{console.warn('bentuk luar',e);for(const t of['T1','T2','T3_1Lt'])for(const v of['Couple','Couple_mirror','Hook_Kanan'])aset[`HOUSE_${t}_${v}`]={g:new BufferGeometry,m:new Matrix4}});
  ukuran();new ResizeObserver(ukuran).observe(wadah);
  new IntersectionObserver(e=>{aktif=e.at(-1).isIntersecting;gambar()}).observe(wadah);
  new MutationObserver(()=>gambar(1)).observe(wadah.closest('.latar'),{attributes:true,attributeFilter:['class']});
  {const m=document.documentElement.dataset.mode=='dark'?'night':'day',a=dasar(m);let n=0;await Promise.all(a.map(e=>e.siap.then(()=>maju?.(1641181*++n/a.length))));if(!a.some(e=>e.im))throw Error('petak peta tidak termuat');for(const e of a)e.ok=!!e.im;antre.length=0;
    if(m=='night'){malamT=malamKe=malam=1;seragam.uMalam.value=1}}
  requestAnimationFrame(gelung);(window.requestIdleCallback||setTimeout)(()=>siapAset());
  return{aset,siapAset,data,rig,ke,lapis,ukuran,gambar,tunjuk,tandai,tambahPin,dekatkan,
    warnaLatar(a,b){latarS=heks(a);latarM=heks(b);gambar()},kabut(v){kabutKe=v},
    posisi(p){Object.assign(rig,bersih(p));diamkan();terbang=false;gambar()},
    penuh(lama=1700){ke({x:35,y:0,z:2,d:jarak(sMin()),ox:0,oy:0},lama)},
    bidang:(n,d,w,y)=>bidang(n,d,w,y),warnaPilih(w){warnaPilih=w},
    ikuti(f,lama){ikut=f;if(lama)tempo=lama},tempo(v){tempo=v},
    sorot(peta={},w=0,r=0){for(const k in lapis)lapis[k].userData.t=peta[k]||0;warnaiKe=w;redupKe=r;gambar()},
    saring(tipe){const abu=[...heks(malamKe?'#1b2b45':'#8f979f'),90];for(const t in warnaRumah){const c=warnaRumah[t];c.t=!tipe||tipe.has(t)?[...heks(WARNA[t]),255]:abu;c.c??=c.t}gambar()},
    pin(...n){grupPin=new Set(n);gambar()},
    malam(v){malamKe=v?1:0;gambar()},get sedangMalam(){return malamKe==1},
    bebas(v){bebas=v;sisaZoom=0;laju=[0,0];titik.clear();kanvas.classList.toggle('bebasGerak',v);kanvas.style.touchAction=v?'none':'pan-y';if(!v)diamkan()},
    arus:{pasang:pasangArus,deras(v){derasKe=v},maju(v){v=Math.min(1,v);if(v!=majuAir){majuAir=v;gambar(1)}}},
    get diam(){return!terbang&&!kotor},simpan}}

// pengganti js/aliran.js: antarmukanya sama
export function pasangAliran(T,alir){T.arus.pasang(alir);return{deras:T.arus.deras,maju:T.arus.maju,malam(){T.gambar(1)},lepas(){}}}
