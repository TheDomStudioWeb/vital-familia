/* =========================================================
   VITAL · Proteína del día, progreso de fuerza y edad del estado físico
   - Proteína: suma la de las comidas anotadas en Comer. Solo adultos. Meta por peso y objetivo, o la propia (p.metaProt).
   - Fuerza en 8 semanas: lee las rutinas ya guardadas en cada día y el historial de «Tu rutina de gimnasio».
   - Edad del estado físico: capacidad aeróbica estimada sin prueba de esfuerzo (Jurca y otros, 2005, modelo NASA)
     comparada con la mediana por edad y sexo del registro FRIEND (Kaminsky y otros, 2015).
   Se guarda solo en el perfil privado: p.metaProt, p.actFis y model.edf (un valor por mes). La familia no ve nada de esto.
   Los textos van en los tres idiomas con X3(rioplatense, tú, inglés) y data-notr.
   ========================================================= */
"use strict";

/* ---------- Proteína del día ---------- */
const estaEmb=p=>(p.cond||[]).includes("embarazo")||(p.limits||[]).includes("embarazo");
// Gramos por kilo: 1 en general, 1,2 desde los 65, 1,4 al bajar de peso o entrenar resistencia, 1,6 para ganar fuerza
function protAuto(p){const w=+p.weight,h=+p.height/100;if(!w||!p.birthYear||estaEmb(p))return null;
  const por=Math.max(age(p)>=65?1.2:1,({fuerza:1.6,peso:1.4,resistencia:1.4})[p.goal]||0,p.dieta==="prote"?1.6:0);
  // Con sobrepeso se cuenta solo un cuarto de los kilos por encima de un IMC de 25
  const w25=h?25*h*h:w,ref=w>w25?w25+(w-w25)*.25:w;return {g:Math.round(ref*por/5)*5,por,ref,aj:ref<w-.5}}
function protMeta(p){return p.metaProt?{g:p.metaProt,propia:true}:protAuto(p)}
function protDia(p,k){const f=(L(p.id).days[k]||{}).food||[],c={};let t=0;f.forEach(x=>{const g=+x.p||0;t+=g;c[x.meal]=(c[x.meal]||0)+g});return {n:f.length,t:Math.round(t),c}}
const PROT_IDEA=[["pechuga",150],["merluza",150],["carne",150],["atun",120],["huevo",100],["tofu",150],["lentejas",200],["porotos",180],["garbanzos",165],["yogur",190],["yogurveg",125],["leche",200]];
// Hasta 3 alimentos que se acerquen a lo que falta, respetando dieta, alergias y embarazo
function protIdeas(p,falta){return PROT_IDEA.map(([id,g])=>{const a=ALI[id];return a&&{id,g,n:a.n,p:Math.round(a.p*g/100)}}).filter(x=>{if(!x)return false;const i={[x.id]:x.g},d=dietaDe(i);
    if(p.dieta==="vegano"&&d!=="vegano"||p.dieta==="veggie"&&d==="omni"||p.dieta==="pesce"&&["pechuga","carne"].includes(x.id))return false;return !motivosComida(i,p).length})
  .sort((a,b)=>Math.abs(a.p-falta)-Math.abs(b.p-falta)).slice(0,3)}
const PROT_COL={desayuno:"#ffd9c4",almuerzo:"#ff9c86",merienda:"#dd7d88",cena:"#b06ba8",colacion:"#8f86d8"};
window.proteinaCard=function(p){if(esMenor(p))return "";const k=window.diaSelC?diaSelC():TODAY(),hoy=k===TODAY(),d=protDia(p,k),m=protMeta(p);
  const falta=m?m.g-d.t:0,tope=Math.max(m?m.g:0,d.t,1),ks=Object.keys(COMIDAS).filter(c=>d.c[c]>0);
  const v=[];for(let i=0;i<7;i++){const x=protDia(p,addDays(k,-i));if(x.n)v.push(x.t)}
  const ideas=hoy&&m&&d.n&&falta>=8?protIdeas(p,falta):[];
  const msg=!d.n?X3("Anotá una comida y Vital suma la proteína sola.","Anota una comida y Vital suma la proteína sola.","Log a meal and Vital adds up the protein for you.")
    :!m?estaEmb(p)?X3("En el embarazo y la lactancia la meta la define tu médico o nutricionista. Si te la dio, cargala acá.","En el embarazo y la lactancia la meta la define tu médico o nutricionista. Si te la dio, cárgala aquí.","During pregnancy and breastfeeding, your doctor or dietitian sets the goal. If you have one, enter it here."):X3("Completá tu peso y tu año de nacimiento en el perfil para tener una meta.","Completa tu peso y tu año de nacimiento en el perfil para tener una meta.","Add your weight and year of birth to your profile to get a goal.")
    :falta<=0?X3("Llegaste a tu meta del día.","Llegaste a tu meta del día.","You reached your goal for the day.")
    :hoy?X3(`Te faltan ${falta} g para tu meta.`,`Te faltan ${falta} g para tu meta.`,`${falta} g to go.`):X3(`Ese día faltaron ${falta} g.`,`Ese día faltaron ${falta} g.`,`${falta} g short that day.`);
  return `<section class="tb b" id="prot" data-notr><div class="row between" style="align-items:flex-start"><h2>${X3("Proteína del día","Proteína del día","Today’s protein")}</h2><button class="mt-lk" data-act="pr-meta">${m?X3("Mi meta","Mi meta","My goal"):X3("Poner meta","Poner meta","Set a goal")}</button></div>
  <p class="mt-gr"><b>${d.t}</b> ${m?X3(`de ${m.g} g`,`de ${m.g} g`,`of ${m.g} g`):"g"}</p>
  <div class="mt-pb" role="img" aria-label="${X3("Proteína","Proteína","Protein")}: ${d.t} g${m?` / ${m.g} g`:""}">${ks.map(c=>`<i style="width:${d.c[c]/tope*100}%;background:${PROT_COL[c]}"></i>`).join("")}${m&&d.t>m.g?`<u style="left:${m.g/tope*100}%"></u>`:""}</div>
  ${ks.length?`<ul class="mt-le">${ks.map(c=>`<li><i style="background:${PROT_COL[c]}"></i>${tbT(COMIDAS[c])} <b>${Math.round(d.c[c])} g</b></li>`).join("")}</ul>`:""}
  <p class="mt-ms">${msg}</p>
  ${ideas.length?`<p class="sm mute" style="margin:0">${X3("Por ejemplo","Por ejemplo","For example")}: ${ideas.map(x=>`${esc(tbT(x.n))}, ${x.g} g (${x.p} g ${X3("de proteína","de proteína","of protein")})`).join("; ")}.</p>`:""}
  ${v.length>=3?`<p class="sm mute" style="margin:8px 0 0">${X3("Promedio de los días anotados en la última semana","Promedio de los días anotados en la última semana","Average of the days logged over the last week")}: <b style="color:var(--ink)">${Math.round(avg(v))} g</b>.</p>`:""}</section>`};
// Una línea para la tarjeta Comer de la pantalla Hoy
window.protLinea=function(p){if(esMenor(p))return "";const d=protDia(p,TODAY()),m=protMeta(p);return d.n?` · <span data-notr>${d.t}${m?X3(" de "," de "," of ")+m.g:""} g ${X3("de proteína","de proteína","of protein")}</span>`:""};
function abrirMetaProt(){const p=P(),a=protAuto(p),n=x=>tb1(x);
  sheet(`<div data-notr><h2>${X3("Tu meta de proteína","Tu meta de proteína","Your protein goal")}</h2>
  ${a?`<p>${X3("Vital te propone","Vital te propone","Vital suggests")} <b>${a.g} g</b> ${X3("por día","por día","a day")}: ${n(a.por)} g ${X3("por kilo, según tu objetivo y tu edad.","por kilo, según tu objetivo y tu edad.","per kilo, based on your goal and age.")}${a.aj?" "+X3(`La cuenta usa ${n(a.ref)} kg de referencia, no tu peso total, para no inflarla.`,`La cuenta usa ${n(a.ref)} kg de referencia, no tu peso total, para no inflarla.`,`It uses a reference weight of ${n(a.ref)} kg rather than your total weight, so it isn’t inflated.`):""}</p>`:""}
  <label class="f" for="pr-g">${X3("Mi propia meta (gramos por día)","Mi propia meta (gramos por día)","My own goal (grams a day)")}</label><input class="in" id="pr-g" inputmode="numeric" value="${p.metaProt||""}" placeholder="${a?a.g:"80"}">
  <p class="note" style="margin-top:12px">${X3("Si tenés una enfermedad de los riñones o del hígado, o diabetes con daño renal, no uses esta meta: la cantidad la define tu médico.","Si tienes una enfermedad de los riñones o del hígado, o diabetes con daño renal, no uses esta meta: la cantidad la define tu médico.","If you have kidney or liver disease, or diabetes with kidney damage, don’t use this goal: your doctor sets the amount.")}</p>
  <div class="row" style="margin-top:12px">${p.metaProt?`<button class="btn ghost" data-act="pr-auto">${a?X3("Usar la de Vital","Usar la de Vital","Use Vital’s"):X3("Quitar la meta","Quitar la meta","Remove goal")}</button>`:""}<button class="btn" style="flex:1" data-act="pr-guardar">${X3("Guardar","Guardar","Save")}</button></div>
  <p class="xs mute" style="margin-top:12px">${X3("Orientativo. Basado en las recomendaciones de PROT-AGE (mayores) y de la Sociedad Internacional de Nutrición Deportiva (quienes entrenan).","Orientativo. Basado en las recomendaciones de PROT-AGE (mayores) y de la Sociedad Internacional de Nutrición Deportiva (quienes entrenan).","For guidance only. Based on PROT-AGE (older adults) and International Society of Sports Nutrition (people who train) recommendations.")}</p></div>`)}

/* ---------- Progreso de fuerza en 8 semanas ---------- */
const FZ={sel:"g",w:null};
const fzE1=(kg,r)=>(kg||1)*(1+Math.min(r,30)/30);   // Epley: junta peso y repeticiones en un solo número
// Un ejercicio por clave, con su mejor marca de cada semana
function fzDatos(p){const w0=addDays(startOfWeek(TODAY()),-49),ws=Array.from({length:8},(_,i)=>addDays(w0,7*i)),o={};
  const pon=(id,n,k,u,v,t)=>{const i=ws.indexOf(startOfWeek(k));if(i<0||!(v>0))return;const e=o[id]||(o[id]={id,n,u,w:Array(8).fill(null)});if(!e.w[i]||v>e.w[i].v)e.w[i]={v,t}};
  Object.entries(L(p.id).days).forEach(([k,d])=>{if(k<w0)return;(d.workouts||[]).forEach(w=>(w.ex||[]).forEach(x=>{const e=EXM[x.id];if(!e||e.c!=="fuerza")return;
    if(e.u==="seg")return pon(x.id,tbT(e.n),k,"s",x.secs,`${x.secs} s`);
    const [kg,r]=x.mx||[x.kg||0,x.reps];if(!r||(e.e==="mancuernas"&&!kg))return;pon(x.id,tbT(e.n),k,"r",fzE1(kg,r),kg?`${tb1(kg)} kg × ${r}`:`${r} reps`)}))});
  const gy=((p.gym||{}).dias||[]).flatMap(d=>d.ex||[]),clave=e=>"gym:"+e.n.trim().toLowerCase();
  const conKg=new Set(gy.filter(e=>(e.hist||[]).some(h=>h.s.some(s=>s.kg>0))).map(clave));
  gy.forEach(e=>{const seg=/segundos|\bseg\b/i.test(e.n)||e.reps>30,c=clave(e);(e.hist||[]).forEach(h=>{if(h.k<w0)return;h.s.forEach(s=>{if(!s.r||(conKg.has(c)&&!s.kg))return;
    seg?pon(c,e.n,h.k,"s",s.r,`${s.r} s`):pon(c,e.n,h.k,"r",fzE1(s.kg,s.r),s.kg?`${tb1(s.kg)} kg × ${s.r}`:`${s.r} reps`)})})});
  // General: cuánto cambió en promedio cada ejercicio respecto de su marca anterior. Un ejercicio nuevo no mueve la línea.
  const ult={},g=Array(8).fill(null);let idx=100,comp=0;
  for(let i=0;i<8;i++){const ra=[];let hay=false;Object.values(o).forEach(e=>{if(e.u!=="r"||!e.w[i])return;hay=true;if(ult[e.id])ra.push(Math.log(e.w[i].v/ult[e.id]));ult[e.id]=e.w[i].v});
    if(ra.length){idx*=Math.exp(avg(ra));comp++}if(hay)g[i]=idx-100}
  const l=Object.values(o).map(e=>{const c=e.w.map((x,i)=>x?i:-1).filter(i=>i>=0);return {...e,c,a:e.w[c[0]],b:e.w[c[c.length-1]]}}).sort((a,b)=>b.c.length-a.c.length||b.b.v/b.a.v-a.b.v/a.a.v);
  return {ws,g:comp?g:null,l}}
// La cresta: un punto por semana con datos; las semanas vacías quedan marcadas abajo
function cresta(ws,v,pct,sel,et,des){const c=v.map((x,i)=>x==null?-1:i).filter(i=>i>=0),n=c.map(i=>v[i]);let a=Math.min(...n),b=Math.max(...n);const m=Math.max((b-a)*.18,pct?3:b*.06);a-=m;b+=m;
  const X=i=>26+i*39.7,Y=x=>126-(x-a)/(b-a)*92,ln=c.map((i,j)=>(j?"L":"M")+X(i).toFixed(1)+" "+Y(v[i]).toFixed(1)).join(""),f=c[0],u=c[c.length-1],q=sel!=null&&v[sel]!=null?sel:u;
  const rot=i=>`<text x="${clamp(X(i),30,300)}" y="${Y(v[i])-13}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${et[i]}</text>`;
  return `<svg class="mt-cr" viewBox="0 0 330 166" role="group" aria-label="${des}"><defs><linearGradient id="mtg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9c86" stop-opacity=".55"/><stop offset="1" stop-color="#ff9c86" stop-opacity="0"/></linearGradient></defs>
  ${pct?`<path d="M14 ${Y(0)}H316" stroke="#fff" stroke-opacity=".3" stroke-dasharray="2 5"/>`:""}<path d="${ln}L${X(u)} 140L${X(f)} 140Z" fill="url(#mtg)"/><path d="${ln}" fill="none" stroke="#ffb7a3" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  ${ws.map((w,i)=>`<g ${v[i]==null?"":`role="button" tabindex="0" data-act="fz-w" data-v="${i}" aria-pressed="${i===q}" aria-label="${X3("Semana del ","Semana del ","Week of ")+tbDia(w)}: ${et[i]}"`}><rect x="${X(i)-19.8}" y="0" width="39.7" height="166" fill="transparent"/>${v[i]==null?`<circle cx="${X(i)}" cy="140" r="2.5" fill="#8a6a8c"/>`:`<circle cx="${X(i)}" cy="${Y(v[i])}" r="${i===q?6.5:4}" fill="${i===q?"#fff":"#ffb7a3"}" ${i===q?'stroke="#ff9c86" stroke-width="3"':""}/>`}<text x="${X(i)}" y="160" text-anchor="middle" font-size="12" font-weight="${i===q?800:600}" fill="${i===q?"#fff":"#d3bccd"}">${+w.slice(8)}/${+w.slice(5,7)}</text></g>`).join("")}${f!==q?rot(f):""}${rot(q)}</svg>`}
const fzPct=x=>{const n=Math.round(x);return (n>0?"+":n<0?"−":"")+Math.abs(n)+" %"};
TBC.fuerza=function(p){const d=fzDatos(p),con=d.l.filter(e=>e.c.length>1),t=`<h2>${X3("Tu fuerza en 8 semanas","Tu fuerza en 8 semanas","Your strength over 8 weeks")}</h2>`;
  if(!con.length)return `<section class="tb a" id="tb-fuerza">${t}<p class="mt-ms">${d.l.length?X3("Ya tenés la primera marca. Repetí esos ejercicios otra semana y acá aparece la línea.","Ya tienes la primera marca. Repite esos ejercicios otra semana y aquí aparece la línea.","You have your first mark. Repeat those exercises another week and the line shows up here."):X3("Se arma solo con tus rutinas de fuerza de Vital y con los kilos que anotás en «Tu rutina de gimnasio». Hacen falta dos semanas.","Se arma solo con tus rutinas de fuerza de Vital y con los kilos que anotas en «Tu rutina de gimnasio». Hacen falta dos semanas.","It builds itself from your Vital strength workouts and the weights you log in “Your gym routine”. It takes two weeks.")}</p></section>`;
  const ops=con.slice(0,6);let e=ops.find(x=>x.id===FZ.sel);if(!e&&!d.g)e=ops[0];
  const chip=(k,n,on)=>`<button class="chip" data-act="fz-sel" data-v="${esc(k)}" aria-pressed="${on}">${esc(n)}</button>`;
  const v=e?e.w.map(x=>x&&x.v):d.g,et=e?e.w.map(x=>x&&x.t):d.g.map(x=>x==null?"":fzPct(x)),c=v.map((x,i)=>x==null?-1:i).filter(i=>i>=0),u=c[c.length-1],q=FZ.w!=null&&v[FZ.w]!=null?FZ.w:u;
  const fin=Math.round(e?(e.b.v/e.a.v-1)*100:d.g[u]);
  const fr=e?`${esc(e.a.t)} <span class="mute">→</span> ${esc(e.b.t)}`:fzPct(d.g[u]);
  const ms=fin>=2?X3("Estás más fuerte que al empezar.","Estás más fuerte que al empezar.","You’re stronger than when you started."):fin<=-2?X3("Por debajo del comienzo. Puede ser cansancio, una pausa o que bajaste la carga a propósito.","Por debajo del comienzo. Puede ser cansancio, una pausa o que bajaste la carga a propósito.","Below where you started. It may be tiredness, a break, or a lighter load on purpose."):X3("Te mantenés parejo.","Te mantienes estable.","Holding steady.");
  const det=e?`<b>${X3("Semana del ","Semana del ","Week of ")+tbDia(d.ws[q])}.</b> ${X3("Tu mejor marca","Tu mejor marca","Your best")}: ${esc(et[q])}.`:`<b>${X3("Semana del ","Semana del ","Week of ")+tbDia(d.ws[q])}.</b> ${d.l.filter(x=>x.w[q]&&x.u==="r").slice(0,4).map(x=>`${esc(x.n)}: ${esc(x.w[q].t)}`).join("; ")}.`;
  return `<section class="tb a" id="tb-fuerza">${t}<div class="mt-ch">${d.g?chip("g",X3("General","General","Overall"),!e):""}${ops.map(x=>chip(x.id,x.n,x===e)).join("")}</div>
  <p class="mt-gr${e?" ch":""}"><b>${fr}</b></p><p class="mt-ms" style="margin-top:0">${ms}</p>${cresta(d.ws,v,!e,q,et,X3("Progreso de fuerza por semana","Progreso de fuerza por semana","Strength progress by week"))}<p class="tb-det">${det}</p>
  <details><summary class="sm">${X3("Cómo se calcula","Cómo se calcula","How it’s worked out")} ▾</summary><p class="sm mute" style="margin:8px 0 0">${X3("Toma tu mejor marca de cada semana y junta peso y repeticiones en un solo número (fórmula de Epley). «General» promedia cuánto cambió cada ejercicio respecto de su marca anterior; los que se miden en segundos se ven aparte. Es una estimación, no una prueba de fuerza máxima.","Toma tu mejor marca de cada semana y junta peso y repeticiones en un solo número (fórmula de Epley). «General» promedia cuánto cambió cada ejercicio respecto de su marca anterior; los que se miden en segundos se ven aparte. Es una estimación, no una prueba de fuerza máxima.","It takes your best mark each week and combines weight and reps into one number (Epley formula). “Overall” averages how much each exercise changed from its previous mark; timed exercises are shown separately. It’s an estimate, not a max-strength test.")}</p></details></section>`};

/* ---------- Edad del estado físico ---------- */
// Jurca y otros (Am J Prev Med 2005;29:185-193), modelo NASA. Resultado en MET; error estándar 1,45 MET. Probado entre 20 y 70 años.
const ED_ACT=[0,.32,1.06,1.76,3.03],ED_SEE=1.45*3.5;
const edVO2=(p,imc,fc,n)=>3.5*(18.07+(p.sex==="m"?2.77:0)-.10*age(p)-.17*Math.max(imc,18.5)-.03*fc+ED_ACT[n]);
// Mediana de FRIEND (Mayo Clin Proc 2015;90:1515-1523), en ml/kg/min, para los 25, 35, 45, 55, 65 y 75 años
const ED_REF={m:[48,42.4,37.8,32.6,28.2,24.4],f:[37.6,30.2,26.7,23.4,20,18.3]};
function edDe(sex,v){const r=ED_REF[sex];let i=0;while(i<4&&v<r[i+1])i++;return clamp(25+10*(i+(r[i]-v)/(r[i]-r[i+1])),20,80)}
const ED_TX=()=>[X3("Casi nada: solo lo de todos los días","Casi nada: solo lo de todos los días","Hardly any: just daily life"),X3("Algo suave, de vez en cuando","Algo suave, de vez en cuando","Something light, now and then"),X3("Entre 20 minutos y 1 hora por semana","Entre 20 minutos y 1 hora por semana","20 minutes to 1 hour a week"),X3("Entre 1 y 3 horas por semana","Entre 1 y 3 horas por semana","1 to 3 hours a week"),X3("Más de 3 horas por semana","Más de 3 horas por semana","More than 3 hours a week")];
// Actividad: lo que respondió la persona vale 28 días; después, lo registrado en las últimas 4 semanas si hay un mes de uso
function edActividad(p){const r=p.actFis,d=L(p.id).days,lim=addDays(TODAY(),-28);if(r&&r.k>lim)return {n:r.n,min:null};
  const hay=k=>{const x=d[k];return x&&((x.workouts||[]).length||(x.ext||[]).length||x.activeMin)};
  if(!Object.keys(d).some(k=>k<=lim&&hay(k)))return null;
  let m=0,algo=false;for(let i=0;i<28;i++){const k=addDays(TODAY(),-i),x=d[k];if(!hay(k))continue;algo=true;m+=extMin(x)+(x.workouts||[]).reduce((a,w)=>a+((w.rpe||6)>=5?w.min:0),0)}
  m=Math.round(m/4);return {n:m>180?4:m>=60?3:m>=20?2:algo?1:0,min:m}}
function edPulso(p){const l=L(p.id).metrics.filter(m=>m.t==="fc"&&m.k>addDays(TODAY(),-60)&&m.v>=35&&m.v<=120).slice(-7).map(m=>m.v).sort((a,b)=>a-b);return l.length?l[Math.floor(l.length/2)]:null}
// null = no se muestra (menores, embarazo); {no} = no corresponde, con el motivo; {falta} = qué dato cargar
function edFisica(p){if(!p.birthYear)return {falta:["perfil"]};const a=age(p);if(a<18||estaEmb(p))return null;
  if(Object.values(p.parq||{}).some(Boolean)||p.parqFlag&&!(p.cond||[]).includes("hta")||(p.limits||[]).includes("cardio"))return {no:X3("Por lo que marcaste en tu cuestionario de salud, este número no sería confiable. Tu médico puede medir tu capacidad con una prueba de esfuerzo.","Por lo que marcaste en tu cuestionario de salud, este número no sería fiable. Tu médico puede medir tu capacidad con una prueba de esfuerzo.","Given your health questionnaire, this number wouldn’t be reliable. Your doctor can measure your capacity with a stress test.")};
  if(a<20||a>70)return {no:X3("La fórmula se probó en personas de 20 a 70 años. Fuera de ese rango no mostramos un número.","La fórmula se probó en personas de 20 a 70 años. Fuera de ese rango no mostramos un número.","The formula was tested in people aged 20 to 70. Outside that range we don’t show a number.")};
  const falta=[];if(!(+p.weight&&+p.height)||!ED_REF[p.sex])falta.push("perfil");const fc=edPulso(p),ac=edActividad(p);if(fc==null)falta.push("fc");if(!ac)falta.push("act");if(falta.length)return {falta,fc,ac};
  const imc=bmi(p,+p.weight),v=edVO2(p,imc,fc,ac.n),f=x=>Math.round(edDe(p.sex,x)),ed=f(v),r={a,ed:clamp(ed,a-15,a+15),v,fc,ac,imc,de:f(v+ED_SEE),ha:f(v-ED_SEE)};r.corte=r.ed!==ed;
  if(ac.n<4)r.mas=ed-f(edVO2(p,imc,fc,ac.n+1));return r}
// Un valor por mes, para comparar con el anterior
function edMes(p,ed){const M=ensureModel(p),h=M.edf=M.edf||{},mes=TODAY().slice(0,7),a=Object.keys(h).filter(k=>k<mes).sort().pop();if(h[mes]!==ed){h[mes]=ed;setTimeout(save,0)}return a?{k:a,v:h[a]}:null}
TBC.edad=function(p){const r=edFisica(p);if(!r)return "";const t=`<h2>${X3("Edad de tu estado físico","Edad de tu estado físico","Your fitness age")}</h2>`,ab=`<section class="tb b" id="tb-edad">${t}`;
  if(r.no)return `${ab}<p class="mt-ms">${r.no}</p></section>`;
  if(r.falta){const B={perfil:["editprofile",X3("Completar año, sexo, peso y altura","Completar año, sexo, peso y altura","Add year, sex, weight and height")],fc:["ed-fc",X3("Cargar mi pulso en reposo","Cargar mi pulso en reposo","Add my resting heart rate")],act:["ed-act",X3("Decir cuánto me muevo","Decir cuánto me muevo","Say how active I am")]};
    return `${ab}<p class="mt-ms">${X3("Compara tu estado físico estimado con el de personas de cada edad. Falta esto:","Compara tu estado físico estimado con el de personas de cada edad. Falta esto:","Compares your estimated fitness with people of each age. Still needed:")}</p>${r.falta.map(k=>`<button class="btn ghost block" style="margin-top:8px" data-act="${B[k][0]}">${B[k][1]}</button>`).join("")}${r.falta.includes("perfil")?`<p class="sm mute" style="margin:10px 0 0">${X3("La fórmula solo existe para sexo femenino o masculino.","La fórmula solo existe para sexo femenino o masculino.","The formula only exists for female or male sex.")}</p>`:""}</section>`}
  const ant=edMes(p,r.ed),dif=r.a-r.ed,x=e=>(e-20)/60*100,nom=ant&&tbF(ant.k+"-15").toLocaleDateString(TBL,{month:"long"});
  const ms=Math.abs(dif)<=2?X3("En línea con tu edad.","En línea con tu edad.","In line with your age."):dif>0?X3(`Unos ${dif} años menos que los ${r.a} que tenés.`,`Unos ${dif} años menos que los ${r.a} que tienes.`,`About ${dif} years younger than your ${r.a}.`):X3(`Unos ${-dif} años más que los ${r.a} que tenés. Moverte más es lo que mejor la baja.`,`Unos ${-dif} años más que los ${r.a} que tienes. Moverte más es lo que mejor la baja.`,`About ${-dif} years older than your ${r.a}. Moving more is the best way to bring it down.`);
  const fila=(n,v,b)=>`<div class="mt-fi"><span>${n}</span><b>${v}</b>${b||"<span></span>"}</div>`,ed=(a,l)=>`<button class="mt-lk" data-act="${a}" aria-label="${l}">${X3("Cambiar","Cambiar","Change")}</button>`;
  return `${ab}<p class="mt-gr ed"><b>${r.corte?(dif>0?"≤ ":"≥ "):""}${r.ed}</b> ${X3("años","años","years")}</p><p class="mt-ms" style="margin-top:0">${ms}</p>
  <div class="mt-ed" role="img" aria-label="${X3(`Lo más probable: entre ${r.de} y ${r.ha} años. Tu edad: ${r.a}.`,`Lo más probable: entre ${r.de} y ${r.ha} años. Tu edad: ${r.a}.`,`Most likely between ${r.de} and ${r.ha}. Your age: ${r.a}.`)}"><i class="ba" style="left:${x(r.de)}%;width:${Math.max(2,x(r.ha)-x(r.de))}%"></i><i class="pu" style="left:${x(r.ed)}%"></i><i class="yo" style="left:${x(r.a)}%"></i><span class="yt" style="left:${clamp(x(r.a),9,91)}%">${X3("tu edad","tu edad","your age")}</span><span style="left:0">20</span><span style="right:0">80</span></div>
  <p class="sm mute" style="margin:0">${X3(`Es una estimación: lo más probable es que esté entre ${r.de} y ${r.ha}. Sirve más para ver si mejorás que como número exacto.`,`Es una estimación: lo más probable es que esté entre ${r.de} y ${r.ha}. Sirve más para ver si mejoras que como número exacto.`,`It’s an estimate: most likely between ${r.de} and ${r.ha}. It’s better for tracking progress than as an exact number.`)}</p>
  ${ant?`<p class="tb-det">${X3(`En ${nom} te dio ${ant.v}.`,`En ${nom} te dio ${ant.v}.`,`In ${cap(nom)} it was ${ant.v}.`)}</p>`:""}
  ${r.mas>0&&!r.corte?`<p class="tb-det">${X3(`Si pasás a «${ED_TX()[r.ac.n+1].toLowerCase()}», la estimación baja unos ${r.mas} años.`,`Si pasas a «${ED_TX()[r.ac.n+1].toLowerCase()}», la estimación baja unos ${r.mas} años.`,`Moving up to “${ED_TX()[r.ac.n+1].toLowerCase()}” would lower the estimate by about ${r.mas} years.`)}</p>`:""}
  <details><summary class="sm">${X3("De dónde sale","De dónde sale","Where it comes from")} ▾</summary><div style="margin-top:8px">${fila(X3("Actividad","Actividad","Activity"),r.ac.min!=null?`${r.ac.min} min ${X3("por semana","por semana","a week")}`:ED_TX()[r.ac.n],ed("ed-act",X3("Cambiar la actividad","Cambiar la actividad","Change activity")))}${fila(X3("Pulso en reposo","Pulso en reposo","Resting heart rate"),r.fc+" "+X3("lpm","lpm","bpm"),ed("ed-fc",X3("Cargar el pulso","Cargar el pulso","Add heart rate")))}${fila(X3("Peso y altura","Peso y altura","Weight and height"),`${tb1(+p.weight)} kg, ${p.height} cm`,ed("editprofile",X3("Cambiar peso y altura","Cambiar peso y altura","Change weight and height")))}${fila(X3("Capacidad aeróbica","Capacidad aeróbica","Aerobic capacity"),tb1(r.v)+" ml/kg/min")}</div>
  <p class="sm mute" style="margin:10px 0 0">${X3("Fórmula publicada por Jurca y otros (2005), sin prueba de esfuerzo. Se compara con valores de referencia de Estados Unidos (registro FRIEND, 2015). No es un diagnóstico.","Fórmula publicada por Jurca y otros (2005), sin prueba de esfuerzo. Se compara con valores de referencia de Estados Unidos (registro FRIEND, 2015). No es un diagnóstico.","Formula published by Jurca et al. (2005), with no exercise test. Compared with US reference values (FRIEND registry, 2015). Not a diagnosis.")}${(p.cond||[]).includes("hta")?" "+X3("Algunos remedios para la presión bajan el pulso y pueden mostrarte mejor de lo que estás.","Algunos medicamentos para la presión bajan el pulso y pueden mostrarte mejor de lo que estás.","Some blood pressure medicines lower your heart rate and can make this look better than it is."):""}</p></details></section>`};
function abrirActFis(){const p=P(),a=edActividad(p);sheet(`<div data-notr><h2>${X3("¿Cuánto te movés por semana?","¿Cuánto te mueves por semana?","How active are you each week?")}</h2><p class="mute">${X3("Contá lo que te agita un poco: caminar rápido, trotar, bici, fútbol, gimnasio.","Cuenta lo que te agita un poco: caminar rápido, trotar, bici, fútbol, gimnasio.","Count what gets you a little out of breath: brisk walking, jogging, cycling, football, the gym.")}</p>
  <div class="tb-int">${ED_TX().map((t,i)=>`<button data-act="ed-actv" data-v="${i}" aria-pressed="${!!a&&a.n===i}"><b>${t}</b></button>`).join("")}</div><p class="sm mute">${X3("Vale por 4 semanas. Después, Vital usa lo que registraste.","Vale por 4 semanas. Después, Vital usa lo que registraste.","Good for 4 weeks. After that, Vital uses what you’ve logged.")}</p></div>`)}
function abrirPulso(){sheet(`<div data-notr><h2>${X3("Pulso en reposo","Pulso en reposo","Resting heart rate")}</h2><p>${X3("Sentate tranquilo 5 minutos. Apoyá dos dedos en la muñeca, debajo del pulgar, y contá los latidos durante 60 segundos. Mejor a la mañana, antes del café o el mate.","Siéntate tranquilo 5 minutos. Apoya dos dedos en la muñeca, debajo del pulgar, y cuenta los latidos durante 60 segundos. Mejor por la mañana, antes del café.","Sit quietly for 5 minutes. Place two fingers on your wrist, below the thumb, and count the beats for 60 seconds. Best in the morning, before coffee.")}</p>
  <label class="f" for="ed-p">${X3("Latidos por minuto","Latidos por minuto","Beats per minute")}</label><input class="in" id="ed-p" inputmode="numeric" placeholder="68"><button class="btn block" style="margin-top:12px" data-act="ed-fcg">${X3("Guardar","Guardar","Save")}</button></div>`)}

/* ---------- Eventos ---------- */
const _tbAct=window.tbAct;
window.tbAct=function(a,v){const p=P();
  switch(a){
  case "pr-meta":abrirMetaProt();return true;
  case "pr-auto":delete p.metaProt;save();closeSheet();render();return true;
  case "pr-guardar":{const t=$("#pr-g").value.trim(),n=Math.round(parseFloat(t.replace(",",".")));if(!t&&protAuto(p)){delete p.metaProt}else if(!(n>=20&&n<=300)){toast(X3("Poné un número entre 20 y 300","Pon un número entre 20 y 300","Enter a number between 20 and 300"));return true}else p.metaProt=n;save();closeSheet();render();return true}
  case "fz-sel":FZ.sel=v;FZ.w=null;refTB("fuerza");return true;
  case "fz-w":FZ.w=+v;refTB("fuerza");return true;
  case "ed-act":abrirActFis();return true;
  case "ed-actv":p.actFis={n:+v,k:TODAY()};save();closeSheet();refTB("edad");return true;
  case "ed-fc":abrirPulso();return true;
  case "ed-fcg":{const n=Math.round(parseFloat($("#ed-p").value));if(!(n>=35&&n<=120)){toast(X3("Revisá el número: tiene que estar entre 35 y 120","Revisa el número: tiene que estar entre 35 y 120","Check the number: it should be between 35 and 120"));return true}
    const m=L(p.id).metrics;m.push({id:uid(),t:"fc",v:n,k:TODAY(),ts:Date.now()});m.sort((a,b)=>a.k<b.k?-1:a.k>b.k?1:a.ts-b.ts);save();closeSheet();refTB("edad");return true}}
  return _tbAct(a,v)};
document.addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.matches&&e.target.matches('g[data-act="fz-w"]')){e.preventDefault();tbAct("fz-w",e.target.dataset.v)}});

document.head.insertAdjacentHTML("beforeend",`<style>
.mt-gr{font-size:22px;color:#d3bccd;margin:6px 0 10px;line-height:1.1}.mt-gr b{font-size:60px;font-weight:300;letter-spacing:-3px;color:#fff;font-variant-numeric:lining-nums;margin-right:4px}.mt-gr.ch b{font-size:28px;font-weight:600;letter-spacing:-.5px;line-height:1.25}.mt-gr.ed b{font-size:84px;letter-spacing:-4px;background:linear-gradient(#fff 35%,#d98a80);-webkit-background-clip:text;background-clip:text;color:transparent;padding-right:4px}
.mt-ms{font-size:17px;line-height:1.35;margin:10px 0}.mt-lk{border:0;background:none;color:#ffc0ae;font-weight:700;font-size:14px;min-height:44px;padding:0 4px;margin:-12px 0 0}
.mt-pb{position:relative;display:flex;gap:2px;height:20px;border-radius:10px 13px 9px 12px;background:#1c1126;overflow:hidden}.mt-pb i{min-width:3px}.mt-pb u{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;background:#140c1c}
.mt-le{list-style:none;display:flex;flex-wrap:wrap;gap:6px 16px;padding:0;margin:10px 0 0;font-size:14px;color:#d3bccd}.mt-le i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}.mt-le b{color:var(--ink)}
.mt-ch{display:flex;gap:8px;overflow-x:auto;margin:10px -20px 14px;padding:2px 20px;scrollbar-width:none}.mt-ch::-webkit-scrollbar{display:none}.mt-ch .chip{flex:none;min-height:44px;background:#1c1126;border-color:#523a58;font-size:14px}.mt-ch .chip[aria-pressed=true]{background:#7a3f52;border-color:var(--mint)}
.mt-cr{display:block;width:100%;height:auto;margin:4px 0 0}.mt-cr g[data-act]{cursor:pointer}.mt-cr g:focus{outline:none}.mt-cr g:focus-visible circle{stroke:var(--lav);stroke-width:5px}
.tb details{margin-top:12px}.tb details summary{min-height:32px;cursor:pointer}
.mt-ed{position:relative;height:70px;margin:12px 0 4px}.mt-ed:before{content:"";position:absolute;left:0;right:0;top:30px;height:2px;background:#6d5272}.mt-ed i{position:absolute}.mt-ed .ba{top:22px;height:18px;border-radius:9px 12px 8px 11px;background:linear-gradient(90deg,#a0629f,#dd7d88,#a0629f);opacity:.75}.mt-ed .pu{top:20px;width:22px;height:22px;margin-left:-11px;border-radius:50%;background:#fff;border:5px solid #ff9c86;box-sizing:border-box}.mt-ed .yo{top:16px;height:30px;width:2px;margin-left:-1px;background:#fff}.mt-ed span{position:absolute;top:50px;font-size:13px;color:#d3bccd}.mt-ed .yt{top:-4px;transform:translateX(-50%);color:#fff;font-weight:700;white-space:nowrap}
.mt-fi{display:grid;grid-template-columns:1fr auto 66px;gap:10px;align-items:center;min-height:46px;border-top:1px solid #523a58;font-size:15px}.mt-fi b{text-align:right}.mt-fi .mt-lk{margin:0}
</style>`);
