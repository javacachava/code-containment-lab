# Especificación del producto: Code Containment Lab — Análisis estático defensivo

> Extracto del plan maestro. Describe la versión de producción objetivo. El prototipo implementa solo una parte; consulte la sección *Estado* del README.

**Slug:** `code-containment-lab`. **MVP:** laboratorio local seguro y demo pública de resultados inofensivos.

- Cálculo de hash, tamaño/tipo, metadatos básicos, coincidencias con reglas YARA de prueba, reporte JSON/PDF y búsqueda de análisis. No ejecución de binarios, emulación, descompresión recursiva ni muestras maliciosas en despliegue público. Demo pública exclusivamente fixtures sintéticos seleccionables, sin endpoint de upload público.
- Arquitectura: React/TS + FastAPI, PostgreSQL, worker aislado en entorno local autorizado con límites de memoria/CPU/tiempo, filesystem temporal, usuario sin privilegios, red deshabilitada. YARA para reglas curadas no editables por visitante. En producción de portafolio solo lectura de reportes precomputados. No presentar coincidencia de regla como diagnóstico definitivo.
- Datos: Fixture, Analysis, RuleVersion, Finding, Report. Guardar hash y metadatos; borrar temporales. No guardar muestras externas en repo. Endpoints públicos solo `/fixtures`, `/reports/:id`.
- Identidad: `#101713`, `#9EE6A6`, `#33453A`, `#DAE3DB`; JetBrains Mono + Inter. Terminal técnica con jerarquía, severidad textual y explicaciones de resultados. (Sustituida el 24 de diciembre de 2026 por la identidad de banco de evidencias; ver `BRAND.md` y `DESIGN-SYSTEM.md`. La severidad textual y las explicaciones se conservan.)
- Aceptación: dos fixtures inofensivos generan hashes reproducibles y coincidencias esperadas, archivo de prueba inválido se rechaza localmente, timeout limpia temporales, demo sin upload/ejecución, reporte distingue hallazgo de veredicto.
- Excluye: análisis dinámico, malware real, explotación, sandbox público de ejecución, servicios antivirus comerciales.



