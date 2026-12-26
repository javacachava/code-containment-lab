# ADR 0002: API privada con FastAPI y PostgreSQL, y plano público de solo lectura

- **Estado:** propuesta aceptada para la versión de producción; el prototipo no tiene servidor.
- **Fecha:** 2026-12-26

## Contexto

El laboratorio tiene dos públicos con riesgos opuestos. El analista necesita enviar archivos y ver análisis completos, y eso solo es aceptable en un entorno local autorizado. El visitante del portafolio solo necesita leer informes de ejemplos inofensivos, y para él la mejor superficie de ataque es ninguna. La especificación fija que los únicos puntos públicos son `/fixtures` y `/reports/{id}`, sin carga pública.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **A. API privada FastAPI con PostgreSQL en el plano de análisis, y plano público como archivos estáticos con el mismo contrato** | El portafolio no ejecuta código de servidor ni expone una base de datos; la ruta de carga no existe en público; el contrato OpenAPI es único | La publicación es un paso explícito, no una consulta en vivo |
| B. Un único servicio FastAPI público con rutas públicas y privadas | Menos piezas | Una configuración equivocada expone la carga o el análisis; la superficie de ataque es mayor |
| C. Funciones sin servidor para el plano público | Escalado automático | Dependencia de un proveedor y una base de datos alcanzable desde Internet |
| D. API en Node (NestJS) | Un solo lenguaje con la interfaz | `yara-python`, mantenido por VirusTotal, es la integración de referencia; en Node habría que lanzar procesos externos |

## Decisión

Se elige la **opción A**:

- **Python con FastAPI y Pydantic** para la API privada: validación de entrada en el borde, esquema OpenAPI generado y acceso directo a `yara-python`.
- **PostgreSQL** con Alembic para análisis, versiones de regla, hallazgos e informes. La API privada usa un rol con los permisos mínimos; el exportador usa otro con `SELECT` solo sobre una vista de informes publicables.
- **Contrato único:** `GET /fixtures` y `GET /reports/{id}`, de solo lectura, con esquema versionado. En el plano público se sirve como archivos estáticos (`fixtures.json`, `reports/<id>.json`); la API privada implementa el mismo contrato para el uso local.
- **Entrada validada:** tamaño máximo, tipos permitidos y rechazo previo a encolar. Los errores usan `application/problem+json` ([RFC 9457](https://www.rfc-editor.org/rfc/rfc9457)).
- **Sin carga pública:** el plano público no tiene ninguna ruta de escritura porque no hay servidor que la atienda.

## Consecuencias

- La publicación se convierte en un proceso con revisión: un informe solo es público tras marcarse como publicable y exportarse.
- Hay que mantener el contrato en un solo lugar y generar de él los tipos de TypeScript de la interfaz y los modelos de Python.
- Un cambio de formato de informe exige un `format_version` nuevo y compatibilidad con los informes ya publicados.

## Referencias

- [FastAPI](https://fastapi.tiangolo.com/)
- [yara-python](https://github.com/virustotal/yara-python)
- [Alembic](https://alembic.sqlalchemy.org/)
- [RFC 9457: detalles de problema para APIs HTTP](https://www.rfc-editor.org/rfc/rfc9457)
- [OWASP: hoja de carga de archivos](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html)
