/* =========================================================
   Vital · Figura 3D animada (cuerpo con piel continua y cinemática directa)
   Requiere three.js r128 (global THREE).
   Convenciones (grados): cadera/hombro rx<0 = hacia adelante;
   rodilla rx>0 = flexión; codo rx<0 = flexión; tronco rx>0 = inclina adelante;
   rz>0 en lado izquierdo = abrir hacia afuera (en el derecho, rz<0).
   root rx=+90 boca abajo, -90 boca arriba.
   Cuerpo: malla de MakeHuman (CC0, dominio público), reducida a img/cuerpo3d.bin con herramientas/graficos/cuerpo3d.py:
   posiciones, triángulos, 4 huesos por vértice, 7 máscaras de músculos y sombra de pliegues.
   Los huesos con * giran la mitad que su articulación: evitan que codos, rodillas y cadera se aplasten.
   ========================================================= */
(function(){
const D2R=Math.PI/180;
const CU={"n":13524,"t":81108,"mn":[-0.57193,-0.82686,-0.09331],"mx":[0.57193,0.92085,0.38101],"bones":["root","spine","chest","neck","head","clL","clR","sL","eL","wL","hL","kL","aL","sR","eR","wR","hR","kR","aR","sL*","eL*","wL*","hL*","kL*","aL*","sR*","eR*","wR*","hR*","kR*","aR*","spine*","chest*"],"par":{"spine":"root","chest":"spine","neck":"chest","head":"neck","clL":"chest","clR":"chest","sL":"clL","eL":"sL","wL":"eL","kL":"hL","aL":"kL","sR":"clR","eR":"sR","wR":"eR","kR":"hR","aR":"kR","hL":"root","hR":"root"},"C":{"root":[0.0,0.10135,-0.00771],"spine":[0.0,0.21977,-0.02008],"chest":[0.0,0.37116,-0.02883],"neck":[0.0,0.67203,0.01166],"head":[0.0,0.76963,0.04809],"clL":[0.023,0.59681,0.02257],"clR":[-0.023,0.59681,0.02257],"sL":[0.18836,0.56636,0.01801],"eL":[0.18836,0.31184,0.01801],"wL":[0.18836,0.04168,0.01801],"hL":[0.10958,0.10135,-0.00771],"kL":[0.10958,-0.3204,-0.00771],"aL":[0.10958,-0.76097,-0.00771],"sR":[-0.18836,0.56636,0.01801],"eR":[-0.18836,0.31184,0.01801],"wR":[-0.18836,0.04168,0.01801],"hR":[-0.10958,0.10135,-0.00771],"kR":[-0.10958,-0.3204,-0.00771],"aR":[-0.10958,-0.76097,-0.00771]},"J":{"root":[0.0,0.10135,-0.00771],"spine":[0.0,0.21977,-0.02008],"chest":[0.0,0.37116,-0.02883],"neck":[0.0,0.67203,0.01166],"head":[0.0,0.76963,0.04809],"clL":[0.023,0.59681,0.02257],"clR":[-0.023,0.59681,0.02257],"sL":[0.18836,0.56636,0.01801],"eL":[0.35573,0.37462,0.0158],"wL":[0.49172,0.24465,0.2097],"hL":[0.10958,0.10135,-0.00771],"kL":[0.15282,-0.31673,0.02715],"aL":[0.19974,-0.75463,0.01536],"sR":[-0.18836,0.56636,0.01801],"eR":[-0.35573,0.37462,0.0158],"wR":[-0.49172,0.24465,0.2097],"hR":[-0.10958,0.10135,-0.00771],"kR":[-0.15282,-0.31673,0.02715],"aR":[-0.19974,-0.75463,0.01536]},"A":{"root":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"spine":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"chest":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"neck":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"head":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"clL":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"clR":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"sL":[0.75004,0.65571,-0.08651,-0.65758,0.75333,0.00871,0.07089,0.05036,0.99621],"eL":[0.75004,0.65571,-0.08651,-0.50337,0.48109,-0.71776,-0.42902,0.58189,0.6909],"wL":[0.75004,0.65571,-0.08651,-0.50337,0.48109,-0.71776,-0.42902,0.58189,0.6909],"hL":[0.99472,0.10253,-0.00426,-0.10253,0.99129,-0.08265,-0.00426,0.08265,0.99657],"kL":[0.99431,0.10649,0.00143,-0.10649,0.99395,0.02676,0.00143,-0.02676,0.99964],"aL":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0],"sR":[0.75004,-0.65571,0.08651,0.65758,0.75333,0.00871,-0.07089,0.05036,0.99621],"eR":[0.75004,-0.65571,0.08651,0.50337,0.48109,-0.71776,0.42902,0.58189,0.6909],"wR":[0.75004,-0.65571,0.08651,0.50337,0.48109,-0.71776,0.42902,0.58189,0.6909],"hR":[0.99472,-0.10253,0.00426,0.10253,0.99129,-0.08265,0.00426,0.08265,0.99657],"kR":[0.99431,-0.10649,-0.00143,0.10649,0.99395,0.02676,-0.00143,-0.02676,0.99964],"aR":[1.0,0.0,0.0,0.0,1.0,0.0,0.0,0.0,1.0]},"sole":0.0722,"toe":[0.00412,-0.06386,0.12676]};
const JOINTS=["root","spine","chest","neck","sL","sR","eL","eR","wL","wR","hL","hR","kL","kR","aL","aR"];

/* ---------- Poses ---------- */
function P(o){const p={};JOINTS.forEach(j=>p[j]=[0,0,0]);
  for(const k in o){if(k.endsWith("_")){const b=k.slice(0,-1);p[b+"L"]=o[k].slice();p[b+"R"]=[o[k][0],-(o[k][1]||0),-(o[k][2]||0)]}else if(JOINTS.includes(k))p[k]=o[k].slice();else p[k]=o[k]}
  for(const j of JOINTS)while(p[j].length<3)p[j].push(0);
  if(p.flat===undefined)p.flat=true;return p}
const STAND={s_:[-6,0,4],e_:[-8]};
const st=(o)=>P(Object.assign({},STAND,o));

const ANIM={
 "sentadilla":{view:"side3q",dur:3.2,k:[st({}),P({spine:[20],chest:[15],h_:[-88,0,6],k_:[108],s_:[-122,0,6],e_:[-6]}),st({})]},
 "sentadilla-goblet":{view:"front3q",dur:3.2,peso:true,k:[P({s_:[-14,0,-14],e_:[-106]}),P({spine:[15],chest:[10],h_:[-92,0,10],k_:[112],s_:[-22,0,-14],e_:[-106]}),P({s_:[-14,0,-14],e_:[-106]})]},
 "sentarse-silla":{view:"side3q",dur:4,chair:true,k:[
   P({spine:[8],h_:[-90],k_:[90],s_:[-30,-65,-4],e_:[-112]}),
   P({spine:[38],chest:[8],h_:[-100],k_:[96],s_:[-30,-65,-4],e_:[-112]}),
   P({s_:[-30,-65,-4],e_:[-112]}),
   P({spine:[38],chest:[8],h_:[-100],k_:[96],s_:[-30,-65,-4],e_:[-112]}),
   P({spine:[8],h_:[-90],k_:[90],s_:[-30,-65,-4],e_:[-112]})]},
 "sentadilla-pared":{view:"side3q",dur:4,wall:true,k:[P({h_:[-85],k_:[85],s_:[-4,0,8]}),P({chest:[2],h_:[-85],k_:[85],s_:[-4,0,8]}),P({h_:[-85],k_:[85],s_:[-4,0,8]})]},
 "flexion":{view:"side3q",dur:2.6,k:[
   P({root:[90],s_:[-88,0,8],flat:false,a_:[-8],level:["handL","toeL"]}),
   P({root:[90],s_:[-28,0,30],e_:[-60],flat:false,a_:[-8],level:["handL","toeL"]}),
   P({root:[90],s_:[-88,0,8],flat:false,a_:[-8],level:["handL","toeL"]})]},
 "flexion-rodillas":{view:"side3q",dur:2.6,k:[
   P({root:[90],s_:[-88,0,8],k_:[95],flat:false,a_:[30],level:["handL","kneeL"]}),
   P({root:[90],s_:[-30,0,30],e_:[-58],k_:[95],flat:false,a_:[30],level:["handL","kneeL"]}),
   P({root:[90],s_:[-88,0,8],k_:[95],flat:false,a_:[30],level:["handL","kneeL"]})]},
 "plancha":{view:"side3q",dur:3,k:[
   P({root:[90],s_:[-92,0,4],e_:[-88],flat:false,a_:[-8],level:["elbowL","toeL"]}),
   P({root:[90],chest:[-2],s_:[-92,0,4],e_:[-88],flat:false,a_:[-8],level:["elbowL","toeL"]}),
   P({root:[90],s_:[-92,0,4],e_:[-88],flat:false,a_:[-8],level:["elbowL","toeL"]})]},
 "plancha-rodillas":{view:"side3q",dur:3,k:[
   P({root:[90],s_:[-92,0,4],e_:[-88],k_:[90],flat:false,a_:[30],level:["elbowL","kneeL"]}),
   P({root:[90],chest:[-2],s_:[-92,0,4],e_:[-88],k_:[90],flat:false,a_:[30],level:["elbowL","kneeL"]}),
   P({root:[90],s_:[-92,0,4],e_:[-88],k_:[90],flat:false,a_:[30],level:["elbowL","kneeL"]})]},
 "puente":{view:"side3q",dur:3,k:[
   P({root:[-90],h_:[-62],k_:[112],s_:[-4,0,14],level:["shoulderL","heelL"]}),
   P({root:[-90],h_:[-8],k_:[92],s_:[-4,0,14],level:["shoulderL","heelL"]}),
   P({root:[-90],h_:[-62],k_:[112],s_:[-4,0,14],level:["shoulderL","heelL"]})]},
 "zancada-atras":{view:"side3q",dur:3.4,k:[
   st({}),
   P({hL:[-82,0,4],kL:[86],hR:[12,0,-4],kR:[82],aR:[-44],flatR:false,s_:[-10,0,10],e_:[-20]}),
   st({})]},
 "jumping":{view:"front",dur:1.2,k:[
   P({s_:[-4,0,8]}),
   P({s_:[0,0,165],h_:[0,0,16],lift:.1}),
   P({s_:[-4,0,8]})]},
 "paso-lateral":{view:"front",dur:2.4,k:[
   P({s_:[-4,0,8]}),P({s_:[0,0,150],hL:[0,0,22],lift:0}),P({s_:[-4,0,8]}),P({s_:[0,0,150],hR:[0,0,-22]}),P({s_:[-4,0,8]})]},
 "circulos-brazos":{view:"front3q",dur:1.6,k:[
   P({s_:[0,0,88]}),P({s_:[-22,0,82]}),P({s_:[0,0,76]}),P({s_:[22,0,82]}),P({s_:[0,0,88]})]},
 "bird-dog":{view:"side3q",dur:4,k:[
   P({root:[90],h_:[-90],k_:[90],s_:[-90],flat:false,a_:[78],level:["handL","kneeL"]}),
   P({root:[90],hL:[-90],kL:[90],sR:[-90],sL:[-178],hR:[-2],kR:[0],aR:[20],flat:false,aL:[78],level:["handR","kneeL"]}),
   P({root:[90],h_:[-90],k_:[90],s_:[-90],flat:false,a_:[78],level:["handL","kneeL"]})]},
 "talones":{view:"side3q",dur:2.6,k:[st({}),st({a_:[34],flat:false}),st({})]},
 "marcha":{view:"side3q",dur:1.6,k:[
   st({hL:[-62],kL:[78],sR:[-35],sL:[20],eR:[-30]}),st({}),st({hR:[-62],kR:[78],sL:[-35],sR:[20],eL:[-30]}),st({}),st({hL:[-62],kL:[78],sR:[-35],sL:[20],eR:[-30]})]},
 "nadador":{view:"side3q",dur:3,k:[
   P({root:[90],s_:[-170,0,30],flat:false,a_:[60],level:["toeL","chestF"]}),
   P({root:[90],neck:[-10],chest:[-12],s_:[-178,0,35],flat:false,a_:[60],level:["toeL","chestF"]}),
   P({root:[90],s_:[-170,0,30],flat:false,a_:[60],level:["toeL","chestF"]})]},
 "una-pierna":{view:"side3q",dur:3,k:[st({}),st({hR:[-55],kR:[70],s_:[-6,0,22]}),st({hR:[-55],kR:[70],s_:[-6,0,22],chest:[2]}),st({})]},

};
ANIM["sentadilla-salto"]={view:"side3q",dur:1.8,k:[ANIM.sentadilla.k[1],P({s_:[-20,0,10],lift:.22}),ANIM.sentadilla.k[1]]};
ANIM["zancada-asistida"]={...ANIM["zancada-atras"],chair:"side"};
ANIM["rodillas-arriba"]={...ANIM.marcha,dur:.9};
ANIM["caminata"]=ANIM.marcha;
ANIM["dead-bug"]={view:"side3q",dur:3.4,k:[
  P({root:[-90],h_:[-90],k_:[90],s_:[-90],flat:false,level:["shoulderL","pelvis"]}),
  P({root:[-90],hL:[-90],kL:[90],hR:[-15],kR:[5],sR:[-90],sL:[-175],flat:false,level:["shoulderL","pelvis"]}),
  P({root:[-90],h_:[-90],k_:[90],s_:[-90],flat:false,level:["shoulderL","pelvis"]})]};

/* ---------- Tai Chi, elongación y running (nov 2026) ---------- */
{const B={h_:[-16,0,8],k_:[26]};const TC={
 "tc-apertura":{view:"front3q",dur:8,k:[{s_:[-6,0,6]},{s_:[-80,0,6],e_:[-8]},{...B,s_:[-30,0,8],e_:[-50]},{s_:[-6,0,6]}]},
 "tc-respiracion":{view:"front",dur:9,k:[{s_:[-6,0,6]},{s_:[0,0,160],e_:[-10]},{...B,s_:[-20,0,10],e_:[-30]},{s_:[-6,0,6]}]},
 "tc-empujar":{view:"side3q",dur:6,k:[{...B,s_:[-55,0,10],e_:[-110]},{h_:[-22,0,8],k_:[34],spine:[8],s_:[-85,0,8],e_:[-12]},{...B,s_:[-55,0,10],e_:[-110]}]},
 "tc-nubes":{view:"front3q",dur:8,k:[
   {...B,spine:[0,28,0],sL:[-70,0,20],eL:[-80],sR:[-15,0,-10],eR:[-40]},
   {...B,spine:[0,-28,0],sR:[-70,0,-20],eR:[-80],sL:[-15,0,10],eL:[-40]},
   {...B,spine:[0,28,0],sL:[-70,0,20],eL:[-80],sR:[-15,0,-10],eR:[-40]}]},
 "tc-grulla":{view:"front3q",dur:7,k:[
   {...B,s_:[-30,0,10],e_:[-60]},
   {hL:[-10],kL:[12],hR:[-12],kR:[18],sR:[-160,0,-20],eR:[-20],sL:[-10,0,25],eL:[-30]},
   {...B,s_:[-30,0,10],e_:[-60]},
   {hR:[-10],kR:[12],hL:[-12],kL:[18],sL:[-160,0,20],eL:[-20],sR:[-10,0,-25],eR:[-30]},
   {...B,s_:[-30,0,10],e_:[-60]}]},
 "tc-crin":{view:"front3q",dur:8,k:[
   {...B,sL:[-60,0,10],eL:[-90],sR:[-20,0,-10],eR:[-60]},
   {spine:[0,25,0],hL:[-35,0,8],kL:[42],hR:[8,0,-8],kR:[10],sL:[-55,0,45],eL:[-25],sR:[5,0,-15],eR:[-15]},
   {...B,sR:[-60,0,-10],eR:[-90],sL:[-20,0,10],eL:[-60]},
   {spine:[0,-25,0],hR:[-35,0,-8],kR:[42],hL:[8,0,8],kL:[10],sR:[-55,0,-45],eR:[-25],sL:[5,0,15],eL:[-15]},
   {...B,sL:[-60,0,10],eL:[-90],sR:[-20,0,-10],eR:[-60]}]}};
 const LEG=/^(h|k|a)(_|L|R)$/;
 for(const [id,a] of Object.entries(TC)){
   ANIM[id]={view:a.view,dur:a.dur,k:a.k.map(o=>P(o))};
   // versión en silla: mismo movimiento de brazos y tronco, sentado
   const sen=a.k.map(o=>{const q={};for(const k in o)if(!LEG.test(k))q[k]=o[k];q.h_=[-90];q.k_=[90];q.spine=[(o.spine||[0])[0]+4,(o.spine||[0,0])[1]||0,0];return P(q)});
   ANIM[id+"-silla"]={view:a.view==="front"?"front3q":a.view,dur:a.dur,chair:true,k:sen}}
}
ANIM["estir-tfl-pie"]={view:"front",dur:7,k:[P({s_:[-6,0,6]}),P({hR:[4,0,16],hL:[0,0,-4],spine:[0,0,-12],sR:[0,0,-165],eR:[-10],sL:[-6,0,10]}),P({hR:[4,0,16],hL:[0,0,-4],spine:[0,0,-15],sR:[0,0,-172],eR:[-10],sL:[-6,0,10]}),P({s_:[-6,0,6]})]};
ANIM["piriforme"]={view:"side3q",dur:7,k:[
  P({root:[-90],h_:[-60],k_:[100],s_:[-4,0,14],level:["shoulderL","heelR"]}),
  P({root:[-90],hL:[-105,0,-22],kL:[115],hR:[-8],kR:[4],s_:[-4,0,14],level:["shoulderL","heelR"]}),
  P({root:[-90],hL:[-110,0,-25],kL:[118],hR:[-8],kR:[4],s_:[-4,0,14],level:["shoulderL","heelR"]}),
  P({root:[-90],h_:[-60],k_:[100],s_:[-4,0,14],level:["shoulderL","heelR"]})]};
ANIM["trote"]={view:"side3q",dur:.8,k:[
  P({spine:[6],hL:[-50],kL:[85],hR:[12],kR:[30],sR:[-40,0,6],sL:[30,0,6],e_:[-90]}),
  P({spine:[6],hR:[-50],kR:[85],hL:[12],kL:[30],sL:[-40,0,6],sR:[30,0,6],e_:[-90],lift:.04}),
  P({spine:[6],hL:[-50],kL:[85],hR:[12],kR:[30],sR:[-40,0,6],sL:[30,0,6],e_:[-90]})]};
ANIM["ritmo-fuerte"]={...ANIM.trote,dur:.6};
ANIM["talones-cola"]={view:"side3q",dur:1,k:[st({kL:[120],hL:[6],e_:[-90]}),st({e_:[-90]}),st({kR:[120],hR:[6],e_:[-90]}),st({e_:[-90]}),st({kL:[120],hL:[6],e_:[-90]})]};

/* ---------- Cuerpo ---------- */
const GRUPOS=["piernas","gluteos","core","pecho","espalda","hombros","brazos"];
let DATOS=null;
const ready=()=>DATOS||(DATOS=fetch("img/cuerpo3d.bin").then(r=>{if(!r.ok)throw new Error("cuerpo3d "+r.status);return r.arrayBuffer()}).then(b=>{const n=CU.n;let o=0;const g=(T,k)=>{const a=new T(b,o,k);o+=a.byteLength;return a};
  const q=g(Uint16Array,n*3),idx=g(Uint16Array,CU.t),uv=g(Uint16Array,n*4),hu=g(Uint8Array,n*4),pe=g(Uint8Array,n*4),mu=g(Uint8Array,n*7),ao=g(Uint8Array,n),la=g(Uint8Array,n),de=g(Uint8Array,n);const pos=new Float32Array(n*3);for(let i=0;i<n*3;i++)pos[i]=CU.mn[i%3]+q[i]/65535*(CU.mx[i%3]-CU.mn[i%3]);const im=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src="img/cuerpo-"+s+".webp"});return Promise.all([im("frente"),im("espalda")]).then(fi=>({pos,idx,uv,hu,pe,mu,ao,la,de,fi}))}).catch(e=>{DATOS=null;throw e}));
const PELVIS=CU.C.root[1]-CU.C.aL[1]+CU.sole;
function build(THREE,D){
  const B={},C=CU.C,nodo=(n,padre,x,y,z)=>{const o=new THREE.Bone();o.position.set(x,y,z);o.name=n;padre.add(o);B[n]=o;return o};
  const root=new THREE.Group();nodo("root",root,0,PELVIS,0);
  const orden=CU.bones.filter(b=>!b.endsWith("*")&&b!=="root");let faltan=orden.slice();
  while(faltan.length)faltan=faltan.filter(b=>{const p=CU.par[b];if(!B[p])return true;nodo(b,B[p],C[b][0]-C[p][0],C[b][1]-C[p][1],C[b][2]-C[p][2]);return false});
  CU.bones.filter(b=>b.endsWith("*")).forEach(b=>{const j=b.slice(0,-1),q=B[j].position;nodo(b,B[CU.par[j]],q.x,q.y,q.z)});
  // de la pose en que se modeló (brazos abiertos) a la pose de trabajo (brazos al costado)
  const inv=CU.bones.map(b=>{const j=b.replace("*",""),a=CU.A[j],c=CU.J[j];const t=i=>-(a[i]*c[0]+a[i+1]*c[1]+a[i+2]*c[2]);return new THREE.Matrix4().set(a[0],a[1],a[2],t(0),a[3],a[4],a[5],t(3),a[6],a[7],a[8],t(6),0,0,0,1)});
  const g=new THREE.BufferGeometry(),at=(n,a,k,nm)=>g.setAttribute(n,new THREE.BufferAttribute(a,k,nm));at("position",D.pos,3);g.setIndex(new THREE.BufferAttribute(D.idx,1));g.computeVertexNormals();
  at("skinIndex",D.hu,4);at("skinWeight",D.pe,4,true);at("pliegue",D.ao,1,true);at("lado",D.la,1,true);at("detalle",D.de,1,true);at("fibra",D.uv,4,true);const foco=new Uint8Array(CU.n);at("foco",foco,1,true);
  const mat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.5,metalness:.1,clearcoat:.35,clearcoatRoughness:.3,skinning:true,envMapIntensity:.55});
  // las fibras salen de las mismas dos figuras del Mapa del cuerpo
  const tex=D.fi.map(im=>{const k=new THREE.Texture(im);k.flipY=false;k.generateMipmaps=true;k.minFilter=THREE.LinearMipmapLinearFilter;k.anisotropy=4;k.needsUpdate=true;return k});
  mat.extensions={derivatives:true};
  mat.onBeforeCompile=s=>{s.uniforms.tFre={value:tex[0]};s.uniforms.tEsp={value:tex[1]};
    const V="varying float vPl;varying float vFo;varying float vLa;varying float vDe;varying vec4 vFi;";
    s.vertexShader=s.vertexShader.replace("#include <common>","#include <common>\nattribute float pliegue;attribute float foco;attribute float lado;attribute float detalle;attribute vec4 fibra;"+V).replace("#include <begin_vertex>","#include <begin_vertex>\nvPl=pliegue;vFo=foco;vLa=lado;vDe=detalle;vFi=fibra;");
    s.fragmentShader=s.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D tFre;uniform sampler2D tEsp;"+V+`
      float fib(vec4 d){float k=smoothstep(.38,.62,vLa);vec4 a=texture2D(tFre,vFi.xy+d.xy),b=texture2D(tEsp,vFi.zw+d.zw);return mix(.42,mix(mix(.42,b.r,b.a),mix(.42,a.r,a.a),k),vDe);}`)
      .replace("#include <color_fragment>","float fo=smoothstep(.15,.85,vFo);float fb=fib(vec4(0.));float pl=smoothstep(.1,.75,vPl);float to=smoothstep(.12,.85,fb)*mix(.5,1.,pl);vec3 base=mix(vec3(.016,.006,.028),vec3(.30,.13,.22),to);vec3 act=mix(vec3(.16,.006,.012),vec3(1.,.25,.13),to);diffuseColor.rgb=mix(base,act,fo);")
      .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
      {vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=fib(dFdx(vFi))-fb,hy=fib(dFdy(vFi))-fb;vec3 ra=cross(sy,normal),rb=cross(normal,sx);float dt=dot(sx,ra);vec3 gr=sign(dt)*(hx*ra+hy*rb)*.006;normal=normalize(abs(dt)*normal-gr);}`)
      .replace("#include <emissivemap_fragment>","float bo=pow(1.-clamp(dot(normalize(vViewPosition),normal),0.,1.),3.);totalEmissiveRadiance+=mix(vec3(.55,.28,.45),vec3(1.,.45,.30),fo)*bo*.55+vec3(.6,.09,.04)*fo*.4*to;")};
  const piel=new THREE.SkinnedMesh(g,mat);piel.frustumCulled=false;piel.castShadow=piel.receiveShadow=true;root.add(piel);piel.bind(new THREE.Skeleton(CU.bones.map(b=>B[b]),inv),new THREE.Matrix4());
  // los huesos ya quedan en coordenadas de la escena: la piel no se mueve con el grupo
  // puntos de contacto
  for(const s of ["L","R"]){nodo("toe"+s,B["a"+s],0,-CU.sole,CU.toe[2]+.04);nodo("heel"+s,B["a"+s],0,-CU.sole,-.045);nodo("hand"+s,B["w"+s],s==="L"?-.034:.034,-.07,0);nodo("elbowP"+s,B["e"+s],0,0,-.045);nodo("kneeP"+s,B["k"+s],0,0,.06)}
  const c=C.chest;nodo("headTop",B.head,0,.2,0);nodo("headBack",B.head,0,.08,-.1);nodo("shoulderP",B.chest,0,C.sL[1]-c[1]+.02,-.1);nodo("chestF",B.chest,0,.13,.14);nodo("pelvisP",B.root,0,-.02,-.12);
  const marcar=ms=>{const w=GRUPOS.map(k=>ms.includes(k)?1:0);for(let i=0;i<CU.n;i++){let v=0;for(let j=0;j<7;j++)v+=w[j]*D.mu[i*7+j];foco[i]=Math.min(255,v)}g.attributes.foco.needsUpdate=true};
  return {root,B,marcar,mat,g,tex};
}

/* ---------- Motor ---------- */
const APOYOS=["toeL","toeR","heelL","heelR","handL","handR","kneePL","kneePR","elbowPL","elbowPR","headTop","shoulderP","pelvisP","chestF"];
const VIEWS={side:[1,.2,0],side3q:[1,.24,.72],front:[0,.16,1],front3q:[.55,.2,1]};
function Mannequin(canvas,D,THREE){
  THREE=THREE||window.THREE;const W=()=>canvas.clientWidth||300,H=()=>canvas.clientHeight||300;
  const ren=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,window.devicePixelRatio||1));ren.setSize(W(),H(),false);
  ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=.8;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(28,W()/H(),.1,30);
  // estudio: tres paneles de luz que se reflejan en la piel
  const est=new THREE.Scene();est.background=new THREE.Color(0x1a0f22);const panel=(c,i,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);est.add(m)};
  panel(0xffe0d2,5,3,4,3,3,2);panel(0xff8f78,4,-4,1,-2,1.2,5);panel(0x9a6bd0,2.5,4,0,-3,1.5,5);panel(0xffc4a8,.9,-2,1,4,3,3);
  const pm=new THREE.PMREMGenerator(ren),env=pm.fromScene(est,.03);scene.environment=env.texture;pm.dispose();
  scene.add(new THREE.HemisphereLight(0xffe6dc,0x2a1535,.35));
  const key=new THREE.DirectionalLight(0xfff0e6,1.9);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.radius=5;key.shadow.bias=-.0006;key.shadow.normalBias=.02;const sc=key.shadow.camera;sc.left=sc.bottom=-1.6;sc.right=sc.top=1.6;sc.near=.5;sc.far=9;scene.add(key,key.target);
  const rim=new THREE.DirectionalLight(0xff8a70,1.7);scene.add(rim);const rim2=new THREE.DirectionalLight(0xa07be0,.8);scene.add(rim2);
  const piso=new THREE.Mesh(new THREE.PlaneGeometry(8,8),new THREE.ShadowMaterial({opacity:.5,depthWrite:false}));piso.rotation.x=-Math.PI/2;piso.receiveShadow=true;scene.add(piso);
  const cv=document.createElement("canvas");cv.width=cv.height=256;const g=cv.getContext("2d");const gr=g.createRadialGradient(128,128,4,128,128,128);gr.addColorStop(0,"rgba(255,160,135,.30)");gr.addColorStop(.55,"rgba(190,100,130,.13)");gr.addColorStop(1,"rgba(120,60,120,0)");g.fillStyle=gr;g.fillRect(0,0,256,256);
  const luz=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));luz.rotation.x=-Math.PI/2;luz.position.y=-.002;luz.renderOrder=-1;scene.add(luz);
  // silla y pared
  const tela=new THREE.MeshStandardMaterial({color:0x35172f,roughness:.8,envMapIntensity:.5}),caño=new THREE.MeshStandardMaterial({color:0x9a5f55,roughness:.3,metalness:.9});
  const pieza=(geo,m,x,y,z,pa)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;pa.add(o);return o};
  const almohada=(w,h,d,r)=>{const s=new THREE.Shape(),a=w/2-r,b=h/2-r;s.absarc(a,b,r,0,Math.PI/2);s.absarc(-a,b,r,Math.PI/2,Math.PI);s.absarc(-a,-b,r,Math.PI,Math.PI*1.5);s.absarc(a,-b,r,Math.PI*1.5,Math.PI*2);const e=new THREE.ExtrudeGeometry(s,{depth:d-.02,bevelSize:.01,bevelThickness:.01,bevelSegments:3,curveSegments:8});e.translate(0,0,-d/2+.01);return e};
  const ASI=.44,chair=new THREE.Group();pieza(almohada(.44,.42,.045,.07),tela,0,ASI-.025,0,chair).rotation.x=-Math.PI/2;pieza(almohada(.42,.3,.035,.08),tela,0,.76,-.215,chair).rotation.x=-.1;
  const tubo=(pts)=>pieza(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,"catmullrom",.1),24,.012,10),caño,0,0,0,chair);
  for(const x of [-.2,.2]){tubo([[x,0,.2],[x*.97,ASI-.05,.17]]);tubo([[x,0,-.25],[x*.97,ASI-.05,-.18],[x*.95,.86,-.245]])}tubo([[-.19,ASI-.055,.16],[.19,ASI-.055,.16]]);tubo([[-.19,ASI-.055,-.17],[.19,ASI-.055,-.17]]);scene.add(chair);
  const wall=pieza(almohada(1.2,1.75,.05,.08),new THREE.MeshStandardMaterial({color:0x1d0f26,roughness:.9,envMapIntensity:.4}),0,.875,-.3,scene);
  const pesa=new THREE.Group(),hierro=new THREE.MeshStandardMaterial({color:0x2a1a30,roughness:.45,metalness:.6});pieza(new THREE.CylinderGeometry(.016,.016,.2,16),caño,0,0,0,pesa);for(const y of [-.11,.11]){pieza(new THREE.CylinderGeometry(.062,.062,.07,28),hierro,0,y,0,pesa);pieza(new THREE.CylinderGeometry(.04,.04,.074,24),caño,0,y,0,pesa)}scene.add(pesa);
  const {root,B,marcar,mat,g:geo,tex}=build(THREE,D);scene.add(root);
  const tmp=new THREE.Vector3(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),ID=new THREE.Quaternion(),EZ=new THREE.Vector3(0,0,1);
  const PL=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0,0,-1,0,1,0,0,0,0,-1,0,0,0,0,0,1)),PR=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0,0,1,0,-1,0,0,0,0,-1,0,0,0,0,0,1));
  const MAPA={kneeL:"kneePL",kneeR:"kneePR",elbowL:"elbowPL",elbowR:"elbowPR",shoulderL:"shoulderP",shoulderR:"shoulderP",pelvis:"pelvisP"};
  const pt=n=>B[MAPA[n]||n].getWorldPosition(new THREE.Vector3());
  function apply(p){for(const j of JOINTS){const a=p[j];B[j].rotation.set(a[0]*D2R,a[1]*D2R,a[2]*D2R,"XYZ")}
    // la clavícula acompaña cuando el brazo sube, como en un hombro real
    for(const s of ["L","R"]){const q=B["s"+s].quaternion;tmp.set(0,-1,0).applyQuaternion(q);const al=Math.acos(Math.max(-1,Math.min(1,-tmp.y)))/D2R,sube=Math.max(0,al-35)*.2*D2R*(s==="L"?1:-1);B["cl"+s].quaternion.setFromAxisAngle(EZ,sube);qa.copy(B["cl"+s].quaternion).conjugate();q.premultiply(qa)}
    // cuello y cabeza se reparten el giro
    B.neck.rotation.set(p.neck[0]*.5*D2R,p.neck[1]*.5*D2R,p.neck[2]*.5*D2R);B.head.rotation.set((p.neck[0]*.5+(p.mira||0))*D2R,p.neck[1]*.5*D2R,p.neck[2]*.5*D2R);
    const prono=p.root[0]>60,supino=p.root[0]<-60,tron=p.spine[0]+p.chest[0];
    if(!p.neck[0])B.head.rotation.x+=(prono?-22:supino?0:-tron*.55)*D2R;
    const apoya={};for(const s of ["L","R"]){const g=s==="L"?1:-1,sx=p["s"+s][0];apoya[s]=prono&&p.level&&p.level[0].startsWith("hand")?Math.max(0,Math.min(1,(sx+135)/35)):0;
      const gira=apoya[s]?-60*apoya[s]:(prono&&p.level&&p.level[0].startsWith("elbow"))||(supino&&sx>-20)?-70:0;if(gira)B["e"+s].rotation.y+=gira*g*D2R}
    // palma plana en el piso al apoyar; brazos en el piso al estar boca arriba
    const manos=()=>{for(const s of ["L","R"]){if(apoya[s]){B["e"+s].getWorldQuaternion(qa).conjugate().multiply(s==="L"?PL:PR);B["w"+s].quaternion.copy(ID).slerp(qa,apoya[s]);B["w"+s].updateMatrixWorld(true)}
      if(supino&&p["s"+s][0]>-20){B["s"+s].rotation.x=-(B.root.rotation.x+Math.PI/2)-tron*D2R-.05;B["s"+s].updateMatrixWorld(true)}}};
    const plano=x=>{for(const s of ["L","R"]){const f=p["flat"+s]!==undefined?p["flat"+s]:p.flat;if(f)B["a"+s].rotation.x=-(x+p["h"+s][0]+p["k"+s][0])*D2R}};
    plano(p.root[0]);B.root.position.set(0,PELVIS,0);root.updateMatrixWorld(true);manos();
    if(p.level){const [a,b]=p.level;let lo=p.root[0]-45,hi=p.root[0]+45;const f=x=>{B.root.rotation.x=x*D2R;B.root.updateMatrixWorld(true);manos();return pt(a).y-pt(b).y};
      let flo=f(lo);for(let i=0;i<18;i++){const mid=(lo+hi)/2,fm=f(mid);if(Math.sign(fm)===Math.sign(flo)){lo=mid;flo=fm}else hi=mid}f((lo+hi)/2);plano(B.root.rotation.x/D2R)}
    root.updateMatrixWorld(true);let mn=1e9;for(const n of APOYOS)mn=Math.min(mn,pt(n).y);
    B.root.position.y+=-mn+(p.lift||0)}
  const mitades=()=>{for(const b of CU.bones)if(b.endsWith("*"))B[b].quaternion.copy(ID).slerp(B[b.slice(0,-1)].quaternion,.5);root.updateMatrixWorld(true)};
  function mezcla(a,b,t,tb){const p={};for(const j of JOINTS){const k=(j[0]==="s"&&j!=="spine"||j[0]==="e"||j[0]==="w"||j==="neck")?tb:t;p[j]=a[j].map((v,i)=>v+(b[j][i]-v)*k)}
    for(const k of ["flat","flatL","flatR"]){p[k]=a[k];if(a[k]!==b[k])p[k]=(t<.5?a:b)[k]}
    p.level=t<.5?a.level:b.level;p.lift=(a.lift||0)+((b.lift||0)-(a.lift||0))*t;p._a=a;p._b=b;p._t=t;return p}
  const suave=t=>t*t*t*(t*(t*6-15)+10);
  function poseAt(a,time){const n=a.k.length-1,f=((Math.max(0,time)%a.dur)/a.dur)*n,i=Math.min(n-1,Math.floor(f)),t=f-i,r=a.dur<2?0:.06;
    // los brazos llegan apenas después que el tronco: corta el efecto de robot
    return mezcla(a.k[i],a.k[i+1],suave(Math.min(1,t/(1-r))),suave(Math.max(0,(t-r)/(1-r))))}
  function applyBlend(p){const x=p._a.level,y=p._b.level;if(x&&y&&(x[0]!==y[0]||x[1]!==y[1])){apply(Object.assign({},p,{level:x}));const ra=B.root.rotation.x,ya=B.root.position.y;apply(Object.assign({},p,{level:y}));const k=suave(p._t);B.root.rotation.x=ra+(B.root.rotation.x-ra)*k;B.root.position.y=ya+(B.root.position.y-ya)*k}else apply(p);root.updateMatrixWorld(true)}
  // los apoyos que están en el piso durante todo el ejercicio quedan clavados: no patinan
  let fijos=[],ancla=new THREE.Vector3();const centro=()=>{const c=new THREE.Vector3();fijos.forEach(n=>c.add(pt(n)));return c.divideScalar(fijos.length||1)};
  function pose(p,resp){applyBlend(p);if(fijos.length){const c=centro();B.root.position.x+=ancla.x-c.x;B.root.position.z+=ancla.z-c.z}
    if(resp){B.chest.rotation.x-=resp*.012;B.clL.rotation.z+=resp*.012;B.clR.rotation.z-=resp*.012}mitades();if(pesa.visible){pesa.position.copy(pt("wL")).add(pt("wR")).multiplyScalar(.5);pesa.position.y+=.05;pesa.position.z+=.07}}
  let cur=null,t0=performance.now(),raf=0,center=new THREE.Vector3(0,.8,0),dist=3.6,viewDir=new THREE.Vector3(1,.25,.45);
  function frame(ex){const a=ANIM[ex];if(!a)return;
    pesa.visible=!!a.peso;fijos=APOYOS.slice();a.k.forEach((k,i)=>{applyBlend(mezcla(k,k,0,0));fijos=fijos.filter(n=>pt(n).y<.035+(k.lift||0)*0)});if(a.k.some(k=>k.lift))fijos=[];applyBlend(mezcla(a.k[0],a.k[0],0,0));ancla=centro();
    const box=new THREE.Box3(),ver=["headTop","headBack","toeL","toeR","heelL","heelR","handL","handR","eL","eR","kL","kR","sL","sR","root"];for(let i=0;i<a.k.length-1;i++)for(const t of [0,.5,1]){pose(mezcla(a.k[i],a.k[i+1],t,t));ver.forEach(n=>box.expandByPoint(pt(n)))}
    box.expandByScalar(.07);if(a.chair){box.expandByPoint(new THREE.Vector3(.2,0,-.55));box.expandByPoint(new THREE.Vector3(-.2,.9,-.55))}box.min.y=0;
    box.getCenter(center);viewDir.set(...VIEWS[a.view||"side3q"]).normalize();
    // encuadre exacto: las 8 esquinas de la caja entran en pantalla
    const as=W()/H(),th=Math.tan(14*D2R);cam.position.copy(center).addScaledVector(viewDir,5);cam.lookAt(center);cam.updateMatrixWorld(true);const ri=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,1);dist=0;
    for(let i=0;i<8;i++){tmp.set(i&1?box.max.x:box.min.x,i&2?box.max.y:box.min.y,i&4?box.max.z:box.min.z).sub(center);dist=Math.max(dist,tmp.dot(viewDir)+Math.max(Math.abs(tmp.dot(up))/th,Math.abs(tmp.dot(ri))/(th*as)))}dist*=.97;
    const d=viewDir,lado=new THREE.Vector3(d.z,0,-d.x);key.target.position.copy(center);key.position.copy(center).addScaledVector(d,2).addScaledVector(lado,-2).add(tmp.set(0,3.4,0));rim.position.copy(d).multiplyScalar(-2.2).addScaledVector(lado,2).add(tmp.set(0,1.6,0));rim2.position.copy(d).multiplyScalar(-2).addScaledVector(lado,-2.4).add(tmp.set(0,1,0));luz.position.x=center.x;luz.position.z=center.z;
    chair.visible=!!a.chair;wall.visible=!!a.wall;chair.rotation.y=0;chair.position.set(0,0,0);
    if(a.chair===true){const sent=a.k.filter(k=>k.h_||k.hL[0]<-80);pose(mezcla(sent[0]||a.k[0],sent[0]||a.k[0],0,0));const q=pt("root");chair.position.z=q.z+.05}
    if(a.chair==="side"){chair.position.set(-.62,0,.05);chair.rotation.y=-Math.PI/2}if(a.wall){pose(mezcla(a.k[0],a.k[0],0,0));wall.position.z=pt("pelvisP").z-.03}}
  function pintar(a,tt){const sw=Math.sin(tt*.35)*.14;cam.position.copy(center).addScaledVector(viewDir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),sw),dist);cam.lookAt(center);ren.render(scene,cam)}
  function medida(){const r=ren.getPixelRatio();if(Math.floor(W()*r)!==canvas.width||Math.floor(H()*r)!==canvas.height){ren.setSize(W(),H(),false);cam.aspect=W()/H();cam.updateProjectionMatrix();if(cur)frame(cur)}}
  function loop(now){raf=requestAnimationFrame(loop);if(!cur)return;medida();const a=ANIM[cur],tt=Math.max(0,(now-t0)/1000);pose(poseAt(a,tt),Math.sin(tt*1.7));pintar(a,tt)}
  function play(ex,musculos){if(!ANIM[ex])return false;cur=ex;marcar(musculos||[]);t0=performance.now();frame(ex);if(!raf)raf=requestAnimationFrame(loop);return true}
  function at(ex,time,musculos){cur=null;marcar(musculos||[]);frame(ex);const a=ANIM[ex];pose(poseAt(a,time));pintar(a,0)}
  function stop(){cancelAnimationFrame(raf);raf=0}
  function dispose(){stop();try{geo.dispose();mat.dispose();tex.forEach(k=>k.dispose());env.dispose();ren.dispose();ren.forceContextLoss()}catch(e){}}
  return {play,stop,at,dispose,has:ex=>!!ANIM[ex],_B:B};
}
window.VitalMuneco={Mannequin,ANIM,ready,has:ex=>!!ANIM[ex]};
})();
