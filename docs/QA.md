# QA — Code Containment Lab

> Registro histórico de la revisión del prototipo. Menciona maquetas estáticas, capturas y pruebas de revisión que pertenecen al repositorio de portafolio y no se incluyen aquí; las pruebas de este repositorio están en `tests/` y se describen en el README.

30 noviembre 2026. `node tests/ui.mjs`: Chromium a 360, 390, 430, 768, 1440 y 1920 px, con selección de muestras, evidencia, metadatos, descarga JSON, historial y persistencia; sin desbordamiento ni errores JS detectados. Se compararon independientemente tamaño y SHA-256 de los tres textos fijos. El evento de descarga y el contenido del Blob se comprobaron; el archivo físico no pudo leerse desde el sandbox de Chromium Snap en esta máquina. Firefox 390: selección y reporte; sin JavaScript: aviso alternativo. Capturas reales en `captures/`.

`node tests/extra.mjs`: navegación por teclado entre pestañas, reinicio de historial y axe en las tres pestañas a 390 sin infracciones automáticas. Inspección visual en escritorio. Una ejecución local aislada llegó a network idle en 929 ms; no es una medición de producción. Pendientes WebKit (biblioteca del sistema ausente), lector de pantalla y hardware físico. Las pruebas no certifican accesibilidad ni capacidades de análisis de seguridad.

## Nueva revisión visual · 1 diciembre 2026

`CHROMIUM_PATH=/usr/bin/google-chrome node tests/ui.mjs` aprobó seis anchuras, fichas sintéticas, pestañas, exportación y fallback; Firefox móvil también pasó. `tests/extra.mjs` comprobó teclado, axe e historial local. La interfaz no sube ni ejecuta archivos.

Exportación PDF local añadida con jsPDF 4.2.1 (MIT, licencia en `assets/vendor/JSPDF-LICENSE.txt`). `node tests/pdf.mjs` verifica contenido extraído: nombre, SHA-256 de la muestra elegida y advertencia de que no es un veredicto. No se cargan ni ejecutan archivos.

Búsqueda de historial añadida: `CHROMIUM_PATH=/usr/bin/google-chrome node tests/search-history.mjs` aprobó filtro y estado sin resultados. La búsqueda afecta únicamente a las muestras abiertas localmente.

## WebKit automatizado · 1 diciembre 2026

`tests/webkit-front.mjs` comprobó pestaña de evidencia; se inspeccionaron visualmente las capturas existentes de móvil y escritorio en 390 y 1440 px, ausencia de desbordamiento y errores de página, y axe en 390 sin infracciones automáticas. `tests/webkit-depth.mjs` comprobó una alternativa visible sin JavaScript en 390. El navegador WebKit de Playwright se ejecutó con bibliotecas aisladas en `/tmp`; ver `09-qa/validacion-webkit.md`. Son pruebas puntuales en WebKit automatizado, no una prueba de Safari en dispositivo físico ni una certificación.

## Revisión bilingüe · 1 diciembre 2026

`tests/code-language.mjs` comprobó la versión española en Chromium a 320/360/390/430/768/1440/1920 px: informe, evidencia, hash, ausencia de carga de archivos, selector, historial, estados de error, enlaces desde el portafolio y alternativa sin JS. Extrajo y revisó el PDF y JSON en español, incluida su advertencia; axe no detectó infracciones automáticas en 390/1440. Firefox y WebKit automatizados comprobaron selección de informe y cambio de idioma. `tests/test_code_translation.py` verificó regeneración idéntica y rechazo de una frase sin traducir. Se repitieron las pruebas inglesas de seis anchos, teclado y PDF. Capturas españolas inspeccionadas: `captures/spanish-390.webp` y `captures/spanish-1440.webp`. No hay análisis real; quedan revisión editorial, lector de pantalla y dispositivos físicos.

## Frontend independiente · 2 diciembre 2026

Pasaron lint, tipos, build, `npm ci --dry-run` y `npm audit --audit-level=high` (0 vulnerabilidades). npm informó que el postinstall opcional de `core-js` no estaba aprobado; la compilación y las pruebas pasaron sin ejecutarlo. Las pruebas confirmaron tamaño, marcador y SHA-256 de los tres textos fijos; Chromium en 320, 360, 390, 430, 768, 1440 y 1920 px; axe de las tres pestañas a 390/1440; teclado; JSON y PDF ES/EN; historial, cancelación, almacenamiento no disponible o corrupto y error de carga de PDF con JSON disponible. Firefox y WebKit verificaron muestra, hash, idioma y PDF en móvil. Sin JavaScript se informa la limitación. Capturas en `app-vite/evidence/`.

No hay upload, motor YARA, análisis real ni veredicto. Pendientes lector de pantalla, revisión editorial y dispositivos físicos. La sincronización entre pestañas no es atómica.
