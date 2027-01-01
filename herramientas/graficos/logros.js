const fs=require('fs'),{chromium}=require('playwright');const N='plant calendar-check fire heartbeat barbell trophy compass sneaker-move mountains lock-open ruler chart-line-up users-three'.split(' ');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));await p.setContent('<canvas id=c></canvas>');await p.addScriptTag({path:'th/package/build/three.min.js'});await p.addScriptTag({path:'th/package/examples/js/loaders/SVGLoader.js'});
const svgs=N.map(n=>fs.readFileSync(`package/assets/fill/${n}-fill.svg`,'utf8'));
const r=await p.evaluate(async svgs=>{const S=440,ren=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true,preserveDrawingBuffer:true});ren.setSize(S,S);ren.outputEncoding=THREE.sRGBEncoding;ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const est=new THREE.Scene();est.background=new THREE.Color(0x1c0d12).convertSRGBToLinear();const pan=(k,i,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(k).convertSRGBToLinear().multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);est.add(m)};
pan(0xfff0e6,7,-2,4,3,3,1.6);pan(0xff9478,4,4,-1,2,1.2,5);pan(0xffb090,1.6,-4,-2,1,1.5,4);pan(0xffe0cc,1.3,0,0,6.5,7,7);
const pm=new THREE.PMREMGenerator(ren),env=pm.fromScene(est,.015).texture;
const out=[];for(let i=0;i<svgs.length;i++){const sc=new THREE.Scene();sc.environment=env;const cam=new THREE.PerspectiveCamera(24,1,.1,50);cam.position.set(0,.0,6.05);cam.lookAt(0,0,0);
const k=new THREE.DirectionalLight(0xfff2ea,2.2);k.position.set(-2,3.5,4);k.castShadow=true;k.shadow.mapSize.set(2048,2048);k.shadow.radius=6;k.shadow.bias=-.0005;Object.assign(k.shadow.camera,{left:-1.5,right:1.5,top:1.5,bottom:-1.5});sc.add(k);
const g=new THREE.Group();g.rotation.set(-.16,.3,0);sc.add(g);
const oro=new THREE.MeshPhysicalMaterial({color:new THREE.Color(0xe8a283).convertSRGBToLinear(),metalness:1,roughness:.24}),esm=new THREE.MeshPhysicalMaterial({color:new THREE.Color(0x2b0f33).convertSRGBToLinear(),metalness:.35,roughness:.42,clearcoat:1,clearcoatRoughness:.12}),claro=new THREE.MeshPhysicalMaterial({color:new THREE.Color(0xffd9c2).convertSRGBToLinear(),metalness:1,roughness:.2});
const add=(ge,m,z=0)=>{const o=new THREE.Mesh(ge,m);o.position.z=z;o.castShadow=o.receiveShadow=true;g.add(o);return o};
// canto: perfil torneado
const pr=[[0,-.1],[1.1,-.1],[1.17,-.06],[1.2,0],[1.17,.08],[1.1,.13],[1.03,.13],[.98,.09],[.96,.04],[0,.04]].map(a=>new THREE.Vector2(...a));add(new THREE.LatheGeometry(pr,128),oro).rotation.x=Math.PI/2;
add(new THREE.CylinderGeometry(.95,.95,.02,96),esm,.045).rotation.x=Math.PI/2;
for(let a=0;a<48;a++){const o=add(new THREE.SphereGeometry(.018,10,8),claro,.062);o.position.x=Math.cos(a*Math.PI/24)*.87;o.position.y=Math.sin(a*Math.PI/24)*.87}
const d=new THREE.SVGLoader().parse(svgs[i]),sh=[];d.paths.forEach(q=>sh.push(...THREE.SVGLoader.createShapes(q)));const ge=new THREE.ExtrudeGeometry(sh,{depth:8,bevelSize:3,bevelThickness:8,bevelSegments:5,curveSegments:14});const e=1.16/256;ge.computeBoundingBox();const c0=ge.boundingBox.getCenter(new THREE.Vector3());ge.translate(-c0.x,-c0.y,0);ge.scale(e,-e,e);const ix=ge.index;const pa=ge.attributes.position;// invertir caras por el espejo
for(let t=0;t<pa.count;t+=3)for(const at of [pa,ge.attributes.uv]){const s=at.itemSize;for(let q=0;q<s;q++){const x=at.array[(t+1)*s+q];at.array[(t+1)*s+q]=at.array[(t+2)*s+q];at.array[(t+2)*s+q]=x}}ge.computeVertexNormals();
add(ge,claro,.075);ren.render(sc,cam);out.push(c.toDataURL())}return out},svgs);
r.forEach((d,i)=>fs.writeFileSync(`m${i}.png`,Buffer.from(d.split(',')[1],'base64')));await b.close()})()
