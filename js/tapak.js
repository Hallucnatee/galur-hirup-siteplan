// Panggung 3D tapak: satu kanvas dipakai untuk pembuka, cerita konsep, dan mode jelajah.
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {buatPegas,sudutDekat} from './pegas.js';

export const WARNA={T1:'#d98a24',T2:'#4a74c9',T3:'#2f9a72',H1:'#c23f7e',H2:'#e08a2a',H3:'#4a74c9',SP:'#c23f7e',PL:'#e08a2a',AIR:'#3f8fd0',PILIH:'#e0408c'};
const tenang=matchMedia('(prefers-reduced-motion:reduce)').matches,PI=Math.PI;
const halus=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};

// ---------- bahan ----------
// Kelas cahaya disimpan di alpha warna titik: 0 lampu, .5 kaca, .72 dinding yang disorot, .8 emas dan huruf, 1 biasa.
export const LUAS=1000;                       // peta cahaya menutup 1000 x 1000 m di sekitar titik tengah tapak
export const seragam={uMalam:{value:0},uWarnai:{value:0},uLatar:{value:new THREE.Color()},uCahaya:{value:null},uTumbuh:{value:0},uRedup:{value:0}};
export function bahanUtama(tapak=false){
  const m=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide});
  if(tapak)m.defines={TAPAK:1};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,seragam);
    s.vertexShader='uniform float uWarnai;varying float vTint;varying float vAcak;varying vec3 vDunia;\n'+s.vertexShader.replace('#include <color_vertex>',`
      vColor=vec4(1.);
      #ifdef USE_COLOR_ALPHA
        vColor*=color;
      #endif
      vAcak=.35;vTint=0.;
      #ifdef USE_INSTANCING
        vAcak=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453);
      #endif
      #ifdef USE_INSTANCING_COLOR
        vColor.xyz=mix(vColor.xyz,instanceColor.xyz*(.55+.6*dot(vColor.xyz,vec3(.33))),uWarnai);vTint=uWarnai;
      #endif`).replace('#include <project_vertex>',`#include <project_vertex>
      vec4 posD=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        posD=instanceMatrix*posD;
      #endif
      vDunia=(modelMatrix*posD).xyz;`);
    s.fragmentShader='uniform float uMalam,uRedup;uniform vec3 uLatar;uniform sampler2D uCahaya;varying float vTint;varying float vAcak;varying vec3 vDunia;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      float al=vColor.a,lampu=1.-step(.25,al),kaca=step(.25,al)*(1.-step(.6,al)),sorot=step(.6,al)*(1.-step(.76,al)),emas=step(.76,al)*(1.-step(.9,al));
      float nyala=smoothstep(vAcak*.5,vAcak*.5+.4,uMalam);                       // tiap rumah menyala bergiliran, semuanya menyala
      float terang=.72+.28*fract(vAcak*7.31)+.14*sin(vDunia.x*.23)*sin(vDunia.z*.19);
      totalEmissiveRadiance+=nyala*(lampu*vec3(1.7,1.25,.72)+kaca*terang*vec3(1.18,.74,.34));
      totalEmissiveRadiance+=nyala*diffuseColor.rgb*(sorot*vec3(.62,.5,.34)*(.55+.45*smoothstep(26.,2.,vDunia.y))+emas*vec3(1.1,.85,.45));
      #ifdef TAPAK
        vec3 cahaya=texture2D(uCahaya,vDunia.xz/${LUAS}.0+.5).rgb;
        vec3 tanah=max(diffuseColor.rgb,vec3(.125,.12,.112)*step(-.1,vDunia.y)*step(vDunia.y,.3));   // aspal gelap tetap terlihat di bawah lampu
        totalEmissiveRadiance+=smoothstep(.25,.95,uMalam)*tanah*cahaya*(1.-smoothstep(3.5,9.5,vDunia.y))*1.55;
      #endif`).replace('#include <opaque_fragment>',`
      #ifdef TAPAK
      if(uRedup>0.){                                       // tapak memucat seperti maket kertas, supaya lapisan berwarna terbaca
        float L=dot(outgoingLight-totalEmissiveRadiance,vec3(.3,.59,.11));
        vec3 kertas=mix(mix(uLatar*.93,vec3(.98),smoothstep(0.,.62,sqrt(max(L,0.)))),uLatar*mix(1.5,3.6,smoothstep(0.,.12,L))+totalEmissiveRadiance*.32,uMalam);
        outgoingLight=mix(outgoingLight,kertas,uRedup*(1.-vTint));}
      #endif
      #include <opaque_fragment>`)};
  return m}
function bahanKonteks(){                      // bangunan sekitar memudar ke warna halaman, malamnya berjendela terang
  const m=new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true,side:THREE.DoubleSide});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,seragam);
    s.vertexShader='uniform float uTumbuh;varying vec3 vDunia;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvDunia=(modelMatrix*vec4(position,1.)).xyz;').replace('#include <project_vertex>',`
      vec4 mvPosition=viewMatrix*vec4(vDunia.x,vDunia.y*uTumbuh,vDunia.z,1.);gl_Position=projectionMatrix*mvPosition;`);
    s.fragmentShader='uniform vec3 uLatar;uniform float uMalam;varying vec3 vDunia;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
      if(uMalam>.01){
        vec3 nD=normalize(cross(dFdx(vDunia),dFdy(vDunia)));
        if(abs(nD.y)<.35&&diffuseColor.r<.83){               // dinding saja; viaduk (warna .86) tidak berjendela
          vec2 q=vec2(dot(vDunia.xz,normalize(vec2(-nD.z,nD.x)))/2.6,vDunia.y/3.1),sel=floor(q),d=fract(q),lebar=fwidth(q);
          float h=fract(sin(dot(sel+floor(nD.xz*4.),vec2(41.3,289.1)))*45758.5);
          float bingkai=smoothstep(.2,.2+lebar.x,d.x)*smoothstep(.8,.8-lebar.x,d.x)*smoothstep(.3,.3+lebar.y,d.y)*smoothstep(.78,.78-lebar.y,d.y);
          float hidup=smoothstep(h*.6,h*.6+.3,uMalam)*step(.22,h)*(.55+.45*fract(h*9.7));
          vec2 petak=floor(q/vec2(4.,2.));float jauhnya=.5+.5*fract(sin(dot(petak,vec2(12.9,78.2)))*43758.5);
          float jendela=mix(bingkai*hidup,jauhnya*uMalam,smoothstep(.45,1.1,max(lebar.x,lebar.y)));
          totalEmissiveRadiance+=jendela*vec3(.92,.6,.3);}
        else if(vDunia.y<1.2&&diffuseColor.b<diffuseColor.r*1.12){   // lampu jalan di sekitar tapak
          vec2 g=fract(vDunia.xz/26.)-.5;float r=length(g)*26.;
          totalEmissiveRadiance+=uMalam*vec3(.95,.62,.3)*mix(.5*smoothstep(14.,0.,r),.17,smoothstep(8.,20.,fwidth(vDunia.x)+fwidth(vDunia.z)));}
      }`).replace('#include <opaque_fragment>',`
      outgoingLight=mix((outgoingLight-totalEmissiveRadiance)*mix(1.,.55,uMalam)+totalEmissiveRadiance,uLatar,smoothstep(520.,1080.,length(vDunia.xz)));
      #include <opaque_fragment>`)};
  return m}

// ---------- titik cahaya ----------
// Peta cahaya: genangan terang di tanah untuk tiap lampu, dilukis sekali ke satu tekstur.
function petaCahaya(sumber,sisi){
  const k=document.createElement('canvas');k.width=k.height=sisi;const c=k.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,sisi,sisi);c.globalCompositeOperation='lighter';
  const cap={};const stempel=w=>cap[w]??=(()=>{const q=document.createElement('canvas');q.width=q.height=128;const x=q.getContext('2d'),r=x.createRadialGradient(64,64,0,64,64,64);
    for(const[t,a]of[[0,1],[.18,.86],[.4,.5],[.65,.2],[.85,.05],[1,0]])r.addColorStop(t,`rgba(${w},${a})`);x.fillStyle=r;x.fillRect(0,0,128,128);return q})();
  const u=sisi/LUAS;for(const[x,z,r,a,w]of sumber){c.globalAlpha=a;const R=r*u;c.drawImage(stempel(w),(x+LUAS/2)*u-R,(z+LUAS/2)*u-R,R*2,R*2)}
  const t=new THREE.CanvasTexture(k);t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t}
// Pendar lampu: titik yang selalu menghadap kamera, jadi lampu yang menghadap ke bawah tetap terlihat dari atas.
function pendar(titik){
  const n=titik.length,p=new Float32Array(n*3),b=new Float32Array(n),a=new Float32Array(n);titik.forEach((t,i)=>{p.set([t[0],t[1],t[2]],i*3);b[i]=t[3];a[i]=Math.abs(Math.sin(t[0]*12.9898+t[2]*78.233)*43758.5453)%1});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p.length?p:new Float32Array(3),3));g.setAttribute('aBesar',new THREE.BufferAttribute(b,1));g.setAttribute('aAcak',new THREE.BufferAttribute(a,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uMalam:seragam.uMalam,uSkala:{value:1},uMin:{value:2}},
    vertexShader:`uniform float uMalam,uSkala,uMin;attribute float aBesar,aAcak;varying float vA;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);mv.xyz-=normalize(mv.xyz)*1.3;float s=aBesar*uSkala/-mv.z,q=clamp(s,uMin,140.);
        vA=smoothstep(aAcak*.55,aAcak*.55+.3,uMalam)*mix(.95,clamp(s/uMin,.3,1.),step(s,uMin));gl_PointSize=q;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`varying float vA;void main(){float d=length(gl_PointCoord-.5)*2.;float l=pow(max(0.,1.-d),2.6)*.75+smoothstep(.3,.05,d)*.7;gl_FragColor=vec4(vec3(1.,.8,.52)*l*vA,1.);
      #include <colorspace_fragment>
      }`});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=5;return o}

const bentuk=(luar,lubang=[])=>{const s=new THREE.Shape(luar.map(p=>new THREE.Vector2(p[0],-p[1])));
  for(const h of lubang)s.holes.push(new THREE.Path(h.map(p=>new THREE.Vector2(p[0],-p[1]))));return s};
const datar=(daftar,y)=>{const g=new THREE.ShapeGeometry(daftar);g.rotateX(-PI/2);g.translate(0,y,0);return g};
function pita(titik,w,y){                     // garis tebal mengikuti batas kavling
  const n=titik.length,v=[],ix=[];
  for(let i=0;i<n;i++){const a=titik[(i+n-1)%n],b=titik[i],c=titik[(i+1)%n];
    const u=[b[0]-a[0],b[1]-a[1]],q=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u)||1,lq=Math.hypot(...q)||1;
    let nx=-(u[1]/lu+q[1]/lq),nz=u[0]/lu+q[0]/lq;const l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;
    const k=w/Math.max(.45,Math.abs(-nx*u[1]/lu+nz*u[0]/lu));
    v.push(b[0]-nx*k,y,b[1]-nz*k,b[0]+nx*k,y,b[1]+nz*k);
    const p=i*2,r=((i+1)%n)*2;ix.push(p,r,p+1,p+1,r,r+1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setIndex(ix);return g}
const dalam=(p,x,z)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!=(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])k=!k}return k};

// Model dikirim tanpa normal agar ringan (warna sisi dihitung per bidang), tetapi peta bayangan tetap memerlukannya.
const tegak=g=>{if(!g.attributes.normal){const n=new Int8Array(g.attributes.position.count*3);for(let i=1;i<n.length;i+=3)n[i]=127;g.setAttribute('normal',new THREE.BufferAttribute(n,3,true))}return g};
// ---------- pemuatan ----------
async function ambil(url,maju){
  const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);
  if(!r.body)return r.arrayBuffer();
  const b=r.body.getReader(),isi=[];let n=0;
  for(;;){const{done,value}=await b.read();if(done)break;isi.push(value);n+=value.length;maju?.(value.length)}
  const o=new Uint8Array(n);let k=0;for(const q of isi){o.set(q,k);k+=q.length}return o.buffer}
export const pemuat=()=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
// Model disimpan sebagai glTF JSON dengan buffer base64. Halaman artifact melarang fetch ke data:, jadi buffer
// dibuka di sini dan disusun kembali menjadi GLB di memori sebelum diserahkan ke GLTFLoader.
async function keGlb(buf){
  const j=JSON.parse(new TextDecoder().decode(buf)),b64=j.buffers[0].uri.split(',')[1];delete j.buffers[0].uri;
  const s=atob(b64),bin=new Uint8Array(s.length);for(let i=0;i<s.length;i++)bin[i]=s.charCodeAt(i);
  const t=new TextEncoder().encode(JSON.stringify(j)),nt=t.length+3&~3,nb=bin.length+3&~3;
  const o=new Uint8Array(28+nt+nb).fill(32,20,20+nt),d=new DataView(o.buffer);
  [0x46546C67,2,o.length,nt,0x4E4F534A].forEach((v,i)=>d.setUint32(i*4,v,true));o.set(t,20);
  d.setUint32(20+nt,nb,true);d.setUint32(24+nt,0x4E4942,true);o.set(bin,28+nt);return o.buffer}
export const urai=async buf=>{const glb=await keGlb(buf);return new Promise((ok,gagal)=>pemuat().parse(glb,'',ok,gagal))};
export {ambil};

export async function buatTapak({kanvas,wadah,maju,data}){
  const kecil=Math.min(innerWidth,innerHeight)<600;
  const R=new THREE.WebGLRenderer({canvas:kanvas,antialias:true,powerPreference:'high-performance'});
  let rasio=Math.min(devicePixelRatio,kecil?1.6:1.75);R.setPixelRatio(rasio);
  R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.shadowMap.autoUpdate=false;
  const S=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,1,5000);
  const langit=new THREE.HemisphereLight(0xffffff,0xc9d3c0,1),surya=new THREE.DirectionalLight(0xfff3e2,1);
  surya.position.set(-420,620,360);surya.castShadow=true;surya.shadow.mapSize.setScalar(kecil?2048:4096);
  Object.assign(surya.shadow.camera,{left:-560,right:560,top:560,bottom:-560,near:50,far:1700});surya.shadow.bias=-.0011;
  S.add(langit,surya,surya.target);

  const [bufTapak]=await Promise.all([ambil('model/tapak.gltf.json',maju)]);
  const {scene}=await urai(bufTapak);scene.updateMatrixWorld(true);
  const aset={};scene.traverse(o=>{if(o.isMesh)aset[o.name||o.parent.name]={g:tegak(o.geometry),m:o.matrixWorld.clone()}});
  const bahan=bahanUtama(true);
  // objek tetap
  for(const n of Object.keys(aset).filter(n=>/^(TANAH|JALAN|GAPURA|PUSAT|FASILITAS|TAMAN)/.test(n))){const a=aset[n],o=new THREE.Mesh(a.g,bahan);o.applyMatrix4(a.m);o.receiveShadow=true;o.castShadow=n!='TANAH'&&n!='JALAN';S.add(o)}
  const air=new THREE.Mesh(aset.AIR.g,new THREE.MeshPhongMaterial({color:0x4f9ebd,specular:0x24333c,shininess:60,flatShading:true,side:THREE.DoubleSide}));air.applyMatrix4(aset.AIR.m);air.receiveShadow=true;S.add(air);

  // tanah sekitar: warnanya sama persis dengan halaman, berlubang di dalam batas tapak
  const lubang=bentuk([[-3000,-3000],[3000,-3000],[3000,3000],[-3000,3000]],[data.batas]);
  const dasar=new THREE.Mesh(datar([lubang],-.02),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}));S.add(dasar);
  const bayang=new THREE.Mesh(datar([lubang],.0),new THREE.ShadowMaterial({opacity:.16,side:THREE.DoubleSide,depthWrite:false}));bayang.receiveShadow=true;S.add(bayang);

  // instance: rumah, pohon, lampu, taman
  const kel={};data.inst.forEach((q,i)=>(kel[q[0]]??=[]).push(i));
  const rumahDi=new Map(data.kavling.map(k=>[k.i,k]));
  const M=new THREE.Matrix4(),P=new THREE.Vector3(),Q=new THREE.Quaternion(),K=new THREE.Vector3(),Y=new THREE.Vector3(0,1,0),W=new THREE.Color();
  const matriks=q=>M.compose(P.set(q[1],q[2],q[3]),Q.setFromAxisAngle(Y,q[4]),K.set(q[5],q[6],q[7]));
  const dekat=[],jauh=[],kecilan=[],rumahMesh=[];
  for(const k in kel){const nm=data.aset[k];if(!aset[nm])continue;const isi=kel[k],rumah=nm.startsWith('HOUSE');
    const buat=a=>{const o=new THREE.InstancedMesh(a.g,bahan,isi.length);
      isi.forEach((i,n)=>o.setMatrixAt(n,matriks(data.inst[i]).clone().multiply(a.m)));
      if(rumah){isi.forEach((i,n)=>o.setColorAt(n,W.set(WARNA[rumahDi.get(i).t])));o.userData.kav=isi.map(i=>rumahDi.get(i));rumahMesh.push(o)}
      o.castShadow=!/SHRUB|REED|LILY|ROCK/.test(nm);o.receiveShadow=true;o.computeBoundingSphere();S.add(o);return o};
    const o=buat(aset[nm]);
    if(rumah){dekat.push(o);const j=buat(aset['JAUH_'+nm]);j.visible=false;jauh.push(j)}
    else if(/GARDEN|SHRUB|REED|LILY|ROCK|BENCH|LAMP_GARDEN/.test(nm))kecilan.push(o)}

  // cahaya malam: tiap lampu, teras rumah, dan fasilitas punya pendar dan genangan terang
  {const NY=data.nyala,titik=[],sumber=[],HANGAT='255,205,140',PUTIH='255,222,176';
    const sifat=nm=>nm=='LAMP_STREET_7M'?[3.4,16,.62,PUTIH]:nm=='LAMP_MEDIAN_9M'?[3.8,21,.6,PUTIH]:nm=='LAMP_GARDEN'?[1.7,7,.6,HANGAT]:nm.startsWith('HOUSE')?[.95,5.5,.34,HANGAT]:nm.startsWith('GARDEN')?[.7,3.6,.34,HANGAT]:[1.7,9,.62,HANGAT];
    for(const k in kel){const nm=data.aset[k],L=NY.aset[nm];if(!L)continue;const[b,r,a,w]=sifat(nm);for(const i of kel[k]){matriks(data.inst[i]);for(const l of L){P.set(...l).applyMatrix4(M);titik.push([P.x,P.y,P.z,b]);sumber.push([P.x,P.z,r,a,w])}}}
    for(const[x,y,z]of NY.taman||[]){titik.push([x,y,z,.7]);sumber.push([x,z,3.6,.34,HANGAT])}
    for(const[x,y,z,r]of NY.tetap){titik.push([x,y,z,r>10?2.6:1.1]);sumber.push([x,z,r*1.3,.5,HANGAT])}
    seragam.uCahaya.value=petaCahaya(sumber,kecil?1024:2048);var titikMalam=pendar(titik);S.add(titikMalam)}

  // lapisan penyorot
  const lapis={},bidang=(nama,daftar,warna,y)=>{const m=new THREE.Mesh(datar(daftar,y),new THREE.MeshBasicMaterial({color:warna,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.visible=false;m.renderOrder=2;m.userData.t=0;S.add(m);lapis[nama]=m};
  for(const h of['H3','H2','H1'])bidang(h,data.jalan[h].map(p=>bentuk(p[0],p.slice(1))),WARNA[h],.52);
  bidang('AIR',[...data.sungai,...data.danau].map(p=>bentuk(p[0],p.slice(1))),WARNA.AIR,.3);
  bidang('SP',data.fasilitas.filter(f=>f.id.startsWith('SP')).map(f=>bentuk(f.lot)),WARNA.SP,.35);
  bidang('PL',data.fasilitas.filter(f=>f.id.startsWith('PL')).map(f=>bentuk(f.lot)),WARNA.PL,.35);
  for(const t of['T1','T2','T3'])bidang(t,data.kavling.filter(k=>k.t==t&&k.lot).map(k=>bentuk(k.lot)),WARNA[t],.28);
  const garis=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:WARNA.PILIH,transparent:true,side:THREE.DoubleSide}));garis.visible=false;S.add(garis);
  const isiPilih=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color:WARNA.PILIH,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide}));isiPilih.visible=false;S.add(isiPilih);

  // ---------- kamera ----------
  const C=new OrbitControls(cam,kanvas);C.enableDamping=!tenang;C.dampingFactor=.09;C.maxPolarAngle=1.42;C.minDistance=22;C.maxDistance=1500;C.zoomToCursor=true;C.screenSpacePanning=false;C.enabled=false;
  kanvas.style.touchAction='pan-y';   // OrbitControls memasang "none", padahal di luar mode jelajah usapan harus menggulir halaman
  C.mouseButtons={LEFT:THREE.MOUSE.ROTATE,MIDDLE:THREE.MOUSE.DOLLY,RIGHT:THREE.MOUSE.PAN};C.touches={ONE:THREE.TOUCH.PAN,TWO:THREE.TOUCH.DOLLY_ROTATE};
  const rig={x:0,y:0,z:0,d:1000,a:0,e:.6,ox:0,oy:0},pegas=buatPegas(rig),{tuju,diam:diamkan}=pegas;
  let terbang=false,tempo=1700,ikut=null,butuh=2,bebas=false,lebar=1,tinggi=1;
  const gambar=(n=2)=>{butuh=Math.max(butuh,n)};
  const pasang=()=>{const d=rig.d*Math.max(1,1.35/cam.aspect),c=Math.cos(rig.e);
    cam.position.set(rig.x+d*c*Math.sin(rig.a),rig.y+d*Math.sin(rig.e),rig.z+d*c*Math.cos(rig.a));C.target.set(rig.x,rig.y,rig.z);cam.lookAt(C.target);proyeksi()};
  const proyeksi=()=>{const d=cam.position.distanceTo(C.target);cam.near=Math.max(1,Math.min(cam.position.y*.35,d*.2));cam.far=d+4200;
    if(rig.ox||rig.oy)cam.setViewOffset(lebar,tinggi,-rig.ox*lebar,-rig.oy*tinggi,lebar,tinggi);else cam.clearViewOffset();cam.updateProjectionMatrix()};
  const baca=()=>{const v=cam.position.clone().sub(C.target),d=v.length();rig.x=C.target.x;rig.y=C.target.y;rig.z=C.target.z;rig.d=d/Math.max(1,1.35/cam.aspect);rig.a=Math.atan2(v.x,v.z);rig.e=Math.asin(v.y/d)};
  function ke(t,lama=1700){if(!terbang){baca();diamkan()}Object.assign(tuju,t);tuju.a=sudutDekat(tuju.a,rig.a);
    if(tenang||lama==0){Object.assign(rig,tuju);diamkan();pasang();terbang=false}else{tempo=lama;terbang=true}gambar()}
  function ukuran(){const w=wadah.clientWidth,h=wadah.clientHeight;if(!w||!h)return;lebar=w;tinggi=h;R.setPixelRatio(rasio);R.setSize(lebar,tinggi,false);cam.aspect=lebar/tinggi;titikMalam.material.uniforms.uSkala.value=tinggi*rasio/(2*Math.tan(cam.fov*PI/360));titikMalam.material.uniforms.uMin.value=2.1*rasio;pasang();gambar()}
  C.addEventListener('change',()=>gambar());
  // roda tetikus: jarak dikejar perlahan menuju titik di bawah kursor
  let rodaHalaman=false,sisaZoom=0;const pusatZoom=new THREE.Vector3();
  wadah.addEventListener('wheel',e=>{if(!bebas||e.target!=kanvas)return;if(rodaHalaman&&!e.ctrlKey){e.stopImmediatePropagation();return}e.preventDefault();e.stopImmediatePropagation();hentikan();
    const r=kanvas.getBoundingClientRect();mt.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);sinar.setFromCamera(mt,cam);if(!sinar.ray.intersectPlane(bid,pusatZoom)||pusatZoom.length()>900)pusatZoom.copy(C.target);
    const l=e.deltaY*(e.deltaMode==1?28:e.deltaMode==2?300:1);sisaZoom=Math.max(-1.6,Math.min(1.6,sisaZoom+Math.max(-160,Math.min(160,l))*(e.ctrlKey?.009:.0021)));gambar()},{capture:true,passive:false});
  kanvas.addEventListener('pointerdown',()=>{if(bebas)hentikan()},true);
  function hentikan(){if(terbang){terbang=false;diamkan();C.update()}}
  function langkahZoom(dt){let f=sisaZoom*(tenang?1:1-Math.exp(-dt*8));sisaZoom-=f;if(Math.abs(sisaZoom)<.0008)sisaZoom=0;
    const d=cam.position.distanceTo(C.target),b=Math.max(C.minDistance,Math.min(C.maxDistance,d*Math.exp(f)))/d;if(b==1)sisaZoom=0;
    cam.position.sub(pusatZoom).multiplyScalar(b).add(pusatZoom);C.target.sub(pusatZoom).multiplyScalar(b).add(pusatZoom);gambar()}

  // ---------- suasana ----------
  let malam=0,malamKe=0,malamT=0,tumbuhB=0;const siang={latar:new THREE.Color()},gelap={latar:new THREE.Color()};
  const cA=new THREE.Color(0xfff1de),cB=new THREE.Color(0x9fb8e6),gA=new THREE.Color(0xffffff),gB=new THREE.Color(0x5f7fb8);
  function suasana(){const n=malam;seragam.uMalam.value=n;seragam.uLatar.value.copy(siang.latar).lerp(gelap.latar,n);
    langit.intensity=PI*(.62-.47*n);langit.color.copy(gA).lerp(gB,n);surya.intensity=PI*(.74-.62*n);surya.color.copy(cA).lerp(cB,n);
    dasar.material.color.copy(seragam.uLatar.value);S.background=seragam.uLatar.value;bayang.material.opacity=.16+.12*n;air.material.color.set(0x4f9ebd).lerp(new THREE.Color(0x1d4a68),n);bayang.material.opacity*=tumbuhB;titikMalam.visible=n>.01}
  const warnaLatar=(a,b)=>{siang.latar.set(a);gelap.latar.set(b);suasana();gambar()};

  // ---------- pin ----------
  const pin=[];const vP=new THREE.Vector3();
  function tambahPin(el,x,y,z,grup){pin.push({el,x,y,z,grup});wadah.querySelector('.pin').append(el)}
  let grupPin=new Set();
  function taruhPin(){for(const p of pin){vP.set(p.x,p.y,p.z).project(cam);
      const x=(vP.x+1)/2*lebar,y=(1-vP.y)/2*tinggi,ok=vP.z<1&&x>-60&&x<lebar+60&&y>-20&&y<tinggi+20;p.el.classList.toggle('ada',ok&&grupPin.has(p.grup));if(ok)p.el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`}}

  // ---------- pilih dengan klik ----------
  const sinar=new THREE.Raycaster(),mt=new THREE.Vector2(),bid=new THREE.Plane(Y,0),pt=new THREE.Vector3(),inv=new THREE.Matrix4(),kotak=new THREE.Box3(),rl=new THREE.Ray();
  const rumahKotak=data.kavling.map(k=>{const q=data.inst[k.i];const h=k.t=='T3'?4.6:8;
    return{k,m:new THREE.Matrix4().compose(new THREE.Vector3(q[1],q[2],q[3]),new THREE.Quaternion().setFromAxisAngle(Y,q[4]),new THREE.Vector3(1,1,1)).invert(),b:new THREE.Box3(new THREE.Vector3(-k.W/2,0,-k.D/2),new THREE.Vector3(k.W/2,h,k.D/2))}});
  function tunjuk(ev){const r=kanvas.getBoundingClientRect();mt.set((ev.clientX-r.left)/r.width*2-1,1-(ev.clientY-r.top)/r.height*2);sinar.setFromCamera(mt,cam);
    let ada=null,dk=1e9;for(const h of rumahKotak){rl.copy(sinar.ray).applyMatrix4(h.m);const p=rl.intersectBox(h.b,pt);if(p){const d=p.distanceTo(rl.origin);if(d<dk){dk=d;ada=h.k}}}
    if(ada)return{kavling:ada};
    if(!sinar.ray.intersectPlane(bid,pt))return null;
    for(const f of data.fasilitas)if(f.lot?dalam(f.lot,pt.x,pt.z):Math.hypot(pt.x-f.x,pt.z-f.z)<f.r)return{fasilitas:f};
    for(const k of data.kavling)if(k.lot&&dalam(k.lot,pt.x,pt.z))return{kavling:k};
    for(const d of data.danau)if(dalam(d[0],pt.x,pt.z))return{danau:true};
    return null}
  let pilihN=0,pilihKe=0;
  function tandai(lot){pilihKe=lot?1:0;if(lot){pilihN=tenang?1:0;garis.visible=isiPilih.visible=true;garis.geometry.dispose();garis.geometry=pita(lot,.55,.6);isiPilih.geometry.dispose();isiPilih.geometry=datar([bentuk(lot)],.55)}gambar()}

  // ---------- gelung ----------
  let lalu=performance.now(),jaLOD=false,lambat=0,aktif=true,warnaiKe=0,redupKe=0,tumbuh=0,tumbuhKe=0,warnaGerak=false;
  const kejar=(a,b,dt,t)=>{if(tenang)return b;const r=a+(b-a)*(1-Math.exp(-dt/t));return Math.abs(r-b)<.004?b:r};
  function gelung(w){const jeda=w-lalu,dt=Math.max(0,Math.min(.05,jeda/1000));lalu=w;if(!aktif)return;
    if(ikut&&!bebas){const t=ikut(dt);if(t){t.a=sudutDekat(t.a,tuju.a);let beda=0;for(const k in t)beda=Math.max(beda,Math.abs(t[k]-tuju[k]));if(beda>1e-5){Object.assign(tuju,t);if(tenang){Object.assign(rig,tuju);diamkan();pasang();gambar()}else terbang=true}}}
    if(terbang){ // saat pindah jauh di mode jelajah, kamera naik dulu lalu turun lagi
      pegas.maju(dt,tempo,bebas?{d:Math.hypot(tuju.d,Math.hypot(tuju.x-rig.x,tuju.z-rig.z)*.75)}:null);
      if(pegas.sisa()<2e-4){Object.assign(rig,tuju);diamkan();terbang=false}
      pasang();gambar();if(jeda>55&&jeda<400&&++lambat==14&&rasio>1){rasio=1;ukuran()}}
    else if(bebas){if(sisaZoom)langkahZoom(dt);C.update();if(butuh){C.target.y=Math.max(0,C.target.y);const r=Math.hypot(C.target.x,C.target.z);if(r>620){C.target.x*=620/r;C.target.z*=620/r}proyeksi()}}
    if(malamT!=malamKe){malamT=tenang?malamKe:malamT+Math.sign(malamKe-malamT)*Math.min(Math.abs(malamKe-malamT),dt/1.9);malam=halus(0,1,malamT);suasana();gambar()}
    if(tumbuh!=tumbuhKe){tumbuh=tenang?1:Math.min(1,tumbuh+dt/1.6);tumbuhB=1-Math.pow(1-tumbuh,3);seragam.uTumbuh.value=tumbuhB;suasana();gambar()}
    if(pilihN!=pilihKe){pilihN=kejar(pilihN,pilihKe,dt,.16);garis.material.opacity=pilihN;isiPilih.material.opacity=.28*pilihN;if(!pilihN)garis.visible=isiPilih.visible=false;gambar()}
    const ur=seragam.uRedup;if(ur.value!=redupKe){ur.value=kejar(ur.value,redupKe,dt,.4);gambar()}
    const u=seragam.uWarnai;if(u.value!=warnaiKe){u.value=kejar(u.value,warnaiKe,dt,.3);gambar()}
    if(warnaGerak){let sisa=0;const f=tenang?1:1-Math.exp(-dt/.14);for(const o of rumahMesh){const c=o.instanceColor.array,t=o.userData.warna;for(let i=0;i<c.length;i++){const b=t[i]-c[i];if(b){c[i]+=b*f;sisa=Math.max(sisa,Math.abs(b))}}o.instanceColor.needsUpdate=true}if(sisa<.004)warnaGerak=false;gambar()}
    for(const k in lapis){const m=lapis[k],o=m.material.opacity;if(o!=m.userData.t){m.material.opacity=kejar(o,m.userData.t,dt,.26);m.visible=m.material.opacity>0;gambar()}}
    if(!butuh)return;butuh--;
    const dj=cam.position.distanceTo(C.target),bt=kecil||rasio==1?330:760,j=dj>bt*(jaLOD?.92:1.08);
    if(j!=jaLOD){jaLOD=j;dekat.forEach(o=>o.visible=!j);jauh.forEach(o=>o.visible=j);if(kecil)kecilan.forEach(o=>o.visible=!j)}
    R.render(S,cam);taruhPin()}
  R.setAnimationLoop(gelung);
  const ro=new ResizeObserver(ukuran);ro.observe(wadah);
  const lihat=new IntersectionObserver(e=>{aktif=e.at(-1).isIntersecting;if(aktif)gambar()});lihat.observe(wadah);
  const segarBayang=()=>{dekat.forEach(o=>o.visible=true);jauh.forEach(o=>o.visible=false);jaLOD=false;R.shadowMap.needsUpdate=true;gambar()};
  ukuran();suasana();segarBayang();
  // bangunan sekitar menyusul agar tapaknya tampil lebih dulu
  ambil('model/konteks.gltf.json').then(urai).then(({scene})=>{const m=bahanKonteks();scene.traverse(o=>{if(o.isMesh){tegak(o.geometry);o.material=m;o.receiveShadow=true;o.castShadow=true}});scene.visible=lingkunganKe.konteks;tetangga.push(scene);S.add(scene);segarBayang();tumbuhKe=1}).catch(e=>console.warn('konteks',e));

  // tiap arah desain memakai lingkungan sendiri: tanah polos, pita bertingkat, atau bangunan sekitar
  const tetangga=[];let lingkunganKe={dasar:true,konteks:true};
  const lingkungan=v=>{Object.assign(lingkunganKe,v);dasar.visible=bayang.visible=lingkunganKe.dasar;tetangga.forEach(o=>o.visible=lingkunganKe.konteks);segarBayang()};
  return{THREE,aset,data,rig,cam,ke,lingkungan,lapis,rodaUntukHalaman(v){rodaHalaman=v},segarBayang,ukuran,gambar,tunjuk,tandai,tambahPin,warnaLatar,
    posisi:p=>{Object.assign(rig,p);diamkan();terbang=false;pasang();gambar()},
    bidang:(n,d,w,y)=>bidang(n,d.map(p=>bentuk(p[0],p.slice(1))),w,y),warnaPilih(w){garis.material.color.set(w);isiPilih.material.color.set(w)},
    ikuti(f,lama){ikut=f;if(lama)tempo=lama},tempo(v){tempo=v},
    sorot(peta={},warnai=0,redup=0){for(const k in lapis)lapis[k].userData.t=peta[k]||0;warnaiKe=warnai;redupKe=redup;gambar()},
    saring(tipe){const abu=new THREE.Color(malamKe?'#3c5360':'#d3d0c9');
      for(const o of rumahMesh){const t=o.userData.warna??=new Float32Array(o.instanceColor.array.length);o.userData.kav.forEach((k,n)=>(!tipe||tipe.has(k.t)?W.set(WARNA[k.t]):abu).toArray(t,n*3))}warnaGerak=true;gambar()},
    pin(...g){grupPin=new Set(g);gambar()},
    malam(v){malamKe=v?1:0;gambar()},get sedangMalam(){return malamKe==1},
    bebas(v){if(!v&&bebas&&!terbang){const{ox,oy}=rig;baca();rig.ox=ox;rig.oy=oy;diamkan()}bebas=v;sisaZoom=0;C.enabled=v;kanvas.style.touchAction=v?'none':'pan-y'},
    dekatkan(f){if(!terbang)baca();ke({d:Math.min(1200,Math.max(24,(terbang?tuju.d:rig.d)*f))},800)},
    get diam(){return!terbang&&!butuh},langsung(){butuh=1;gelung(performance.now()+16)},R,S}}
