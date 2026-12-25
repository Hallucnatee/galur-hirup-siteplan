// Aliran air di model: garis arus bergerak di permukaan sungai, mengikuti garis tengah sungai dari DXF.
// Tiap titik jalur: [x, z, lebar kiri, lebar kanan] sampai tepi sungai. Bidangnya 2 cm di atas air, jadi tebing dan jembatan tetap menutupi garisnya.
export function pasangAliran(T,jalur){const{THREE}=T,pos=[],uv=[],ix=[],tenang=matchMedia('(prefers-reduced-motion:reduce)').matches;let panjang=0,utama=0;
  jalur.forEach((p,n)=>{let s=n?-40:0;const awal=pos.length/3;
    p.forEach((q,i)=>{const a=p[Math.max(0,i-2)],b=p[Math.min(p.length-1,i+2)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,nz=(b[0]-a[0])/l;if(i)s+=Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]);
      const A=q[2]-.6,B=q[3]-.6;pos.push(q[0]-nx*A,-.4,q[1]-nz*A,q[0]+nx*B,-.4,q[1]+nz*B);uv.push(s,-A,s,B);if(i){const k=awal+i*2;ix.push(k-2,k,k-1,k-1,k,k+1)}});if(!n)utama=s;panjang=Math.max(panjang,s)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
  const u={uWaktu:{value:0},uDeras:{value:0},uMaju:{value:1},uPanjang:{value:utama},uTerang:{value:new THREE.Color('#ffffff')}};
  const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    vertexShader:'varying vec2 vS;void main(){vS=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform float uWaktu,uDeras,uMaju,uPanjang;uniform vec3 uTerang;varying vec2 vS;
      void main(){float s=vS.x,v=vS.y,fw=fwidth(v),n=0.;
        for(int i=0;i<11;i++){float k=float(i),o=-17.5+k*3.5+1.5*sin(s*.021+k*1.9)+.9*sin(s*.047-k);
          float t=fract(s/(70.+k*11.)-uWaktu*(.15+.021*k)+k*.37);
          n+=smoothstep(.42+fw*1.2,.1,abs(v-o))*smoothstep(0.,.7,t)*smoothstep(1.,.95,t);}
        n*=mix(1.,.55,smoothstep(1.5,4.,fw));
        float depan=uMaju*uPanjang*1.04,buka=smoothstep(depan,depan-24.,s),kepala=uMaju<1.?smoothstep(depan-70.,depan,s)*buka:0.;
        float a=min(1.,n*.85+kepala*.7)*buka*uDeras;if(a<.004)discard;gl_FragColor=vec4(uTerang,a);
        #include <colorspace_fragment>
      }`});
  const o=new THREE.Mesh(g,m);o.renderOrder=3;o.frustumCulled=false;o.visible=false;T.S.add(o);
  let ke=0,jalan=true,lalu=performance.now(),id=0;
  const gelung=w=>{if(!jalan)return;id=requestAnimationFrame(gelung);const dt=Math.min(.05,Math.max(0,(w-lalu)/1000));lalu=w;const d=u.uDeras;
    if(d.value!=ke){d.value=tenang?ke:d.value+(ke-d.value)*(1-Math.exp(-dt/.35));if(Math.abs(d.value-ke)<.005)d.value=ke;o.visible=d.value>0;T.gambar(1)}
    if(d.value>0&&!tenang){u.uWaktu.value+=dt;T.gambar(1)}};
  id=requestAnimationFrame(gelung);
  return{deras(v){ke=v},maju(v){v=Math.min(1,v);if(v!=u.uMaju.value){u.uMaju.value=v;T.gambar(1)}},malam(v){u.uTerang.value.set(v?'#a9d2ff':'#ffffff');T.gambar(1)},lepas(){jalan=false;cancelAnimationFrame(id);T.S.remove(o);g.dispose();m.dispose()}}}
