// Pegas teredam kritis untuk kamera: sasaran dihaluskan dulu, lalu dikejar tanpa memantul.
// Kecepatan selalu menyambung, jadi arah boleh berganti di tengah jalan tanpa sentakan.
// Jarak (d) dihitung dalam skala logaritma supaya laju mendekat terasa tetap.
export const sudutDekat=(a,b)=>b+Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function buatPegas(rig){
  const kunci=Object.keys(rig),tuju={...rig},halus={...rig},laju={};
  const L=(k,v)=>k=='d'?Math.log(v):v,B=(k,v)=>k=='d'?Math.exp(v):v,skala=k=>k=='x'||k=='y'||k=='z'?4/rig.d:1;
  const diam=()=>{for(const k of kunci){tuju[k]=halus[k]=rig[k];laju[k]=0}};diam();
  return{tuju,diam,
    sisa(){let m=0;for(const k of kunci)m=Math.max(m,Math.abs(L(k,tuju[k])-L(k,rig[k]))*skala(k),Math.abs(laju[k])*skala(k)*.4);return m},
    maju(dt,tempo,khusus){const T=tempo/1000,f=1-Math.exp(-dt/(.13*T)),w=2/(.23*T),e=Math.exp(-w*dt);
      for(const k of kunci){const g=L(k,khusus?.[k]??tuju[k]),h=L(k,halus[k])+(g-L(k,halus[k]))*f,x=L(k,rig[k])-h,q=(laju[k]+w*x)*dt;
        laju[k]=(laju[k]-w*q)*e;halus[k]=B(k,h);rig[k]=B(k,h+(x+q)*e)}}}}
