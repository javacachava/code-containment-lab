# Sistema visual — Code Containment Lab

La identidad vigente es un banco de evidencias de luz: papel hueso `#ECE5D3`, tinta `#14171A`, cinta amarilla `#F3B61F`, etiquetas kraft `#DCC391`, naranja de alerta `#D9421A` y verde azulado de limpio `#0F6F66`. Archivo variable e IBM Plex Mono se alojan localmente y sus licencias SIL OFL están en `app-vite/public/assets/`. El isotipo, favicon y variantes monocromáticas derivan de `logo.svg`, que permanece intacto.

La interfaz separa selección, resumen, evidencia, metadatos e historial. Hay estados de foco, pestañas accesibles mediante flechas y diseño adaptable; movimiento reducido respeta la preferencia del sistema. La documentación consultada de VirusTotal figura en `../../INVESTIGACION-FASE-01.md`; se adoptó la separación de evidencia y reporte sin copiar interfaz ni activos.

## Revisión visual · 1 diciembre 2026

La superficie del laboratorio incorpora capas verdes, cuadrícula y relieve de instrumentos para distinguir selección, evidencia e historial. Se conserva el texto que explica que los ejemplos no son veredictos. Referencias: [VirusTotal: falsos positivos](https://docs.virustotal.com/docs/false-positive) y [W3C: uso de color](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

## Identidad de banco de evidencias · 24 diciembre 2026

El primer diseño era un panel verde sobre negro con la misma estructura que otras demos, y solo cambiaba el tono. Se rehízo como un banco de trabajo forense en papel: bordes duros con sombra desplazada, sellos de goma para el estado, cinta de precaución en la franja de aviso, etiquetas kraft para la bandeja de ejemplos y pestañas tipo carpeta para el informe. El volcado hexadecimal del archivo y una lupa dibujada en SVG enseñan qué se está analizando, y los aciertos se marcan con amarillo de cinta y texto de tinta (contraste 9,87:1) en lugar de naranja. Las etiquetas decorativas en mayúsculas y los números 01/02/03 se eliminaron porque no indicaban una secuencia. El ancho del contenido se limita a 1240 px y los puntos de corte son 980, 620 y 440 px. El texto sobre kraft usa siempre tinta porque la tinta atenuada y el naranja de alerta no alcanzan 4,5:1 sobre ese fondo. No cambió ninguna regla de negocio: los tres ejemplos, sus hashes y los textos de límites son los mismos.
