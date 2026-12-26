# ADR 0004: Reglas YARA curadas y un informe que distingue hallazgo de veredicto

- **Estado:** propuesta aceptada para la versión de producción; el prototipo usa un marcador de texto fijo y no tiene motor de reglas.
- **Fecha:** 2026-12-26

## Contexto

Detectar patrones en archivos exige un lenguaje de reglas probado, y presentar el resultado exige honestidad: una coincidencia de regla indica que un patrón está presente, no que el archivo sea malicioso, y la ausencia de coincidencias no demuestra que sea inocuo. Además, una regla mal escrita puede consumir CPU o producir falsos positivos, y permitir que un visitante aporte reglas abriría ese riesgo a cualquiera.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **A. YARA con reglas curadas, versionadas e inmutables** | Estándar de la industria; integración mantenida (`yara-python`); coincidencias descritas con identificador, desplazamiento y longitud; escaneo con tiempo límite | Hay que curar y probar las reglas |
| B. Firmas de un antivirus (por ejemplo, ClamAV) | Base de firmas amplia | Orientado a dar un veredicto; excluido por la especificación (servicios antivirus comerciales) y distinto del objetivo de mostrar evidencia |
| C. Expresiones regulares propias | Sin dependencia | Se reinventa un motor de patrones; riesgo de expresiones con coste exponencial |
| D. Reglas aportadas por el usuario | Flexible | Riesgo de denegación de servicio y de reglas engañosas; descartado |

## Decisión

Se elige la **opción A**:

- **Reglas curadas** en un repositorio propio, revisadas por otra persona antes de fusionarse. Cada regla lleva metadatos: identificador, descripción, severidad textual, referencias y autor. Cada regla tiene casos de prueba **positivos y negativos con texto inofensivo**; el repositorio no contiene muestras de malware.
- **Versiones inmutables:** un conjunto de reglas publicado recibe una versión y una huella (`RuleVersion`). Cambiar una regla crea otra versión; los análisis anteriores conservan la versión con la que se hicieron.
- **Compilación en CI** de todo el conjunto y de las pruebas, y rechazo de reglas que no compilan o que superan un presupuesto de tiempo en las pruebas.
- **Escaneo acotado:** `Rules.match` con `timeout` (lanza `yara.TimeoutError` al expirar), con vigilancia de coincidencias excesivas mediante `warnings_callback` ([documentación](https://github.com/virustotal/yara-python)).
- **Hallazgos sin contenido:** de cada coincidencia se guarda el identificador de la cadena, el desplazamiento y la longitud, nunca los bytes coincidentes.
- **Informe con conclusión fija:** cada informe incluye el código `evidence_not_verdict` y un texto invariable: «Una coincidencia no es un veredicto de seguridad; la ausencia de coincidencias no demuestra que un archivo desconocido sea seguro». El informe no usa etiquetas como «seguro», «limpio» o «malicioso» como conclusión. La severidad se muestra siempre en texto.
- **Reproducibilidad:** los mismos bytes, la misma versión de reglas y las mismas versiones de herramientas (`tool_versions`) producen los mismos hallazgos; el SHA-256 del contenido y el del JSON del informe quedan registrados.

## Consecuencias

- El mantenimiento de las reglas es un proceso, con propietarios y revisión, no un archivo suelto.
- Un informe antiguo sigue siendo interpretable porque indica con qué versión de reglas y de herramientas se generó.
- Si el producto llegara a dar una valoración (no es el objetivo), exigiría un ADR nuevo y un cambio explícito en la interfaz y en la conclusión del informe.

## Referencias

- [YARA: documentación](https://yara.readthedocs.io/) y [yara-python](https://github.com/virustotal/yara-python)
- [VirusTotal: estructura de los informes de resultados](https://docs.virustotal.com/docs/results-reports) (patrón de presentación, sin copiar recursos)
- [W3C WCAG 2.2: uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
