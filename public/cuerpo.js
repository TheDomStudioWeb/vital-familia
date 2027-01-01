/* =========================================================
   VITAL · Mapa del cuerpo y "Tu próxima vez"
   - Mapa del cuerpo: figura de frente y de espalda pintada según la
     recuperación de cada músculo. Al tocar un músculo se ve qué lo
     cansó y cuándo vuelve al 100 %.
   - Peso en kg: en los ejercicios con mancuernas se anota el peso y
     Vital propone cuántos kilos usar la próxima vez (sobrecarga progresiva).
   - Tu próxima vez: al guardar, cada ejercicio con su cambio (12 → 13 reps).
   Usa las funciones y variables globales de index.html (S, PL, EXM, MUS…).
   ========================================================= */
"use strict";

/* ---------- Recuperación con detalle ---------- */
// Misma cuenta que recovery() de index.html, pero guarda qué cansó a cada músculo y cuándo vuelve al 100 %.
function recDetalle(pid){
  const out={};Object.keys(MUS).forEach(m=>out[m]={rec:100,eta:0,src:[]});
  const now=Date.now();const days=L(pid).days;
  for(let i=0;i<4;i++){const dd=days[addDays(TODAY(),-i)];if(!dd)continue;
    dd.workouts.forEach(w=>{const h=(now-w.ts)/36e5;const need=36+(w.rpe||6)*4;
      Object.entries(w.mus||{}).forEach(([m,sets])=>{if(!out[m])return;
        const fat=clamp(sets/6,0.3,1)*clamp((w.min||20)/20,0.25,1);const rec=clamp(100-(1-h/need)*100*fat,0,100);
        const o=out[m];o.rec=Math.min(o.rec,Math.round(rec));
        if(rec<100){const ready=w.ts+need*36e5;o.eta=Math.max(o.eta,ready);o.src.push({name:w.name,ts:w.ts,min:w.min,rpe:w.rpe||6,ready})}})})}
  Object.values(out).forEach(o=>o.src.sort((a,b)=>b.ts-a.ts));
  return out}

function colRec(r){return r>=80?"#9fe3cd":r>=50?"#f3c18f":"#ff7d72"}
function estadoRec(r){return r>=80?"Listo":r>=50?"Casi listo":"Descansando"}
function locD(){return window.LOC&&LOC.lang==="en"?"en":"es-AR"}
function cuandoTxt(ts){const d=new Date(ts);const hr=d.getHours();const EN=locD()==="en";
  const fr=EN?(hr<12?"morning":hr<19?"afternoon":"night"):(hr<12?"a la mañana":hr<19?"a la tarde":"a la noche");
  const k=dkey(d),dia=d.toLocaleDateString(locD(),{weekday:"long"});
  if(ts<=Date.now())return EN?"now":"ya";
  if(k===TODAY())return EN?(hr>=19?"tonight":"this "+fr):"hoy "+fr;
  if(k===addDays(TODAY(),1))return EN?"tomorrow "+(hr>=19?"night":fr):"mañana "+fr;
  return EN?dia+" "+fr:"el "+dia+" "+fr}
function haceTxt(ts){const k=dkey(new Date(ts));if(k===TODAY())return "Hoy";if(k===addDays(TODAY(),-1))return "Ayer";const t=new Date(ts).toLocaleDateString(locD(),{weekday:"long"});return t[0].toUpperCase()+t.slice(1)}

/* ---------- Figura de frente y de espaldas ---------- */
// Las dos imágenes comparten medidas: lienzo de 752 x 2048 que empieza en x = 200.
// Cada zona se dibuja del lado izquierdo y se espeja; la luz de la imagen recorta el color.
const ESP=(d,eje)=>d.replace(/(\d+),(\d+)/g,(m,x,y)=>(eje-x)+","+y);
const BRAZO=["318,512 345,470 388,456 392,540 380,620 348,684 318,668 300,610","296,640 322,692 360,694 350,765 290,905 244,905 243,790 262,700"];
const FRENTE={
  pecho:["572,365 572,525 540,538 470,535 420,500 392,446 425,405 480,372 520,352"],
  hombros:["470,336 400,328 340,345 305,400 302,480 322,520 345,470 390,440 425,395"],
  brazos:BRAZO,
  core:["574,532 500,530 440,560 430,640 440,700 430,790 500,870 540,930 574,945"],
  piernas:["435,830 470,900 500,1000 525,1120 520,1250 490,1345 440,1290 420,1290 390,1210 372,1100 385,960 415,850","400,1425 432,1440 432,1720 396,1660 368,1540","470,1560 490,1440 506,1540 470,1650"]};
const ESPALDA={
  espalda:["578,262 535,302 470,337 482,372 392,442 402,575 437,655 436,796 540,835 578,872"],
  hombros:["470,362 440,337 385,328 335,350 300,420 300,480 316,508 350,465 385,446 432,400"],
  brazos:BRAZO,
  gluteos:["576,1000 576,885 545,842 480,815 428,832 424,1000 458,1066 540,1046"],
  piernas:["455,1078 562,1035 560,1130 520,1290 495,1392 440,1392 405,1330 375,1200 372,1080 408,960 424,1010","440,1410 460,1440 488,1420 514,1560 506,1672 484,1688 446,1652 390,1660 368,1590 374,1500 402,1430"]};
function figura(partes,R,x0,img,eje,titulo){
  const zona=(ds)=>ds.map(d=>`<polygon points="${d}"/><polygon points="${ESP(d,eje)}"/>`).join(""),id="cu"+img;
  return `<g transform="translate(${x0-200},0)"><defs><mask id="${id}" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="200" y="0" width="752" height="2048"><image href="img/cuerpo-${img}.webp" x="200" width="752" height="2048"/></mask></defs>
  <image href="img/cuerpo-${img}.webp" x="200" width="752" height="2048" filter="url(#cutinte)"/>
  <g mask="url(#${id})"><g filter="url(#cublur)">${Object.entries(partes).map(([m,ds])=>`<g fill="${R[m].rec>=80?"#5fdcb8":colRec(R[m].rec)}" fill-opacity="${R[m].rec>=100?.8:.95}">${zona(ds)}</g>`).join("")}</g></g>
  ${Object.entries(partes).map(([m,ds])=>`<g data-act="musculo" data-v="${m}" fill="transparent" style="cursor:pointer">${zona(ds)}</g>`).join("")}
  <text x="576" y="2130" text-anchor="middle" font-size="62" font-weight="600" fill="#d3bccd">${titulo}</text></g>`}
function mapaSVG(R){
  return `<svg viewBox="0 0 1560 2150" width="100%" style="max-width:400px;display:block;margin:10px auto 6px" role="img" aria-label="Mapa de recuperación muscular">
  <defs><filter id="cutinte" color-interpolation-filters="sRGB"><feColorMatrix values=".62 0 0 0 .06 .36 0 0 0 .03 .5 0 0 0 .07 0 0 0 1 0"/></filter><filter id="cublur"><feGaussianBlur stdDeviation="7"/></filter></defs>
  ${figura(FRENTE,R,0,"frente",1152,"FRENTE")}${figura(ESPALDA,R,808,"espalda",1157,"ESPALDA")}</svg>`}

/* ---------- Tarjeta de Hoy ---------- */
window.mapaCuerpo=function(p){
  const R=recDetalle(p.id);const ks=Object.keys(MUS);
  const listos=ks.filter(m=>R[m].rec>=80),desc=ks.filter(m=>R[m].rec<80).sort((a,b)=>R[a].rec-R[b].rec);
  let resumen;
  if(!desc.length)resumen=`<p class="sm" style="margin:0">💚 Todo el cuerpo está recuperado. Podés entrenar lo que quieras.</p>`;
  else{const m=desc[0];resumen=`<p class="sm" style="margin:0">Para hoy: <b style="color:var(--ok)">${listos.length?listos.map(x=>MUS[x]).join(", "):"solo movilidad"}</b>${listos.length?" están listos.":"."}</p><p class="xs mute" style="margin:4px 0 0">${MUS[m]}: ${locD()==="en"?"back to 100%":"al 100 %"} ${cuandoTxt(R[m].eta)}.</p>`}
  const chips=ks.map(m=>`<button class="chip" data-act="musculo" data-v="${m}" style="padding:6px 10px;border-color:${colRec(R[m].rec)}66"><i style="width:8px;height:8px;border-radius:50%;background:${colRec(R[m].rec)};display:inline-block"></i>${MUS[m]} <b>${R[m].rec}%</b></button>`).join("");
  return `<section class="glass org2"><div class="row between"><h2 style="margin:0">Mapa del cuerpo</h2><span class="xs faint">tocá un músculo</span></div>
  ${mapaSVG(R)}
  <div class="row" style="justify-content:center;gap:14px;margin:2px 0 10px"><span class="xs mute"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#9fe3cd"></i> Listo</span><span class="xs mute"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#f3c18f"></i> Casi listo</span><span class="xs mute"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#ff7d72"></i> Descansando</span></div>
  ${resumen}
  <div class="row wrap" style="gap:6px;margin-top:10px">${chips}</div>
  <p class="xs faint" style="margin-top:10px">Cuenta tus rutinas de Vital y las actividades que registrás (gimnasio, fútbol, running…). La rutina del día prioriza los músculos listos.</p></section>`};

/* ---------- Detalle de un músculo ---------- */
function abrirMusculo(m){const p=P();const R=recDetalle(p.id);const o=R[m];const c=colRec(o.rec);
  const lim=cuidar(p);const eq=new Set(["ninguno",...(p.equipment||[])]);
  const exs=EX.filter(e=>e.c==="fuerza"&&e.m.includes(m)&&eq.has(e.e)&&!e.a.some(x=>lim.has(x))&&e.l<=Math.max(1,p.level||1)+1).sort((a,b)=>b.l-a.l).slice(0,3);
  const estado=o.rec>=100?"Recuperado del todo.":o.rec>=80?`Listo para entrenar. Termina de recuperarse ${cuandoTxt(o.eta)}.`:o.rec>=50?`Se puede trabajar suave. Vuelve al 100 % ${cuandoTxt(o.eta)}.`:`Dejalo descansar. Vuelve al 100 % ${cuandoTxt(o.eta)}.`;
  const consejo=o.rec>=80?"Buen momento para hacerlo trabajar.":o.rec>=50?"Si lo entrenás hoy, menos series y sin llegar al límite.":"Hoy mejor otro grupo muscular, movilidad o una caminata.";
  sheet(`<div class="row" style="gap:16px">${ring(o.rec/100,c,104,11,`<div style="font-size:26px;font-weight:800">${o.rec}%</div>`)}<div style="flex:1"><h1 style="margin:0">${MUS[m]}</h1><span class="pill" style="background:${c}33;color:${c};margin-top:6px">${estadoRec(o.rec)}</span>${window.fuerzaMus?(()=>{const f=fuerzaMus(p)[m];return f?`<div class="xs mute" style="margin-top:6px">Fuerza: <b style="color:var(--lime)">${f}/100</b></div>`:""})():""}</div></div>
  <p class="sm" style="margin-top:14px">${estado}</p><p class="sm mute">${consejo}</p>
  <h3 style="margin-top:14px">Qué lo cansó</h3>
  ${o.src.length?o.src.map(s=>`<div class="row between sm" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span>${esc(s.name)} <span class="faint">· ${s.min} min · esfuerzo ${s.rpe}/10</span></span><span class="mute">${haceTxt(s.ts)}</span></div>`).join(""):`<p class="sm mute">Nada en los últimos días.</p>`}
  ${exs.length?`<h3 style="margin-top:14px">Ejercicios que lo trabajan</h3>${exs.map(e=>`<button class="ex" data-act="exinfo" data-v="${e.id}"><span class="ico">${e.i}</span><span class="t"><b>${esc(e.n)}</b><span>${e.e==="ninguno"?"Sin equipo":EQUIP[e.e]||e.e}</span></span><span class="faint">i</span></button>`).join("")}`:""}
  <button class="btn block" style="margin-top:12px" data-act="close">Entendido</button>`);animateRings()}

/* ---------- Peso en kg (mancuernas) ---------- */
const KGS=[1,2,3,4,5,6,7,8,9,10,12,14,16,18,20,22,24,26,28,30,32,36,40];
function kgPaso(kg,dir){let i=KGS.findIndex(x=>x>=kg);if(i<0)i=KGS.length-1;if(KGS[i]!==kg&&dir<0)return KGS[Math.max(0,i-1)];if(KGS[i]!==kg&&dir>0)return KGS[i];return KGS[clamp(i+dir,0,KGS.length-1)]}
window.usaKg=id=>!!(EXM[id]&&EXM[id].e==="mancuernas");
// Peso inicial si todavía no hay historial: liviano para aprender la técnica
function kgInicial(p){return (p.level||1)>=3?6:(p.level||1)>=2?4:2}
window.kgCtl=function(it){if(!usaKg(it.id)||!PL)return "";PL.kg=PL.kg||{};
  if(PL.kg[it.id]==null){const me=ensureModel(P()).ex[it.id];PL.kg[it.id]=it.kg||(me&&me.kg)||kgInicial(P())}
  const nuevo=!(it.kg||(ensureModel(P()).ex[it.id]||{}).kg);
  return `<div style="margin:4px 0 2px"><div class="sm mute">${nuevo?"¿Con cuánto peso? (cada mancuerna)":"Peso por mancuerna"}</div><div class="counter"><button class="iconbtn" data-act="pl-kg" data-v="-1" aria-label="Menos peso">−</button><b style="font-size:30px">${PL.kg[it.id]} kg</b><button class="iconbtn" data-act="pl-kg" data-v="1" aria-label="Más peso">+</button></div></div>`};
// Sobrecarga progresiva con peso: si salió fácil sube el peso; si sale justo suma reps hasta 15 y ahí sube el peso
window.kgAprender=function(me,r,f,base){if(!r.kg)return false;me.kg=r.kg;if(!me.kgFirst)me.kgFirst=r.kg;
  if(r.allDone&&f===1){me.kg=kgPaso(r.kg,1);me.reps=clamp(base,6,15);return true}
  if(r.allDone&&f===2&&base+1>15){me.kg=kgPaso(r.kg,1);me.reps=10;return true}
  if(f===3&&(r.reps||base)<6){me.kg=kgPaso(r.kg,-1);me.reps=8;return true}
  return false};

/* ---------- Tu próxima vez ---------- */
window.proximaVez=function(antes,done){const M=ensureModel(P());const filas=[];
  Object.values(done).forEach(r=>{const e=EXM[r.id];const me=M.ex[r.id];if(!e||!me||!["fuerza","cardio","equi"].includes(e.c))return;
    const a=antes[r.id]||{};const cambios=[];
    if(e.u==="reps"&&me.reps){const de=a.reps||r.target||r.reps;cambios.push([de,me.reps,"reps"])}
    else if(e.u==="seg"&&me.secs){const de=a.secs||r.target||r.secs;cambios.push([de,me.secs,"s"])}
    if(me.kg){const de=r.kg||a.kg||me.kg;cambios.push([de,me.kg,"kg"])}
    if(cambios.length)filas.push({e,cambios})});
  if(!filas.length)return "";
  const flecha=(a,b)=>b>a?`<b style="color:var(--lime)">▲</b>`:b<a?`<b style="color:var(--lav)">▼</b>`:`<span class="faint">=</span>`;
  return `<h3 style="margin-top:14px">Tu próxima vez</h3>${filas.map(({e,cambios})=>`<div class="row between sm" style="padding:8px 0;border-bottom:1px solid rgba(255,255,255,.06)"><span>${e.i} ${esc(e.n)}</span><span style="text-align:right">${cambios.map(([a,b,u])=>`${flecha(a,b)} ${a!==b?`<span class="faint">${a} →</span> `:""}<b>${b}</b> ${u}`).join("<br>")}</span></div>`).join("")}
  <p class="xs faint" style="margin-top:8px">▲ sube porque te salió fácil · ▼ baja para que salga bien · = se mantiene</p>`};

/* ---------- Eventos propios ---------- */
window.cuerpoAct=function(a,v){
  if(a==="musculo"){abrirMusculo(v);return true}
  if(a==="pl-kg"&&PL){const st=PL.steps[PL.i];if(st&&st.it){PL.kg=PL.kg||{};PL.kg[st.it.id]=kgPaso(PL.kg[st.it.id]||2,+v);drawPlayer()}return true}
  return false};

/* ---------- Traducciones ---------- */
Object.assign(window.I18N_TU=window.I18N_TU||{},{
 "Podés entrenar lo que quieras.":"Puedes entrenar lo que quieras.","tocá un músculo":"toca un músculo","Dejalo descansar.":"Déjalo descansar.",
 "Si lo entrenás hoy, menos series y sin llegar al límite.":"Si lo entrenas hoy, menos series y sin llegar al límite.",
 "Cuenta tus rutinas de Vital y las actividades que registrás (gimnasio, fútbol, running…). La rutina del día prioriza los músculos listos.":"Cuenta tus rutinas de Vital y las actividades que registras (gimnasio, fútbol, running…). La rutina del día prioriza los músculos listos."});
Object.assign(window.I18N_EN=window.I18N_EN||{},{
 "Mapa del cuerpo":"Body map","tocá un músculo":"tap a muscle","FRENTE":"FRONT","ESPALDA":"BACK","Casi listo":"Almost ready","Descansando":"Resting","Listo":"Ready",
 "💚 Todo el cuerpo está recuperado. Podés entrenar lo que quieras.":"💚 Your whole body is recovered. Train whatever you like.",
 "Para hoy: ":"For today: "," están listos.":" are ready.","solo movilidad":"mobility only",

 "Cuenta tus rutinas de Vital y las actividades que registrás (gimnasio, fútbol, running…). La rutina del día prioriza los músculos listos.":"It counts your Vital routines and the activities you log (gym, football, running…). Today's routine favors the ready muscles.",
 "Recuperado del todo.":"Fully recovered.","Listo para entrenar. Termina de recuperarse ":"Ready to train. Fully recovered ","Se puede trabajar suave. Vuelve al 100 % ":"You can train it lightly. Back to 100% ","Dejalo descansar. Vuelve al 100 % ":"Let it rest. Back to 100% ",
 "Buen momento para hacerlo trabajar.":"Good time to train it.","Si lo entrenás hoy, menos series y sin llegar al límite.":"If you train it today, fewer sets and don't go to the limit.","Hoy mejor otro grupo muscular, movilidad o una caminata.":"Better a different muscle group, mobility or a walk today.",
 "Qué lo cansó":"What tired it","Nada en los últimos días.":"Nothing in the last few days.","Ejercicios que lo trabajan":"Exercises that work it","Sin equipo":"No equipment","Entendido":"Got it"," · esfuerzo ":" · effort ",
 "¿Con cuánto peso? (cada mancuerna)":"How much weight? (each dumbbell)","Peso por mancuerna":"Weight per dumbbell",
 "Tu próxima vez":"Next time","▲ sube porque te salió fácil · ▼ baja para que salga bien · = se mantiene":"▲ goes up because it was easy · ▼ goes down so you can do it well · = stays the same",
});
