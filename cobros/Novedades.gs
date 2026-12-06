/* =========================================================
   VITAL · Mail de novedades a todos los usuarios
   Lee los mails de la colección «licencias» de Firestore (cada persona
   que entró a Vital con su cuenta de Google) y les manda el mail
   Novedades.html desde la cuenta dueña de este script.

   Uso:
     1. probarNovedades()  → te lo manda solo a vos, para revisarlo.
     2. contarNovedades()  → muestra en el registro a cuántos les llegaría.
     3. enviarNovedades()  → lo manda a todos. Se puede correr más de una vez:
                             nunca manda dos veces el mismo mail a la misma persona.
   Gmail gratis permite unos 100 destinatarios por día: si hay más,
   corré enviarNovedades() de nuevo al día siguiente y sigue donde quedó.

   Propiedades del script (opcionales):
     NOV_BAJA   mails que pidieron no recibir más, separados por coma
     NOV_PRUEBA mail para la prueba (si no, el de tu cuenta)
   ========================================================= */

const NOV_EDICION = '2026-12';   // cambiala en cada mail nuevo
const NOV_ASUNTO = 'Vital ahora entrena como un profe personal 💪';
const NOV_REMITENTE = 'Vital · The DOM Studio Web';
const NOV_RESPONDER = 'thedomstudioweb@gmail.com';

function probarNovedades() {
  const yo = prop('NOV_PRUEBA', Session.getEffectiveUser().getEmail());
  mandarNovedad(yo, 'Daniel');
  console.log('Prueba enviada a ' + yo + '. Quedan ' + MailApp.getRemainingDailyQuota() + ' envíos hoy.');
}

function contarNovedades() {
  const d = destinatariosNovedades();
  console.log('Usuarios con mail: ' + d.todos.length + ' · ya recibieron: ' + d.yaEnviados + ' · dados de baja: ' + d.bajas + ' · faltan: ' + d.pendientes.length);
  d.pendientes.forEach(x => console.log('  ' + x.email + (x.nombre ? ' (' + x.nombre + ')' : '')));
}

function enviarNovedades() {
  const d = destinatariosNovedades();
  const props = PropertiesService.getScriptProperties();
  const clave = 'nov_' + NOV_EDICION;
  const enviados = JSON.parse(props.getProperty(clave) || '[]');
  let ok = 0, error = 0;
  for (const x of d.pendientes) {
    if (MailApp.getRemainingDailyQuota() < 1) { console.warn('Se terminó el cupo de hoy. Corré enviarNovedades() mañana y sigue donde quedó.'); break; }
    try {
      mandarNovedad(x.email, x.nombre);
      enviados.push(x.email); ok++;
      props.setProperty(clave, JSON.stringify(enviados));
      Utilities.sleep(400);
    } catch (e) { error++; console.error('No se pudo mandar a ' + x.email + ': ' + e); }
  }
  console.log('Enviados ahora: ' + ok + ' · con error: ' + error + ' · total de esta edición: ' + enviados.length + ' de ' + (d.todos.length - d.bajas));
}

/* ---------- Internos ---------- */
function mandarNovedad(email, nombre) {
  const t = HtmlService.createTemplateFromFile('Novedades');
  t.nombre = primerNombre(nombre);
  MailApp.sendEmail({
    to: email, subject: NOV_ASUNTO, name: NOV_REMITENTE, replyTo: NOV_RESPONDER,
    htmlBody: t.evaluate().getContent(),
    body: 'Hola ' + t.nombre + ', sumamos novedades a Vital: mapa del cuerpo, peso en kilos, casa/plaza/gimnasio, resumen de la sesión, revisión de técnica con IA y fuerza por músculo. Actualizá la app: https://vital-familia.web.app · Manual: https://vital-familia.web.app/manual-vital.pdf'
  });
}

function primerNombre(n) {
  const p = String(n || '').trim().split(/\s+/)[0];
  return p ? p.charAt(0).toUpperCase() + p.slice(1) : 'cómo estás';
}

function destinatariosNovedades() {
  const bajas = prop('NOV_BAJA', '').toLowerCase().split(/[\s,;]+/).filter(Boolean);
  const enviados = JSON.parse(PropertiesService.getScriptProperties().getProperty('nov_' + NOV_EDICION) || '[]');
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
