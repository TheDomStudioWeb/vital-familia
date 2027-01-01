/* =========================================================
   VITAL · Mis datos: bajar y borrar
   Funciona también con la prueba o el plan vencidos.
   Las reglas dejan leer lo propio solo mientras exista un pedido
   reciente en salidas/{uid} (10 minutos); borrar lo propio se puede siempre.
   Los textos van con X3 (vos, tú, inglés) y data-notr.
   ========================================================= */
"use strict";
(function(){
const MD={html:"",nombre:"",ocupado:false};
const srv={source:"server"};
const T=(a,b,c)=>X3(a,b,c);

window.misDatosSec=function(){return `<section class="glass org1 misdatos" data-notr><h2>${T("Tus datos son tuyos","Tus datos son tuyos","Your data is yours")}</h2>
  <p class="sm mute">${T("Podés bajarlos o borrarlos cuando quieras, tengas o no un plan activo.","Puedes bajarlos o borrarlos cuando quieras, tengas o no un plan activo.","You can download or delete it anytime, with or without an active plan.")}</p>
  <div class="grid2" style="margin-top:12px"><button class="btn ghost small" data-md="bajar">${T("Bajar mis datos","Bajar mis datos","Download my data")}</button><button class="btn ghost small" data-md="borrar">${T("Borrar mis datos","Borrar mis datos","Delete my data")}</button></div></section>`};

/* ---------- Pedido: abre la lectura de lo propio por 10 minutos ---------- */
const refU=()=>CLOUD.db.collection("users").doc(CLOUD.user.uid);
const refS=()=>CLOUD.db.collection("salidas").doc(CLOUD.user.uid);
// Sin conexión, Firestore deja las escrituras en espera para siempre: mejor cortar y avisar
const conLimite=(p,s=25)=>{let t;return Promise.race([p,new Promise((_,no)=>{t=setTimeout(()=>no(new Error("sin-conexion")),s*1000)})]).finally(()=>clearTimeout(t))};
async function leerTodo(){if(navigator.onLine===false)throw new Error("sin-conexion");
  await conLimite(refS().set({t:firebase.firestore.FieldValue.serverTimestamp()}));
  const u=await conLimite(refU().get(srv)),q=await conLimite(refU().collection("days").get(srv),60);
  return {perfil:u.exists?u.data():null,dias:q.docs}}
const cerrarPedido=()=>conLimite(refS().delete(),8).catch(()=>{});

/* ---------- Archivo para leer ---------- */
const NOM={name:["Nombre","Name"],birthYear:["Año de nacimiento","Year of birth"],sex:["Sexo","Sex"],height:["Altura (cm)","Height (cm)"],weight:["Peso (kg)","Weight (kg)"],goal:["Objetivo","Goal"],level:["Nivel","Level"],stage:["Etapa","Stage"],minutes:["Minutos por sesión","Minutes per session"],equipment:["Equipo","Equipment"],limits:["Molestias o límites","Limitations"],cond:["Condiciones de salud","Health conditions"],alerg:["Alergias","Allergies"],dieta:["Forma de comer","Way of eating"],weeklyGoal:["Meta semanal (min)","Weekly goal (min)"],stepsGoal:["Meta de pasos","Steps goal"],waterGoal:["Meta de agua (vasos)","Water goal (glasses)"],metaProt:["Meta de proteína (g)","Protein goal (g)"],familyName:["Grupo familiar","Family group"],created:["Perfil creado","Profile created"],
  steps:["Pasos","Steps"],water:["Agua (vasos)","Water (glasses)"],activeMin:["Minutos activos","Active minutes"],workouts:["Entrenamientos","Workouts"],checkin:["Cómo estabas","Check-in"],food:["Comidas","Meals"],ext:["Del reloj o teléfono","From watch or phone"],min:["minutos","minutes"],rpe:["esfuerzo","effort"],km:["km","km"],kcal:["kcal","kcal"],nota:["nota","note"],sleep:["sueño","sleep"],energy:["energía","energy"],pain:["dolor","pain"],painZone:["zona","area"],stress:["estrés","stress"]};
const DIC={sex:()=>({f:T("Femenino","Femenino","Female"),m:T("Masculino","Masculino","Male")}),goal:()=>GOALS,equipment:()=>EQUIP,limits:()=>LIMITS,cond:()=>COND,alerg:()=>ALERG,dieta:()=>DIETAS};
const OCULTO=new Set(["id","ts","start","src","color","emoji","_step","familyId","extLinked","stepsSrc","mx"]);
const nom=k=>NOM[k]?NOM[k][LOC.lang==="en"?1:0]:k;
function val(k,v){const d=DIC[k]&&DIC[k]();if(v===true)return T("sí","sí","yes");if(v===false)return "no";if(v===null||v===undefined||v==="")return "";
  if(Array.isArray(v))return v.map(x=>val(k,x)).filter(Boolean).join(v.some(x=>x&&typeof x==="object")?" | ":", ");
  if(typeof v==="object")return Object.entries(v).filter(([a])=>!OCULTO.has(a)).map(([a,b])=>{const s=val(a,b);return s?(a==="name"||a==="n"?s:nom(a)+": "+s):""}).filter(Boolean).join(" · ");
  if(k==="created")return fecha(String(v));
  return d&&d[v]?String(d[v]):String(v)}
const fecha=k=>/^\d{4}-\d\d-\d\d$/.test(k)?k.split("-").reverse().join("/"):k;
function armarArchivo(d){const p=(d.perfil&&d.perfil.profile)||{},met=(d.perfil&&d.perfil.metrics)||[];const dias=d.dias.filter(x=>!x.id.startsWith("_")).map(x=>[x.id,x.data()]).sort((a,b)=>a[0]<b[0]?1:-1);
  const fila=(a,b)=>`<tr><th>${esc(a)}</th><td>${esc(b)}</td></tr>`;
  const perfil=Object.keys(p).filter(k=>!OCULTO.has(k)&&NOM[k]).map(k=>[nom(k),val(k,p[k])]).filter(x=>x[1]).map(x=>fila(...x)).join("");
  const M=met.slice().sort((a,b)=>a.k<b.k?1:-1).map(m=>`<tr><td>${esc(fecha(m.k||""))}</td><td>${esc((MET[m.t]||{n:m.t}).n)}</td><td>${esc(String(m.v)+(m.v2?"/"+m.v2:"")+" "+((MET[m.t]||{}).u||""))}</td></tr>`).join("");
  const D2=dias.map(([k,x])=>`<h3>${esc(fecha(k))}</h3><table>${Object.keys(x).filter(a=>!OCULTO.has(a)).map(a=>[nom(a),val(a,x[a])]).filter(y=>y[1]&&y[1]!=="0").map(y=>fila(...y)).join("")}</table>`).join("");
  const nada=`<p>${T("Sin registros.","Sin registros.","No records.")}</p>`;
  const crudo=JSON.stringify({perfil:d.perfil,dias:Object.fromEntries(dias)},null,1);
  return `<!DOCTYPE html><html lang="${LOC.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Vital · ${T("Mis datos","Mis datos","My data")}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;color:#17302f;background:#fff;max-width:760px;margin:auto;padding:28px 18px}h1{margin:0}h2{margin:34px 0 8px;border-bottom:2px solid #1f8f80;padding-bottom:4px}h3{margin:20px 0 4px;font-size:16px}table{width:100%;border-collapse:collapse}th,td{text-align:left;vertical-align:top;padding:6px 8px 6px 0;border-bottom:1px solid #dde7e5;overflow-wrap:anywhere}th{width:38%;font-weight:600}pre{white-space:pre-wrap;overflow-wrap:anywhere;font-size:12px}footer{margin-top:40px;color:#4d6663;font-size:14px}</style></head><body>
<h1>Vital · ${T("Mis datos","Mis datos","My data")}</h1><p>${esc(CLOUD.user.email||"")} · ${esc(fecha(TODAY()))}</p>
<h2>${T("Perfil","Perfil","Profile")}</h2>${perfil?`<table>${perfil}</table>`:nada}
<h2>${T("Mediciones","Mediciones","Measurements")}</h2>${M?`<table>${M}</table>`:nada}
<h2>${T("Día por día","Día por día","Day by day")}</h2>${D2||nada}
<h2>${T("Copia completa","Copia completa","Full copy")}</h2><details><summary>${T("Todo lo guardado, en formato técnico","Todo lo guardado, en formato técnico","Everything stored, in technical format")}</summary><pre>${esc(crudo)}</pre></details>
<footer>${T("Archivo privado: tiene datos de salud. Guardalo en un lugar seguro.","Archivo privado: tiene datos de salud. Guárdalo en un lugar seguro.","Private file: it contains health data. Keep it somewhere safe.")}<br>${T("Desarrollado por","Desarrollado por","Developed by")} The DOM Studio Web</footer></body></html>`}

const hoja=h=>sheet(`<div data-notr>${h}</div>`);
const espera=t=>hoja(`<h2>${t}</h2><p class="sm mute">${T("No cierres Vital.","No cierres Vital.","Keep Vital open.")}</p>`);
const sinRed=e=>/sin-conexion|unavailable|offline/i.test(String((e&&(e.code||e.message))||e));
function fallo(e,que){console.warn("mis datos",e);hoja(`<h2>${T("No se pudo completar","No se pudo completar","Could not finish")}</h2><p class="sm mute">${sinRed(e)?T("Revisá la conexión y probá de nuevo.","Revisa la conexión y prueba de nuevo.","Check your connection and try again."):T("Probá de nuevo. Si sigue pasando, escribinos a thedomstudioweb@gmail.com.","Prueba de nuevo. Si sigue pasando, escríbenos a thedomstudioweb@gmail.com.","Try again. If it keeps happening, write to thedomstudioweb@gmail.com.")}</p><button class="btn block" style="margin-top:14px" data-md="${que}">${T("Probar de nuevo","Probar de nuevo","Try again")}</button>`)}

async function bajar(){if(MD.ocupado||!CLOUD.user)return;MD.ocupado=true;espera(T("Preparando tu archivo…","Preparando tu archivo…","Preparing your file…"));
  try{const d=await leerTodo();MD.html=armarArchivo(d);MD.nombre="vital-mis-datos-"+TODAY()+".html";
    const n=d.dias.filter(x=>!x.id.startsWith("_")).length;
    // El guardado va con un toque aparte: el teléfono solo abre «Compartir» si responde a un toque
    hoja(`<h2>${T("Tu archivo está listo","Tu archivo está listo","Your file is ready")}</h2><p class="sm">${T(`Tiene tu perfil, tus mediciones y ${n} ${n===1?"día":"días"} de registros.`,`Tiene tu perfil, tus mediciones y ${n} ${n===1?"día":"días"} de registros.`,`It has your profile, your measurements and ${n} ${n===1?"day":"days"} of records.`)}</p>
      <p class="sm mute">${T("Se abre con cualquier navegador. Incluye datos de salud: guardalo en un lugar privado.","Se abre con cualquier navegador. Incluye datos de salud: guárdalo en un lugar privado.","It opens in any browser. It includes health data: keep it private.")}</p>
      <button class="btn block" style="margin-top:14px" data-md="guardar">${T("Guardar archivo","Guardar archivo","Save file")}</button>`)}
  catch(e){fallo(e,"bajar")}
  finally{MD.ocupado=false;cerrarPedido()}}
async function guardar(){if(!MD.html)return;
  try{
    if(NATIVE){const r=await nplug("Filesystem").writeFile({path:MD.nombre,data:MD.html,directory:"CACHE",encoding:"utf8"});await nplug("Share").share({title:"Vital",files:[r.uri]});return}
    const f=new File([MD.html],MD.nombre,{type:"text/html"});
    if(/iPhone|iPad/.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return}
    const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=MD.nombre;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
    toast(T("Archivo guardado en Descargas","Archivo guardado en Descargas","File saved to Downloads"))}
  catch(e){if(/abort|cancel/i.test(String((e&&(e.name+" "+e.message))||e)))return;console.warn(e);toast(T("No se pudo guardar el archivo","No se pudo guardar el archivo","Could not save the file"))}}

/* ---------- Borrar ---------- */
const pago=()=>{const d=LIC.doc||{};const v=d.vence&&d.vence.toMillis?d.vence.toMillis():0;return d.plan==="cortesia"||((d.plan==="mensual"||d.plan==="anual")&&v>Date.now())};
const PALABRA=()=>T("BORRAR","BORRAR","DELETE");
function preguntar(){const men=LIC.doc&&LIC.doc.plan==="mensual";
  hoja(`<h2>${T("¿Borrar todos tus datos?","¿Borrar todos tus datos?","Delete all your data?")}</h2>
  <p class="sm">${T("Se borran tu perfil, tus mediciones, comidas, entrenamientos y registros de cada día, y tu tarjeta en el grupo familiar. No se puede deshacer.","Se borran tu perfil, tus mediciones, comidas, entrenamientos y registros de cada día, y tu tarjeta en el grupo familiar. No se puede deshacer.","This deletes your profile, measurements, meals, workouts and daily records, and your card in the family group. It can't be undone.")}</p>
  <p class="sm mute" style="margin-top:8px">${pago()?T("Quedan tu mail, tu nombre y tu plan, para que siga activo.","Quedan tu mail, tu nombre y tu plan, para que siga activo.","Your email, name and plan stay, so the plan remains active."):T("Queda solo la fecha de tu plan, sin tu mail ni tu nombre, y tu acceso con Google.","Queda solo la fecha de tu plan, sin tu mail ni tu nombre, y tu acceso con Google.","Only your plan date stays, without your email or name, plus your Google sign-in.")} ${T("Las recetas que compartiste siguen en el grupo.","Las recetas que compartiste siguen en el grupo.","Recipes you shared stay in the group.")}</p>
  ${men?`<p class="note">${T("Esto no cancela el débito mensual: cancelalo en Mercado Pago, en Suscripciones.","Esto no cancela el débito mensual: cancélalo en Mercado Pago, en Suscripciones.","This does not cancel the monthly charge: cancel it in Mercado Pago, under Subscriptions.")}</p>`:""}
  <p class="sm mute" style="margin-top:8px">${T("Si tenés Vital abierta en otro equipo, cerrala antes.","Si tienes Vital abierta en otro equipo, ciérrala antes.","If Vital is open on another device, close it first.")}</p>
  <button class="btn ghost block" style="margin-top:12px" data-md="bajar">${T("Primero bajar mis datos","Primero bajar mis datos","Download my data first")}</button>
  <label class="f" for="md-ok">${T("Para confirmar, escribí","Para confirmar, escribe","To confirm, type")} ${PALABRA()}</label><input class="in" id="md-ok" autocomplete="off" autocapitalize="characters">
  <div class="grid2" style="margin-top:12px"><button class="btn ghost" data-act="close">${T("Cancelar","Cancelar","Cancel")}</button><button class="btn warm" data-md="borrar-si">${T("Borrar todo","Borrar todo","Delete all")}</button></div>`)}
async function borrar(){if(MD.ocupado||!CLOUD.user)return;
  if((($("#md-ok")||{}).value||"").trim().toUpperCase()!==PALABRA()){toast(T("Escribí BORRAR para confirmar","Escribe BORRAR para confirmar","Type DELETE to confirm"));return}
  MD.ocupado=true;clearTimeout(CLOUD.t);CLOUD.daysOk=false;   // que ningún guardado pendiente vuelva a subir lo borrado
  espera(T("Borrando tus datos…","Borrando tus datos…","Deleting your data…"));
  const db=CLOUD.db,id=CLOUD.user.uid;
  try{const d=await leerTodo();
    const fid=(d.perfil&&d.perfil.profile&&d.perfil.profile.familyId)||(LIC.doc&&LIC.doc.familia)||"";
    for(let i=0;i<d.dias.length;i+=400){const b=db.batch();d.dias.slice(i,i+400).forEach(x=>b.delete(x.ref));await conLimite(b.commit(),60)}
    if(fid){await conLimite(db.collection("families").doc(fid).collection("members").doc(id).delete());await salirGrupo(fid,id)}
    if(!pago()&&LIC.doc)await conLimite(db.collection("licencias").doc(id).update({email:"",nombre:"",familia:""}));
    // El perfil va último: si algo se corta antes, al reintentar todavía se sabe de qué grupo era
    await conLimite(refU().delete());await cerrarPedido();
  }catch(e){MD.ocupado=false;fallo(e,"borrar");return}
  try{Object.keys(localStorage).filter(k=>/^vital/.test(k)&&k!=="vital-loc").forEach(k=>localStorage.removeItem(k))}catch(e){}
  try{if(NATIVE)await nplug("FirebaseAuthentication").signOut()}catch(e){}
  try{if(CLOUD.unsub){CLOUD.unsub();CLOUD.unsub=null}await firebase.auth().signOut();await db.terminate();await db.clearPersistence()}catch(e){console.warn("copia local",e)}
  MD.ocupado=false;MD.html="";
  sheet(`<div data-notr><h2>${T("Listo, tus datos se borraron","Listo, tus datos se borraron","Done, your data was deleted")}</h2><p class="sm mute">${T("También se borró la copia de este equipo y cerramos tu sesión.","También se borró la copia de este equipo y cerramos tu sesión.","The copy on this device was deleted too, and you were signed out.")}</p><button class="btn block" style="margin-top:14px" data-md="fin">${T("Cerrar","Cerrar","Close")}</button></div>`,()=>location.reload())}
/* Salir del grupo. Quien paga el plan de la familia sigue figurando, para no cortarles la cobertura a los demás. */
async function salirGrupo(fid,id){let f;try{f=await conLimite(db0().collection("families").doc(fid).get(srv))}catch(e){if(sinRed(e))throw e;return}   // ya no es integrante
  if(!f.exists)return;const F=f.data(),otros=(F.members||[]).filter(x=>x!==id);
  if(pago()&&otros.length)return;
  const cambio={members:otros};if(F.owner===id&&!otros.length)cambio.name="";
  await conLimite(f.ref.update(cambio))}
const db0=()=>CLOUD.db;

document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-md]");if(!b)return;e.preventDefault();e.stopPropagation();const a=b.dataset.md;
  if(a==="bajar")bajar();else if(a==="guardar")guardar();else if(a==="borrar")preguntar();else if(a==="borrar-si")borrar();else if(a==="fin")closeSheet()},true);
})();
