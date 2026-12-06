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
   - Todos los días a las 20 h, revisarNovedades() mira ese archivo:
     si hay una edición lista que todavía no se mandó, la manda una sola vez.
     Si no hay nada nuevo, no hace nada. Así sale un solo mail por tanda,
     aunque ese día se hayan hecho cuatro cambios.

   El mail sale de la cuenta que ejecuta (o que instaló el activador).
   Tiene que ser thedomstudioweb@gmail.com: si no, no manda nada.

   Funciones:
     instalarNovedadesDiarias() → una sola vez, con la cuenta de The DOM.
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
const NOV_HORA = 20;   // hora del envío automático (Argentina)

function cuentaNovedades() {
  const yo = String(Session.getEffectiveUser().getEmail() || '').toLowerCase();
  if (NOV_CUENTA && yo !== NOV_CUENTA) throw new Error('Estás ejecutando con ' + (yo || 'otra cuenta') + '. Entrá al script con ' + NOV_CUENTA + ' y ejecutalo de nuevo (así el mail sale de The DOM).');
  return yo;
}

/* ---------- Envío automático ---------- */
function instalarNovedadesDiarias() {
  cuentaNovedades();
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'revisarNovedades').forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisarNovedades').timeBased().everyDays(1).atHour(NOV_HORA).create();
  console.log('Listo: todos los días cerca de las ' + NOV_HORA + ' h se revisa si hay novedades nuevas para mandar.');
}

function revisarNovedades() {
  cuentaNovedades();
  const ed = edicionActual();
  if (!ed.listo) { console.log('La edición ' + ed.edicion + ' todavía no está lista. No se manda nada.'); return; }
  const d = destinatariosNovedades(ed.edicion);
  if (!d.pendientes.length) { console.log('Edición ' + ed.edicion + ': ya la recibieron todos. Nada nuevo para mandar.'); return; }
  enviarEdicion(ed, d);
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
  console.log(t ? 'Envío automático: activado (' + NOV_HORA + ' h).' : 'Envío automático: no instalado. Ejecutá instalarNovedadesDiarias().');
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
  console.log('Edición ' + ed.edicion + ': enviados ahora ' + ok + ' · con error ' + error + ' · total ' + enviados.length + ' de ' + (d.todos.length - d.bajas));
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
  MailApp.sendEmail({
    to: email, subject: ed.asunto, name: NOV_REMITENTE, replyTo: NOV_RESPONDER,
    htmlBody: t.evaluate().getContent(),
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
