// Saca las capturas del manual con datos inventados (Ana y su familia). Uso: ver LEEME.md
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const PUB=path.resolve(__dirname,'../../public'),OUT=process.env.SALIDA||path.join(__dirname,'capturas');
const PUERTO=process.env.PUERTO||8127,solo=process.argv[2]&&new RegExp(process.argv[2]);
fs.mkdirSync(OUT,{recursive:true});
const HOY='2026-12-17T11:40:00-03:00';

/* ---------- Datos inventados ---------- */
function sembrar(){
  const a=x=>addDays(TODAY(),-x),h=x=>Date.now()-x*864e5;
  const pr={id:"ana",name:"Ana",emoji:"🌻",color:"#ff9c86",birthYear:1986,sex:"f",height:165,weight:66,level:2,goal:"salud",equipment:["silla","mancuernas"],limits:["rodilla"].filter(x=>0),cond:[],sports:["gym","futbol"].filter(k=>DEP[k]),minutes:20,weeklyGoal:120,stepsGoal:7000,waterGoal:8,created:a(300)};
  S.profiles=[pr];S.activeId="ana";S.settings.noApkBanner=true;S.settings.voice=true;S.settings.muneco=true;
  const M=ensureModel(pr);pr.stage=3;
  const G=Object.keys(DEP).find(k=>/gimnasio/i.test(DEP[k][0])),F=Object.keys(DEP).find(k=>/f.tbol/i.test(DEP[k][0]));pr.sports=[G,F];
  for(let i=310;i>=0;i--){const d=D("ana",a(i)),s=(i*37)%11,w=new Date(d.k||a(i)+"T12:00").getDay();
    d.steps=i?4300+i*937%5600:6200;d.water=i?6:5;const en=Math.round(50+22*Math.sin(i/9)+(i*13%23)-8);
    if(i%9!==4)d.checkin={sleepH:i?6.5+(i*3%5)/2:7.5,sleepQ:i?3+i%3:4,en:i?Math.max(18,Math.min(96,en)):72,energy:3.9,stress:2,sore:2,ts:h(i)};
    if(!i)continue;const sem=Math.floor(i/7),flojo=sem%5===3;
    if(i===1)d.workouts.push({id:"f1",ts:h(1)+6*36e5,name:DEP[F][0],src:"act",dep:F,min:60,rpe:7,mus:{piernas:8,gluteos:5}});
    else if(w===1||(w===4&&!flojo))d.workouts.push({id:"r"+i,ts:h(i)+6*36e5,name:"Entrenamiento de hoy",min:22+i%9,rpe:6,mus:{espalda:4,pecho:3,brazos:3},ex:i>56?[]:[["sentadilla-goblet",Math.max(8,11-i%3),i>40?6:i>25?7:i>10?8:9],["flexion-rodillas",Math.round(11-i/18)],["remo-mancuerna",10+(i<30?2:0),i>28?5:6]].map(([id,reps,kg])=>({id,sets:3,reps,secs:0,target:reps,allDone:true,f:2,...(kg?{kg}:{})})).concat({id:"plancha",sets:2,reps:0,secs:45-Math.round(i/10)*5,target:45,allDone:true,f:2})});
    else if(w===3)d.workouts.push({id:"f"+i,ts:h(i)+7*36e5,name:DEP[F][0],src:"act",dep:F,min:flojo?35:60,rpe:7,mus:{piernas:8,gluteos:5}});
    else if(w===6&&!flojo)d.workouts.push({id:"g"+i,ts:h(i),name:DEP[G][0],src:"act",dep:G,min:45,rpe:6,mus:{hombros:4,espalda:4}})}
  const Mt=L("ana").metrics;[[300,124,81],[240,123,80],[180,121,80],[120,120,79],[60,119,78],[3,118,78]].forEach(([i,v,v2])=>Mt.push({id:uid(),t:"presion",v,v2,k:a(i),ts:h(i)}));
  for(let i=60;i>=0;i-=6)Mt.push({id:uid(),t:"fc",v:61+i%4,k:a(i),ts:h(i)},{id:uid(),t:"peso",v:66+i/40,k:a(i),ts:h(i)});
  const e=(id,o)=>{if(EXM[id])M.ex[id]=Object.assign({n:9,last:a(2)},o)};
  e("sentadilla",{reps:16,first:10,repsMax:16});e("flexion-rodillas",{reps:11,first:8});e("puente",{reps:16,first:12});e("plancha",{secs:45,first:20});e("sentadilla-goblet",{reps:10,first:8,kg:9,kgFirst:6,n:8});e("remo-mancuerna",{reps:12,first:10,kg:6,kgFirst:5});
  Object.assign(M.pref,{sentadilla:1,puente:.8,"bicho-muerto":-.7});M.unlock["puente-una"]=1;if(!EXM["puente-una"])delete M.unlock["puente-una"];
  const T=Object.keys(TESTS);[[88,11,35,22],[58,13,44,29],[27,15,55,38]].forEach(([i,...v])=>T.forEach((t,j)=>M.tests.push({t,k:a(i),v:v[j]})));
  BADGES.slice(0,10).forEach(b=>M.badges[b[0]]=a(20));
  const nov=Object.fromEntries(Object.entries(fuerzaMus(pr)).map(([m,v])=>[m,Math.max(0,v-4-v%5)]));M.fza={"2026-11":nov};
  FSEL={meal:"desayuno",q:""};const fd=(D("ana").food=D("ana").food||[]);
  const pon=(meal,re,f=1)=>{const x=PLATOS.find(p=>re.test(p.n));if(x)fd.push({...itemDesde("plato",x.id,f,pr),id:uid(),meal,ts:Date.now()})};
  pon("desayuno",/^mate con tostadas/i);pon("almuerzo",/^milanesa al horno/i);
  for(let i=1;i<6;i++){const g=(D("ana",a(i)).food=[]);[/^yogur/i,/^guiso|^pollo/i,/^ensalada|^tarta/i].forEach((re,j)=>{const x=PLATOS.filter(p=>re.test(p.n))[i%2]||PLATOS.find(p=>re.test(p.n));if(x)g.push({...itemDesde("plato",x.id,1,pr),id:uid(),meal:["desayuno","almuerzo","cena"][j],ts:h(i)})})}
  const al=re=>Object.values(ALI).find(x=>re.test(x.n))?.id;
  pr.recipes=[{id:"r1",n:"Guiso de lentejas de la abuela",por:6,i:{[al(/^lentejas/i)]:1250,[al(/^carne vacuna magra/i)]:300,[al(/^zanahoria/i)]:160,[al(/^cebolla/i)]:150,[al(/^papa(?! f)/i)]:300}},{id:"r2",n:"Tarta de verdura",por:4,i:{[al(/^acelga|^espinaca/i)]:600,[al(/^huevo/i)]:150,[al(/^masa de tarta|^tapa/i)]:300,[al(/^queso cremoso/i)]:100}}].map(r=>({...r,own:true}));
  save();const l=document.querySelector("#layer");l.innerHTML="";document.body.style.overflow="";
}
// Cuenta y familia de mentira: nada sale de esta página
function nube(){cloudSave=()=>{};Object.assign(CLOUD,{on:true,ready:true,user:{uid:"ana",email:"ana@ejemplo.com",displayName:"Ana"},fid:"x",lastOk:Date.now(),daysOk:true});
  Object.assign(P(),{familyId:"x",familyName:"Familia Ríos",familyCode:"K7Q2MX"});const wk=startOfWeek(TODAY());
  const m=(id,name,emoji,color,stage,weekMin,weekGoal,weekDays,streak,badges)=>({id,name,emoji,color,stage,weekKey:wk,weekMin,weekGoal,weekDays,streak,badges});
  CLOUD.fam=[{id:"ana",...pub(P())},m("t","Tomás","👦","#c4b5fd",4,140,150,4,6,7),m("l","Lucía","👩","#f3b98f",2,75,90,2,3,4),m("a","Abuela Marta","👵","#fda4af",1,40,60,2,2,2)];
  LIC.cargado=true;LIC.doc={plan:"prueba",vence:Date.now()+21*864e5};LIC.familia=false;LIC.cubre=null}

/* ---------- Ayudas ---------- */
let p;const J=(f,...a)=>p.evaluate(f,...a),W=ms=>p.waitForTimeout(ms);
const ir=async t=>{await J(t=>{closeSheet();document.querySelector("#layer").innerHTML="";document.body.style.overflow="";location.hash="#"+t;current=t;render();scrollTo(0,0)},t);await W(1500)};
const act=async(a,v)=>{await p.locator(`[data-act="${a}"]${v!=null?`[data-v="${v}"]`:""}`).filter({visible:true}).first().click();await W(450)};
// deja un elemento a la altura y (en px) de la pantalla o de la hoja
const subir=async(sel,y=90)=>{const e=p.locator(sel).filter({visible:true}).first();await e.evaluate((n,y)=>{const s=n.closest(".sheet,.player")||document.scrollingElement;s.scrollTop+=n.getBoundingClientRect().top-y},y);await W(350)};
const H=(t,s="section")=>`${s}:has(:text-is("${t}"))`;
const A=(a,v)=>`[data-act="${a}"]${v!=null?`[data-v="${v}"]`:""}`;

/* ---------- Capturas: nombre, preparación y dónde va cada número ---------- */
const C=[];const c=(n,f,m,o={})=>C.push({n,f,m,...o});
c('acceso',async()=>{await J(()=>{document.querySelector("#layer").innerHTML="";showLogin()});await W(900)},[A('login'),'a:text("Descargar la app para Android")'],{modo:'vacio',android:1});
const onb=async st=>{await J(()=>{if(!document.querySelector(".sheet"))openOnboarding(true)});await W(200);await J(st=>{Object.assign(draft,{name:"Ana",emoji:"🌻",birthYear:1986,sex:"f",height:165,weight:66,level:2,goal:"salud",sports:["futbol"].filter(k=>DEP[k]),equipment:["silla","mancuernas"],stepsGoal:7000,parq:{corazon:false,pecho:false,mareo:false,hueso:false,medica:false}});draft._step=st;drawOnb();document.querySelector(".sheet").scrollTop=0},st);await W(700);};
c('perfil1',()=>onb(0),['#o-name',A('o-emoji'),'#o-year','#o-h'],{modo:'vacio'});
c('perfil2',()=>onb(1),[A('o-goal'),A('o-level'),A('o-sport')],{modo:'vacio'});
c('perfil2b',async()=>{await onb(1);await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)},['.sheet button:has-text("Recién empiezo")',A('o-steps'),A('o-next')],{modo:'vacio'});
c('perfil3',()=>onb(2),[A('o-eq'),A('o-lim'),A('o-cond')],{modo:'vacio'});
c('perfil3b',async()=>{await onb(2);await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)},[A('o-alerg'),A('o-dieta')],{modo:'vacio'});
c('perfil4',async()=>{await onb(3);await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)},[A('o-parq'),A('o-next')],{modo:'vacio'});
c('grupo',async()=>{await ir('familia');await J(()=>openFamilySetup());await W(500)},['#fcode',A('fam-join'),A('fam-create')]);
c('ck1',async()=>{await ir('hoy');await J(()=>abrirCk(0));await W(900)},['#ck-en','#ck-msg',A('ck-sig')]);
c('ck2',async()=>{await ir('hoy');await J(()=>abrirCk(1));await W(600)},['#ck-sleep',A('ck','sleepQ:1')]);
c('ck3',async()=>{await ir('hoy');await J(()=>abrirCk(2));await W(600)},[A('ck','stress:1'),A('ckpain'),A('ck-sig')]);
c('ck4',async()=>{await ir('hoy');await J(()=>{abrirCk(3)});await W(600)},['.tb-int [aria-pressed="true"]','.tb-int button','.tb-por',A('ck-listo')]);
c('hoy',()=>ir('hoy'),['.tb.hoy .tb-cielo','.tb-lema','.vari','#who']);
c('hoy2',async()=>{await ir('hoy');await subir(A('aadd'),100)},[A('aadd'),A('acomp'),A('addmin'),A('steps'),A('water')]);
c('hoy3',async()=>{await ir('hoy');await subir('a[href="#comer"].glass',16)},['a[href="#comer"].glass',A('suggest'),A('ck-camb'),'.week']);
c('cuerpo',async()=>{await ir('hoy');await subir(H('Mapa del cuerpo'),16)},['text=FRENTE','text=ESPALDA',':text("Para hoy:")','button:has-text("Piernas"), .chip:has-text("Piernas")']);
c('musculo',async()=>{await ir('hoy');await J(()=>abrirMusculo("piernas"));await W(900)},['.sheet .pill','.sheet .xs.mute:has-text("Fuerza")','.sheet p.sm','h3:text("Qué lo cansó")','.sheet '+A('exinfo')]);
const rutina=async()=>{await ir('hoy');await J(()=>{P().lugar="casa";window.__r=Math.random;let s=7;Math.random=()=>(s=(s*16807)%2147483647)/2147483647;const q=buildSession(P().id);Math.random=window.__r;openSession(q,"Entrenamiento de hoy")});await W(600)};
c('rutina',rutina,[A('start'),A('swap'),'.sheet '+A('exinfo')]);
c('rutina2',async()=>{await rutina();await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)},[A('regen'),'.sheet '+A('start')+' >> nth=1']);
c('pendiente',async()=>{await rutina();await ir('entrenar')},[A('seshoy'),A('seshoy-go')]);
const jugar=async(id,o={})=>{await ir('entrenar');await J(({id,o})=>{PL&&clearInterval(PL.timer);startPlayer({mode:"completa",title:"Entrenamiento de hoy",minutes:20,blocks:[{n:o.b||"Bloque de fuerza",items:[{id,sets:o.sets||2,reps:o.reps||0,secs:o.secs||0,rest:45},{id:"flexion",sets:2,reps:10,secs:0,rest:45}]}]});if(o.paso!=null){PL.i=o.paso;enterStep()}},{id,o});await W(o.ms||3200)};
c('tiempo',()=>jugar('plancha',{secs:40,sets:2}),['#pl-mn','.player '+A('pl-toggle'),'.player '+A('pl-next'),A('pl-skip')]);
c('reps',()=>jugar('sentadilla',{reps:12}),['#pl-mn',A('pl-minus'),A('pl-plus'),'.player '+A('pl-next')]);
c('descanso',()=>jugar('sentadilla',{reps:12,paso:1,ms:1200}),['.player :text("Sigue")',A('pl-add'),A('pl-next')]);
c('peso',()=>jugar('sentadilla-goblet',{reps:10,sets:1}),['.player :text("Peso por mancuerna")',A('pl-minus'),A('pl-fb','1')]);
c('resulto',()=>jugar('sentadilla',{reps:12,sets:1}),[A('pl-fb','1'),A('pl-fb','2'),A('pl-fb','3')]);
c('termino',async()=>{await jugar('sentadilla',{reps:12,ms:800});await J(()=>{PL.start=Date.now()-21*6e4;["sentadilla","sentadilla-goblet","remo-mancuerna"].forEach(i=>EXM[i]&&(PL.done[i]={id:i,sets:3,reps:12,secs:0,target:12,allDone:true,total:3}));finishPlayer()});await W(900)},['#rpe',A('pl-save')]);
c('guardado',async()=>{await jugar('sentadilla',{reps:12,ms:800});await J(()=>{PL.start=Date.now()-21*6e4;PL.done={};[["sentadilla-goblet",10,9,1],["remo-mancuerna",13,6,2],["sentadilla",17,0,1]].forEach(([i,r,kg,f])=>{if(EXM[i]){PL.done[i]={id:i,sets:3,reps:r,secs:0,target:12,allDone:true,total:3};if(kg)PL.done[i].kg=kg;PL.fb[i]=f}});finishPlayer();PL.rpe=6;savePlayer()});await W(1400);await J(()=>{const s=document.querySelector(".sheet");s.scrollTop=9999});await W(300)},['.sheet .note.green',A('ses-compartir'),'.sheet h3','.sheet '+A('close')+'.btn'],{resembrar:1});
c('entrenar',async()=>{await ir('entrenar');await subir(H('Armar rutina'),60)},['.opts:has('+A('lugar')+')',A('focus'),A('mins'),A('gen')]);
c('entrenar1',()=>ir('entrenar'),[A('aadd'),A('acomp')]);
c('gimnasio',async()=>{await rutina();await J(()=>{P().lugar="gimnasio"});await J(()=>{const q=buildSession(P().id);openSession(q,"Cuerpo completo")});await W(600)},[A('lugar-ses'),'.sheet .row.wrap + p.xs.faint','.sheet .ex'],{resembrar:1});
c('programas',async()=>{await ir('entrenar');await subir(A('pg-run'),150)},[A('pg-run'),A('pg-glu'),A('pg-cali'),A('pg-tai'),A('pg-gym')]);
c('metas',async()=>{await ir('hoy');await act('mt-nueva')},[A('mt-t'),A('mt-per'),'#mt-v',A('mt-save')]);
c('biblioteca',async()=>{await ir('entrenar');await subir(H('Rutinas rápidas'),16)},[A('quick','oficina'),A('quick','snack'),A('libcat'),A('exinfo')]);
const ficha=async(id,ms=3500)=>{await ir('entrenar');await J(id=>openEx(id),id);await W(ms)};
c('ficha',()=>ficha('sentadilla'),['#ex-mn','.sheet ol.steps','.sheet .note.green']);
c('ficha2',async()=>{await ficha('sentadilla-goblet');await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(400)},['.sheet h3:text("Variantes")',A('tec'),A('trysingle')]);
c('tecnica',async()=>{await ir('entrenar');await J(()=>{const M=ensureModel(P());M.tec={"sentadilla-goblet":[{k:addDays(TODAY(),-9),nota:7,txt:"✅ Lo que está bien: la espalda se mantiene recta y la mancuerna pegada al pecho.\n🔧 A corregir:\n1) Bajá un poco más: la cadera tiene que quedar a la altura de las rodillas.\n2) Las rodillas se cierran al subir: empujalas hacia afuera.\nNOTA: 7/10"}]};openEx("sentadilla-goblet")});await W(500);await J(()=>document.querySelector('[data-act="tec"]').click());await W(450)},['.sheet ol li >> nth=0','.sheet ol li >> nth=1','.sheet ol li >> nth=2','#tec-txt','.sheet h3'],{modo:'apk'});
const conPlan=async()=>{await J(()=>{comerTab="plan"});await ir('comer');if(await J(()=>!P().plan)){await act('pgen');await W(300);await ir('comer')}};
const activ=async y=>{await ir('hoy');await J(()=>{const F=P().sports[1];abrirActividad(F)});await W(500);if(y)await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)};
c('actividad',()=>activ(0),['.sheet button:has-text("Gimnasio")','.sheet button:text-is("Hoy")','.sheet input[type=time]']);
c('actividad2',()=>activ(1),['.sheet button:text-is("20 min")','.sheet button:has-text("Suave")','.sheet button:text-is("Piernas")','.sheet input[placeholder^="Ej.: piernas"]','.sheet button:text-is("Guardar actividad")']);
c('comer',()=>ir('comer'),[A('ctab'),'.grid3 svg, .row .ring',A('fadd')]);
c('proteina',async()=>{await ir('comer');await subir('#prot',60)},['#prot .mt-gr','#prot .mt-pb',A('pr-meta'),A('fdel')]);
c('comer2',async()=>{await ir('comer');await J(()=>{P().plan=P().plan||null;comerTab="plan";render()});await act('pgen');await J(()=>{comerTab="hoy";render()});await ir('comer');await subir(A('fadd'),60)},[A('fadd'),A('fplan')]);
c('registrar',async()=>{await ir('comer');await J(()=>abrirRegistrar("merienda"));await W(600)},[A('c2-foto'),'.sheet button:has-text("Código de barras")','.sheet button:has-text("Cargar a mano")',A('fmeal'),'#fq',A('fpick')]);
c('porcion',async()=>{await ir('comer');await J(()=>{FSEL={meal:"almuerzo",q:""};abrirPorcion("plato",PLATOS.find(x=>/^milanesa al horno/i.test(x.n)).id)});await W(500)},[A('ffac'),'.sheet .grid3',A('fsave')]);
const TAB="RECETA | Milanesa con puré | 1\nCarne vacuna magra | 150 | g\nPan rallado | 25 | g\nHuevo | 25 | g\nAceite | 15 | g\nPapa | 200 | g\nLeche entera | 40 | g";
c('foto',async()=>{await ir('comer');await J(()=>{FSEL={meal:"almuerzo",q:""};abrirRegistrar("almuerzo")});await act("c2-foto");await W(300)},[A('c2-fprompt'),'#c2-ftxt',A('c2-fpaste'),A('c2-fcalc')]);
c('fotoapk',async()=>{await ir('comer');await J(()=>{FSEL={meal:"almuerzo",q:""};abrirRegistrar("almuerzo")});await act("c2-foto");await W(600)},['#c2-ias','.sheet ol li >> nth=2','#c2-ftxt'],{modo:'apk'});
c('foto2',async()=>{await ir('comer');await J(()=>abrirRegistrar("almuerzo"));await act('c2-foto');await J(t=>document.querySelector("#c2-ftxt").value=t,TAB);await act('c2-fcalc');await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)},['.sheet .grid3',A('c2-fsave'),A('c2-frec')]);
c('codigo',async()=>{await ir('comer');await J(()=>{FSEL={meal:"merienda",q:""};abrirRegistrar("merienda")});await act("c2-cod");await W(500)},['.sheet label.btn','#c2-codnum',A('c2-codbus')]);
c('ayuno',async()=>{await ir('comer');await act('c2-ayuno');await W(500)},[A('c2-aymeta'),A('c2-ayini')]);
c('plan',async()=>{await conPlan()},[A('pgen'),'#view details']);
c('plan2',async()=>{await conPlan();await J(()=>scrollTo(0,9999));await W(300)},[A('ppers'),A('plista')]);
c('lista',async()=>{await conPlan();await J(()=>mostrarLista());await W(500)},['.sheet .blockt']);
c('recetas',async()=>{await J(()=>{comerTab="recetas"});await ir('comer')},[A('rnew'),A('redit')]);
c('receta1',async()=>{await ir('comer');await J(()=>abrirReceta());await W(500)},['#rn',A('rpor'),A('rimp')]);
c('receta2',async()=>{await ir('comer');await J(()=>{abrirReceta();RED.n="Pastel de papa";RED.q="papa";dibReceta()});await W(500)},['#rq',A('radd')]);
c('receta3',async()=>{await ir('comer');await J(()=>{abrirReceta();RED.n="Pastel de papa";const a=re=>Object.values(ALI).find(x=>re.test(x.n)).id;RED.i={[a(/^papa(?! f)/i)]:1000,[a(/^carne picada/i)]:500,[a(/^cebolla/i)]:300,[a(/^huevo/i)]:100};dibReceta();document.querySelector(".sheet").scrollTop=9999});await W(500)},['[data-ring]',A('rdel'),'.sheet .grid3',A('rsave')]);
c('importar',async()=>{await ir('comer');await J(()=>{abrirReceta();abrirImportar()});await W(500)},['.sheet button:text-is("Copiar el texto para la IA")','.sheet textarea',A('rimpgo')]);
c('importar2',async()=>{await ir('comer');await J(()=>{abrirReceta();abrirImportar();const t=document.querySelector(".sheet textarea");t.value="RECETA | Guiso de lentejas | 6\nLentejas cocidas | 1250 | g\nCarne vacuna magra | 300 | g\nZanahoria | 160 | g\nCebolla | 150 | g\nMorrón | 150 | g\nPimentón | 1 | cucharadita\nSal | a gusto"});await p.locator('.sheet button:text-is("Importar")').click();await W(500)},['#rn','.sheet .note']);
c('tablero',async()=>{await J(()=>{TB.v="tab"});await ir('evolucion')},[A('tb-ver'),'#view .tb >> nth=0','text=Energía (de 0 a 100)']);
c('tablero2',async()=>{await J(()=>{TB.v="tab"});await ir('evolucion');await subir('#tb-mapa',16)},['#tb-mapa','#tb-rueda']);
const tabl=async id=>{await J(()=>{TB.v="tab"});await ir('evolucion');await subir(id,16)};
c('fuerza8',()=>tabl('#tb-fuerza'),[A('fz-sel'),'#tb-fuerza .mt-cr','#tb-fuerza .tb-det']);
c('edad',async()=>{await tabl('#tb-edad');await p.locator('#tb-edad summary').click();await W(300)},['#tb-edad .mt-gr','#tb-edad .mt-ed','#tb-edad .mt-fi']);
c('mes',async()=>{await J(()=>{TB.v="tab"});await ir('evolucion');await subir('#tb-mes',16);await W(2500)},['#tb-lam',A('tb-comp')]);
c('camino',async()=>{await J(()=>{TB.v="cam"});await ir('evolucion')},['.path','.path .cur','#view .grid2','.bars']);
c('fuerza',async()=>{await J(()=>{TB.v="cam"});await ir('evolucion');await subir(H('Tu fuerza por músculo'),16)},['section:has-text("Tu fuerza por músculo") .pill','section:has(h2:text-is("Tu fuerza por músculo")) >> text=Piernas','section:has(h2:text-is("Tu fuerza por músculo")) .bar >> nth=2','section:has(h2:text-is("Tu fuerza por músculo")) >> text=/este mes/','section:has(h2:text("Tus actividades"))']);
c('chequeos',async()=>{await J(()=>{TB.v="cam"});await ir('evolucion');await subir(H('Chequeos'),16)},[A('tests'),'section:has('+A('tests')+') svg']);
c('logros',async()=>{await J(()=>{TB.v="cam"});await ir('evolucion');await subir(H('Lo que Vital aprendió de vos'),16)},[H('Lo que Vital aprendió de vos'),'.badges']);
c('prueba',async()=>{await ir('evolucion');await J(()=>openTests());await W(500)},[A('test')]);
c('prueba2',async()=>{await ir('evolucion');await J(()=>openTest(Object.keys(TESTS)[0]));await W(500)},['.sheet ol','#tt-b','#tv',A('tt-save')]);
c('salud',async()=>{await J(()=>{metricTab="presion"});await ir('salud')},[A('mtab'),A('addmetric'),'#view section.glass svg','#view .note']);
c('presion',async()=>{await J(()=>{metricTab="presion"});await ir('salud');await act('addmetric')},['.sheet input >> nth=0','.sheet input >> nth=1','.sheet input[type=date]','.sheet button:text-is("Guardar")']);
c('datos',async()=>{await J(()=>{metricTab="presion"});await ir('salud');await subir(H('Lo que dicen tus datos'),90)},[H('Lo que dicen tus datos')]);
c('familia',()=>ir('familia'),[H('Reto familiar de la semana'),'.fam >> nth=1']);
c('invitar',async()=>{await ir('familia');await J(()=>scrollTo(0,99999));await W(500)},['#inv',A('copyinv')]);
c('reloj',async()=>{await J(()=>{S.settings.hc=false});await ir('perfil');await subir('section:has(h2:has-text("Reloj y Health"))',90)},[A('hcconnect'),'details:has-text("Cómo conectar mi reloj")'],{modo:'apk'});
c('reloj2',async()=>{await J(()=>{S.settings.hc=true;HCLAST=Date.now();D(P().id).hr={last:72,ts:Date.now()-6e5,min:54,max:121,n:90};D(P().id).spo2={v:97,ts:Date.now()-9e5}});await ir('perfil');await subir('section:has(h2:has-text("Reloj y Health"))',90)},[A('hcsync'),A('hcsettings')],{modo:'apk'});
c('reloj3',async()=>{await J(()=>{D(P().id).ext=[{id:"c1",name:"caminata",min:42,ts:Date.now()-72e5}]});await ir('hoy');await subir('section:has('+A('aext')+')',90)},[A('aext')],{modo:'apk',resembrar:1});
c('menu',async()=>{await ir('hoy');await p.locator('#who').click();await W(500)},['.sheet button:has-text("Perfil y ajustes")','.sheet button:has-text("Cerrar sesión")']);
c('perfil',()=>ir('perfil'),[A('editprofile'),A('nivsheet'),'a:has-text("Manual de uso")']);
c('ajustes',async()=>{await ir('perfil');await subir(H('Ajustes'),70)},[A('toggle','voice'),A('toggle','muneco'),A('toggle','lite')]);
c('idioma',async()=>{await ir('perfil');await subir('section:has(h2:has-text("Idioma"))',70)},['button:has-text("Argentina, con vos")','button:has-text("España")']);
c('cuenta',async()=>{await ir('perfil');await J(()=>scrollTo(0,99999));await W(400)},[A('cloudtest'),A('famsetup'),A('logout'),'.misdatos']);
c('plan1',()=>ir('perfil'),['.lic-plan','.lic-plan [data-lic="planes"]']);
const planes=async()=>{await ir('perfil');await p.locator('[data-lic="planes"]').click();await W(600)};
c('planes',planes,['[data-lic="pagar"][data-v="anual"]','[data-lic="pagar"][data-v="mensual"]']);
c('pagar',async()=>{await planes();await J(()=>document.querySelector(".sheet").scrollTop=9999);await W(300)},['#lic-mpmail','[data-lic="pagar"][data-v="mensual"]','[data-lic="verificar"]','#lic-code','[data-lic="unirme"]']);
c('cubierto',async()=>{await J(()=>{LIC.familia=true;LIC.cubre={plan:"anual",nombre:"Lucía Ríos"}});await ir('perfil');await J(()=>{LIC.familia=false;LIC.cubre=null})},['.lic-plan']);
c('version',async()=>{await J(()=>{window.VITAL_BUILD=51;UPD.nuevo=52;UPD.chk=Date.now()});await ir('hoy')},['a:text("Descargar actualización")'],{modo:'apk'});

/* ---------- Correr ---------- */
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']});
  for(const modo of ['vacio','web','apk']){const L=C.filter(x=>(x.modo||'web')===modo&&(!solo||solo.test(x.n)));if(!L.length)continue;
    const abrir=async and=>{if(p)await p.context().close();const cx=await b.newContext({viewport:{width:390,height:820},deviceScaleFactor:1.7,locale:'es-AR',timezoneId:'America/Argentina/Mendoza',serviceWorkers:'block',userAgent:and?'Mozilla/5.0 (Linux; Android 14; Pixel) AppleWebKit/537.36 Chrome/130 Mobile Safari/537.36':undefined});p=await cx.newPage();p.setDefaultTimeout(5000);
      p.on('pageerror',e=>console.log('  error de página:',e.message.slice(0,160)));
      await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
      if(modo==='apk')await p.route('**/vendor/capacitor.js',r=>r.fulfill({contentType:'text/javascript',body:''}));
      await p.route('**/config.js',r=>r.fulfill({contentType:'text/javascript',body:'window.FIREBASE_CONFIG=null;'+fs.readFileSync(process.env.CONFIG||path.join(PUB,'config.js'),'utf8').replace(/(FIREBASE_CONFIG\s*=\s*)\{[\s\S]*?\};/,'$1null;')}));
      await p.addInitScript(({hoy,apk})=>{const D0=Date,dif=new D0(hoy).getTime()-D0.now();window.Date=class extends D0{constructor(...a){a.length?super(...a):super(D0.now()+dif)}static now(){return D0.now()+dif}};
        if(apk){const ias=[{pkg:"c",n:"Claude"},{pkg:"g",n:"Gemini"}];const nada=new Proxy({},{get:(t,k)=>k==="then"?undefined:k==="ias"?async()=>({ias}):async()=>({})});window.Capacitor={isNativePlatform:()=>true,registerPlugin:()=>nada,Plugins:{}}}},{hoy:HOY,apk:modo==='apk'});
      await p.goto(`http://localhost:${PUERTO}/`);await W(1500);
      if(modo!=='vacio'){await J(sembrar);await J(nube)}
      await p.addStyleTag({content:'.view>*,.sheet{animation:none!important}::-webkit-scrollbar{display:none}'})};
    let and=null;
    for(const s of L){try{if(and!==!!s.android){and=!!s.android;await abrir(and)}
      await J(()=>{const t=document.querySelector("#toast,.toast");if(t)t.style.visibility="hidden"});
      await s.f();await p.screenshot({path:path.join(OUT,s.n+'.jpg'),type:'jpeg',quality:86});
      if(s.m){const r=[];for(const q of s.m){const l=p.locator(q).filter({visible:true}).first();const bb=await l.boundingBox({timeout:800}).catch(()=>null);if(!bb)console.log('  sin marca',s.n,q);r.push(bb&&[Math.round(bb.x),Math.round(bb.y+bb.height/2)]);if(bb&&(bb.y+bb.height/2<4||bb.y+bb.height/2>816))console.log('  fuera',s.n,q,Math.round(bb.y))}fs.writeFileSync(path.join(OUT,s.n+".json"),JSON.stringify(r))}
      else fs.writeFileSync(path.join(OUT,s.n+".json"),"[]");
      if(s.resembrar)await abrir(and)}catch(e){console.log('FALLA',s.n,e.message.split('\n')[0].slice(0,180))}}}
  await b.close()})();
