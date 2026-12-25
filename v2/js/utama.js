// Halaman Galur Hirup: air dan koridor hijau menuntun cerita. Kamera menyusuri sungai (tema), naik sampai tulang punggung
// biru-hijau terbaca utuh (konsep), lalu tiap lapisan kawasan, isi bangunan, jaringan, foto, dan tujuan.
import {buatTapak,WARNA,pasangAliran} from './peta.js';
import {buatRumah} from '../../js/rumah.js';
import {buatRuang,layarRender,ambilTeks,HTML} from '../../js/ruang.js';
import {el,$,$$,akar,gelap,json,angka,rapat,seg,tekan,tenang,sempit,DER,lensa,besar,layarBuka} from '../../js/alat.js';
import {W,BAB,LAHAN,GALERI,JARINGAN,ORANG,KULIAH,BIO,PROFIL,KONTAK,PROSES as PROSES_AWAL,STATUS,RUMIJA,RAPI,DOK,INDUK} from '../../js/isi.js';

const PROSES=[...PROSES_AWAL.slice(0,-1),'The whole site is then rendered by day and by night at 36 pixels per meter, and cut into tiles so the map stays sharp up close.'];
const isi=$('#isi'),latar=$('.latar'),panggung=$('#panggung'),kanvas=$('#kanvas'),lihat=$('#lihat'),foto=$('.foto');
const [data,tipe,fasilitas,{hijau:HIJAU,alir:ALIR}]=await Promise.all(['data/tapak.json','data/tipe.json','data/fasilitas.json','data/alir.json'].map(json));
const lokasi=id=>fasilitas.lokasi.find(q=>q.id==id);

// ---------- halaman ----------
const LOGO_ISI='<img src="img/logo_tanda.webp" alt="" width="1472" height="828"><i></i>';
const IKON='<svg viewBox="0 0 24 24" aria-hidden="true"><g class="surya"><circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M5.4 18.6l1.8-1.8M16.8 7.2l1.8-1.8"/></g><path class="bulan" d="M20 14.2A8.4 8.4 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2z"/></svg>';
const tabel=a=>`<dl class="tabel">${a.map(([w,n,v])=>`<div><dt><i style="background:${w}"></i>${rapat(n)}</dt><dd>${rapat(v)}</dd></div>`).join('')}</dl>`;
const kartuBab=b=>b.id=='places'?`<section data-k="places"><div class="tahan"><div class="kaca lembar"><h2>Shared places, room by room</h2>${seg('tingkat',[['P','Center'],['S','Subcenters'],['L','Neighborhoods']],'Facility tier')}${seg('lokasi',[],'Location','angka')}<div class="gedung" role="group" aria-label="Building"></div><p class="info"></p><div class="segmen lapis" role="group" aria-label="Open up the building"></div></div>${HTML}</div></section>`
  :`<section data-k="${b.id}"${b.kanan?' class="kanan"':''}><div class="tahan"><div class="kaca lembar"><h2>${b.judul}</h2>${b.teks.map(t=>`<p>${rapat(t)}</p>`).join('')}${b.ket?`<ul class="ket">${b.ket.map(([w,n])=>`<li><i style="background:${w}"></i>${n}</li>`).join('')}</ul>`:''}${b.tabel?tabel(b.tabel):''}</div></div></section>`;
isi.innerHTML=`<div class="gulung">
  <section data-k="overview"><div class="tahan"><h1 class="logo" role="img" aria-label="Galur Hirup">${LOGO_ISI}</h1><div class="kaca lembar"><p class="makna">A line of life inspired by the flow of a river, and a symbol of homes that last across generations.</p><p>A 37.95-hectare housing site plan in Mengger, Bandung Kidul, Indonesia. Click any of its 505 houses.</p><button class="utama jelajahi">Explore the map</button></div></div></section>
  <section data-k="theme" class="kanan"><div class="tahan"><div class="kaca lembar judulTema"><h2>In the <em class="biru">Flow</em>, Connected with <em class="hijau">Space</em></h2></div></div></section>
  <section data-k="spine"><div class="tahan"><div class="kaca lembar"><h2 class="tebal"><em class="biru">Blue</em>-<em class="hijau">Green</em> Spine</h2><p>The flow of the water and the green corridor form the framework for the homes, the open spaces, and the links that connect the site.</p></div></div></section>
  ${BAB.map(kartuBab).join('')}
  <section data-k="inside"><div class="tahan"><div class="kaca lembar"><h2>Lift the roof, look inside</h2>${seg('tipe',['T1','T2','T3'].map(t=>[t,tipe[t].nama]),'House type')}${seg('varian',[['Couple','Semi-detached'],['Hook','Corner house']],'House variant')}<p class="info"></p><div class="segmen lapis" role="group" aria-label="Open up the house"></div></div>${HTML}</div></section>
  <section data-k="networks"><div class="tahan"><div class="kaca lembar jaringan"><h2>Four networks that serve every street</h2>${seg('jar',JARINGAN.map((j,i)=>[i,j[1]]),'Choose a network','dua')}<p></p><dl class="fakta"></dl><ul class="ket garis"></ul></div><button class="kaca bingkai" aria-label="Enlarge this map"><span class="petaJar">${JARINGAN.map(j=>`<img src="img/n_${j[0]}.webp" alt="${j[1].replace('Roads','Road')} network plan" loading="lazy" width="2298" height="2096">`).join('')}</span></button></div></section>
  <section data-k="land"><div class="tahan"><div class="kaca lembar"><h2>${rapat('How the 37.95 hectares are used')}</h2><dl class="batang">${LAHAN.map(([n,p,w])=>`<div style="--c:${w};--w:${p/50.9*100}%"><dt>${n}</dt><dd>${p}%</dd><i></i></div>`).join('')}</dl></div></div></section>
  <section data-k="gallery" style="height:${GALERI.length*62+80}vh"><div class="tahan"><div class="kaca lembar film"><p aria-live="polite"></p><div>${GALERI.map(([k,c],i)=>`<button data-v="${i}" aria-label="${c}"><img src="img/r_${k}_k.webp" alt="" loading="lazy"></button>`).join('')}</div></div></div></section>
  <section data-k="about"><div class="tahan"><div class="kaca lembar"><div class="orang"><img class="pasfoto" src="img/profil.webp" alt="Portrait of ${ORANG}" width="480" height="600" loading="lazy"><h2>${ORANG}</h2></div><div class="bio">${BIO.map(t=>`<p>${t}</p>`).join('')}</div><dl class="profil">${PROFIL.map(([n,t])=>`<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl><ul class="kontak" aria-label="Contact">${KONTAK.map(([n,t,l])=>`<li><span>${n}</span><a href="${l}" target="_blank" rel="noopener">${t}</a></li>`).join('')}</ul></div><div class="kaca lembar"><h2>From lines to a model</h2><ol class="proses">${PROSES.map(t=>`<li>${rapat(t)}</li>`).join('')}</ol></div></div></section>
  <section data-k="end"><div class="tahan"><div class="kaca lembar tujuan"><h2>A <b>lush</b>, <b>comfortable</b> neighborhood that makes daily life easy and brings neighbors together</h2><div><div class="logo" role="img" aria-label="Galur Hirup">${LOGO_ISI}</div><p>${KULIAH}</p></div><p class="catatan">The building setback of half the road right-of-way and the 5 m river setback are studio decisions, not the result of a check against local regulations. Buildings around the site: © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>, ODbL license.</p><button class="utama atas">Back to the top</button></div></div></section>
</div>
<form class="kaca pil cari" role="search" hidden><input list="daftarLot" placeholder="Lot, e.g. T2-010" aria-label="Lot number" autocomplete="off" spellcheck="false"><datalist id="daftarLot"></datalist><button>Search</button><div class="segmen saring" role="group" aria-label="Show house types">${['T1','T2','T3'].map(t=>`<button data-t="${t}" aria-pressed="false"><i style="background:${{T1:W.air,T2:W.airMuda,T3:W.hijau}[t]}"></i>${tipe[t].nama}</button>`).join('')}</div></form>
<div class="kaca pil kendali" hidden><button aria-label="Zoom in">+</button><button aria-label="Zoom out">−</button><button>Whole site</button><button class="mode" role="switch" aria-label="Night mode">${IKON}</button></div>
<div class="kaca lembar rinci" hidden aria-live="polite"></div>
<div class="kaca dok"><nav aria-label="Parts of the page">${DOK.map(([k,n])=>`<a href="v2/#${k}" data-k="${k}">${n}</a>`).join('')}<i></i></nav><button class="mode" role="switch" aria-label="Night mode">${IKON}</button></div>
<button class="kaca kembali" hidden>Back to the page</button>`;
foto.innerHTML=GALERI.map(([,c])=>`<img alt="${c}">`).join('');
const q=s=>$(s,isi),sec=k=>q(`section[data-k=${k}]`),jeda=ms=>new Promise(r=>setTimeout(r,ms));
for(const k of $$('.kaca',isi))lensa(k,k.matches('.dok,.pil,button')?4:7);
$('#daftarLot').append(...data.kavling.map(k=>k.id).sort().map(value=>el('option',{value})));

// ---------- model tapak ----------
const muat=$('#muat');let dimuat=0,T=null;
try{T=await buatTapak({kanvas,wadah:panggung,data,maju:k=>{dimuat+=k;$('progress').value=Math.min(.97,dimuat/1641181)}});muat.remove()}
catch(e){console.error(e);muat.firstElementChild.textContent='The map could not load in this browser. You can still read the rest of the page.';$('progress').remove();setTimeout(()=>muat.remove(),6000)}

// ---------- kamera: satu bingkai per bagian; di antaranya kamera mengikuti gulir ----------
const bagian=$$('.gulung section',isi).map(e=>({e,k:e.dataset.k})),B=k=>bagian.find(b=>b.k==k);
const kiri=()=>sempit()?{ox:0,oy:-.17}:{ox:.13,oy:-.03},kanan=()=>sempit()?{ox:0,oy:-.17}:{ox:-.13,oy:-.03},pusat=data.fasilitas[0];
const contoh=data.kavling.filter(k=>k.t=='T1'&&k.v=='Couple').map(k=>data.inst[k.i]).sort((a,b)=>Math.hypot(a[1]-60,a[3]-60)-Math.hypot(b[1]-60,b[3]-60))[0];
// menyusuri sungai dari utara ke hilir; arah kamera memakai garis singgung yang panjang supaya beloknya halus
const sungai=ALIR[0],titik=u=>{const f=Math.max(0,Math.min(1,u))*(sungai.length-1),i=Math.min(sungai.length-2,Math.floor(f)),t=f-i,a=sungai[i],b=sungai[i+1];return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]};
const susur=p=>{const u=.13+p*.55,a=titik(u-.09),b=titik(u+.11),c=titik(u+.02);return{x:c[0],y:3,z:c[1],d:150,a:Math.atan2(a[0]-b[0],a[1]-b[1]),e:17*DER,ox:sempit()?0:-.13,oy:sempit()?-.1:.02}};
const lembut=t=>{t=Math.min(1,Math.max(0,t));return t*t*t*(t*(t*6-15)+10)};
// bagian yang membahas lapisan kawasan memakai pandangan peta yang hampir sama, jadi yang berganti hanya lapisannya
const peta=(a,e)=>({x:35,y:0,z:5,d:sempit()?1290:1365,a:a*DER,e:e*DER,ox:sempit()?0:.045,oy:sempit()?-.17:-.035});
const K={theme:susur,
  // layar pembuka: tapak di bawah logo; begitu digulir logonya memudar dan kamera mendekat
  overview:p=>{const w=lembut(p/.8),a=(x,y)=>x+(y-x)*w;return{x:a(10,40),y:0,z:a(0,-30),d:a(sempit()?1330:1090,900),a:-32*DER,e:a(sempit()?24:15,19)*DER,ox:sempit()?0:a(0,.05),oy:sempit()?a(.03,-.06):a(.17,.05)}},
  spine:()=>peta(0,60),
  water:()=>({x:225,y:0,z:175,d:760,a:48*DER,e:24*DER,...kanan()}),
  parks:()=>({x:150,y:0,z:70,d:430,a:-34*DER,e:32*DER,...kiri()}),
  center:()=>({x:pusat.x,y:6,z:pusat.z,d:215,a:-38*DER,e:20*DER,...kanan()}),
  facilities:()=>peta(5,54),
  places:()=>({x:pusat.x,y:6,z:pusat.z,d:150,a:-20*DER,e:28*DER,ox:0,oy:0}),
  roads:()=>peta(3,58),
  houses:()=>peta(-4,52),
  inside:()=>({x:contoh[1],y:2,z:contoh[3],d:52,a:contoh[4]-.42,e:24*DER,ox:sempit()?0:.07,oy:-.03}),
  networks:()=>({x:10,y:0,z:0,d:1000,a:0,e:80*DER,ox:0,oy:0}),
  land:()=>peta(2,57),
  gallery:()=>({x:10,y:0,z:0,d:1000,a:0,e:60*DER,ox:0,oy:0}),
  about:()=>({x:20,y:0,z:0,d:sempit()?1100:980,a:24*DER,e:26*DER,ox:0,oy:sempit()?-.2:-.03}),
  end:()=>({x:60,y:0,z:20,d:900,a:58*DER,e:21*DER,...kiri()})};
const AYUN={overview:.1,spine:.06,water:.08,parks:.12,center:.16,about:.1,end:.1};
// lapisan per bagian: [bidang, warna rumah, pucat]
const RATA=.86,S={theme:[{}],spine:[{AIR:.95},0,.94],water:[{AIR:.9},0,.8],parks:[{RTH:.95,AIR:.45},0,.8],facilities:[{SP:.95,PL:.95,AIR:.3},0,RATA],roads:[{H1:.95,H2:.95,H3:.9},0,RATA],houses:[{T1:.5,T2:.5,T3:.5},.95,RATA],
  land:[{T1:.85,T2:.85,T3:.85,H1:.9,H2:.9,H3:.9,RTH:.95,AIR:.95,SP:.95,PL:.95},0,.9],end:[{}]},DERAS={overview:.55,theme:1,spine:1,water:1,parks:.7,center:.4,about:.6,end:.8};
let layar=1,punya='';  // punya: bagian yang sedang memakai penampil 3D
const ukur=()=>{layar=q('.tahan').offsetHeight;for(const b of bagian){const r=b.e.getBoundingClientRect();b.a=Math.max(0,r.top+scrollY);b.z=b.a+r.height-layar}
  const h=lihat.clientHeight||layar;lihat.dataset.bebas=sempit()?punya=='places'&&gedung()?.tapak?`76 0 ${Math.round(h*.49)} 0`:`150 0 ${Math.round(h*.44)} 0`:punya=='places'?`84 ${gedung()?.tapak?40:250} 130 345`:`84 150 130 ${Math.round(Math.min(300,innerWidth*.2))}`};
const letak=()=>{const y=scrollY;let i=0;while(i<bagian.length-1&&y>=bagian[i+1].a)i++;const b=bagian[i],n=bagian[i+1];return{i,t:n&&y>b.z?(y-b.z)/(n.a-b.z):0,p:Math.min(.9999,Math.max(0,(y-b.a)/Math.max(1,b.z-b.a)))}};

// ---------- warna tema, aliran sungai, dan nama tempat ----------
let aliran=null,warnaTapak=()=>{};
if(T){Object.assign(WARNA,{T1:W.air,T2:W.airMuda,T3:W.hijau,H1:W.air,H2:W.airMuda,H3:W.hijau,SP:W.air,PL:W.hijau,AIR:W.air});T.bidang('RTH',HIJAU,W.hijau,.3);
  const L=LAHAN.map(x=>x[2]),lahan={T1:L[0],T2:L[0],T3:L[0],H1:L[1],H2:L[1],H3:L[1],RTH:L[2],AIR:L[3],SP:L[4],PL:L[4]};
  warnaTapak=k=>{const w=k=='land'?lahan:{...WARNA,RTH:W.hijau};for(const n in T.lapis)if(w[n])T.lapis[n].material.color.set(w[n])};
  warnaTapak();T.saring();T.lapis.AIR.position.y=-.65;T.warnaPilih('#2f6bff');T.warnaLatar('#c9dcf0','#0a1733');aliran=pasangAliran(T,ALIR)}
const NAMA=f=>f.id=='PUSAT'?'Town center':f.id.startsWith('SP')?`Subcenter ${f.id[2]}`:`Neighborhood ${+f.id.slice(2)}`;
if(T){const pin=(n,x,y,z,g,klik)=>T.tambahPin(el('button',{onclick:klik,className:g=='pl'?'':'utamaPin'},n),x,y,z,g);
  for(const f of data.fasilitas)pin(f.id=='PUSAT'?'Center':NAMA(f),f.x,f.id=='PUSAT'?30:10,f.z,f.id=='PUSAT'?'pusat':f.id.startsWith('SP')?'sp':'pl',()=>{jelajah(true);rinciFasilitas(f)});
  for(const[n,x,z,g]of[['Retention lake',412,334,'danau'],['South gate',-64.5,240.7,'gerbang'],['East gate',416.7,15.2,'gerbang']])pin(n,x,g=='danau'?2:10,z,g,()=>{jelajah(true);T.ke({x,z,y:0,d:170,e:.55,ox:0,oy:0})})}
const PIN={facilities:()=>sempit()?['pusat','sp']:['pusat','sp','pl'],roads:()=>['gerbang'],water:()=>['danau']};

// ---------- keadaan yang mengikuti gulir ----------
let kini='',bebas=false,jr=-1,gi=-1;const LOGO=q('h1.logo'),nav=q('.dok nav');
function dok(k){const a=$(`.dok [data-k=${INDUK[k]||k}]`,isi);$$('a',nav).forEach(x=>x==a?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));$('i',nav).style.cssText=`left:${a.offsetLeft}px;width:${a.offsetWidth}px`;nav.scrollTo({left:a.offsetLeft-nav.clientWidth/2+a.offsetWidth/2,behavior:tenang?'auto':'smooth'})}
function gulir(){if(bebas)return;const{i,t:u,p}=letak(),k=bagian[Math.min(bagian.length-1,i+(u>.5))].k;
  if(k!=kini){kini=k;dok(k);latar.classList.toggle('dalam',k in RUANG);latar.classList.toggle('potret',k=='gallery');for(const n in RUANG)RUANG[n].aktif(n==k);if(k in RUANG)pakai(k);
    warnaTapak(k);T?.sorot(...(S[k]||[]));T?.pin(...(PIN[k]?.()||[]));aliran?.deras(DERAS[k]||0)}
  LOGO.style.opacity=k=='overview'?Math.max(0,1-p*2.6):0;T?.kabut(k=='overview'?Math.max(0,1-p*2.2):0);LOGO.style.scale=1-Math.min(.12,p*.3);
  const di=n=>bagian[i].k==n?p:bagian[i+1]?.k==n?0:-1;
  const sp=di('spine');if(sp>=0&&k=='spine'){const h=sp>.34;aliran?.maju(tenang?1:.12+sp*2.2);if(T)T.lapis.RTH.userData.t=h?.95:0;T?.gambar()}else aliran?.maju(1);
  const a=di('inside');if(a>=0){const l=LAPIS(st.t),v=l[Math.floor(a*l.length)][0];if(v!=st.l){st.l=v;RUANG.inside.lapis(v);if(punya=='inside')V?.atur(v,st.u)}}
  const b=di('networks');if(b>=0)jar(Math.floor(b*JARINGAN.length));const c=di('gallery');if(c>=0)potret(Math.floor(c*GALERI.length))}
// di dalam satu bagian panelnya diam, jadi pindah langkah cukup menggeser posisi gulir
const langkah=(k,i,n)=>{const b=B(k);scrollTo({top:b.a+(i+.5)/n*(b.z-b.a),behavior:'instant'});gulir()};
let tunda=0;function ke(k){const b=B(k),y=k=='overview'?0:b.a+Math.min(.1*layar,Math.max(0,b.z-b.a)*.1);
  if(tenang||Math.abs(y-scrollY)<layar*1.8){scrollTo({top:y,behavior:tenang?'instant':'smooth'});return}
  const G=q('.gulung').classList;clearTimeout(tunda);G.add('lompat');T?.tempo(2300);setTimeout(()=>{scrollTo({top:y,behavior:'instant'});gulir();setTimeout(()=>G.remove('lompat'),260)},240);tunda=setTimeout(()=>T?.tempo(1000),2800)}
$$('a',nav).forEach(a=>a.onclick=e=>{e.preventDefault();ke(a.dataset.k)});q('.atas').onclick=()=>ke('overview');

// ---------- rumah dan fasilitas: satu penampil 3D dipakai bergantian ----------
let V=null,vGagal=false;const render=layarRender($('.render')),ruangRumah={};
function penampil(){if(V||vGagal)return V;try{V=buatRumah({kanvas:$('#kanvasRumah'),wadah:lihat,aset:T?.aset||{},pesan:x=>$('#pesan').textContent=x,pilihGedung:i=>{if(punya=='places')bukaFasilitas(sf.id,i)}});V.malam(gelap())}catch(e){console.error(e);vGagal=true;for(const n in RUANG)RUANG[n].segar()}return V}
const st={t:'T1',v:'Couple',u:'AB',l:3,lot:null},sf={id:'PUSAT',g:-1,l:1};
const LAPIS=t=>tipe[t].lantai>1?[[3,'Exterior'],[2,'Upper'],[1,'Ground']]:[[3,'Exterior'],[1,'Ground']];
const inn=()=>tipe.interior[st.t+'_'+st.v],UNIT={Couple:[['AB','Pair'],['A','Unit A'],['B','Unit B']],Hook:[['Kanan','Right-hand'],['Kiri','Left-hand']]};
const RUANG={
  inside:buatRuang({sec:sec('inside'),latar,render,saatZum:f=>V?.dekatkan(f),saatUnit:u=>{st.u=u;st.lot=null;if(punya=='inside')V?.atur(st.l,u);isiRumah()},
    saatLapis(l){const L=LAPIS(st.t);st.l=l;if(punya=='inside')V?.atur(l,st.u);langkah('inside',L.findIndex(x=>x[0]==l),L.length)},
    saatRuang(l,r){if(punya!='inside'||!V)return;if(r)V.ruang(r.k,l,inn().tinggi[l],st.u=='AB'?'A':st.u);else V.atur(st.l,st.u)}}),
  places:buatRuang({sec:sec('places'),latar,render,saatZum:f=>V?.dekatkan(f),saatUnit(){},
    saatLapis(l){sf.l=l;if(punya=='places')V?.atur(l,'Kanan')},
    saatRuang(l,r){if(punya!='places'||!V)return;if(r?.k)V.ruang(r.k,l,0,'Kanan');else V.atur(sf.l,'Kanan')}})};
// v: Couple = dua rumah menempel, Hook = rumah sudut yang berdiri sendiri
function isiRumah(){const n=inn(),t=tipe[st.t],u=st.u=='AB'?'A':st.u,den=l=>n.denah.replace('{unit}',u).replace('{lantai}',l),L=LAPIS(st.t);
  tekan(q('[data-g=tipe]'),st.t);tekan(q('[data-g=varian]'),st.v);
  $('.info',sec('inside')).textContent=rapat(`${st.lot?`Lot ${st.lot}. `:''}${st.v=='Couple'?`${t.Couple} houses joined in pairs on ${t.kavling} lots.`:`${t.Hook} standalone corner houses facing two streets.`} ${n.isi[0].toUpperCase()+n.isi.slice(1)}. ${n.luas} each, not including the carport, terraces, and balconies.`);
  const g=GALERI.find(x=>x[0]==st.t.toLowerCase());
  RUANG.inside.pasang({kunci:st.t+st.v,n:`${t.nama} ${st.v=='Couple'?`semi-detached house, unit ${u}`:`corner house, ${u=='Kiri'?'left-hand':'right-hand'} version`}`,ada3d:!vGagal,lapis:L,unit:UNIT[st.v],u:st.u,denah:Object.fromEntries(L.slice(1).map(([l])=>[l,den(l)])),
    ruang:async l=>(await(ruangRumah[n.ruang]??=json(n.ruang)))[l],foto:(l,r)=>n.foto[r]||null,luar:st.t+st.v=='T2Couple'?['t2c_luar_couple','Type 2 semi-detached pair']:st.t=='T2'?null:['r_'+g[0],g[1]],potong:l=>n.potong+l,kecil:true,satu:t.lantai==1?'house':null},st.l)}
let urutV=0;async function muatRumah(){const n=inn(),no=++urutV,{t,v}=st;V?.atur(st.l,st.u);const r=await(ruangRumah[n.ruang]??=json(n.ruang));await T?.siapAset();if(no==urutV)await V?.muat(t,v,n,r)}
function aturRumah(t,v,u,lot=null){const ganti=v!=st.v;Object.assign(st,{t,v,lot,u:u||(ganti?UNIT[v][0][0]:st.u)});st.l=0;isiRumah();if(punya=='inside')muatRumah();gulir();if(!st.l){st.l=3;RUANG.inside.lapis(3);if(punya=='inside')V?.atur(3,st.u)}}
$$('[data-g=tipe] button',isi).forEach(b=>b.onclick=()=>aturRumah(b.dataset.v,st.v));$$('[data-g=varian] button',isi).forEach(b=>b.onclick=()=>aturRumah(st.t,b.dataset.v));

const tingkat=id=>id=='PUSAT'?'P':id.startsWith('SP')?'S':'L',gedung=()=>lokasi(sf.id).bangunan[sf.g];
// tiap lokasi dibuka dari site plan 3D: semua bangunannya terlihat dari atas dengan atap terbuka, lalu bisa dipilih satu per satu
const awalF=()=>0;for(const L of fasilitas.lokasi)L.bangunan[0].m={f:`model/situs_${L.id}.gltf.json`,lantai:Math.max(...L.bangunan.map(b=>b.m?.lantai||1)),atap:1,situs:1};
let situsnya;const situs=async id=>{const s=(await(situsnya??=json('data/situs.json').catch(e=>{situsnya=null;throw e})))[id],L=lokasi(id);for(const t of s.item){const i=L.bangunan.findIndex(b=>b.kode?.includes(t.kode));t.i=i<0?null:i;t.n=i<0?'':L.bangunan[i].n}return s};
const luasRuang={};const ruangF=(G,l)=>luasRuang[G.p+l]??=ambilTeks(G.denah[l-1].f).then(t=>{const a=new Map(),d=new DOMParser().parseFromString(t,'image/svg+xml');for(const g of d.querySelectorAll('g.ruang')){const n=g.dataset.ruang;if(!n)continue;const x=a.get(n)||{n,m:0,c:0,k:fasilitas.ruang[G.p]?.[l]?.find(r=>r.n==n)?.k};x.m+=+g.dataset.luas||0;x.c++;a.set(n,x)}return[...a.values()]}).catch(e=>{delete luasRuang[G.p+l];throw e});
function bukaFasilitas(id,g=awalF(id)){const L=lokasi(id),G=L.bangunan[g],p=sec('places'),k=tingkat(id),lain=id!=sf.id||sf.g<0;Object.assign(sf,{id,g,l:G.m?.atap?1:3});
  tekan($('[data-g=tingkat]',p),k);const seb=fasilitas.lokasi.filter(x=>tingkat(x.id)==k),lk=$('[data-g=lokasi]',p);lk.hidden=seb.length<2;
  lk.replaceChildren(...seb.map(x=>{const b=el('button',{onclick:()=>bukaFasilitas(x.id),'aria-label':x.n},String(+x.id.slice(2)||''));b.dataset.v=x.id;return b}));tekan(lk,id);
  const D=$('.gedung',p);if(lain){D.replaceChildren(...L.bangunan.map((b,i)=>{const e=el('button',{onclick:()=>bukaFasilitas(id,i)},b.n,el('small',{},`${angka(b.luas)} m²${b.jumlah>1?` × ${b.jumlah}`:''}`));e.dataset.v=i;return e}));D.scrollTop=D.scrollLeft=0}tekan(D,g);
  $('.info',p).textContent=G.tapak?`${L.n}, seen from above. Click any building to look inside it.`:rapat(G.ket||'');$('.info',p).hidden=!G.tapak&&!G.ket;
  RUANG.places.pasang({kunci:id+g,n:`${G.n}, ${L.n}`,ada3d:!!G.m&&!vGagal,lapis:!G.m?[]:G.m.lantai==2?[[3,G.tapak?'Roofs on':'Exterior'],[2,'Upper'],[1,'Ground']]:G.m.atap?[[3,G.tapak?'Roofs on':'Exterior'],[1,G.tapak?'Roofs off':'Roof off']]:[],
    tapak:G.tapak?kode=>{const i=L.bangunan.findIndex(x=>x.kode?.includes(kode));return i<0?null:{n:L.bangunan[i].n,f:()=>bukaFasilitas(id,i)}}:null,denah:Object.fromEntries(G.denah.map((d,i)=>[i+1,d.f])),
    ruang:l=>ruangF(G,l),foto:(l,r)=>{const f=fasilitas.foto[G.p]?.[l]?.[r];return f?`fr_${G.p}_lt${l}_${f}`:null},luar:null,potong:l=>`fp_${G.p}_${l}`,atas:!fasilitas.ruang[G.p],satu:G.denah.length<2?G.n.toLowerCase().replace('jami mosque','Jami Mosque'):null},sf.l);
  if(punya=='places'){ukur();muatFas()}}
function muatFas(){const G=gedung();if(!G.m||!V)return;V.atur(sf.l,'Kanan');if(V.tampil()!=G.m.f||V.minta!=G.m.f){V.minta=G.m.f;if(G.m.situs)situs(sf.id).then(s=>{if(V.minta==G.m.f)V.muatFas(G.m.f,s)}).catch(e=>{console.error(e);V.minta='';$('#pesan').textContent='The 3D site plan could not load. The 2D plan still works.'});else V.muatFas(G.m.f)}}
$$('[data-g=tingkat] button',isi).forEach(b=>b.onclick=()=>bukaFasilitas(fasilitas.lokasi.find(x=>tingkat(x.id)==b.dataset.v).id));
// penampil berpindah tangan saat bagiannya mendekat
function pakai(k){if(punya==k)return;punya=k;ukur();if(!penampil())return;if(k=='inside')V.minta='',muatRumah();else muatFas()}
isiRumah();bukaFasilitas('PUSAT');
{const o=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting&&!(kini in RUANG))pakai(e.target.dataset.k)},{rootMargin:'90% 0px'});o.observe(sec('inside'));o.observe(sec('places'))}
// roda dan usapan di atas model tetap menggulir halaman; seret mendatar memutar modelnya
const kr=$('#kanvasRumah');addEventListener('wheel',e=>{if(e.target==kr&&!e.ctrlKey)e.stopPropagation()},{capture:true,passive:true});
const sentuh=()=>{if(kr.style.touchAction!='pan-y')kr.style.touchAction='pan-y'};new MutationObserver(sentuh).observe(kr,{attributes:true,attributeFilter:['style']});sentuh();

// ---------- jaringan dan foto ----------
function jar(i){if(i==jr)return;jr=i;const[k,n,t,a,l]=JARINGAN[i],s=sec('networks');$('p',s).textContent=rapat(t);$('.fakta',s).replaceChildren(...a.map(([x,y])=>el('div',{},el('dd',{},rapat(x)),el('dt',{},y))));
  $('.ket',s).replaceChildren(...l.map(([w,x,b])=>el('li',{},el('i',{className:b||'',style:`background:${w}`}),rapat(x))));$$('.petaJar img',s).forEach((x,n)=>x.classList.toggle('kini',n==i));tekan($('[data-g=jar]',s),i);
  $('.bingkai',s).onclick=()=>besar(`img/n_${k}.webp`,`${n.replace('Roads','Road')} network plan. Click the image to enlarge it.`)}
$$('[data-g=jar] button',isi).forEach((b,i)=>b.onclick=()=>langkah('networks',i,JARINGAN.length));jar(0);
const F=$$('img',foto),urlFoto=k=>`img/r_${k}${gelap()?'_m':''}.webp`;function potret(i){if(i==gi)return;gi=i;for(const n of[i,i+1,i-1])if(F[n]&&!F[n].dataset.foto){F[n].dataset.foto=GALERI[n][0];F[n].src=urlFoto(GALERI[n][0])}
  F.forEach((x,n)=>x.classList.toggle('kini',n==i));q('.film p').textContent=GALERI[i][1];tekan(q('.film div'),i);const f=q('.film div'),b=f.children[i];f.scrollTo({left:b.offsetLeft-f.clientWidth/2+b.offsetWidth/2,behavior:tenang?'auto':'smooth'})}
$$('.film button',isi).forEach((b,i)=>b.onclick=()=>langkah('gallery',i,GALERI.length));

// ---------- jelajah bebas: dari tombol, atau dengan mengeklik model di bagian mana pun ----------
const rinci=q('.rinci'),cari=q('.cari'),kendali=q('.kendali'),kav=new Map(data.kavling.map(k=>[k.id,k])),fas=new Map(data.fasilitas.map(f=>[f.id,f]));let saring=new Set();
const PETUNJUK=()=>matchMedia('(pointer:coarse)').matches?'Drag to move and pinch to zoom. Tap any house or facility to see its data.':'Drag to move and scroll to zoom. Click any house or facility to see its data.';
const petunjuk=t=>rinci.replaceChildren(el('p',{},t||PETUNJUK()));
function jelajah(v){if(!T||v==bebas)return;bebas=v;isi.classList.toggle('bebas',v);akar.classList.toggle('kunci',v);q('.gulung').inert=v;for(const x of[q('.kembali'),rinci,cari,kendali])x.hidden=!v;
  if(v){warnaTapak();latar.classList.remove('dalam','potret');aliran?.maju(1);aliran?.deras(.5);T.sorot();T.pin(...(sempit()?['pusat','sp','danau','gerbang']:['pusat','sp','pl','danau','gerbang']));T.bebas(true);petunjuk()}
  else{saring.clear();terapSaring();T.tandai(null);T.bebas(false);T.saring();kini='';gulir()}}
function terapSaring(){for(const b of $$('[data-t]',cari))b.setAttribute('aria-pressed',saring.has(b.dataset.t));T.saring(saring.size?saring:null);T.sorot(Object.fromEntries([...saring].map(t=>[t,.4])),saring.size?.9:0)}
$$('[data-t]',cari).forEach(b=>b.onclick=e=>{e.preventDefault();const t=b.dataset.t;saring.has(t)?saring.delete(t):saring.add(t);terapSaring()});
const tutup=()=>{T.tandai(null);T.ke({ox:0,oy:0},1100);petunjuk()};
const daftar=a=>el('dl',{className:'tabel'},...a.map(([x,y])=>el('div',{},el('dt',{},x),el('dd',{},y))));
const isiRinci=(...x)=>{rinci.replaceChildren(...x,el('button',{className:'silang','aria-label':'Close details',onclick:tutup},'×'));rinci.scrollTop=0};
const kotakRumah=(k,i)=>{const c=Math.cos(i[4]),s=Math.sin(i[4]),w=k.W/2+1,d=k.D/2+1;return[[-w,-d],[w,-d],[w,d],[-w,d]].map(([x,z])=>[i[1]+x*c+z*s,i[3]-x*s+z*c])};
function rinciRumah(k){const i=data.inst[k.i],t=tipe[k.t],n=tipe.interior[k.t+'_'+k.v],u=k.v=='Hook'?k.m:k.m=='mirror'?'B':'A',std={T1:[18,11.7],T2:[15,9],T3:[12,12.5]}[k.t];T.tandai(k.lot||kotakRumah(k,i),k.id);T.ke({x:i[1],y:2,z:i[3],d:95,e:26*DER,...kiri()},1700);
  const a=[];if(k.luas)a.push(['Lot area',`${angka(k.luas)} m²`]);a.push(k.l&&k.d?['Lot size',`${angka(k.l,1)} × ${angka(k.d,1)} m`]:['Standard lot',t.kavling],['Building',`${t.lantai} floor${t.lantai>1?'s':''}, ${angka(k.W,1)} × ${angka(k.D,1)} m`],['Access road',`${k.j}, ${RUMIJA[k.j]} m wide`],['Position',STATUS[k.s]||k.s]);
  if(k.p&&kav.has(k.p))a.push(['Paired with',el('button',{className:'taut',onclick:()=>rinciRumah(kav.get(k.p))},k.p)]);
  isiRinci(el('h2',{},`Lot ${k.id}`),el('p',{},`${t.nama}, ${k.v=='Hook'?'corner house':'semi-detached house'}`),daftar(a),el('img',{className:'mini',src:n.denah.replace('{unit}',u).replace('{lantai}',1),alt:`Ground floor plan of ${k.id}`}),
    ...(Math.abs(k.W-std[0])>.3||Math.abs(k.D-std[1])>.3?[el('p',{className:'catatan'},'This is the typical plan. This house differs slightly in size.')]:[]),el('button',{className:'utama',onclick:()=>{jelajah(false);aturRumah(k.t,k.v,u,k.id);ke('inside')}},'Step inside this house'))}
function rinciFasilitas(f){T.tandai(f.lot||null);T.ke({x:f.x,y:3,z:f.z,d:f.id=='PUSAT'?260:f.lot&&f.luas>2000?150:85,e:.6,...kiri()},1900);const j=new Map();
  for(const[n,m]of f.item){const x=(RAPI[n.replace(/ \d$/,'')]||n).replace(/^RTH Tambahan.*/,'Extra garden').replace(/^RTH Taman RW/,'Community garden').replace(/ \d$/,'');j.set(x,(j.get(x)||0)+m)}
  const L=lokasi(f.id);isiRinci(el('h2',{},NAMA(f)),el('p',{},f.id=='PUSAT'?'Serves the whole site from the H1 junction. Land set aside for each use:':`${angka(f.luas)} m², on an ${f.id.startsWith('SP')?'H2':'H3'} road. Land set aside for each use:`),daftar([...j].map(([n,m])=>[n,`${angka(m)} m²`])),
    ...(L?[el('button',{className:'utama',onclick:()=>{jelajah(false);bukaFasilitas(f.id);ke('places')}},'Open the 3D floor plans')]:[]))}
function rinciDanau(){T.tandai(null);T.ke({x:412,z:334,y:0,d:170,e:.55,...kiri()},1700);isiRinci(el('h2',{},'Retention lake'),el('p',{},rapat('7,012 m², at +671 m. Collects runoff on the southeast side of the site and drains out through the southeast outfall.')))}
cari.onsubmit=e=>{e.preventDefault();const i=$('input',cari),v=i.value.trim().toUpperCase().replace(/^T?([123])[\s-]*(X?\d+)$/,(m,a,b)=>`T${a}-${b.startsWith('X')?'X'+b.slice(1).padStart(2,'0'):b.padStart(3,'0')}`),k=kav.get(v);if(k){i.blur();rinciRumah(k)}else petunjuk(`${v?`Lot ${v}`:'That lot'} was not found. Try a number such as T1-020, T2-010, or T3-100.`)};
{const[a,b,c]=$$('button',kendali);a.onclick=()=>T.dekatkan(.6);b.onclick=()=>T.dekatkan(1.65);c.onclick=()=>T.penuh()}
q('.jelajahi').hidden=!T;q('.jelajahi').onclick=()=>{jelajah(true);T.ke({x:20,y:0,z:0,d:850,a:-28*DER,e:38*DER,ox:0,oy:0},1700)};q('.kembali').onclick=()=>jelajah(false);
addEventListener('keydown',e=>{if(e.key=='Escape'&&bebas&&!layarBuka())jelajah(false)});
let turun=null;kanvas.addEventListener('pointerdown',e=>{turun=[e.clientX,e.clientY]});
kanvas.onclick=e=>{if(!T||!turun||Math.hypot(e.clientX-turun[0],e.clientY-turun[1])>6)return;const h=T.tunjuk(e);if(!h){if(bebas)tutup();return}jelajah(true);h.kavling?rinciRumah(h.kavling):h.fasilitas?rinciFasilitas(h.fasilitas):rinciDanau()};
let hv=0;kanvas.addEventListener('pointermove',e=>{if(!T||e.pointerType!='mouse'||e.buttons||performance.now()-hv<70)return;hv=performance.now();const h=T.tunjuk(e);kanvas.style.cursor=h?'pointer':'';kanvas.title=h?.kavling?.id||(h?.fasilitas?NAMA(h.fasilitas):h?.danau?'Retention lake':'')});

// ---------- siang dan malam: satu tombol untuk seluruh halaman dan semua model ----------
function tema(){const m=gelap();akar.classList.toggle('malam',m);$$('.mode',isi).forEach(b=>b.setAttribute('aria-checked',m));T?.malam(m);V?.malam(m);aliran?.malam(m);for(const i of F)if(i.dataset.foto)i.src=urlFoto(i.dataset.foto);
  $$('.film img',isi).forEach((x,n)=>x.src=`img/r_${GALERI[n][0]}${m?'_m':''}_k.webp`);for(const n in RUANG)RUANG[n].segar()}
for(const b of $$('.mode',isi))b.onclick=()=>{const m=gelap()?'light':'dark',ubah=()=>{akar.dataset.mode=m;tema()};try{sessionStorage.setItem('mode',m)}catch{}if(document.startViewTransition&&!tenang)document.startViewTransition(ubah);else ubah()};

// ---------- mulai ----------
history.scrollRestoration='manual';const segarkan=()=>{ukur();kini='';gulir()};ukur();tema();
addEventListener('scroll',gulir,{passive:true});addEventListener('resize',()=>{if(!bebas)segarkan();else ukur()});document.fonts?.ready.then(segarkan);
if(T){T.posisi({...K.overview(0),d:1500,e:.8});T.tempo(2200);tunda=setTimeout(()=>T.tempo(1000),2600);
  T.ikuti(()=>{const{i,t:u,p}=letak(),A=K[bagian[i].k](p),n=bagian[i+1],k={...A},w=lembut(u);if(n){const Z=K[n.k](0);for(const x in A)k[x]=x=='d'?Math.exp(Math.log(A.d)*(1-w)+Math.log(Z.d)*w):x=='a'?A.a+Math.atan2(Math.sin(Z.a-A.a),Math.cos(Z.a-A.a))*w:A[x]+(Z[x]-A[x])*w}
    // selama panel diam, gulir memutar kamera pelan
    if(!tenang)k.d*=1-(AYUN[bagian[i].k]||0)*.7*p*(1-w);return k})}
gulir();
{const LAMA={konsep:'spine',rumah:'inside',fasilitas:'places',galeri:'gallery',prasarana:'networks',tentang:'about'},h=location.hash.slice(1),k=LAMA[h]||h;if(B(k)&&k!='overview'){await jeda(50);ukur();scrollTo({top:B(k).a+.05*layar,behavior:'instant'});gulir()}}
window.uji={T,get V(){return V},RUANG,st,sf,ke,langkah,jelajah,bukaFasilitas,aturRumah};akar.classList.add('siap');
