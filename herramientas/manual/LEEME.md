# Manual de uso (PDF)

`public/manual-vital.pdf` se arma desde acá. No hace falta tocar el PDF a mano.

- `manual.txt`: el texto. `#` capítulo, `##` subtítulo, `@nombre Título` captura con sus pasos (`1.`, `2.`…), `>` aviso, `|` tabla, `?` pregunta.
- `capturas.js`: saca las capturas con datos inventados y guarda dónde va cada número. Los números siguen al botón, así que si cambia el diseño se acomodan solos.
- `armar.py`: junta todo en el PDF.

## Cómo rehacerlo

Hace falta Node con Playwright, Python 3 y la tipografía Inter.

```
cd public && python3 -m http.server 8127 &
cd herramientas/manual
node capturas.js            # todas; o solo algunas: node capturas.js '^(hoy|cuerpo)$'
python3 armar.py
```

Las capturas quedan en `capturas/` (no se suben al repo). Si `capturas.js` dice «sin marca», ese botón cambió: corregí su selector. Si `armar.py` dice «OJO», no coinciden los números con los pasos.

Dirección de arte usada: ciruela y coral, el Aconcagua en la tapa, dos pantallas por página.
