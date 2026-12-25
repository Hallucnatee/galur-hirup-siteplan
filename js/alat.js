// Alat bersama.
import {lensa} from './kaca.js';
export {lensa};
export const $=(s,a=document)=>a.querySelector(s),$$=(s,a=document)=>[...a.querySelectorAll(s)];
export const el=(t,o={},...isi)=>{const e=document.createElement(t);for(const k in o)k in e&&k!='style'?e[k]=o[k]:e.setAttribute(k,o[k]);e.append(...isi);return e};
export const tenang=matchMedia('(prefers-reduced-motion:reduce)').matches,DER=Math.PI/180;
export const sempit=()=>innerWidth<=760,angka=(n,d=0)=>n.toLocaleString('en-US',{maximumFractionDigits:d});
export const rapat=t=>t.replace(/(\d) (m²?|ha|bedrooms)(?=\W|$)/g,'$1\u00a0$2');
export const json=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r.json()});
export const akar=document.documentElement,mGelap=matchMedia('(prefers-color-scheme:dark)');
// halaman selalu dibuka Day, apa pun tema perangkatnya; Night hanya lewat tombol dan bertahan selama tab itu terbuka
export const gelap=()=>akar.dataset.mode=='dark';
export const seg=(k,arr,label,kelas='')=>`<div class="segmen ${kelas}" data-g="${k}" role="group" aria-label="${label}">${arr.map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('')}</div>`;
export const tekan=(wadah,v)=>{let p;for(const b of wadah.querySelectorAll('[data-v]')){const y=b.dataset.v==String(v);b.setAttribute('aria-pressed',y);if(y)p=b}
  // daftar yang bisa digeser: pilihan yang aktif selalu terlihat
  if(p&&(wadah.scrollWidth>wadah.clientWidth+1||wadah.scrollHeight>wadah.clientHeight+1)){const w=wadah.getBoundingClientRect(),q=p.getBoundingClientRect();wadah.scrollBy({left:q.left<w.left||q.right>w.right?q.left-w.left-(w.width-q.width)/2:0,top:q.top<w.top||q.bottom>w.bottom?q.top-w.top-(w.height-q.height)/2:0,behavior:tenang?'auto':'smooth'})}};

// gambar besar: klik gambar untuk memperbesar, lalu gulir
const layar=$('#layar'),gulir=$('.gulirBesar',layar),gambar=$('img',layar);
export function besar(src,cap){gambar.src=src;gambar.alt=cap;gambar.className=(/\.svg$/.test(src)?'kertasnya ':'')+(/\.svg$|\/n_/.test(src)?'balik':'');$('p',layar).textContent=cap;gulir.classList.remove('besar');layar.showModal()}
$('button',layar).onclick=()=>layar.close();gambar.onclick=()=>gulir.classList.toggle('besar');
export const layarBuka=()=>layar.open;
