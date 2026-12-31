/* =========================================================
   VITAL · Mail de novedades a todos los usuarios
   Lee los mails de la colección «licencias» de Firestore (cada persona
   que entró a Vital con su cuenta de Google) y les manda la edición de
   novedades que esté publicada en:
     https://vital-familia.web.app/novedades/actual.json
   usando la plantilla NovedadesMail.html.

   Cómo funciona el envío automático:
   - Durante el día se hacen todos los cambios que hagan falta.
   - Cuando terminamos, Claude arma actual.json con una edición NUEVA
     (otro «edicion», por ejemplo 2026-12-12) y "listo": true, y se hace
     firebase deploy.
   - revisarNovedades() corre cada 15 minutos y hace dos cosas:
     1. Si Daniel tocó un botón en Vital (Perfil → Panel de administrador →
        Mail de novedades), cumple el pedido: prueba o envío a todos.
     2. Después de las 20 h, si hay una edición lista que no se mandó, la manda.
     Nadie recibe la misma edición dos veces. Así sale un solo mail por tanda,
     aunque ese día se hayan hecho cuatro cambios.

   El mail sale de la cuenta que ejecuta (o que instaló el activador).
   Tiene que ser thedomstudioweb@gmail.com: si no, no manda nada.

   Funciones:
     instalarNovedadesDiarias() → una sola vez, con la cuenta de The DOM (activa la revisión cada 15 min).
     probarNovedades()          → manda la edición actual solo a vos.
     contarNovedades()          → a cuántos les llegaría la edición actual.
     enviarNovedades()          → la manda ya, sin esperar a las 20 h.

   Propiedades del script (opcionales):
     NOV_BAJA   mails que pidieron no recibir más, separados por coma
     NOV_PRUEBA mail para la prueba (si no, el de la cuenta que ejecuta)
   ========================================================= */

const NOV_URL = 'https://vital-familia.web.app/novedades/';
const NOV_REMITENTE = 'Vital · The DOM Studio Web';
const NOV_RESPONDER = 'thedomstudioweb@gmail.com';
const NOV_CUENTA = 'thedomstudioweb@gmail.com';
const NOV_HORA = 20;   // desde esta hora sale sola una edición lista (Argentina)

function cuentaNovedades() {
  const yo = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if (NOV_CUENTA && yo !== NOV_CUENTA) throw new Error('Estás ejecutando con ' + (yo || 'otra cuenta') + '. Entrá al script con ' + NOV_CUENTA + ' y ejecutalo de nuevo (así el mail sale de The DOM).');
  return yo;
}

/* ---------- Envío automático ---------- */
function instalarNovedadesDiarias() {
  cuentaNovedades();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'revisarNovedades').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisarNovedades').timeBased().everyMinutes(15).create();
  console.log('Listo: cada 15 minutos se revisan los pedidos del panel de Vital, y después de las ' + NOV_HORA + ' h sale sola la edición lista.');
}

function revisarNovedades() {
  cuentaNovedades();
  const ed = edicionActual();
  // 1. Pedido desde el panel de administrador de Vital
  const ped = fsLeer('novedades/pedido');
  if (ped && ped.estado === 'pendiente') {
    let resultado;
    try {
      if (ped.edicion && ped.edicion !== ed.edicion) throw new Error('pediste la edición ' + ped.edicion + ' y la publicada es ' + ed.edicion + '. No se mandó nada.');
      if (ped.accion === 'prueba') {
        mandarNovedad(ed, ped.email || prop('NOV_PRUEBA', Session.getEffectiveUser().getEmail()), 'Daniel');
        resultado = 'prueba de ' + ed.edicion + ' enviada a ' + (ped.email || 'vos');
      } else {
        const r = enviarEdicion(ed, destinatariosNovedades(ed.edicion));
        resultado = 'envío de ' + ed.edicion + ': ' + r.ok + ' ahora, ' + r.total + ' en total' + (r.faltan ? ' (faltan ' + r.faltan + ' por el cupo diario; siguen mañana)' : '');
      }
    } catch (e) { resultado = 'error: ' + String(e && e.message || e).slice(0, 200); }
    fsEscribir('novedades/pedido', { estado: 'hecho', resultado: resultado, hecho: new Date() });
    console.log('Pedido del panel: ' + resultado);
  }
  // 2. Envío automático de la edición lista, después de las 20 h
  const hora = Number(Utilities.formatDate(new Date(), 'America/Argentina/Mendoza', 'H'));
  if (ed.listo && hora >= NOV_HORA) {
    const d = destinatariosNovedades(ed.edicion);
    if (d.pendientes.length) enviarEdicion(ed, d);
    else if ((fsLeer('novedades/estado') || {}).edicion !== ed.edicion) {
      // Ya la recibieron todos (por ejemplo, se mandó a mano): que el panel lo muestre
      fsEscribir('novedades/estado', { edicion: ed.edicion, enviados: d.yaEnviados, total: d.todos.length - d.bajas, actualizado: new Date() });
    }
  }
}

/* ---------- A mano ---------- */
function probarNovedades() {
  cuentaNovedades();
  const ed = edicionActual();
  const yo = prop('NOV_PRUEBA', Session.getEffectiveUser().getEmail());
  mandarNovedad(ed, yo, 'Daniel');
  console.log('Prueba de la edición ' + ed.edicion + (ed.listo ? '' : ' (todavía no marcada como lista)') + ' enviada a ' + yo + '. Quedan ' + MailApp.getRemainingDailyQuota() + ' envíos hoy.');
}

function contarNovedades() {
  const yo = String(Session.getEffectiveUser().getEmail()).toLowerCase();
  console.log('El mail saldría desde: ' + yo + (yo === NOV_CUENTA ? ' ✓' : ' ✗ (tiene que ser ' + NOV_CUENTA + ')'));
  const ed = edicionActual();
  console.log('Edición actual: ' + ed.edicion + ' · «' + ed.asunto + '» · ' + (ed.listo ? 'lista para enviar' : 'en preparación'));
  const d = destinatariosNovedades(ed.edicion);
  console.log('Usuarios con mail: ' + d.todos.length + ' · ya la recibieron: ' + d.yaEnviados + ' · dados de baja: ' + d.bajas + ' · faltan: ' + d.pendientes.length);
  d.pendientes.forEach(x => console.log('  ' + x.email + (x.nombre ? ' (' + x.nombre + ')' : '')));
  const t = ScriptApp.getProjectTriggers().filter(x => x.getHandlerFunction() === 'revisarNovedades').length;
  console.log(t ? 'Revisión automática: activada (cada 15 min; la edición lista sale sola después de las ' + NOV_HORA + ' h).' : 'Revisión automática: no instalada. Ejecutá instalarNovedadesDiarias().');
}

function enviarNovedades() {
  cuentaNovedades();
  const ed = edicionActual();
  if (!ed.listo) throw new Error('La edición ' + ed.edicion + ' no está marcada como lista ("listo": true en actual.json).');
  enviarEdicion(ed, destinatariosNovedades(ed.edicion));
}

/* ---------- Internos ---------- */
function enviarEdicion(ed, d) {
  const props = PropertiesService.getScriptProperties();
  const clave = 'nov_' + ed.edicion;
  const enviados = JSON.parse(props.getProperty(clave) || '[]');
  let ok = 0, error = 0;
  for (const x of d.pendientes) {
    if (MailApp.getRemainingDailyQuota() < 1) { console.warn('Se terminó el cupo de hoy. Mañana a las ' + NOV_HORA + ' h sigue donde quedó.'); break; }
    try {
      mandarNovedad(ed, x.email, x.nombre);
      enviados.push(x.email); ok++;
      props.setProperty(clave, JSON.stringify(enviados));
      Utilities.sleep(400);
    } catch (e) { error++; console.error('No se pudo mandar a ' + x.email + ': ' + e); }
  }
  const total = d.todos.length - d.bajas;
  console.log('Edición ' + ed.edicion + ': enviados ahora ' + ok + ' · con error ' + error + ' · total ' + enviados.length + ' de ' + total);
  try { fsEscribir('novedades/estado', { edicion: ed.edicion, enviados: enviados.length, total: total, actualizado: new Date() }); } catch (e) { console.warn('No pude guardar el estado: ' + e); }
  return { ok: ok, total: enviados.length, faltan: Math.max(0, total - enviados.length) };
}

function edicionActual() {
  const r = UrlFetchApp.fetch(NOV_URL + 'actual.json?t=' + Date.now(), { muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('No pude leer actual.json (' + r.getResponseCode() + '). ¿Se hizo firebase deploy?');
  const ed = JSON.parse(r.getContentText());
  if (!ed.edicion || !ed.asunto || !(ed.items || []).length) throw new Error('actual.json está incompleto: necesita edicion, asunto e items.');
  return ed;
}

function mandarNovedad(ed, email, nombre) {
  const t = HtmlService.createTemplateFromFile('NovedadesMail');
  t.nombre = primerNombre(nombre);
  t.titulo = ed.titulo || ed.asunto;
  t.previa = ed.previa || '';
  t.intro = ed.intro || 'sumamos novedades a la app.';
  t.items = ed.items;
  t.base = NOV_URL;
  const html = t.evaluate().getContent();
  // Control: el mail armado tiene que traer todas las novedades de esta edición (evita mandar una plantilla vieja)
  const falta = ed.items.filter(i => html.indexOf(i.titulo) < 0);
  if (falta.length) throw new Error('La plantilla NovedadesMail no es la actual: falta «' + falta[0].titulo + '». No se mandó nada.');
  MailApp.sendEmail({
    to: email, subject: ed.asunto, name: NOV_REMITENTE, replyTo: NOV_RESPONDER,
    htmlBody: html,
    body: 'Hola ' + t.nombre + ', hay novedades en Vital: ' + ed.items.map(i => i.titulo).join(', ') + '. Actualizá la app: https://vital-familia.web.app · Manual: https://vital-familia.web.app/manual-vital.pdf'
  });
}

function primerNombre(n) {
  const p = String(n || '').trim().split(/\s+/)[0];
  return p ? p.charAt(0).toUpperCase() + p.slice(1) : 'cómo estás';
}

function destinatariosNovedades(edicion) {
  const bajas = prop('NOV_BAJA', '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
  const enviados = JSON.parse(PropertiesService.getScriptProperties().getProperty('nov_' + edicion) || '[]');
  const vistos = {}, todos = [];
  let token = '';
  do {
    const url = 'https://firestore.googleapis.com/v1/projects/' + prop('PROYECTO', 'vital-familia') +
      '/databases/(default)/documents/licencias?pageSize=300&mask.fieldPaths=email&mask.fieldPaths=nombre' + (token ? '&pageToken=' + encodeURIComponent(token) : '');
    const r = UrlFetchApp.fetch(url, { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw new Error('Firestore respondió ' + r.getResponseCode() + ': ' + r.getContentText().slice(0, 200));
    const j = JSON.parse(r.getContentText());
    (j.documents || []).forEach(doc => {
      const f = doc.fields || {};
      const email = String((f.email && f.email.stringValue) || '').trim().toLowerCase();
      if (!/^\S+@\S+\.\S+$/.test(email) || vistos[email]) return;
      vistos[email] = true;
      todos.push({ email: email, nombre: (f.nombre && f.nombre.stringValue) || '' });
    });
    token = j.nextPageToken || '';
  } while (token);
  const pendientes = todos.filter(x => bajas.indexOf(x.email) < 0 && enviados.indexOf(x.email) < 0);
  return { todos: todos, pendientes: pendientes, yaEnviados: todos.filter(x => enviados.indexOf(x.email) >= 0).length, bajas: todos.filter(x => bajas.indexOf(x.email) >= 0).length };
}

/* ---------- Firestore (lectura y escritura simples) ---------- */
function fsUrl(ruta) { return 'https://firestore.googleapis.com/v1/projects/' + prop('PROYECTO', 'vital-familia') + '/databases/(default)/documents/' + ruta; }
function fsLeer(ruta) {
  const r = UrlFetchApp.fetch(fsUrl(ruta), { headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
  if (r.getResponseCode() === 404) return null;
  if (r.getResponseCode() !== 200) throw new Error('Firestore respondió ' + r.getResponseCode() + ' al leer ' + ruta);
  const f = JSON.parse(r.getContentText()).fields || {}, o = {};
  Object.keys(f).forEach(k => { const v = f[k]; o[k] = v.stringValue != null ? v.stringValue : v.integerValue != null ? Number(v.integerValue) : v.booleanValue != null ? v.booleanValue : v.timestampValue || null; });
  return o;
}
function fsEscribir(ruta, datos) {
  const fields = {}, mask = [];
  Object.keys(datos).forEach(k => {
    const v = datos[k]; mask.push('updateMask.fieldPaths=' + encodeURIComponent(k));
    fields[k] = v instanceof Date ? { timestampValue: v.toISOString() } : typeof v === 'number' ? { integerValue: String(Math.round(v)) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) };
  });
  const r = UrlFetchApp.fetch(fsUrl(ruta) + '?' + mask.join('&'), { method: 'patch', contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, payload: JSON.stringify({ fields: fields }), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) throw new Error('Firestore respondió ' + r.getResponseCode() + ' al escribir ' + ruta);
}
