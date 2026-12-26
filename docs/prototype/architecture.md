# Arquitectura

```mermaid
flowchart LR
  Samples[Tres ejemplos fijos y precalculados] --> Zod[Validación de datos]
  Zod --> Report[Resumen / evidencia / metadatos]
  Report --> JSON[JSON local]
  Report --> PDF[PDF local bajo demanda]
  Report --> History[Historial acotado opcional]
```

Los únicos informes proceden de `src/fixtures.json` y tienen hashes verificables de textos fijos inofensivos. La interfaz no acepta archivos ni procesa contenidos. El historial conserva identificadores conocidos y fechas, no contenido, y se valida con Zod; se sincroniza ante eventos `storage`, sin garantía transaccional entre pestañas. jsPDF se importa solo al solicitar exportación; un error conserva el botón de JSON. Pestañas de informe con flechas, inicio y fin; el borrado usa diálogo con confirmación.

Referencias de patrones: [VirusTotal, estructura de informes](https://docs.virustotal.com/docs/results-reports); [W3C, uso del color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html) para acompañar estados con texto; [OWASP, carga de archivos](https://cheatsheetseries.owasp.org/cheatsheets/File_Upload_Cheat_Sheet.html) para controles futuros, no implementados aquí. No se copian recursos ni código de estas fuentes.
