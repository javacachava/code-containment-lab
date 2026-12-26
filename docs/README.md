# Documentación de Code Containment Lab

Este índice sigue el esquema de [Diátaxis](https://diataxis.fr/): explicación, referencia y guías separadas. Empiece por [ARCHITECTURE.md](ARCHITECTURE.md).

## Arquitectura y plan

- [Arquitectura de Code Containment Lab](ARCHITECTURE.md)
- [Hoja de ruta hacia producción](ROADMAP.md)
- [Especificación del producto: Code Containment Lab — Análisis estático defensivo](SPEC.md)

## Decisiones de arquitectura (ADR)

- [ADR 0001 · ejemplos precalculados](adr/0001-informes-precalculados.md)
- [ADR 0002: API privada con FastAPI y PostgreSQL, y plano público de solo lectura](adr/0002-api-de-solo-lectura-fastapi-postgresql.md)
- [ADR 0003: Aislamiento del worker de análisis](adr/0003-aislamiento-del-worker-de-analisis.md)
- [ADR 0004: Reglas YARA curadas y un informe que distingue hallazgo de veredicto](adr/0004-reglas-yara-curadas-y-hallazgo-no-veredicto.md)

## Prototipo actual

- [Arquitectura](prototype/architecture.md)
- [Validación](prototype/acceptance.md)
- [Operación](prototype/operations.md)
- [QA — Code Containment Lab](QA.md)

## Identidad y diseño

- [Code Containment Lab — identidad visual](design/BRAND.md)
- [Sistema visual — Code Containment Lab](design/DESIGN-SYSTEM.md)

## Licencias y créditos

- [Licencias](licenses.md)
