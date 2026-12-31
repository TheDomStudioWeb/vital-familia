/* =========================================================
   VITAL · Energía de hoy y Mi tablero
   - Check-in en pasos: energía (barra de 0 a 100), sueño, cuerpo y sugerencia del día.
   - Ajuste de la rutina: energía + preparación + músculos + esfuerzo + pulso del reloj,
     siempre por debajo del tope que marcan la salud y los dolores cargados.
   - La portada: el Aconcagua con la energía de hoy por detrás de la cumbre; debajo, las últimas 12 semanas.
   - Mi tablero (dentro de Evolución): año, semana, mapa del año, rueda y resumen del mes.
   Datos: no hay colecciones ni lecturas nuevas. En el check-in de cada día se suma `en` (0 a 100)
   y se sigue guardando `energy` (1 a 5) para los días y versiones anteriores.
   Los textos van en los tres idiomas con X3(rioplatense, tú, inglés) y data-notr.
   ========================================================= */
"use strict";
const IDI=(window.LOC||{}).lang;
const X3=(ar,tu,en)=>IDI==="en"?en:IDI==="es"?tu:ar;
const TBL=IDI==="en"?"en":IDI==="es"?"es":"es-AR";
const tbN=n=>Math.round(n).toLocaleString(TBL);
const tb1=n=>(Math.round(n*10)/10).toLocaleString(TBL);
const tbT=s=>window.T?T(s):s;
const tbQuieto=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const tbF=k=>new Date(k+"T12:00");
const tbDia=k=>tbF(k).toLocaleDateString(TBL,{day:"numeric",month:"long"});

/* ---------- Energía: valor, mensaje y ajuste del día ---------- */
// Los check-ins viejos (caritas de 1 a 5) se leen como 0, 25, 50, 75 y 100
function enPct(c){if(!c)return null;if(c.en!=null)return c.en;return c.energy!=null?Math.round((c.energy-1)*25):null}
function enMsg(p){return p<20?X3("Hoy alcanza con poco. Descansar también es entrenar.","Hoy basta con poco. Descansar también es entrenar.","A little is enough today. Rest is training too.")
  :p<45?X3("Venís con lo justo. Vamos suave y sin apuro.","Vas con lo justo. Vamos suave y sin prisa.","Running low. Let’s keep it gentle and unhurried.")
  :p<60?X3("Estás para un día parejo. Movete a tu ritmo.","Estás para un día tranquilo. Muévete a tu ritmo.","A steady kind of day. Move at your own pace.")
  :p<75?X3("Hay con qué: te espera la rutina completa.","Tienes con qué: te espera la rutina completa.","There’s plenty to work with: your full routine awaits.")
  :X3("Estás con todo. Aprovechalo sin pasarte.","Estás a tope. Aprovéchalo sin pasarte.","You’re on top form. Enjoy it, don’t overdo it.")}
const MODOS=["recuperar","suave","constante","empujar"];
const MODO_TX={recuperar:[X3("Recuperar","Recuperar","Recover"),X3("Movilidad y caminata suave","Movilidad y caminata suave","Mobility and an easy walk")],
  suave:[X3("Suave","Suave","Gentle"),X3("Menos series, más técnica","Menos series, más técnica","Fewer sets, more technique")],
  constante:[X3("Completa","Completa","Full"),X3("Tu rutina entera, a ritmo cómodo","Tu rutina entera, a ritmo cómodo","Your whole routine, at a comfortable pace")],
  empujar:[X3("Para empujar","Para apretar","Push"),X3("La completa, con una serie más","La completa, con una serie más","The full one, with an extra set")]};
// Lo máximo que permiten la salud y los dolores cargados. Ni la energía ni la elección de la persona lo pasan.
function topeSalud(p,c){
  if(c&&c.sick)return {n:0,why:X3("Te sentís mal: hoy, descanso o movilidad.","Te sientes mal: hoy, descanso o movilidad.","You feel unwell: rest or mobility today.")};
  if(c&&c.pain)return {n:1,why:X3("Marcaste un dolor: hoy va suave y sin cargar esa zona.","Marcaste un dolor: hoy va suave y sin cargar esa zona.","You reported pain: gentle today, without loading that area.")};
  if((p.cond||[]).includes("embarazo")||(p.limits||[]).includes("embarazo"))return {n:2,why:X3("Por el embarazo o la lactancia, el máximo es la rutina completa.","Por el embarazo o la lactancia, el máximo es la rutina completa.","Because of pregnancy or breastfeeding, the full routine is the maximum.")};
  if(p.parqFlag||(p.limits||[]).includes("cardio")||(p.cond||[]).includes("hta"))return {n:2,why:X3("Por tu cuestionario de salud, el máximo es la rutina completa.","Por tu cuestionario de salud, el máximo es la rutina completa.","Because of your health questionnaire, the full routine is the maximum.")};
  return {n:3,why:""}}
// ¿Costó el último entrenamiento? Mira los últimos 3 días: esfuerzo 8 o más, o la mitad de los ejercicios en Difícil
function ultimoCosto(pid){for(let i=0;i<=3;i++){const d=L(pid).days[addDays(TODAY(),-i)];if(!d||!d.workouts.length)continue;
    const w=d.workouts[d.workouts.length-1];const fb=(w.ex||[]).map(x=>x.f).filter(Boolean);const dif=fb.filter(x=>x===3).length;
    return {rpe:w.rpe||6,dif,duro:(w.rpe||6)>=8||(fb.length>0&&dif*2>=fb.length)}}
  return null}
// Recibe el modo que sale de la preparación y devuelve el del día, con el porqué. Solo baja, nunca sube.
function ajusteDia(p,c,k,modoPrep){
  const hoy=k===TODAY(),why=[];const e=enPct(c);let n=MODOS.indexOf(modoPrep);const baja=(t,w)=>{if(n>t){n=t;if(w)why.push(w)}};
  if(e!=null)baja(e<20?0:e<45?1:e<75?2:3,e<20?X3("Con esta energía, hoy conviene descansar o hacer algo muy liviano.","Con esta energía, hoy conviene descansar o hacer algo muy ligero.","With this energy, today is for rest or something very light.")
    :e<45?X3("Venís con poca energía: bajamos el volumen.","Vienes con poca energía: bajamos el volumen.","Your energy is low: we’re lowering the volume.")
    :X3("Tu energía da para la rutina completa, sin sumar de más.","Tu energía da para la rutina completa, sin sumar de más.","Your energy is enough for the full routine, nothing extra."));
  if(hoy){
    const rec=recovery(p.id),ms=Object.keys(rec).sort((a,b)=>rec[a]-rec[b]),pr=avg(Object.values(rec)),flojos=ms.filter(m=>rec[m]<55).slice(0,2);
    if(pr<45)baja(1,X3("Casi todo el cuerpo se está recuperando: hoy, menos volumen.","Casi todo el cuerpo se está recuperando: hoy, menos volumen.","Most of your body is still recovering: less volume today."));
    else if(flojos.length)why.push(flojos.map(m=>`${tbT(MUS[m])} ${rec[m]} %`).join(", ")+X3(" de recuperación: la rutina prioriza los demás músculos."," de recuperación: la rutina prioriza los demás músculos."," recovered: the routine favours your other muscles."));
    const u=ultimoCosto(p.id);if(u&&u.duro)baja(2,u.dif?X3("La última vez marcaste ejercicios en Difícil: no subimos la exigencia.","La última vez marcaste ejercicios en Difícil: no subimos la exigencia.","Last time you marked exercises as Hard: we’re not raising the bar."):X3("El último entrenamiento te costó mucho: no subimos la exigencia.","El último entrenamiento te costó mucho: no subimos la exigencia.","Your last workout was very hard: we’re not raising the bar."));
    const hr=L(p.id).metrics.filter(m=>m.t==="fc"),ul=hr[hr.length-1];if(hr.length>=4&&ul.k===k&&ul.v>avg(hr.slice(-15,-1).map(m=>m.v))+7)baja(2)}
  const t=topeSalud(p,c);if(n>t.n)n=t.n;if(t.why)why.push(t.why);
  const sug=n;if(c.elec!=null)n=Math.min(c.elec,t.n);
  return {mode:MODOS[n],sug,techo:t,why}}
// Una rutina no puede pasar el tope de salud, venga de donde venga
function modoTope(p,modo){const c=(L(p.id).days[TODAY()]||{}).checkin;return MODOS[Math.min(MODOS.indexOf(modo),topeSalud(p,c).n)]}
// Los programas y planes de carrera traen su propia intensidad: si pasa la de hoy, se avisa
window.avisoModo=(p,s)=>{const r=p&&readiness(p.id),t=p&&topeSalud(p,(L(p.id).days[TODAY()]||{}).checkin);if(!p||s.gen)return "";const n=MODOS.indexOf(s.mode);if(n<=(r?MODOS.indexOf(r.mode):t.n))return "";
  return `<p class="note" data-notr>${X3("Esta sesión pide más de lo que hoy te conviene. Hacela más corta, más suave, o dejala para otro día.","Esta sesión pide más de lo que hoy te conviene. Hazla más corta, más suave, o déjala para otro día.","This session asks for more than is good for you today. Make it shorter, gentler, or leave it for another day.")}${n>t.n&&t.why?" "+t.why:""}</p>`};
function minModo(p,modo){const m=p.minutes||20;return modo==="recuperar"?Math.min(15,m):modo==="suave"?Math.max(10,Math.round(m*.7/5)*5):modo==="empujar"?m+5:m}

/* ---------- La cordillera ---------- */
const TB_COL=[[0,106,98,176],[25,160,98,159],[50,221,125,136],[75,243,160,124],[100,255,217,196]];
function tbMez(T0,p){let i=0;while(i<T0.length-2&&p>T0[i+1][0])i++;const a=T0[i],b=T0[i+1],t=clamp((p-a[0])/(b[0]-a[0]),0,1);return "rgb("+[1,2,3].map(k=>Math.round(a[k]+(b[k]-a[k])*t))+")"}
const enCol=p=>tbMez(TB_COL,p);
// ms: valores de cada cerro · meta: desde cuánto lleva nieve · tope: valor del cerro más alto
function cerros(ms,W,H,o){const n=ms.length,w=W/n*(o.ancho||2),pk=ms.map((m,i)=>({x:(i+.5)*W/n,h:10+clamp(m/o.tope,0,1)*o.alto+((i*37)%11)*.8,m,i}));
  const env=x=>{let y=6;pk.forEach(q=>{const t=(x-q.x)/w;let h=0;if(t>-1&&t<=0)h=t<-.5?(t+1)/.5*.42:t<-.22?.42+(t+.5)/.28*.3:.72+(t+.22)/.22*.28;else if(t>0&&t<1)h=t<.18?1-t/.18*.2:t<.5?.8-(t-.18)/.32*.36:.44*(1-(t-.5)/.5);y=Math.max(y,h*q.h)});return y};
  let luz="";for(let x=0;x<=W;x+=4)luz+=(x?"L":"M")+x+","+(H-env(x)).toFixed(1);
  const P0=(q,a)=>a.map(([dx,f])=>[q.x+dx*w,H-q.h*f]);
  const pol=[];[...pk].sort((a,b)=>b.h-a.h).forEach(q=>{const ult=q.i===n-1;
    pol.push({ult,c:"#8a4a66",p:P0(q,[[-1,0],[-.5,.42],[-.22,.72],[0,1],[.05,.72],[-.05,.5],[.1,.26],[.02,0]])},{ult,c:"#2a1535",p:P0(q,[[0,1],[.18,.8],[.5,.44],[1,0],[.02,0],[.1,.26],[-.05,.5],[.05,.72]])});
    if(q.m>0&&q.m>=o.meta)pol.push({ult,c:"#ffeee6",p:P0(q,[[0,1],[-.2,.745],[-.13,.77],[-.07,.7],[0,.78],[.06,.7],[.12,.78],[.18,.8]])})});
  return {luz,pol}}
const polSVG=l=>l.map(x=>`<polygon${x.ult?' class="ult"':""} fill="${x.c}" points="${x.p.map(q=>q[0].toFixed(1)+","+q[1].toFixed(1)).join(" ")}"/>`).join("");
function semanasCerro(p){const ws=startOfWeek(TODAY()),o=[];for(let i=11;i>=0;i--)o.push(weeklyMin(p.id,addDays(ws,-7*i)));return o}
// El Aconcagua (relieve real) con el número por detrás de la cumbre. --e (0 a 1) maneja la luz del cielo y del cerro.
function aconcagua(e,num,id){return `<div class="aco" style="--e:${e/100}"><i class="cie"></i>${num==null?"":`<output class="nu${num>99?" tres":""}"${id?` id="${id}" for="ck-en"`:""}>${num}</output>`}<img src="img/aconcagua.webp" width="1300" height="1200" alt=""></div>`}
function moverSol(raiz,e){const a=raiz.querySelector(".aco"),n=raiz.querySelector(".nu");a.style.setProperty("--e",e/100);if(n)n.classList.toggle("tres",e>99)}
// Las últimas 12 semanas: cada varilla es una; la punta encendida marca las que llegaron a la meta
function varillas(p){const ms=semanasCerro(p),g=p.weeklyGoal||150,t=Math.max(g*1.25,...ms),y=v=>66-54*v/t,n=ms.filter(v=>v>=g).length;
  return `<svg class="vari" viewBox="0 0 330 72" role="img" aria-label="${X3(`${n} de 12 semanas llegaron a la meta`,`${n} de 12 semanas llegaron a la meta`,`${n} of 12 weeks reached the goal`)}"><path d="M4 ${y(g)}H326" stroke="#fff" stroke-opacity=".3" stroke-dasharray="2 5"/>${ms.map((v,i)=>{const x=14+i*27.4,ok=v>=g,c=ok?"#ffd9c4":"#c98a94";return `<path d="M${x} 66V${y(v)}" stroke="${c}" stroke-width="2.5" stroke-linecap="round"/><circle cx="${x}" cy="${y(v)}" r="${ok?5:3.5}" fill="${c}"/>`}).join("")}</svg>`}
// La luz que barre el cerro al completar el check-in, una rutina o una actividad
let TB_FIESTA=false;
window.fiestaPend=()=>{TB_FIESTA=true};
window.fiestaCima=p=>{const c=D(p.id).checkin;return `<div class="tb-cielo tb-fiesta" data-notr style="margin:0 0 16px;border-radius:26px 20px 30px 18px;overflow:hidden">${aconcagua(c?enPct(c):60)}</div>`};

/* ---------- Check-in en pasos ---------- */
let CKP=0,CKG=false;   // paso actual y si hay algo guardado para redibujar al cerrar
const nivelBar=n=>`<span class="tb-niv" aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i<=n?"l":""}" style="height:${8+i*5}px"></i>`).join("")}</span>`;
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
window.abrirCk=function(paso){const p=P(),dd=D(p.id),ex=dd.checkin;CKP=paso||0;CKG=false;
  ck=ex?{...ex}:{sleepH:dd.sleepHc?clamp(Math.round(dd.sleepHc*2)/2,3,11):7,sleepQ:3,energy:3,stress:2,sore:2,pain:false,painZone:"",sick:false};
  ck.en=enPct(ck);ck._hc=!ex&&!!dd.sleepHc;sheet(`<div id="ckb" data-notr></div>`,()=>{if(CKG)render()});dibCk()};
const opsCk=(k,l)=>`<div class="tb-ops" style="--n:${l.length}">${l.map((t,i)=>`<button data-act="ck" data-v="${k}:${i+1}" aria-pressed="${ck[k]===i+1}">${t}</button>`).join("")}</div>`;
function dibCk(){const b=$("#ckb");if(!b)return;const p=P();let h=`<div class="tb-pasos" aria-hidden="true">${[0,1,2,3].map(i=>`<i class="${i<=CKP?"on":""}"></i>`).join("")}</div>`;
  const atras=`<button class="btn ghost" data-act="ck-atras">${X3("Volver","Volver","Back")}</button>`;
  const pie=t=>`<div class="row" style="margin-top:18px">${CKP?atras:""}<button class="btn" style="flex:1" data-act="ck-sig">${t}</button></div>`;
  const sub=t=>`<p class="tb-sub">${t}</p>`;
  if(CKP===0)h+=`<div class="tb-cielo" id="ck-arte">${aconcagua(ck.en,ck.en,"ck-num")}</div><h1 class="tb-h"><label for="ck-en">${X3("¿Cuánta energía tenés hoy?","¿Cuánta energía tienes hoy?","How much energy do you have today?")}</label></h1>
    <div style="margin:6px 0 4px"><p class="tb-msg" id="ck-msg" style="min-height:2.7em">${enMsg(ck.en)}</p></div>
    <input type="range" class="tb-ran en" id="ck-en" min="0" max="100" value="${ck.en}"><div class="tb-ends"><span>${X3("Sin nada","Sin nada","Empty")}</span><span>${X3("Con todo","A tope","Full")}</span></div>${pie(X3("Seguir","Seguir","Next"))}`;
  if(CKP===1)h+=`<h1 class="tb-h">${X3("¿Cómo dormiste?","¿Cómo dormiste?","How did you sleep?")}</h1><p class="mute">${ck._hc?X3("Lo registró tu reloj. Corregilo si hace falta.","Lo registró tu reloj. Corrígelo si hace falta.","Your watch recorded this. Fix it if needed."):X3("Más o menos, no hace falta la hora exacta.","Más o menos, no hace falta la hora exacta.","Roughly is fine.")}</p>
    <div class="tb-num" id="ck-h" style="margin-top:14px">${tb1(ck.sleepH)} h</div><input type="range" class="tb-ran" id="ck-sleep" aria-label="${X3("Horas de sueño","Horas de sueño","Hours of sleep")}" min="3" max="11" step="0.5" value="${ck.sleepH}">
    ${sub(X3("¿Y cómo descansaste?","¿Y cómo descansaste?","And how rested do you feel?"))}${opsCk("sleepQ",X3(["Muy mal","Mal","Más o menos","Bien","Muy bien"],["Muy mal","Mal","Regular","Bien","Muy bien"],["Very bad","Bad","So-so","Good","Great"]))}${pie(X3("Seguir","Seguir","Next"))}`;
  if(CKP===2)h+=`<h1 class="tb-h">${X3("¿Y el cuerpo?","¿Y el cuerpo?","And your body?")}</h1>${sub(X3("Estrés","Estrés","Stress"))}${opsCk("stress",X3(["Nada","Poco","Medio","Alto","Muy alto"],["Nada","Poco","Medio","Alto","Muy alto"],["None","Low","Some","High","Very high"]))}
    ${sub(X3("Molestia muscular","Molestia muscular","Muscle soreness"))}${opsCk("sore",X3(["Nada","Poca","Media","Alta","Muy alta"],["Nada","Poca","Media","Alta","Muy alta"],["None","Low","Some","High","Very high"]))}
    ${sub(X3("¿Algo para cuidar hoy?","¿Algo que cuidar hoy?","Anything to look after today?"))}<div class="tb-ops" style="--n:2"><button data-act="ckpain" aria-pressed="${!!ck.pain}">${X3("Tengo un dolor","Tengo un dolor","I have pain")}</button><button data-act="cksick" aria-pressed="${!!ck.sick}">${X3("Me siento mal","Me siento mal","I feel unwell")}</button></div>
    ${ck.pain?`${sub(X3("¿Dónde?","¿Dónde?","Where?"))}<div class="opts">${Object.entries(LIMITS).filter(([k])=>!["cardio","embarazo"].includes(k)).map(([k,n])=>`<button class="opt ${ck.painZone===k?"on":""}" data-act="ckzone" data-v="${k}" aria-pressed="${ck.painZone===k}">${tbT(n)}</button>`).join("")}</div><p class="sm mute" style="margin-top:8px">${X3("Un dolor fuerte, que no cede o que aparece con el esfuerzo merece consulta médica.","Un dolor fuerte, que no cede o que aparece con el esfuerzo merece consulta médica.","Strong pain, pain that doesn’t ease or that shows up with effort deserves a doctor’s visit.")}</p>`:""}${pie(X3("Ver mi día","Ver mi día","See my day"))}`;
  if(CKP===3){const r=readiness(p.id),act=MODOS.indexOf(r.mode);
    h+=`<h1 class="tb-h">${X3("Te sugiero ","Te sugiero ","I suggest ")}${[X3("recuperar","recuperar","recovering"),X3("algo suave","algo suave","something gentle"),X3("la rutina completa","la rutina completa","the full routine"),X3("empujar un poco","apretar un poco","pushing a little")][r.sug]}</h1><p class="mute">${X3("Es una sugerencia. Si te sentís distinto, cambiala.","Es una sugerencia. Si te sientes distinto, cámbiala.","It’s a suggestion. If you feel different, change it.")}</p>
    <div class="tb-int">${[3,2,1,0].map(i=>{const no=i>r.techo.n,m=MODOS[i];return `<button data-act="ck-elec" data-v="${i}" ${no?"disabled":""} aria-pressed="${act===i}">${nivelBar(i)}<span><b>${MODO_TX[m][0]}, ≈ ${minModo(p,m)} min</b><small>${no?X3("Hoy no, para cuidarte","Hoy no, para cuidarte","Not today, to look after you"):MODO_TX[m][1]}</small></span>${i===r.sug?`<em>${X3("Sugerida","Sugerida","Suggested")}</em>`:""}</button>`}).join("")}</div>
    <h2 style="margin-top:16px">${X3("Por qué","Por qué","Why")}</h2><ul class="tb-por">${porques(r).map(w=>`<li>${esc(w)}</li>`).join("")}</ul><button class="btn block" style="margin-top:14px" data-act="ck-listo">${X3("Listo, armá mi día","Listo, arma mi día","Done, set up my day")}</button>`}
  b.innerHTML=h;conectarCk()}
const porques=r=>r.why.length?r.why.map(tbT):[X3("Dormiste bien, estás recuperado y con energía.","Dormiste bien, estás recuperado y con energía.","You slept well, you’re recovered and full of energy.")];
function conectarCk(){const e=$("#ck-en");
  if(e){let cua=0;const f=()=>{cua=0;moverSol($("#ck-arte"),ck.en)};const pon=()=>{e.style.setProperty("--col",enCol(ck.en));e.setAttribute("aria-valuetext",ck.en+". "+enMsg(ck.en))};pon();
    e.oninput=()=>{ck.en=+e.value;ck.energy=1+ck.en/25;$("#ck-num").textContent=ck.en;const m=enMsg(ck.en);if($("#ck-msg").textContent!==m)$("#ck-msg").textContent=m;pon();if(!cua)cua=requestAnimationFrame(f)}}
  const s=$("#ck-sleep");if(s){const pon=()=>{s.style.setProperty("--p",(s.value-3)/8*100+"%");s.setAttribute("aria-valuetext",tb1(+s.value)+" h")};pon();s.oninput=()=>{ck.sleepH=+s.value;$("#ck-h").textContent=tb1(ck.sleepH)+" h";pon()}}}
function guardarCk(){const p=P(),d=D(p.id);const c={...ck,ts:Date.now()};delete c._hc;delete c.elec;if(!c.pain)c.painZone="";d.checkin=c;ck={...c};soltarRutina(p);CKG=true;save()}
// La rutina guardada de hoy se rehace si cambió la intensidad del día o si trae algo para cuidar
function soltarRutina(p){revisarSesHoy(p);const h=p.sesHoy;if(!h||h.k!==TODAY()||h.done||!h.s||!h.s.gen)return;const r=readiness(p.id);if(r&&h.s.mode!==r.mode){delete p.sesHoy;lastSession=null}}
const subirCk=()=>{const s=document.querySelector("#layer .sheet");if(s)s.scrollTop=0};

/* ---------- Tarjeta de Hoy ---------- */
window.energiaHoy=function(p,d,rd){
  if(!rd)return `<section class="tb a hoy" data-notr><div class="tb-cielo">${aconcagua(30)}</div><h2>${X3("¿Con cuánta energía arrancás?","¿Con cuánta energía empiezas?","How much energy are you starting with?")}</h2><p class="mute">${X3("Un minuto de check-in y la rutina se acomoda a cómo estás hoy.","Un minuto de check-in y la rutina se adapta a cómo estás hoy.","A one-minute check-in and your routine adapts to how you are today.")}</p><button class="btn block" data-act="checkin">${X3("Hacer el check-in","Hacer el check-in","Do the check-in")}</button></section>`;
  const e=enPct(d.checkin),cuida=e>=45&&MODOS.indexOf(rd.mode)<2,hay=semanasCerro(p).some(x=>x>0),fx=TB_FIESTA;TB_FIESTA=false;
  return `<section class="tb a hoy" data-notr><div class="tb-cielo${fx?" tb-fiesta":""}">${aconcagua(e,e)}</div>
  <div class="row between" style="align-items:flex-end"><p class="tb-lema">${X3("de energía.","de energía.","energy.")} ${cuida?X3("Ganas hay, pero hoy cuidamos el cuerpo.","Ganas hay, pero hoy cuidamos el cuerpo.","The drive is there, but today we look after your body."):enMsg(e)}</p><div style="text-align:right;flex:none"><b style="font-size:32px;font-weight:300;letter-spacing:-1px">${rd.score}</b><br><span class="sm mute">${X3("preparación","preparación","readiness")}</span></div></div>
  ${hay?varillas(p):""}
  <p class="sm mute">${hay?X3("Tus últimas 12 semanas. Las más claras llegaron a la meta.","Tus últimas 12 semanas. Las más claras llegaron a la meta.","Your last 12 weeks. The brighter ones reached the goal."):X3("Acá vas a ver tus semanas en movimiento.","Aquí verás tus semanas en movimiento.","Your active weeks will show up here.")}</p>
  <details><summary class="sm">${X3("Por qué","Por qué","Why")} ▾</summary><ul class="tb-por">${porques(rd).map(w=>`<li>${esc(w)}</li>`).join("")}</ul></details>
  <button class="btn ghost block" style="margin-top:12px" data-act="checkin">${X3("Rehacer el check-in","Rehacer el check-in","Redo the check-in")}</button></section>`};
window.botonIntensidad=rd=>rd?`<button class="btn ghost block" style="margin-top:10px" data-act="ck-camb" data-notr>${X3("Cambiar la intensidad","Cambiar la intensidad","Change the intensity")}</button>`:"";
window.linkTablero=()=>`<a href="#evolucion" data-act="ver-tablero" class="row between" data-notr style="text-decoration:none;color:inherit;margin-top:12px;min-height:44px"><b>${X3("Mi tablero","Mi tablero","My board")}</b><span class="mute">›</span></a>`;

/* ---------- Mi tablero: cuentas ---------- */
const TB={v:"tab",anio:null,sem:0,dia:null,sq:null,pet:null,mes:0};
const diaMin=d=>d?d.activeMin+extMin(d)+d.workouts.reduce((a,w)=>a+w.min,0):0;
const diaKm=d=>d?d.workouts.reduce((a,w)=>a+(w.km||0),0)+(d.ext||[]).reduce((a,x)=>a+(x.km||0),0):0;
const diaActivo=d=>!!d&&(d.workouts.length>0||d.activeMin+extMin(d)>=20);
function sumar(pid,a,b){const o={dias:0,ent:0,min:0,km:0},days=L(pid).days;Object.keys(days).forEach(k=>{if(k<a||k>b)return;const d=days[k];if(diaActivo(d))o.dias++;o.ent+=d.workouts.length;o.min+=diaMin(d);o.km+=diaKm(d)});return o}
function enSemana(pid,ws){const v=[];for(let i=0;i<7;i++){const e=enPct((L(pid).days[addDays(ws,i)]||{}).checkin);if(e!=null)v.push(e)}return v.length?Math.round(avg(v)):null}
// Promedio de los últimos 7 días. Con menos de 3 días cargados no alcanza: null = «sin datos»
function prom7(pid,f){const v=[];for(let i=0;i<7;i++){const x=f(L(pid).days[addDays(TODAY(),-i)],addDays(TODAY(),-i));if(x!=null)v.push(x)}return v.length>=3?Math.round(avg(v)):null}
const anioTB=()=>TB.anio||+TODAY().slice(0,4);

/* ---------- Mi tablero: tarjetas ---------- */
const TBC={
 anio(p){const Y=anioTB(),hoyY=+TODAY().slice(0,4),t=sumar(p.id,Y+"-01-01",Y+"-12-31");
  // Vital trae los últimos 400 días: el año anterior está completo solo durante enero
  const prev=TODAY().slice(5,7)==="01"&&sumar(p.id,(hoyY-1)+"-01-01",(hoyY-1)+"-12-31").min>0;
  const sel=prev?`<div class="tb-ops" style="--n:2;margin:0 0 16px">${[hoyY-1,hoyY].map(y=>`<button data-act="tb-anio" data-v="${y}" aria-pressed="${y===Y}">${y}</button>`).join("")}</div>`:"";
  const n=(v,d)=>`<span data-n="${Math.round(v)}">${tbN(v)}</span>`;let h;
  if(!t.min&&!t.dias)h=`<p class="tb-frase" style="color:var(--ink)">${X3("Tu año empieza con el primer movimiento.","Tu año empieza con el primer movimiento.","Your year starts with the first move.")}</p><p class="mute" style="margin:14px 0 0">${X3("Una caminata de 10 minutos ya cuenta. Acá vas a ver tus días, entrenamientos, minutos y kilómetros.","Una caminata de 10 minutos ya cuenta. Aquí verás tus días, entrenamientos, minutos y kilómetros.","A 10-minute walk already counts. Here you’ll see your days, workouts, minutes and kilometres.")}</p>`;
  else{const km=t.km>=1,dia=X3(t.dias===1?"día":"días",t.dias===1?"día":"días",t.dias===1?"day":"days"),en=X3(t.ent===1?"entrenamiento":"entrenamientos",t.ent===1?"entrenamiento":"entrenamientos",t.ent===1?"workout":"workouts");
   const mi=`<b>${n(t.min)} ${X3("minutos","minutos","minutes")}</b>`,kt=`<b>${n(t.km)} ${X3("kilómetros","kilómetros","kilometres")}</b>`;
   h=`<p class="tb-frase">${X3(`En ${Y} te moviste`,`En ${Y} te moviste`,`In ${Y} you were active for`)} <span class="g">${n(t.dias)}</span>${dia}: <b>${n(t.ent)}</b> ${en}${km?", ":X3(" y "," y "," and ")}${mi}${km?X3(" y "," y "," and ")+kt:""}.</p>${km?"":`<p class="mute" style="margin:14px 0 0">${X3("Kilómetros: sin datos. Aparecen cuando registrás una salida con distancia.","Kilómetros: sin datos. Aparecen cuando registras una salida con distancia.","Kilometres: no data. They show up when you log an outing with distance.")}</p>`}`}
  return `<section class="tb a" id="tb-anio">${sel}${h}</section>`},
 semana(p){const ws=addDays(startOfWeek(TODAY()),-7*TB.sem),dn=X3("LMMJVSD","LMXJVSD","MTWTFSS").split(""),hoy=TODAY();
  const D7=dn.map((n,i)=>{const k=addDays(ws,i),d=L(p.id).days[k];return {n,k,fut:k>hoy,min:diaMin(d),km:diaKm(d),e:enPct(d&&d.checkin)}});const mx=Math.max(60,...D7.map(x=>x.min));
  const s=TB.dia!=null&&!D7[TB.dia].fut?TB.dia:Math.max(0,TB.sem?6:D7.findIndex(x=>x.k===hoy)),x=D7[s],nom=k=>cap(tbF(k).toLocaleDateString(TBL,{weekday:"long"}))+" "+ +k.slice(8),sd=X3("sin datos","sin datos","no data");
  const fl=(v,t,off,l)=>`<button class="iconbtn" style="width:44px;height:44px;${off?"opacity:.4":""}" data-act="tb-sem" data-v="${v}" aria-label="${l}" ${off?"disabled":""}>${t}</button>`;
  return `<section class="tb b" id="tb-semana"><div class="row"><h2 style="flex:1;margin:0">${TB.sem?X3("Semana del ","Semana del ","Week of ")+tbDia(ws):X3("Esta semana","Esta semana","This week")}</h2>${fl(1,"‹",TB.sem>=52,X3("Semana anterior","Semana anterior","Previous week"))}${fl(-1,"›",!TB.sem,X3("Semana siguiente","Semana siguiente","Next week"))}</div>
  <p class="tb-ley">${X3("Energía (de 0 a 100)","Energía (de 0 a 100)","Energy (0 to 100)")}</p><div class="tb-sem">${D7.map((o,i)=>`<button data-act="tb-dia" data-v="${i}" aria-pressed="${i===s}" ${o.fut?"disabled":""} aria-label="${nom(o.k)}${o.fut?"":`: ${X3("energía","energía","energy")} ${o.e==null?sd:o.e}, ${o.min} min`}"><span class="eb">${o.fut?"":o.e==null?`<u class="v">–</u>`:`<i style="bottom:${8+o.e*.5}px;background:${enCol(o.e)}"></i><u style="bottom:${22+o.e*.5}px">${o.e}</u>`}</span><span class="mb">${o.fut?"":o.min?`${o.min}<i style="--k:${i};height:${Math.max(5,o.min/mx*56)}px"></i>`:`<span class="mute">0</span>`}</span>${o.n}</button>`).join("")}</div><p class="tb-ley">${X3("Abajo, los minutos en movimiento","Abajo, los minutos en movimiento","Below, active minutes")}</p>
  <p class="tb-det"><b>${nom(x.k)}.</b> ${X3("Energía","Energía","Energy")}: ${x.e==null?sd:x.e}. ${x.min?`${x.min} min${x.km?X3(" y "," y "," and ")+tb1(x.km)+" km":""} ${X3("en movimiento","en movimiento","active")}.`:X3("Sin actividad registrada.","Sin actividad registrada.","No activity logged.")}</p></section>`},
 mapa(p){const Y=anioTB(),hoy=TODAY(),ms=Array.from({length:12},()=>[]);let k=startOfWeek(Y+"-01-04");while(+addDays(k,3).slice(0,4)===Y){ms[+addDays(k,3).slice(5,7)-1].push(k);k=addDays(k,7)}
  const sd=X3("sin datos","sin datos","no data"),sq=TB.sq,se=X3("Semana del ","Semana del ","Week of ");
  return `<section class="tb d" id="tb-mapa"><h2>${X3("Tu año, semana por semana","Tu año, semana a semana","Your year, week by week")}</h2><p class="mute" style="margin:0">${X3("El color es tu energía promedio.","El color es tu energía media.","The colour is your average energy.")}</p><div class="tb-ano">${ms.map((l,m)=>`<div><span aria-hidden="true">${new Date(Y,m,15).toLocaleDateString(TBL,{month:"short"})[0].toUpperCase()}</span>${l.map(w=>{const fu=w>hoy,e=fu?null:enSemana(p.id,w);return `<button data-act="tb-sq" data-v="${w}" class="${fu?"f":e==null?"v":""}" ${fu?"disabled":""} aria-pressed="${sq===w}" aria-label="${se+tbDia(w)}: ${fu?X3("todavía no llegó","todavía no llegó","not here yet"):e==null?sd:X3("energía","energía","energy")+" "+e}" style="${e==null?"":"background:"+enCol(e)}"></button>`}).join("")}</div>`).join("")}</div>
  <div class="tb-esc"><span>${X3("Baja","Baja","Low")}</span><i></i><span>${X3("Alta","Alta","High")}</span></div><p class="tb-det">${sq&&+addDays(sq,3).slice(0,4)===Y?(()=>{const e=enSemana(p.id,sq);return `<b>${se+tbDia(sq)}.</b> ${e==null?X3("Energía: sin datos","Energía: sin datos","Energy: no data"):X3("Energía promedio ","Energía media ","Average energy ")+e}. ${weeklyMin(p.id,sq)} ${X3("minutos en movimiento","minutos en movimiento","active minutes")}.`})():X3("Tocá una semana para ver el detalle. Las vacías son semanas sin check-in.","Toca una semana para ver el detalle. Las vacías son semanas sin check-in.","Tap a week for details. Empty ones are weeks without a check-in.")}</p></section>`},
 rueda(p){let mov=0,hayMov=false;for(let i=0;i<7;i++){const d=L(p.id).days[addDays(TODAY(),-i)];if(d){mov+=diaMin(d);if(d.workouts.length||d.activeMin||(d.ext||[]).length)hayMov=true}}
  const g=p.weeklyGoal||150,c=f=>(d,k)=>d&&d.checkin?f(d.checkin):null,tres=X3(" Hacen falta 3 días con datos."," Hacen falta 3 días con datos."," It takes 3 days with data.");
  const R=[[X3("Movimiento","Movimiento","Movement"),hayMov?clamp(Math.round(mov/g*100),0,100):null,X3(`${mov} de ${g} minutos en los últimos 7 días.`,`${mov} de ${g} minutos en los últimos 7 días.`,`${mov} of ${g} minutes in the last 7 days.`)],
   [X3("Alimentación","Alimentación","Food"),prom7(p.id,(d,k)=>{if(!d||!(d.food||[]).length||typeof resumenDia!=="function")return null;return resumenDia(p,k).q}),X3("Sale de la calidad de las comidas que anotás en Comer.","Sale de la calidad de las comidas que anotas en Comer.","Based on the quality of the meals you log in Eat.")+tres],
   [X3("Descanso","Descanso","Rest"),prom7(p.id,c(x=>clamp((x.sleepH-4)/4,0,1)*60+(x.sleepQ-1)*10)),X3("Horas y calidad del sueño que cargás en el check-in.","Horas y calidad del sueño que cargas en el check-in.","Sleep hours and quality from your check-in.")+tres],
   [X3("Energía","Energía","Energy"),prom7(p.id,c(enPct)),X3("Promedio de tu barra de energía.","Media de tu barra de energía.","Average of your energy bar.")+tres],
   [X3("Calma","Calma","Calm"),prom7(p.id,c(x=>(5-x.stress)*25)),X3("Sale del estrés del check-in: menos estrés, más calma.","Sale del estrés del check-in: menos estrés, más calma.","From the stress in your check-in: less stress, more calm.")+tres]];
  const cx=184,cy=162,Lm=96,sd=X3("sin datos","sin datos","no data"),pt=(l,w)=>`M0,-12 C${w},${-l*.42} ${w*1.05},${-l*.86} 0,${-l} C${-w*1.05},${-l*.86} ${-w},${-l*.42} 0,-12Z`;
  return `<section class="tb a" id="tb-rueda"><h2>${X3("Rueda de equilibrio","Rueda de equilibrio","Balance wheel")}</h2><p class="mute" style="margin:0">${X3("Tus últimos 7 días.","Tus últimos 7 días.","Your last 7 days.")}</p><svg class="tb-rueda" viewBox="0 0 400 312">${R.map(([n,v],i)=>{const a=i*72,r=a*Math.PI/180,an=i===0?"middle":i<3?"start":"end",x=cx+(Lm+18)*Math.sin(r)+[0,-8,-34,34,8][i],y=cy-(Lm+18)*Math.cos(r)+[-16,0,18,18,0][i],l=v==null?0:16+(Lm-16)*v/100;
   return `<g role="button" tabindex="0" data-act="tb-pet" data-v="${i}" aria-pressed="${TB.pet===i}" aria-label="${n}: ${v==null?sd:v}"><path transform="translate(${cx} ${cy}) rotate(${a})" d="${pt(Lm,33)}" fill="${TB.pet===i?"#523a58":"#190f22"}" stroke="${v==null?"#a58aa3":"#6d5272"}" stroke-width="1.5" ${v==null?'stroke-dasharray="4 5"':""}/>${v==null?"":`<path transform="translate(${cx} ${cy}) rotate(${a})" d="${pt(l,33*l/Lm)}" fill="${i===3?"#ff9c86":"#ff9c86"}"/>`}<text x="${x}" y="${y}" text-anchor="${an}" font-size="14.5" fill="#fbf1f3">${n}</text><text x="${x}" y="${y+18}" text-anchor="${an}" font-size="${v==null?14:16}" fill="${v==null?"#d3bccd":"#fff"}">${v==null?sd:v}</text></g>`}).join("")}</svg>
  <p class="tb-det">${TB.pet==null?X3("Tocá un pétalo para ver de dónde sale.","Toca un pétalo para ver de dónde sale.","Tap a petal to see where it comes from."):`<b>${R[TB.pet][0]}.</b> ${R[TB.pet][2]}`}</p></section>`},
 mes(p){const m=datosMes(p),fl=(v,t,off,l)=>`<button class="iconbtn" style="width:44px;height:44px;${off?"opacity:.4":""}" data-act="tb-mes" data-v="${v}" aria-label="${l}" ${off?"disabled":""}>${t}</button>`;
  return `<section class="tb b" id="tb-mes"><div class="row"><h2 style="flex:1;margin:0">${X3(`Tu ${m.nom} para compartir`,`Tu ${m.nom} para compartir`,`Your ${m.nom} to share`)}</h2>${fl(1,"‹",TB.mes>=11,X3("Mes anterior","Mes anterior","Previous month"))}${fl(-1,"›",!TB.mes,X3("Mes siguiente","Mes siguiente","Next month"))}</div>
  ${m.min?`<div class="tb-post"><div class="t"><h3>${m.tit}</h3><dl>${m.nums.map(([v,t])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join("")}</dl></div><svg viewBox="0 0 360 158" role="img" aria-label="${X3("Un cerro por cada día del mes","Un cerro por cada día del mes","A peak for each day of the month")}">${polSVG(m.cer(360,130).pol)}<rect y="129" width="360" height="29" fill="#2a1535"/><text x="342" y="149" text-anchor="end" font-size="14" font-weight="800" fill="#fff">Vital</text></svg></div>
  <p class="sm mute">${X3("Cada cerro es un día del mes. No incluye energía, sueño, peso ni ningún dato de salud.","Cada cerro es un día del mes. No incluye energía, sueño, peso ni ningún dato de salud.","Each peak is a day of the month. It leaves out energy, sleep, weight and any health data.")}</p><button class="btn block" data-act="tb-comp">${X3("Compartir la imagen","Compartir la imagen","Share the image")}</button>`
  :`<p class="mute" style="margin:10px 0 0">${X3("Con la primera actividad del mes, acá se arma una imagen para mandar por WhatsApp. Nunca incluye datos de salud.","Con la primera actividad del mes, aquí se crea una imagen para enviar por WhatsApp. Nunca incluye datos de salud.","With your first activity of the month, an image to send on WhatsApp appears here. It never includes health data.")}</p>`}</section>`}
};
function datosMes(p){const h=TODAY(),f=new Date(+h.slice(0,4),+h.slice(5,7)-1-TB.mes,1),a=dkey(f),ult=dkey(new Date(f.getFullYear(),f.getMonth()+1,0)),b=ult<h?ult:h,t=sumar(p.id,a,b);const ds=[];for(let k=a;k<=b;k=addDays(k,1))ds.push(diaMin(L(p.id).days[k]));
  const nom=f.toLocaleDateString(TBL,{month:"long"});const nums=[[tbN(t.dias),X3(t.dias===1?"día activo":"días activos",t.dias===1?"día activo":"días activos",t.dias===1?"active day":"active days")],[tbN(t.min),X3("minutos","minutos","minutes")]];if(t.km>=1)nums.push([tbN(t.km),X3("kilómetros","kilómetros","kilometres")]);
  while(ds.length<8)ds.push(0);
  return {a,nom,min:t.min,nums,tit:X3(`Mi ${nom} en movimiento`,`Mi ${nom} en movimiento`,`My ${nom} in motion`),cer:(W,H)=>cerros(ds,W,H,{alto:H*.6,tope:Math.max(60,...ds),meta:Infinity,ancho:ds.length<16?2:3.4})}}

/* ---------- Mi tablero: pantalla ---------- */
// `camino` es la pantalla Evolución de siempre
window.vTablero=function(camino){const p=P();
  const sel=`<div class="tb-dos" data-notr><button data-act="tb-ver" data-v="tab" aria-pressed="${TB.v==="tab"}">${X3("Mi tablero","Mi tablero","My board")}</button><button data-act="tb-ver" data-v="cam" aria-pressed="${TB.v==="cam"}">${X3("Mi camino","Mi camino","My path")}</button></div>`;
  if(TB.v==="cam")return sel+camino();
  setTimeout(contarTB,0);return sel+["anio","semana","mapa","rueda","mes"].map(k=>TBC[k](p).replace("<section","<section data-notr")).join("")};
// Cambia una sola tarjeta, sin repetir la entrada de toda la pantalla
function refTB(k){const el=$("#tb-"+k);if(!el)return;const t=document.createElement("template");t.innerHTML=TBC[k](P());const n=t.content.firstElementChild;n.classList.add("ya");n.setAttribute("data-notr","");const foco=document.activeElement&&el.contains(document.activeElement)?document.activeElement.dataset:null;el.replaceWith(n);
  if(foco&&foco.act){const f=[...n.querySelectorAll(`[data-act="${foco.act}"]`)].find(x=>x.dataset.v===foco.v&&!x.disabled);if(f)f.focus({preventScroll:true})}}
function contarTB(){if(tbQuieto())return;document.querySelectorAll("#tb-anio [data-n]").forEach(e=>{const n=+e.dataset.n,t0=performance.now()+180;const f=t=>{if(!e.isConnected)return;const k=clamp((t-t0)/950,0,1);e.textContent=tbN(n*(1-(1-k)**3));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}

/* ---------- Imagen del mes ---------- */
async function imagenMes(){const m=datosMes(P()),W=1080,H=1350,c=document.createElement("canvas");c.width=W;c.height=H;const x=c.getContext("2d");const F=(w,s)=>{x.font=`${w} ${s}px "Plus Jakarta Sans",system-ui,sans-serif`};
  try{await Promise.all([document.fonts.load('800 90px "Plus Jakarta Sans"'),document.fonts.load('600 40px "Plus Jakarta Sans"')])}catch(e){}
  x.fillStyle="#ffd9c4";x.fillRect(0,0,W,H);x.fillStyle="#fff0e6";x.beginPath();x.arc(820,640,150,0,7);x.fill();
  x.fillStyle="#2a1230";F(800,104);let y=170,li="";m.tit.split(" ").forEach(w=>{const t=li?li+" "+w:w;if(x.measureText(t).width>W-160){x.fillText(li,80,y);y+=112;li=w}else li=t});x.fillText(li,80,y);y+=130;
  let px=80;m.nums.forEach(([v,t])=>{F(600,40);x.fillText(t,px,y);const a=x.measureText(t).width;F(800,96);x.fillText(v,px,y+100);px+=Math.max(a,x.measureText(v).width)+56});
  x.fillStyle="#2a1535";x.fillRect(0,H-121,W,121);x.save();x.translate(0,H-680);m.cer(W,560).pol.forEach(q=>{x.fillStyle=q.c;x.beginPath();q.p.forEach((a,i)=>i?x.lineTo(a[0],a[1]):x.moveTo(a[0],a[1]));x.closePath();x.fill()});x.restore();
  x.fillStyle="#fff";F(800,56);x.textAlign="right";x.fillText("Vital",W-70,H-42);return c}
async function compartirMes(){const c=await imagenMes(),nom="vital-"+datosMes(P()).a.slice(0,7)+".png",tit=X3("Compartir","Compartir","Share");
  const no=()=>toast(X3("No pude compartir la imagen","No pude compartir la imagen","Couldn’t share the image"));const pl=nplug("VitalCompartir");
  if(pl)return pl.imagen({b64:c.toDataURL("image/png").split(",")[1],nombre:nom,titulo:tit}).catch(no);
  const bl=await new Promise(r=>c.toBlob(r,"image/png"));if(!bl)return no();const f=new File([bl],nom,{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]}))return navigator.share({files:[f]}).catch(e=>{if(e.name!=="AbortError")no()});
  const a=document.createElement("a");a.href=URL.createObjectURL(bl);a.download=nom;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast(X3("Imagen descargada","Imagen descargada","Image downloaded"))}

/* ---------- Eventos ---------- */
window.tbAct=function(a,v){const p=P();
  switch(a){
  case "ck":{const [k,x]=v.split(":");ck[k]=+x;dibCk();return true}
  case "ckpain":ck.pain=!ck.pain;if(!ck.pain)ck.painZone="";dibCk();return true;
  case "cksick":ck.sick=!ck.sick;dibCk();return true;
  case "ckzone":ck.painZone=v;dibCk();return true;
  case "ck-atras":CKP--;dibCk();subirCk();return true;
  case "ck-sig":if(CKP===2)guardarCk();CKP++;dibCk();subirCk();return true;
  case "ck-camb":abrirCk(3);return true;
  case "ck-elec":{const r=readiness(p.id);D(p.id).checkin.elec=Math.min(+v,r.techo.n);soltarRutina(p);CKG=true;save();dibCk();return true}
  case "ck-listo":{fiestaPend();CKG=false;closeSheet();if(location.hash!=="#hoy")history.replaceState(null,"","#hoy");render();scrollTo(0,0);const r=readiness(p.id);say(X3("Tu energía de hoy es ","Tu energía de hoy es ","Your energy today is ")+enPct(D(p.id).checkin)+". "+MODO_TX[r.mode][0]+".");return true}
  case "ver-camino":TB.v="cam";return true;
  case "ver-tablero":TB.v="tab";return true;
  case "tb-ver":TB.v=v;render();return true;
  case "tb-anio":TB.anio=+v;TB.sq=null;refTB("anio");refTB("mapa");return true;
  case "tb-sem":TB.sem=clamp(TB.sem+ +v,0,52);TB.dia=null;refTB("semana");return true;
  case "tb-dia":TB.dia=+v;refTB("semana");return true;
  case "tb-sq":TB.sq=v;refTB("mapa");return true;
  case "tb-pet":TB.pet=+v;refTB("rueda");return true;
  case "tb-mes":TB.mes=clamp(TB.mes+ +v,0,11);refTB("mes");return true;
  case "tb-comp":compartirMes();return true}
  return false};
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches('g[data-act="tb-pet"]')){e.preventDefault();TB.pet=+e.target.dataset.v;refTB("rueda")}});

/* ---------- Estilo: cristal sin desenfoque, solo transform y opacity en movimiento ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
.tb{position:relative;background:linear-gradient(150deg,#382140,#22142c 70%);border:1px solid #523a58;border-top-color:#785a7c;padding:20px;margin:0 0 16px;overflow:hidden;font-size:16px}
.tb.a{border-radius:36px 26px 42px 24px}.tb.b{border-radius:24px 40px 26px 38px}.tb.d{border-radius:30px 28px 24px 44px}
.tb .mute,#ckb .mute,.tb-ends,.tb-ley,.tb-esc,.tb-ano{color:#d3bccd}.tb .sm,#ckb .sm{font-size:14px}.tb h2,#ckb h2{font-size:19px;line-height:1.25;margin:0 0 4px}
.tb button:focus-visible,#ckb button:focus-visible,.tb-ran:focus-visible,.tb-rueda g:focus-visible{outline:3px solid var(--mint);outline-offset:2px}
.view>.tb{animation:tbent .55s cubic-bezier(.2,.9,.25,1) both}.view>.tb:nth-child(even){--r:1.2deg}.view>.tb:nth-child(odd){--r:-1.2deg}.view>.tb.ya{animation:none}
@keyframes tbent{from{opacity:0;transform:translateY(38px) rotate(var(--r,0deg))}}
.tb-cielo{margin:-20px -20px 16px;background:#140c1c}#ckb .tb-cielo{margin:0 0 16px;border-radius:26px 20px 30px 18px;overflow:hidden}
.tb-num{font-size:58px;line-height:1;font-weight:800;letter-spacing:-2px;font-variant-numeric:tabular-nums}.tb-h{font-size:23px;margin:0 40px 4px 0}.tb-sub{font-weight:700;margin:16px 0 0}
.tb-msg{flex:1;min-height:4.1em;font-size:18px;line-height:1.35;font-weight:600;margin:0}.tb-ends{display:flex;justify-content:space-between;font-size:14px}
input.tb-ran{-webkit-appearance:none;appearance:none;width:100%;height:48px;background:none;margin:0;touch-action:pan-y}
.tb-ran::-webkit-slider-runnable-track{height:16px;border-radius:9px 12px 8px 11px;background:linear-gradient(90deg,#ff9c86 var(--p,50%),#523a58 var(--p,50%))}.tb-ran::-moz-range-track{height:16px;border-radius:9px;background:linear-gradient(90deg,#ff9c86 var(--p,50%),#523a58 var(--p,50%))}
.tb-ran.en::-webkit-slider-runnable-track{background:linear-gradient(90deg,#6a62b0,#a0629f 25%,#dd7d88 50%,#f3a07c 75%,#ffd9c4)}.tb-ran.en::-moz-range-track{background:linear-gradient(90deg,#6a62b0,#a0629f 25%,#dd7d88 50%,#f3a07c 75%,#ffd9c4)}
.tb-ran::-webkit-slider-thumb{-webkit-appearance:none;width:36px;height:36px;margin-top:-10px;border-radius:50% 46% 52% 48%;background:#fff;border:7px solid var(--col,#ff9c86);box-shadow:0 3px 10px #0008}.tb-ran::-moz-range-thumb{width:24px;height:24px;border-radius:50%;background:#fff;border:7px solid var(--col,#ff9c86)}
.tb-ops{display:grid;gap:8px;grid-template-columns:repeat(var(--n,5),minmax(0,1fr));margin:8px 0 0}.tb-ops button{min-height:48px;padding:6px 3px;border-radius:14px 18px 13px 17px;border:1px solid #523a58;background:#1c1126;font-size:14px;font-weight:600;line-height:1.2}.tb-ops button[aria-pressed=true]{background:#7a3f52;border-color:var(--mint)}
.tb-pasos{display:flex;gap:6px;margin:0 50px 18px 0}.tb-pasos i{height:5px;flex:1;border-radius:4px;background:#523a58}.tb-pasos .on{background:var(--mint)}
.tb-int{display:flex;flex-direction:column;gap:8px;margin:12px 0}.tb-int button{display:flex;align-items:center;gap:12px;text-align:left;padding:12px 14px;min-height:60px;border-radius:18px 22px 16px 24px;border:1px solid #523a58;background:#1c1126;width:100%}.tb-int b{display:block;line-height:1.25}.tb-int small{color:#d3bccd;font-size:14px;line-height:1.3;display:block}
.tb-int button[aria-pressed=true]{background:#7a3f52;border-color:var(--mint)}.tb-int button[aria-pressed=true] small{color:#fbe6e4}.tb-int [disabled]{border-style:dashed;cursor:not-allowed;background:none}.tb-int em{margin-left:auto;font-style:normal;font-size:13px;font-weight:700;color:#ffc0ae}
.tb-niv{flex:none;display:flex;gap:3px;align-items:flex-end;height:24px}.tb-niv i{width:6px;border-radius:3px;background:#6d5272}.tb-niv .l{background:#ff9c86}
.tb-por{list-style:none;padding:0;margin:10px 0 0}.tb-por li{padding:10px 0;border-top:1px solid #523a58;font-size:15px;line-height:1.4}
.tb-dos{display:grid;grid-template-columns:1fr 1fr;background:#1c1126;border:1px solid #523a58;border-radius:18px 22px 16px 24px;padding:4px;margin:0 0 18px}.tb-dos button{min-height:44px;border:0;background:none;border-radius:14px 18px 13px 20px;font-weight:700;color:#d3bccd}.tb-dos [aria-pressed=true]{background:#7a3f52;color:#fff}
.tb-frase{font-size:29px;line-height:1.28;font-weight:600;letter-spacing:-.4px;margin:0;color:#e4d3de}.tb-frase b{font-weight:800;color:#fff;font-variant-numeric:tabular-nums;white-space:nowrap}.tb-frase .g{display:block;font-size:76px;line-height:1;letter-spacing:-3px;color:#ffd9c4;font-weight:700}
.tb-ley{font-size:14px;margin:10px 0 0;font-weight:600}.tb-det{background:#190f22;border-radius:16px 20px 14px 22px;padding:12px 14px;font-size:15px;margin:12px 0 0;line-height:1.4}
.tb-sem{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:10px}.tb-sem button{border:0;background:none;padding:0 0 6px;border-radius:14px;font-size:14px;font-weight:700;color:#d3bccd}.tb-sem button[aria-pressed=true]{background:#46294c;color:#fff}
.tb-sem .eb{position:relative;display:block;height:88px;border-bottom:1px solid #523a58}.tb-sem .eb i{position:absolute;left:50%;width:18px;height:18px;margin:0 0 -9px -9px;border-radius:50%}.tb-sem .eb u{position:absolute;left:0;right:0;text-decoration:none;font-size:13px;line-height:1;color:var(--ink)}.tb-sem .eb .v{bottom:8px;color:#d3bccd}
.tb-sem .mb{display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:80px;font-size:13px;color:var(--ink);gap:3px;line-height:1;margin-bottom:4px}.tb-sem .mb i{width:18px;border-radius:5px 7px 0 0;background:var(--mint);transform-origin:bottom;animation:tbsube .6s calc(.25s + var(--k)*50ms) cubic-bezier(.2,.9,.25,1) both}.ya .mb i{animation:none!important}@keyframes tbsube{from{transform:scaleY(0)}}
.tb-ano{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;margin:14px 0 12px;text-align:center;font-size:13px;font-weight:700}.tb-ano div{display:flex;flex-direction:column;gap:3px}.tb-ano button{aspect-ratio:1;width:100%;border:0;padding:0;border-radius:28% 36% 26% 38%}.tb-ano .v{background:none;border:1.5px solid #6d5272}.tb-ano .f{background:none;border:1.5px dotted #5a4260}.tb-ano [aria-pressed=true]{box-shadow:0 0 0 2px #140c1c,0 0 0 4px #fff}
.tb-esc{display:flex;align-items:center;gap:8px;font-size:14px}.tb-esc i{flex:1;height:10px;border-radius:6px;background:linear-gradient(90deg,#6a62b0,#a0629f 25%,#dd7d88 50%,#f3a07c 75%,#ffd9c4)}
.tb-rueda{width:100%;height:auto;display:block;font-weight:700}.tb-rueda g{cursor:pointer}
.tb-post{border-radius:26px 20px 30px 18px;overflow:hidden;margin:12px 0;background:#ffd9c4;color:#2a1230}.tb-post .t{padding:20px 20px 0}.tb-post h3{margin:0;font-size:30px;line-height:1.05;letter-spacing:-.6px;font-weight:800}.tb-post dl{display:flex;margin:14px 0 0;gap:4px 16px;flex-wrap:wrap}.tb-post dt{font-size:14px;font-weight:600}.tb-post dd{margin:0;font-size:30px;font-weight:800;line-height:1.1;letter-spacing:-1px}.tb-post svg{display:block;width:100%;margin-top:-14px}
.aco{position:relative;aspect-ratio:39/43;overflow:hidden;container-type:inline-size;isolation:isolate}.hoy .aco{-webkit-mask:linear-gradient(#0000,#000 14%);mask:linear-gradient(#0000,#000 14%)}@media(min-width:560px){.hoy .aco{-webkit-mask:radial-gradient(56% 62% at 50% 52%,#000 62%,#0000);mask:radial-gradient(56% 62% at 50% 52%,#000 62%,#0000)}}.aco .cie{position:absolute;inset:0;background:radial-gradient(75% 55% at 50% 50%,rgba(255,150,124,calc(.12 + var(--e)*.62)),transparent),linear-gradient(#140c1c00,#4b2550 58%,#140c1c)}
.aco .nu{position:absolute;left:0;right:0;top:3%;text-align:center;font-size:215px;font-size:58cqw;font-weight:300;line-height:.95;letter-spacing:-.06em;padding-right:.06em;font-variant-numeric:lining-nums;background:linear-gradient(#fff 35%,#d98a80);-webkit-background-clip:text;background-clip:text;color:transparent}.aco .tres{font-size:170px;font-size:47cqw;top:7%}
.aco img{position:absolute;left:-3%;width:106%;height:auto;bottom:-6%;filter:brightness(calc(.5 + var(--e)*.75)) saturate(calc(.65 + var(--e)*.5))}
.tb.hoy{margin:-18px -16px 16px;border:0;border-radius:0;background:none;padding:20px;overflow:visible}.tb.hoy .tb-cielo{background:none}.tb-lema{font-size:21px;line-height:1.28;font-weight:400;margin:0;letter-spacing:-.2px}#ck-arte .aco{aspect-ratio:1/.9}#ck-arte .nu{font-size:170px;font-size:47cqw;top:4%}#ck-arte .tres{font-size:150px;font-size:42cqw}#ck-arte img{bottom:auto;top:27%}
.vari{display:block;width:100%;margin:18px 0 8px}
.tb-fiesta .aco img{animation:acoluz 1.6s .2s ease-out both}@keyframes acoluz{0%{filter:brightness(.25) saturate(.6)}55%{filter:brightness(1.75) saturate(1.15)}}
</style>`);
