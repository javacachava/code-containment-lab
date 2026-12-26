# ADR 0001 · ejemplos precalculados

**Decisión:** limitar la interfaz pública de revisión a tres ejemplos inofensivos con metadatos y marcadores conocidos. No incorporar carga, ejecución, análisis, reglas editables ni diagnósticos. **Consecuencia:** los recorridos son verificables sin procesar datos externos, pero la interfaz no demuestra el worker, motor de reglas, aislamiento, búsqueda de análisis reales o backend futuros previstos en `SPEC.md`. Ninguna ausencia o presencia de un marcador identifica seguridad de un archivo.
