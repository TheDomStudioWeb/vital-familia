/* =========================================================
   VITAL · Entrenador (segunda tanda de ideas de Gravl)
   1. Dónde entrenás hoy: casa, plaza o gimnasio → la rutina usa lo que hay ahí.
   2. Resumen de la sesión en palabras + compartir con la familia.
   3. Revisión de técnica con la IA del teléfono (video → IA → Compartir → Vital).
   4. Fuerza por músculo: puntaje de 0 a 100 y nivel, con su avance del mes.
   Usa las funciones y variables globales de index.html (S, PL, EXM, MUS…).
   ========================================================= */
"use strict";

/* ---------- 1. Lugar ---------- */
const LUGARES={casa:["🏠","Casa"],plaza:["🌳","Plaza"],gimnasio:["🏋️","Gimnasio"]};
window.equipoLugar=function(p){const l=p.lugar||"casa";
  if(l==="gimnasio")return Object.keys(EQUIP);
  if(l==="plaza")return ["barra","silla"];          // barras y bancos de la plaza (el banco cuenta como silla)
  return p.equipment||[]};
function lugarBotones(clase,act){const p=P();const l=p.lugar||"casa";
  return Object.entries(LUGARES).map(([k,[i,n]])=>`<button class="${clase} ${l===k?"on":""}" data-act="${act}" data-v="${k}" ${clase==="chip"&&l===k?'style="border-color:var(--mint);background:rgba(255,156,134,.2)"':""}>${i} ${n}</button>`).join("")}
window.lugarOpts=function(){return `<label class="f">¿Dónde entrenás?</label><div class="opts">${lugarBotones("opt","lugar")}</div>`};
window.lugarChips=function(){const l=P().lugar||"casa";
  return `<div class="row wrap" style="gap:6px;margin:8px 0 2px">${lugarBotones("chip","lugar-ses")}</div><p class="xs faint" style="margin:4px 0 0">${l==="gimnasio"?"En el gimnasio: mancuernas, bandas, barra y banco.":l==="plaza"?"En la plaza: barra y bancos. Lo demás, con tu peso.":"En casa: lo que marcaste que tenés."}</p>`};

/* ---------- 2. Resumen de la sesión ---------- */
let COMP_TXT="";
window.resumenSesion=function(p,w,antes){const M=ensureModel(p);const frases=[];const recs=[];const en=EN();
  const X=(es,eng)=>en?eng:es;const mins=n=>n+X(n===1?" minuto":" minutos",n===1?" minute":" minutes");
  // comparación con la rutina anterior de Vital
  let prev=null;Object.keys(L(p.id).days).sort().forEach(k=>L(p.id).days[k].workouts.forEach(x=>{if(x!==w&&x.src!=="act"&&x.ts<w.ts&&(!prev||x.ts>prev.ts))prev=x}));
  if(!prev)frases.push(X(`Primera rutina registrada: ${mins(w.min)}. Desde acá se mide todo.`,`First routine logged: ${mins(w.min)}. Everything is measured from here.`));
  else{const d=w.min-prev.min;frases.push(d>=3?X(`Hoy fueron ${mins(w.min)}, ${d} más que la última vez.`,`Today: ${mins(w.min)}, ${d} more than last time.`)
    :d<=-3?X(`Hoy fueron ${mins(w.min)}: una sesión más corta que la anterior, que también suma.`,`Today: ${mins(w.min)}, a shorter session than last time, and it still counts.`)
    :X(`Hoy fueron ${mins(w.min)}, parecido a la última vez: buena constancia.`,`Today: ${mins(w.min)}, about the same as last time: nice consistency.`))}
  // récords por ejercicio
  (w.ex||[]).forEach(r=>{const e=EXM[r.id];const a=antes[r.id];const me=M.ex[r.id];if(!e||!me)return;const nom=en&&window.T?T(e.n):e.n;
    if(r.kg){const tope=(a&&(a.kgMax||a.kg))||0;if(a&&r.kg>tope)recs.push(`${nom}: ${r.kg} kg`);me.kgMax=Math.max(me.kgMax||0,r.kg,tope)}
    else if(e.u==="reps"&&r.reps){const tope=(a&&(a.repsMax||a.reps))||0;if(a&&a.n&&r.reps>tope)recs.push(`${nom}: ${r.reps} reps`);me.repsMax=Math.max(me.repsMax||0,r.reps,tope)}
    else if(e.u==="seg"&&r.secs&&e.c==="fuerza"){const tope=(a&&(a.secsMax||a.secs))||0;if(a&&a.n&&r.secs>tope)recs.push(`${nom}: ${r.secs} s`);me.secsMax=Math.max(me.secsMax||0,r.secs,tope)}});
  if(recs.length)frases.push(`🏆 ${recs.length===1?X("Récord personal en","Personal record in"):X("Récords personales en","Personal records in")} ${recs.join(", ")}.`);
  // esfuerzo
  frases.push(w.rpe>=8?X("Le pusiste mucho: mañana la rutina va a cuidar lo que trabajaste.","You pushed hard: tomorrow's routine will look after what you worked.")
    :w.rpe<=4?X("Te resultó liviano: la próxima va a pedir un poco más.","It felt light: next time will ask a bit more.")
    :X("Esfuerzo justo, que es el que más rinde a largo plazo.","Just-right effort, the kind that pays off most in the long run."));
  // semana
  const wk=weeklyMin(p.id),wg=p.weeklyGoal||150;
  frases.push(wk>=wg?X(`Meta de la semana cumplida: ${wk} de ${wg} minutos. 🎉`,`Weekly goal reached: ${wk} of ${wg} minutes. 🎉`):X(`Llevás ${wk} de ${wg} minutos esta semana: te faltan ${wg-wk}.`,`${wk} of ${wg} minutes this week: ${wg-wk} to go.`));
  const st=streak(p.id);if(st>=3)frases.push(X(`🔥 Racha de ${st} días.`,`🔥 ${st}-day streak.`));
  setTimeout(save,0);
  COMP_TXT=en?`💪 ${p.name} trained ${w.min} min with Vital${recs.length?" and set "+(recs.length===1?"a record":recs.length+" records")+" ("+recs.join(", ")+")":""}. ${wk>=wg?"Weekly goal done!":wk+" of "+wg+" min this week."}${st>=3?" "+st+"-day streak 🔥":""}`
    :`💪 ${p.name} entrenó ${w.min} min con Vital${recs.length?" y marcó "+(recs.length===1?"un récord":recs.length+" récords")+" ("+recs.join(", ")+")":""}. ${wk>=wg?"¡Ya cumplió la meta de la semana!":"Lleva "+wk+" de "+wg+" min de la semana."}${st>=3?" Racha de "+st+" días 🔥":""}`;
  return `<div class="note green" style="margin-top:12px"${en?" data-notr":""}>${frases.map(f=>`<p class="sm" style="margin:0 0 6px">${esc(f)}</p>`).join("")}</div>
  <button class="btn ghost block" style="margin-top:10px" data-act="ses-compartir">📣 Compartir con la familia</button>`};
function compartirTexto(t){const c=nplug("VitalCompartir");
  if(c)return c.elegir({texto:t,titulo:"Compartir"}).catch(()=>copiarPP(t).then(()=>toast("Copiado: pegalo en el grupo")));
  if(navigator.share)return navigator.share({text:t}).catch(()=>{});
  copiarPP(t).then(()=>toast("Copiado: pegalo en el grupo de WhatsApp"),()=>toast("No pude copiar"))}

/* ---------- 3. Revisión de técnica con IA ---------- */
let TEC=null;
const EN=()=>window.LOC&&LOC.lang==="en";
function promptTecnica(id){const e=EXM[id];const p=P();const lim=(p.limits||[]).map(x=>LIMITS[x]).filter(Boolean);
  if(EN())return `You are a personal trainer. I'm sending you a short video of me doing "${T(e.n)}".\nHow it should be done: ${e.h.map((s,i)=>(i+1)+") "+T(s)).join(" ")}\nKey point: ${T(e.t)}${lim.length?"\nI need to look after: "+lim.map(T).join(", ")+".":""}\nWatch the video and answer briefly, in plain English, with this format:\n✅ What's good: (1 or 2 things)\n🔧 To fix: (up to 3, most important first, each with an easy cue)\n⚠️ Careful: (only if you see a risk of injury)\nSCORE: x/10`;
  const tu=window.LOC&&LOC.lang==="es";
  return `${tu?"Eres":"Sos"} un entrenador personal. Te paso un video corto mío haciendo «${e.n}».\nCómo debería hacerse: ${e.h.map((s,i)=>(i+1)+") "+s).join(" ")}\nClave: ${e.t}${lim.length?"\nTengo que cuidar: "+lim.join(", ")+".":""}\n${tu?"Mira el video y responde":"Mirá el video y respondé"} corto, en español simple, con este formato:\n✅ Lo que está bien: (1 o 2 cosas)\n🔧 A corregir: (hasta 3, de la más importante a la menos, cada una con una indicación fácil de seguir)\n⚠️ Cuidado: (solo si ves riesgo de lesión)\nNOTA: x/10`}
function notaDe(t){const m=String(t).match(/(?:NOTA|SCORE)\s*:?\s*(\d+(?:[.,]\d)?)\s*\/\s*10/i);return m?parseFloat(m[1].replace(",",".")):null}
window.tecUltima=function(p,id){const L2=((ensureModel(p).tec||{})[id])||[];return L2[L2.length-1]||null};
function abrirTecnica(id){const e=EXM[id];const p=P();TEC={id};const ult=tecUltima(p,id);
  sheet(`<button class="btn ghost small" style="margin-bottom:10px" data-act="exinfo" data-v="${id}">← ${esc(e.n)}</button><h2>🎥 Revisar mi técnica</h2>
  <ol class="steps"><li>Grabá un video de 10 a 20 segundos haciendo el ejercicio: de costado, con el cuerpo entero en cuadro y buena luz. Si podés, que te filme otra persona.</li>
  ${NATIVE?`<li>Elegí tu IA: se abre con el pedido ya escrito. Sumale el video y envialo.<div class="row" id="tec-ias" style="flex-wrap:wrap;gap:8px;margin-top:8px"><button class="btn small ghost" data-act="tec-ia" data-v="">Abrir mi IA</button></div></li>
  <li>Cuando te conteste, tocá <b>Compartir</b> en la respuesta y elegí <b>Vital</b>: vuelve sola acá.</li>`:`<li>Abrí tu IA (Claude, ChatGPT o Gemini), subí el video y pegale este pedido: <button class="btn small ghost" data-act="tec-copiar">Copiar el pedido</button></li><li>Copiá la respuesta y pegala acá abajo.</li>`}</ol>
  <textarea class="in" id="tec-txt" rows="6" placeholder="Acá aparece la respuesta de la IA"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn ghost" data-act="tec-pegar">Pegar</button><button class="btn" style="flex:1" data-act="tec-guardar">Guardar revisión</button></div>
  <p class="xs faint" style="margin-top:8px">La IA ve un video corto y puede equivocarse: tomalo como una segunda opinión. Si algo duele, pará y consultá a un profesional.</p>
  ${ult?`<h3 style="margin-top:14px">Tu última revisión <span class="xs mute" style="font-weight:500">· ${esc(ult.k)}${ult.nota!=null?" · nota "+ult.nota+"/10":""}</span></h3><div class="sm" style="white-space:pre-wrap;line-height:1.5;padding:12px;border-radius:16px;background:rgba(255,255,255,.06)">${esc(ult.txt)}</div>`:""}`);
  if(NATIVE)pintarIAsTec()}
function pintarIAsTec(){const c=nplug("VitalCompartir"),box=$("#tec-ias");if(!c||!box)return;
  c.ias().then(r=>{const Lx=(r&&r.ias)||[];if(!$("#tec-ias"))return;
    $("#tec-ias").innerHTML=Lx.map(x=>`<button class="btn small" data-act="tec-ia" data-v="${esc(x.pkg)}">Abrir en ${esc(x.n)}</button>`).join("")+`<button class="btn small ghost" data-act="tec-ia" data-v="">${Lx.length?"Otra app":"Abrir mi IA"}</button>`},()=>{})}
function abrirIATec(pkg){const c=nplug("VitalCompartir"),t=promptTecnica(TEC.id);
  try{localStorage.setItem("vital-tec",JSON.stringify({id:TEC.id,t:Date.now()}))}catch(e){}
  if(!c){copiarPP(t).then(()=>toast("Pedido copiado: pegalo en tu IA junto con el video"),()=>{});return}
  (pkg?c.abrir({pkg,texto:t}):c.elegir({texto:t,titulo:"¿Con qué IA lo abrís?"})).then(r=>{if(r&&r.modo==="copiado")setTimeout(()=>toast("Pegá el pedido en la IA (ya está copiado) y sumale el video"),400)},()=>{copiarPP(t).catch(()=>{});toast("No pude abrir la IA: el pedido quedó copiado")})}
function guardarTecnica(){const t=($("#tec-txt")||{}).value||"";if(!t.trim()){toast("Primero pegá la respuesta de la IA");return}
  const p=P();const M=ensureModel(p);M.tec=M.tec||{};const L2=M.tec[TEC.id]=M.tec[TEC.id]||[];
  const prev=L2[L2.length-1];const nota=notaDe(t);L2.push({k:TODAY(),txt:t.trim().slice(0,3000),nota});if(L2.length>3)L2.shift();
  try{localStorage.removeItem("vital-tec")}catch(e){}save();
  toast(nota!=null&&prev&&prev.nota!=null?(nota>prev.nota?`Técnica: de ${prev.nota} a ${nota}/10 📈`:`Revisión guardada · nota ${nota}/10`):"Revisión guardada ✓");
  abrirTecnica(TEC.id)}
// La respuesta de la IA vuelve por Compartir → Vital (comer2.js pregunta acá primero):
// si se estaba revisando técnica, se guarda como revisión; si no, sigue a la foto del plato.
window.tecRecibir=function(t){
  const enTec=!!$("#tec-txt");let ctx={},ia={};try{ctx=JSON.parse(localStorage.getItem("vital-tec")||"{}");ia=JSON.parse(localStorage.getItem("vital-ia")||"{}")}catch(e){}
  const reciente=!!ctx.id&&EXM[ctx.id]&&Date.now()-(ctx.t||0)<6*3600e3&&(ctx.t||0)>(ia.t||0);
  if(!enTec&&!(reciente&&!$("#c2-ftxt")))return false;
  if(!enTec&&PL){const M=ensureModel(P());M.tec=M.tec||{};(M.tec[ctx.id]=M.tec[ctx.id]||[]).push({k:TODAY(),txt:t.slice(0,3000),nota:notaDe(t)});try{localStorage.removeItem("vital-tec")}catch(e){}save();toast("Revisión de técnica guardada ✓");return true}
  if(!enTec)abrirTecnica(ctx.id);
  setTimeout(()=>{const el=$("#tec-txt");if(!el)return;el.value=t;guardarTecnica()},80);return true};

/* ---------- 4. Fuerza por músculo ---------- */
const NIVF=[[0,"Sin datos"],[1,"Inicial"],[35,"En camino"],[55,"Fuerte"],[75,"Muy fuerte"]];
function nivelF(v){let n=NIVF[0][1];NIVF.forEach(([m,t])=>{if(v>=m)n=t});return n}
// Puntaje por ejercicio: lo difícil de la variante + cuánto rendís en ella (reps, segundos o kilos)
function ptsEj(e,me){if(!me)return 0;let v=e.l*22;
  if(e.u==="reps")v+=clamp(me.reps||me.first||0,0,20)*1.4+(me.kg?Math.min(me.kg,40)*1.1:0);
  else v+=clamp((me.secs||0)/3,0,28);return Math.round(clamp(v,0,100))}
window.fuerzaMus=function(p){const M=ensureModel(p);const out={};Object.keys(MUS).forEach(m=>out[m]=0);
  Object.entries(M.ex).forEach(([id,me])=>{const e=EXM[id];if(!e||e.c!=="fuerza"||!me.n)return;const v=ptsEj(e,me);e.m.forEach(m=>{if(out[m]!=null)out[m]=Math.max(out[m],v)})});
  return out};
function fuerzaHist(p,f){const M=ensureModel(p);M.fza=M.fza||{};const mes=TODAY().slice(0,7);
  const ks=Object.keys(M.fza).sort();const ant=ks.filter(k=>k<mes).pop();
  if(Object.values(f).some(v=>v>0)&&JSON.stringify(M.fza[mes])!==JSON.stringify(f)){M.fza[mes]=f;setTimeout(save,0)}
  return ant?M.fza[ant]:null}
window.fuerzaCard=function(p){const f=fuerzaMus(p);const ant=fuerzaHist(p,f);const tot=Math.round(avg(Object.values(f)));
  if(!tot)return `<section class="glass org3"><h2>Tu fuerza por músculo</h2><p class="sm mute">Aparece después de tus primeras rutinas de fuerza con Vital: cada músculo recibe un puntaje de 0 a 100 según la variante que hacés y cuánto rendís.</p></section>`;
  return `<section class="glass org3"><div class="row between"><h2 style="margin:0">Tu fuerza por músculo</h2><span class="pill" style="background:rgba(255,211,191,.18);color:var(--lime)">${tot}/100</span></div>
  <p class="xs mute" style="margin:6px 0 4px">Nivel general: <b style="color:var(--ink)">${nivelF(tot)}</b>. Sube cuando pasás a una variante más difícil, sumás repeticiones o kilos.</p>
  ${Object.entries(MUS).map(([m,n])=>{const v=f[m],d=ant?v-(ant[m]||0):0;return `<div style="margin:9px 0"><div class="row between sm"><span>${n} <span class="xs faint">· ${nivelF(v)}</span></span><span>${d>0?`<span class="xs" style="color:var(--lime)">+${d} este mes</span> `:""}<b>${v||"–"}</b></span></div><div class="bar" style="margin-top:4px"><i style="width:${Math.max(2,v)}%;background:linear-gradient(90deg,var(--lime),var(--mint))"></i></div></div>`}).join("")}
  <p class="xs faint" style="margin-top:8px">Mide tus ejercicios de fuerza en Vital. Lo que hacés en el gimnasio por tu cuenta suma minutos y recuperación, pero no entra en este puntaje.</p></section>`};

/* ---------- Eventos ---------- */
window.coachAct=function(a,v){const p=P();
  switch(a){
  case "lugar":p.lugar=v;save();render();return true;
  case "lugar-ses":{p.lugar=v;save();const s=lastSession;if(!s)return true;const ns=buildSession(p.id,{focus:s.focus,minutes:(s.opt||{}).minutes,mode:s.mode});openSession(ns,s.title);toast(LUGARES[v][0]+" Rutina armada para "+LUGARES[v][1].toLowerCase());return true}
  case "ses-compartir":if(COMP_TXT)compartirTexto(COMP_TXT);return true;
  case "tec":abrirTecnica(v);return true;
  case "tec-ia":abrirIATec(v||null);return true;
  case "tec-copiar":try{localStorage.setItem("vital-tec",JSON.stringify({id:TEC.id,t:Date.now()}))}catch(e){}copiarPP(promptTecnica(TEC.id)).then(()=>toast("Pedido copiado ✓"),()=>toast("No pude copiar"));return true;
  case "tec-pegar":leerPP().then(t=>{const el=$("#tec-txt");if(el&&t)el.value=t}).catch(()=>toast("No pude leer el portapapeles: pegalo a mano"));return true;
  case "tec-guardar":guardarTecnica();return true}
  return false};

/* ---------- Traducciones ---------- */
Object.assign(window.I18N_TU=window.I18N_TU||{},{
 "¿Dónde entrenás?":"¿Dónde entrenas?","En casa: lo que marcaste que tenés.":"En casa: lo que marcaste que tienes.",
 "Le pusiste mucho: mañana la rutina va a cuidar lo que trabajaste.":"Le pusiste mucho: mañana la rutina va a cuidar lo que trabajaste.",
 "Te resultó liviano: la próxima va a pedir un poco más.":"Te resultó ligero: la próxima va a pedir un poco más.",
 "Grabá un video de 10 a 20 segundos haciendo el ejercicio: de costado, con el cuerpo entero en cuadro y buena luz. Si podés, que te filme otra persona.":"Graba un video de 10 a 20 segundos haciendo el ejercicio: de costado, con el cuerpo entero en cuadro y buena luz. Si puedes, que te filme otra persona.",
 "Elegí tu IA: se abre con el pedido ya escrito. Sumale el video y envialo.":"Elige tu IA: se abre con el pedido ya escrito. Súmale el video y envíalo.",
 "Cuando te conteste, tocá ":"Cuando te conteste, toca "," en la respuesta y elegí ":" en la respuesta y elige ",
 "Abrí tu IA (Claude, ChatGPT o Gemini), subí el video y pegale este pedido: ":"Abre tu IA (Claude, ChatGPT o Gemini), sube el video y pégale este pedido: ",
 "Copiá la respuesta y pegala acá abajo.":"Copia la respuesta y pégala aquí abajo.","Acá aparece la respuesta de la IA":"Aquí aparece la respuesta de la IA",
 "La IA ve un video corto y puede equivocarse: tomalo como una segunda opinión. Si algo duele, pará y consultá a un profesional.":"La IA ve un video corto y puede equivocarse: tómalo como una segunda opinión. Si algo duele, para y consulta a un profesional.",
 "Primero pegá la respuesta de la IA":"Primero pega la respuesta de la IA","Llevás ":"Llevas ",
 "Sube cuando pasás a una variante más difícil, sumás repeticiones o kilos.":"Sube cuando pasas a una variante más difícil, sumas repeticiones o kilos.",
 "Mide tus ejercicios de fuerza en Vital. Lo que hacés en el gimnasio por tu cuenta suma minutos y recuperación, pero no entra en este puntaje.":"Mide tus ejercicios de fuerza en Vital. Lo que haces en el gimnasio por tu cuenta suma minutos y recuperación, pero no entra en este puntaje.",
 "Aparece después de tus primeras rutinas de fuerza con Vital: cada músculo recibe un puntaje de 0 a 100 según la variante que hacés y cuánto rendís.":"Aparece después de tus primeras rutinas de fuerza con Vital: cada músculo recibe un puntaje de 0 a 100 según la variante que haces y cuánto rindes."});
Object.assign(window.I18N_EN=window.I18N_EN||{},{
 "¿Dónde entrenás?":"Where do you train?","Casa":"Home","Plaza":"Park","Gimnasio":"Gym",
 "En el gimnasio: mancuernas, bandas, barra y banco.":"At the gym: dumbbells, bands, bar and bench.","En la plaza: barra y bancos. Lo demás, con tu peso.":"At the park: bars and benches. The rest, bodyweight.","En casa: lo que marcaste que tenés.":"At home: what you said you have.",
 "📣 Compartir con la familia":"📣 Share with the family",
 "🎥 Revisar mi técnica":"🎥 Check my technique","Grabá un video de 10 a 20 segundos haciendo el ejercicio: de costado, con el cuerpo entero en cuadro y buena luz. Si podés, que te filme otra persona.":"Record a 10–20 second video doing the exercise: from the side, whole body in frame, good light. If you can, have someone film you.",
 "Elegí tu IA: se abre con el pedido ya escrito. Sumale el video y envialo.":"Choose your AI: it opens with the request already written. Add the video and send it.",
 "Cuando te conteste, tocá ":"When it answers, tap "," en la respuesta y elegí ":" on the answer and choose ",": vuelve sola acá.":": it comes straight back here.",
 "Abrí tu IA (Claude, ChatGPT o Gemini), subí el video y pegale este pedido: ":"Open your AI (Claude, ChatGPT or Gemini), upload the video and paste this request: ","Copiar el pedido":"Copy the request",
 "Copiá la respuesta y pegala acá abajo.":"Copy the answer and paste it below.","Acá aparece la respuesta de la IA":"The AI's answer shows up here","Guardar revisión":"Save review",
 "La IA ve un video corto y puede equivocarse: tomalo como una segunda opinión. Si algo duele, pará y consultá a un profesional.":"The AI sees a short video and can be wrong: take it as a second opinion. If something hurts, stop and see a professional.",
 "Tu última revisión ":"Your last review "," · nota ":" · score ","Revisión guardada ✓":"Review saved ✓","Revisión de técnica guardada ✓":"Technique review saved ✓","Primero pegá la respuesta de la IA":"First paste the AI's answer","Pedido copiado ✓":"Request copied ✓",
 "Tu fuerza por músculo":"Your strength by muscle","Nivel general: ":"Overall level: ",
 "Sube cuando pasás a una variante más difícil, sumás repeticiones o kilos.":"It goes up when you move to a harder variation or add reps or kilos.",
 "Sin datos":"No data","Inicial":"Beginner","En camino":"On the way","Fuerte":"Strong","Muy fuerte":"Very strong"," este mes":" this month",
 "Mide tus ejercicios de fuerza en Vital. Lo que hacés en el gimnasio por tu cuenta suma minutos y recuperación, pero no entra en este puntaje.":"It measures your strength exercises in Vital. What you do at the gym on your own adds minutes and recovery, but not this score.",
 "Aparece después de tus primeras rutinas de fuerza con Vital: cada músculo recibe un puntaje de 0 a 100 según la variante que hacés y cuánto rendís.":"Shows up after your first strength routines with Vital: each muscle gets a 0–100 score based on the variation you do and how you perform.",
 "Fuerza: ":"Strength: "});
