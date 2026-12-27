# Code Containment Lab

**Laboratorio de análisis estático defensivo: informes de evidencia (resumen, evidencia y metadatos) sobre ejemplos inofensivos, con exportación a JSON y PDF y un historial local.**
El repositorio contiene el prototipo funcional de la interfaz y el diseño del laboratorio de producción: API de solo lectura, base de datos, reglas YARA curadas y un worker aislado. La interfaz distingue siempre entre *evidencia* y *veredicto*.

*English: defensive static-analysis lab. Evidence reports (summary, evidence, metadata) over harmless samples, with JSON and PDF export. Includes the production design: a read-only API, curated YARA rules and an isolated worker.*

[![CI](https://github.com/javacachava/code-containment-lab/actions/workflows/ci.yml/badge.svg)](https://github.com/javacachava/code-containment-lab/actions/workflows/ci.yml)

[Demo en vivo](https://oliverascencio.com/demos/code-containment-lab/) · [Arquitectura](docs/ARCHITECTURE.md) · [Hoja de ruta](docs/ROADMAP.md) · [Decisiones (ADR)](docs/adr) · [Índice de documentación](docs/README.md)

![Informe de evidencia de un ejemplo inofensivo en Code Containment Lab](docs/evidence/code-containment-vite-1440.png)

## Estado

> **Prototipo, versión 0.1.0.** La interfaz abre informes **precalculados** de tres ejemplos de texto inofensivos. **No carga, analiza ni ejecuta ningún archivo**, no contiene muestras maliciosas y no emite diagnósticos: una coincidencia de ejemplo no es un veredicto de seguridad.

| Área | Estado | Detalle |
|---|---|---|
| Informes de ejemplo | Implementado | Tres ejemplos fijos (`hello.txt`, `sample-config.json`, `demo-marker.txt`) con tamaño, tipo y SHA-256; pestañas Resumen, Evidencia y Metadatos con teclado completo. |
| Integridad de los ejemplos | Implementado | Las pruebas recalculan el SHA-256 y el tamaño de cada texto fijo y los comparan con los datos del informe. |
| Exportación | Implementado | JSON y PDF generados en el navegador; el PDF (jsPDF) se carga bajo demanda y su fallo no bloquea el JSON. |
| Historial | Simulado | Hasta 10 aperturas guardadas en `localStorage` (identificador y fecha, nunca contenido), con borrado confirmado. |
| Carga y análisis de archivos | No existe | La interfaz no admite carga. El prototipo no demuestra el worker, el motor de reglas ni la búsqueda de análisis reales. |
| API de solo lectura y base de datos | Diseñado | FastAPI y PostgreSQL. Ver [ADR 0002](docs/adr/0002-api-de-solo-lectura-fastapi-postgresql.md). |
| Worker de análisis aislado | Diseñado | Contenedor sin red, sin privilegios y con límites. Ver [ADR 0003](docs/adr/0003-aislamiento-del-worker-de-analisis.md). |
| Reglas YARA curadas e informe sin veredicto | Diseñado | Reglas versionadas e inmutables. Ver [ADR 0004](docs/adr/0004-reglas-yara-curadas-y-hallazgo-no-veredicto.md). |
| Análisis dinámico, malware real, explotación, entorno público de ejecución y servicios antivirus comerciales | Fuera de alcance | El producto es estático y defensivo. |

## Qué incluye

- **Bandeja de ejemplos:** tres textos inofensivos, uno de ellos con el marcador ilustrativo `DEMO_MARKER` para mostrar cómo se presenta una coincidencia.
- **Informe en tres vistas:** resumen con la advertencia «Evidencia, no un veredicto», evidencia en contexto y metadatos (tipo, tamaño, SHA-256, estado del marcador).
- **Exportación local:** JSON inmediato y PDF bajo demanda, ambos marcados como ilustrativos.
- **Historial acotado:** conserva identificadores y fechas, se valida con Zod y se puede borrar con confirmación.
- **Calidad de interfaz:** español e inglés, movimiento reducido, estados siempre acompañados de texto (no solo color) y comprobación automática con axe en Chromium, Firefox y WebKit.

## Stack

| Capa | Prototipo (hoy) | Producción (objetivo) |
|---|---|---|
| Interfaz | React 19, Vite 8, TypeScript estricto, Zod 4, jsPDF | Igual |
| API | No existe | FastAPI con Pydantic; público solo `/fixtures` y `/reports/{id}` |
| Datos | Tres ejemplos en `fixtures.json` | PostgreSQL con Alembic: ejemplos, análisis, versiones de regla, hallazgos e informes |
| Análisis | No existe | Worker aislado en un entorno local autorizado, con YARA y metadatos estáticos |
| Reglas | No existen | YARA curado, versionado y no editable por visitantes |
| Pruebas | Integridad de hashes, Playwright y axe | Además pruebas de aislamiento, de tiempo límite y de reproducibilidad |
| Despliegue | Archivos estáticos | Sitio público de solo lectura sobre informes precalculados |

## Empezar

Requisitos: Node 24 (`nvm use`) y npm.

```sh
npm ci
npm run dev        # http://127.0.0.1:4338/
```

Verificación completa, igual que en CI:

```sh
npm run lint && npm run typecheck && npm run build
npx playwright install --with-deps chromium firefox webkit
npm run preview &  # sirve dist/ en http://127.0.0.1:4339/
CONTAINMENT_ORIGIN=http://127.0.0.1:4339 npm test
```

## Estructura

```text
src/
  domain.ts      Esquemas Zod de los ejemplos y del historial; textos fijos de los ejemplos
  fixtures.json  Tamaño, tipo y SHA-256 de cada ejemplo, y si contiene el marcador
  App.tsx        Bandeja, informe en pestañas, exportación y historial
  identity.css   Identidad visual de banco de evidencias
public/          Marca, tipografías (Archivo, IBM Plex Mono) y sus licencias
tests/           domain.mjs (hashes y reglas del historial) y site.mjs (interfaz, siete anchos, axe, tres navegadores)
docs/            Arquitectura, hoja de ruta, ADR, especificación, QA, diseño y evidencias
```

## Documentación

| Documento | Contenido |
|---|---|
| [ARCHITECTURE.md](docs/ARCHITECTURE.md) | Contexto, bloques, flujos de análisis y publicación, modelo de datos, amenazas y calidad, con diagramas |
| [ROADMAP.md](docs/ROADMAP.md) | Fases hacia producción y criterios de aceptación |
| [adr/](docs/adr) | Decisiones de arquitectura con alternativas y consecuencias |
| [SPEC.md](docs/SPEC.md) | Especificación del producto de producción |
| [QA.md](docs/QA.md) | Registro histórico de verificaciones del prototipo |
| [design/](docs/design) | Identidad de marca y sistema visual |

## Calidad y seguridad

- TypeScript estricto, ESLint, compilación y pruebas en cada cambio (GitHub Actions con permisos de solo lectura y acciones fijadas por *commit*).
- `npm audit` y Dependabot semanal. Política de reporte en [SECURITY.md](SECURITY.md).
- Este repositorio **no contiene muestras de malware ni código de explotación** y no las admite como contribución; las reglas de ejemplo detectan únicamente texto inofensivo.
- Esta demostración no certifica la detección de malware ni la seguridad de ningún archivo.

## Licencia y créditos

El código y los textos propios se publican bajo licencia MIT (véase [LICENSE](LICENSE)). Las tipografías (Archivo e IBM Plex Mono, SIL OFL), jsPDF, React y Zod (MIT) y los iconos Lucide (ISC) conservan sus licencias; el detalle está en [docs/licenses.md](docs/licenses.md).

Autoría: Oliver Ascencio · [oliverascencio.com](https://oliverascencio.com)
