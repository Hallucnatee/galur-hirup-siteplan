// Lensa kaca: tepi panel membiaskan gambar di belakangnya. Peta biasnya dihitung per ukuran panel.
// Hanya Chromium yang mendukung filter SVG sebagai latar; peramban lain memakai buram biasa dari CSS.
const bisa=/Chrome\//.test(navigator.userAgent)&&matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-transparency:reduce)').matches&&CSS.supports('backdrop-filter','url(#a)');
const NS='http://www.w3.org/2000/svg';let wadah,nomor=0;
function peta(w,h,r){
  const s=.5,W=Math.max(2,Math.round(w*s)),H=Math.max(2,Math.round(h*s)),k=document.createElement('canvas');k.width=W;k.height=H;
  const c=k.getContext('2d'),g=c.createImageData(W,H),b=Math.min(26,Math.min(w,h)*.42);r=Math.min(r,w/2,h/2);
  for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
    const px=(x+.5)/s-w/2,py=(y+.5)/s-h/2,qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r);
    const ux=Math.max(qx,0),uy=Math.max(qy,0),l=Math.hypot(ux,uy),dalam=r-l-Math.min(Math.max(qx,qy),0);
    let nx=0,ny=0;if(l>0){nx=ux/l;ny=uy/l}else if(qx>qy)nx=1;else ny=1;
    const t=Math.max(0,1-Math.max(0,dalam)/b),m=1-Math.sqrt(1-t*t*.98);
    g.data[i]=128-Math.sign(px)*nx*m*127;g.data[i+1]=128-Math.sign(py)*ny*m*127;g.data[i+2]=128;g.data[i+3]=255}
  c.putImageData(g,0,0);return[k.toDataURL(),b]}
export function lensa(el,kabur=6){
  if(!bisa)return;
  if(!wadah){wadah=document.createElementNS(NS,'svg');wadah.setAttribute('width',0);wadah.setAttribute('height',0);wadah.style.position='absolute';wadah.setAttribute('aria-hidden','true');document.body.append(wadah)}
  const id='lensa'+nomor++,f=document.createElementNS(NS,'filter');let lama='',tunggu=0;f.id=id;wadah.append(f);
  for(const[a,v]of[['x',0],['y',0],['width',1],['height',1],['color-interpolation-filters','sRGB']])f.setAttribute(a,v);
  const buat=()=>{const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h||lama==w+'x'+h)return;lama=w+'x'+h;
    const[url,b]=peta(w,h,parseFloat(getComputedStyle(el).borderTopLeftRadius)||0);
    f.innerHTML=`<feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="p"/><feGaussianBlur in="SourceGraphic" stdDeviation="${kabur}" edgeMode="duplicate" result="k"/><feDisplacementMap in="k" in2="p" scale="${b*2.2}" xChannelSelector="R" yChannelSelector="G"/>`;
    el.style.setProperty('--lensa',`url(#${id})`)};
  new ResizeObserver(()=>{clearTimeout(tunggu);if(lama)tunggu=setTimeout(buat,90);else buat()}).observe(el)}
