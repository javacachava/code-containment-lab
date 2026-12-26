# Hoja de ruta hacia producción

La [especificación](SPEC.md) define el producto final; esta hoja de ruta ordena el trabajo restante para llegar a él. Cada fase termina con criterios de salida comprobables.

## Situación actual

| Fase | Contenido | Estado |
|---|---|---|
| 0 | Informes precalculados de tres ejemplos inofensivos en la interfaz | Hecha (v0.1.0) |
| 1 | Contrato de datos, API privada y base de datos | Pendiente |
| 2 | Cálculo de hash, tipo y metadatos | Pendiente |
| 3 | Worker aislado con límites | Pendiente |
| 4 | Reglas YARA curadas e informes | Pendiente |
| 5 | Publicación revisada al plano público | Pendiente |
| 6 | Endurecimiento y revisión de seguridad | Pendiente |

## Fase 1: contrato, API privada y datos

- Esquemas Pydantic de `Fixture`, `Analysis`, `RuleVersion`, `Finding` y `Report` según [ARCHITECTURE.md](ARCHITECTURE.md#82-producción-modelo-relacional-objetivo), migraciones Alembic y contrato OpenAPI con `GET /fixtures` y `GET /reports/{id}`.
- Docker Compose local con PostgreSQL y la API privada; los tipos de TypeScript de la interfaz se generan del contrato.
- **Salida:** `docker compose up` levanta la API y la base de datos; una prueba aplica las migraciones y valida las respuestas contra el contrato.

## Fase 2: hash, tipo y metadatos

- Cálculo de SHA-256 y tamaño por lectura en bloques; detección de tipo por contenido; metadatos básicos sin ejecutar nada; tamaño máximo configurable.
- **Salida:** los dos ejemplos inofensivos producen hashes reproducibles que coinciden con `tests/domain.mjs`; un archivo de prueba inválido se rechaza en local con su código de error.

## Fase 3: worker aislado

- Contenedor con red deshabilitada, sistema de archivos de solo lectura, directorio temporal en memoria, usuario sin privilegios, límites de memoria, CPU y procesos, y vigilancia del tiempo ([ADR 0003](adr/0003-aislamiento-del-worker-de-analisis.md)).
- **Salida:** una prueba de «análisis que se cuelga» agota el tiempo, el contenedor se detiene y no quedan temporales; una prueba confirma que el worker no puede abrir conexiones de red.

## Fase 4: reglas YARA e informes

- Repositorio de reglas curadas con revisión, versiones inmutables y casos de prueba positivos y negativos inofensivos; escaneo con tiempo límite ([ADR 0004](adr/0004-reglas-yara-curadas-y-hallazgo-no-veredicto.md)).
- Informe con hallazgos, severidad textual, explicación y conclusión fija «evidencia, no un veredicto».
- **Salida:** el ejemplo con el marcador produce el hallazgo esperado y el otro no; ningún informe contiene las palabras «seguro» o «limpio» como conclusión; los mismos bytes con la misma versión de reglas producen el mismo informe.

## Fase 5: publicación revisada

- Exportador que lee solo informes marcados como publicables de ejemplos sintéticos, los valida contra el esquema y genera `fixtures.json` y `reports/<id>.json` con su huella.
- **Salida:** la demostración pública funciona solo con archivos estáticos; no existe ninguna ruta de carga ni de ejecución; un informe alterado a mano falla la comprobación de huella.

## Fase 6: endurecimiento

- Revisión de seguridad del plano de análisis (cuentas, red, perfiles de contenedor), pruebas con archivos malformados inofensivos y revisión de accesibilidad con lector de pantalla.
- **Salida:** lista de [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) nivel 1 como mínimo para la API privada; resultados registrados en [QA.md](QA.md).

## Definición de terminado (todas las fases)

- Lint, tipos, compilación y pruebas pasan en CI; sin vulnerabilidades altas en `npm audit` ni en las dependencias de Python.
- Documentación y ADR al día; registro de cambios actualizado.
- Sin muestras de malware, secretos ni datos personales en el repositorio.
