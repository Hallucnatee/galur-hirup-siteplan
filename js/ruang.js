// Satu panggung untuk rumah dan fasilitas: model 3D, denah 2D, dan render tiap ruang, dengan daftar ruang yang sama.
import {el,$,$$,angka,tekan,besar,gelap,tenang,lensa} from './alat.js';
const simpan={};export const ambilTeks=u=>simpan[u]??=fetch(u).then(r=>r.ok?r.text():Promise.reject(Error(u))).catch(e=>{delete simpan[u];throw e});
const LT={1:'ground floor',2:'upper floor'};
export const HTML=`<div class="pucuk"><div class="kaca pil rupa"><div class="segmen" role="group" aria-label="What to show"><button data-v="3d">3D model</button><button data-v="plan">Floor plan</button><button data-v="render">Renders</button></div></div><div class="kaca pil unit"><div class="segmen" role="group" aria-label="Units to show"></div></div><div class="kaca pil zum"><div class="segmen" role="group" aria-label="Zoom"><button aria-label="Zoom out">−</button><button aria-label="Zoom in">+</button></div></div></div>
<div class="kaca papan"><div class="kertas" role="region" aria-label="Floor plan" tabindex="0"></div><button class="perbesar">Enlarge</button></div>
<div class="kaca pil ketFoto"><button aria-label="Previous render">‹</button><p aria-live="polite"></p><button aria-label="Next render">›</button></div>
<div class="kaca rak" role="group" aria-label="Choose a room"></div>`;

// render layar penuh; gambar lama memudar setelah yang baru siap
export function layarRender(wadah){let kini='',no=0;
  return async(nama,kecil,alt)=>{if(nama==kini)return;kini=nama;const saya=++no,i=el('img',{alt});if(kecil){i.sizes='100vw';i.srcset=`img/${nama}_k.webp 900w, img/${nama}.webp 1800w`}i.src=`img/${nama}.webp`;
    try{await i.decode()}catch{}if(saya!=no)return;const lama=$$('img',wadah);wadah.append(i);if(!tenang&&i.animate)await i.animate([{opacity:0,scale:1.03},{opacity:1,scale:1}],{duration:520,easing:'cubic-bezier(.2,.8,.2,1)'}).finished.catch(()=>{});lama.forEach(x=>x.remove())}}

/* D (dari rumah atau fasilitas): lapis [[v,nama]], ruang(l) -> Promise [{n,m,c,k}], denah {l:url}, foto(l,n), luar [nama,keterangan], potong(l), kecil, unit [[v,nama]], u,
   tapak(kode) untuk denah lokasi yang bangunannya bisa diklik, ada3d, satu (nama bila hanya selantai) */
export function buatRuang({sec,latar,render,saatLapis,saatRuang,saatUnit,saatZum}){
  const q=s=>$(s,sec),rak=q('.rak'),kertas=q('.kertas'),S={v:'3d',l:3,r:null};let D=null,aktif=false,no=0,kunciRak='',kunciDenah='';
  const rupa=()=>D?.tapak?(S.v=='plan'||!D.ada3d?'plan':'3d'):S.v=='3d'&&!D?.ada3d?'plan':S.v,lantai=()=>S.l==3||D?.tapak?1:S.l;
  const nama=l=>D.satu?`the ${D.satu}`:`the ${LT[l]}`;
  // urutan render untuk tombol kiri dan kanan
  async function deret(){const a=D.luar?[[3,null,D.luar[0]]]:[];for(const l of Object.keys(D.denah).map(Number))for(const r of await D.ruang(l)){const f=D.foto(l,r.n);if(f&&!a.some(x=>x[2]==f))a.push([l,r.n,f])}return a}
  async function segar(){if(!D)return;const saya=++no,d=D,v=rupa(),l=lantai();sec.dataset.v=v;sec.classList.toggle('tapakLokasi',!!D.tapak);if(aktif)latar.dataset.v=v;
    tekan(q('.rupa'),v);tekan(q('.lapis'),S.l==3&&(v=='plan'||v=='render'&&!D.luar)?l:S.l);tekan(q('.unit'),D.u);q('.rupa [data-v="3d"]').hidden=!D.ada3d;q('.rupa [data-v=render]').hidden=!!D.tapak;q('.rupa [data-v=plan]').textContent=D.tapak?'2D plan':'Floor plan';q('.lapis').hidden=D.lapis.length<2||!!D.tapak&&v=='plan';
    let daftar;try{daftar=D.tapak?[]:await d.ruang(l)}catch(e){console.error(e);daftar=[]}if(saya!=no)return;
    const kr=d.kunci+l;if(kr!=kunciRak){kunciRak=kr;rak.replaceChildren(...daftar.map(r=>{const b=el('button',{onclick:()=>pilih(r.n)},(r.c>1?`${r.n} × ${r.c}`:r.n).replace(/ (\d)$/,'\u00a0$1'),...(r.m?[el('small',{},`${angka(r.m,1)} m²`)]:[]));b.dataset.v=r.n;return b}));rak.scrollTop=rak.scrollLeft=0}
    tekan(rak,S.r);
    if(v=='plan'&&aktif){const u=d.denah[l],kd=u+(d.tapak?1:0);if(kd!=kunciDenah){let t;try{t=await ambilTeks(u)}catch(e){console.error(e);kertas.replaceChildren(el('p',{},'This plan could not load. Try reloading the page.'));kunciDenah='';return}if(saya!=no)return;kunciDenah=kd;
        const s=document.importNode(new DOMParser().parseFromString(t,'image/svg+xml').documentElement,true);kertas.replaceChildren(s);if(!tenang)s.animate([{opacity:0},{opacity:1}],{duration:380});
        if(d.tapak)for(const g of $$('g.bangunan',s)){const buka=d.tapak(g.dataset.kode);if(!buka)continue;g.classList.add('bisa');g.setAttribute('role','button');g.setAttribute('tabindex',0);g.setAttribute('aria-label',`Open ${buka.n}`);g.onclick=buka.f;g.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();buka.f()}}}
        else for(const g of $$('g.ruang',s))if(daftar.some(r=>r.n==g.dataset.ruang)){g.classList.add('bisa');g.onclick=()=>pilih(g.dataset.ruang)}}
      for(const g of $$('g.ruang',kertas))g.classList.toggle('pilih',!!S.r&&g.dataset.ruang==S.r);q('.perbesar').onclick=()=>besar(u,`${d.n}, ${d.tapak?'site plan':d.satu?'floor plan':LT[l]+' plan'}`)}
    if(v=='render'&&aktif){let f,cap;if(S.r){f=D.foto(l,S.r);cap=f?S.r:`There is no separate render of the ${S.r}. This is ${D.atas?`${nama(l)} from above`:`a cutaway of ${nama(l)}`}.`}
      else if(S.l==3&&D.luar)[f,cap]=D.luar;else{const r=daftar.find(r=>D.foto(l,r.n));if(r){f=D.foto(l,r.n);cap=r.n;tekan(rak,r.n)}else cap=D.atas?`${nama(l)[0].toUpperCase()+nama(l).slice(1)}, seen from above`:`Cutaway of ${nama(l)}`}
      f??=D.potong(l);if(f.startsWith('r_')&&gelap())f+='_m';q('.ketFoto p').textContent=cap;render(f,D.kecil||f.startsWith('r_'),cap);const n=await deret();if(saya==no)$$('.ketFoto button',sec).forEach(b=>b.hidden=n.length<2)}}
  // ruang yang sama ditekan lagi: kembali melihat seluruh lantai. Ruang tanpa titik kamera dibuka di denahnya.
  async function pilih(n){const d=D,l=lantai(),r=(await d.ruang(l)).find(x=>x.n==n);if(d!=D)return;S.r=S.r==n?null:n;if(rupa()=='3d'&&S.r&&!r?.k)S.v='plan';if(S.l!=l&&D.lapis.length){S.l=l;saatLapis(l)}saatRuang(l,S.r?r:null);segar()}
  async function geser(a){const n=await deret();if(!n.length)return;const f=S.r?D.foto(lantai(),S.r):S.l==3&&D.luar?D.luar[0]:n.find(x=>x[0]==lantai())?.[2];let i=n.findIndex(x=>x[2]==f);i=i<0?0:(i+a+n.length)%n.length;const[l,r]=n[i];S.r=r;if(l!=S.l){S.l=l;saatLapis(l)}segar()}
  $$('.rupa button',sec).forEach(b=>b.onclick=()=>{S.v=b.dataset.v;segar();if(S.v=='3d')D.ruang(lantai()).then(x=>saatRuang(lantai(),x.find(r=>r.n==S.r)))});
  const[a,b]=$$('.ketFoto button',sec);a.onclick=()=>geser(-1);b.onclick=()=>geser(1);
  const[z0,z1]=$$('.zum button',sec);z0.onclick=()=>saatZum(1.33);z1.onclick=()=>saatZum(.75);
  return{S,
    pasang(d,l){const lama=D;D=d;S.l=l;if(lama?.kunci!=d.kunci)S.r=null;
      const u=q('.unit');u.hidden=!d.unit;if(d.unit)$('.segmen',u).replaceChildren(...d.unit.map(([v,n])=>{const b=el('button',{onclick:()=>saatUnit(v)},n);b.dataset.v=v;return b}));
      const p=q('.lapis');p.hidden=d.lapis.length<2;p.replaceChildren(...d.lapis.map(([v,n])=>{const b=el('button',{onclick:()=>{if(rupa()!='3d'&&v==3&&!(rupa()=='render'&&D.luar))S.v='3d';S.r=null;S.l=v;saatLapis(v);segar()}},n);b.dataset.v=v;return b}));segar()},
    lapis(l){if(l==S.l)return;S.l=l;S.r=null;segar()},
    aktif(v){if(v==aktif)return;aktif=v;if(v)segar()},lihat(v){S.v=v},segar}}
