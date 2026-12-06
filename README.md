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
4. Ese mismo día a las 20 h, `revisarNovedades()` la manda una sola vez a cada usuario. Para mandarla antes: `enviarNovedades()`. Para verla primero: `probarNovedades()`.

El activador diario se instala una sola vez con `instalarNovedadesDiarias()`, ejecutado desde la cuenta de The DOM.
