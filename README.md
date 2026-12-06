# Vital · salud y movimiento en familia

App gratuita de salud y ejercicio para la familia: preparación diaria, rutinas que aprenden de cada persona, muñeco 3D que muestra cada ejercicio, reto familiar y lectura del reloj vía Health Connect.

- **Web / PWA:** `public/` → `firebase deploy` → https://vital-familia.web.app
- **APK Android:** cada push a `main` compila en GitHub Actions y publica `Vital.apk` en *Releases*.
- **Secretos del repo (Settings → Secrets and variables → Actions):** `GOOGLE_SERVICES_JSON`, `VITAL_KEYSTORE_BASE64`, `VITAL_KEYSTORE_PASSWORD`.
- Manual interno: `MANUAL-VITAL.md`.

Desarrollado por **The DOM Studio Web** · WhatsApp 261-3431216 · thedomstudioweb@gmail.com

## Mail de novedades a los usuarios

Lo manda el Apps Script **Vital cobros** (`cobros/Novedades.gs` + `cobros/NovedadesMail.html`) desde **thedomstudioweb@gmail.com**, a todos los mails de la colección `licencias`.

**Un mail por tanda de cambios, no por cada cambio:**
1. Se hacen todos los cambios del día.
2. Al cerrar la tanda, se arma una edición nueva en `public/novedades/actual.json`:
   - `edicion`: un nombre nuevo (por ejemplo, `2026-12-12`). Si se repite, no se vuelve a mandar.
   - `listo`: `true` cuando está para salir (`false` mientras se prepara).
   - `asunto`, `previa` (texto que se ve en la bandeja), `titulo`, `intro` (va después de «Hola Nombre,»).
   - `items`: lista de `{img, titulo, texto}`. Las imágenes van en `public/novedades/<edicion>/` e `img` es la ruta relativa (por ejemplo, `2026-12-12/mapa.jpg`). `texto` admite `<b>`.
3. `firebase deploy`.
4. Para mandarla: en Vital, Perfil → Panel de administrador → **📣 Mail de novedades** → «Mandarme una prueba» o «Enviar a todos». El botón deja un pedido en Firestore (`novedades/pedido`) y el script lo cumple en menos de 15 minutos. Si nadie toca nada, una edición con `"listo": true` sale sola después de las 20 h.

`revisarNovedades()` corre cada 15 minutos desde la cuenta de The DOM (se instala una sola vez con `instalarNovedadesDiarias()`). Deja el resultado en `novedades/estado` y en `novedades/pedido`, que es lo que muestra el panel. Las reglas de Firestore solo dejan leer y escribir `novedades` al administrador.

## Publicación automática de la web

`.github/workflows/web.yml` publica Firebase Hosting y las reglas de Firestore en cada push a `main` que toque `public/`, `firestore.rules` o `firebase.json`. Usa el secreto `FIREBASE_SERVICE_ACCOUNT` (clave JSON de la cuenta de servicio `github-deploy`, con los roles Administrador de Firebase y Consumidor de Service Usage). Sin el secreto, el flujo no hace nada y sigue sirviendo `firebase deploy` a mano.
