/* =========================================================
   VITAL · Mapa del cuerpo y "Tu próxima vez"
   - Mapa del cuerpo: silueta de frente y de espalda pintada según la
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

function colRec(r){return r>=80?"#4ade80":r>=50?"#fcd34d":"#fb7185"}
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

/* ---------- Silueta ---------- */
// Coordenadas pensadas para la mitad izquierda (x de 0 a 60); la derecha se espeja.
const ESP=d=>d.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g,(m,x,y)=>(120-x)+","+y);
const SILUETA="M47,40 C40,42 30,44 26,52 C22,58 22,66 22,72 L18,108 C16,124 14,138 14,146 C14,150 20,151 21,147 L26,112 L30,90 L34,74 L38,96 C40,110 40,122 38,134 C36,160 38,190 40,206 C40,224 42,244 42,256 L54,256 C54,240 56,222 56,206 C58,186 58,168 60,150 C62,168 62,186 64,206 C64,222 66,240 66,256 L78,256 C78,244 80,224 80,206 C82,190 84,160 82,134 C80,122 80,110 82,96 L86,74 L90,90 L94,112 L99,147 C100,151 106,150 106,146 C106,138 104,124 102,108 L98,72 C98,66 98,58 94,52 C90,44 80,42 73,40 Z";
const FRENTE={
  pecho:["M59,48 C50,47 40,50 38,58 C38,68 46,73 59,70 Z"],
  brazos:["M24,64 C20,74 20,86 22,94 L30,92 C32,82 33,72 32,66 Z","M21,98 C18,112 16,126 16,138 L22,140 C24,128 27,112 29,98 Z"],
  core:["M45,74 C52,76 58,76 60,76 L60,129 C54,129 49,127 46,124 C44,108 44,90 45,74 Z"],
  piernas:["M42,136 C38,152 38,176 42,198 L55,198 C58,182 59,160 58,142 C54,138 47,136 42,136 Z","M43,210 C42,226 43,240 45,250 L53,250 C55,238 56,224 55,210 Z"]};
const ESPALDA={
  espalda:["M60,44 C52,44 42,48 38,56 C40,72 44,92 48,110 C52,116 56,120 60,122 Z"],
  brazos:["M24,64 C20,74 20,86 22,94 L30,92 C32,82 33,72 32,66 Z","M21,98 C18,112 16,126 16,138 L22,140 C24,128 27,112 29,98 Z"],
  gluteos:["M59,127 C51,125 42,128 40,138 C40,148 48,154 59,150 Z"],
  piernas:["M41,156 C39,172 40,186 43,198 L55,198 C57,184 58,170 58,156 Z","M43,208 C40,220 42,234 45,246 L53,246 C56,234 57,220 55,208 Z"]};
// Cada músculo duplica su forma a los dos lados, salvo los que ya cruzan el centro
function figura(partes,R,x0,titulo){
  let g="";
  Object.entries(partes).forEach(([m,ds])=>{const r=R[m].rec;const c=colRec(r);const op=r>=100?.26:r>=80?.42:.62;const glow=r<80?` filter="url(#vgl)"`:"";
    const todo=ds.map(d=>`<path d="${d}"/><path d="${ESP(d)}"/>`).join("");
    g+=`<g data-act="musculo" data-v="${m}" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity=".85" stroke-width="1"${glow} style="cursor:pointer">${todo}</g>`});
  if(partes===FRENTE||partes===ESPALDA){const r=R.hombros.rec,c=colRec(r),op=r>=100?.26:r>=80?.42:.62;
    g+=`<g data-act="musculo" data-v="hombros" fill="${c}" fill-opacity="${op}" stroke="${c}" stroke-opacity=".85" stroke-width="1"${r<80?' filter="url(#vgl)"':""} style="cursor:pointer"><ellipse cx="31" cy="56" rx="8.5" ry="8"/><ellipse cx="89" cy="56" rx="8.5" ry="8"/></g>`}
  return `<g transform="translate(${x0},0)"><circle cx="60" cy="21" r="13" fill="rgba(255,255,255,.06)" stroke="rgba(255,255,255,.16)"/><path d="M54,33 L66,33 L67,41 L53,41 Z" fill="rgba(255,255,255,.06)"/><path d="${SILUETA}" fill="rgba(255,255,255,.05)" stroke="rgba(255,255,255,.16)" stroke-width="1"/>${g}<text x="60" y="270" text-anchor="middle" font-size="10" font-weight="700" fill="rgba(236,254,255,.55)" letter-spacing="1">${titulo}</text></g>`}

function mapaSVG(R){
  return `<svg viewBox="0 0 260 276" width="100%" style="max-width:340px;display:block;margin:6px auto 0" role="img" aria-label="Mapa de recuperación muscular">
  <defs><filter id="vgl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
  ${figura(FRENTE,R,4,"FRENTE")}${figura(ESPALDA,R,136,"ESPALDA")}</svg>`}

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
  <div class="row" style="justify-content:center;gap:14px;margin:2px 0 10px"><span class="xs mute"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#4ade80"></i> Listo</span><span class="xs mute"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#fcd34d"></i> Casi listo</span><span class="xs mute"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;background:#fb7185"></i> Descansando</span></div>
  ${resumen}
  <div class="row wrap" style="gap:6px;margin-top:10px">${chips}</div>
  <p class="xs faint" style="margin-top:10px">Cuenta tus rutinas de Vital y las actividades que registrás (gimnasio, fútbol, running…). La rutina del día prioriza los músculos listos.</p></section>`};

/* ---------- Detalle de un músculo ---------- */
function abrirMusculo(m){const p=P();const R=recDetalle(p.id);const o=R[m];const c=colRec(o.rec);
  const lim=new Set(p.limits||[]);const eq=new Set(["ninguno",...(p.equipment||[])]);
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
