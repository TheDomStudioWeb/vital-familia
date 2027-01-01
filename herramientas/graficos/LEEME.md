# Cómo se rehacen los gráficos de Vital
Los scripts usan carpetas temporales (`/tmp/mh`, `/tmp/ic`): cambiá esas rutas si hace falta.
- `cuerpo3d.py`: arma `public/img/cuerpo3d.bin` y los datos `CU` de `public/muneco.js`. Parte de la malla de MakeHuman (CC0), incluida en el paquete de Python `anny` 0.6.2 (`anny/data/mpfb2`).
- `iconos.py`: arma `public/img/iconos.woff2` desde `@phosphor-icons/core` 2.1.1 (licencia MIT) y el rango de caracteres de `@font-face` en `index.html`. Para sumar un ícono, agregalo a la lista `M`.
- `logros.js`: dibuja las 13 medallas con three.js 0.128; después se unen en `public/img/logros.webp`, 180 px cada una, en el orden de `BADGES`.

## Licencias
- MakeHuman, recursos base: CC0 1.0.
- Phosphor Icons: MIT, Copyright (c) 2020 Phosphor Icons.
