# ADR 0003: Aislamiento del worker de análisis

- **Estado:** propuesta aceptada para la versión de producción; el prototipo no analiza archivos.
- **Fecha:** 2026-12-26

## Contexto

Un analizador de archivos procesa entradas no confiables, y los analizadores (lectores de formatos, motores de reglas) han tenido fallos de seguridad. El producto es **estático**: no ejecuta el archivo. Aun así, el proceso que lo lee debe poder fallar sin comprometer nada. La especificación pide límites de memoria, CPU y tiempo, sistema de archivos temporal, usuario sin privilegios y red deshabilitada.

## Opciones consideradas

| Opción | A favor | En contra |
|---|---|---|
| **A. Un contenedor por análisis, sin red, sin privilegios y con límites** | Sencillo, reproducible, con perfiles de seguridad por defecto del motor de contenedores | Comparte el núcleo con el anfitrión: no es una frontera absoluta |
| B. Entorno de ejecución con núcleo aislado (gVisor) o microVM (Firecracker) | Frontera más fuerte para entradas hostiles | Más operación y compatibilidad limitada |
| C. Subproceso con límites de recursos (`rlimit`) y espacios de nombres | Ligero | Más fácil de configurar mal; menos aislamiento |
| D. Analizar dentro del proceso de la API | Lo más simple | Un fallo del analizador compromete la API y la base de datos |

## Decisión

Se elige la **opción A** como base, con la **opción B** como mejora prevista si alguna vez se analizan muestras no confiables de terceros. Perfil de ejecución del contenedor del worker:

| Control | Valor |
|---|---|
| Red | Deshabilitada (`--network none`) |
| Usuario | Sin privilegios (`--user 10001:10001`); motor en modo *rootless* cuando sea posible |
| Sistema de archivos | Raíz de solo lectura (`--read-only`); archivo de entrada montado en solo lectura; directorio de trabajo en memoria (`--tmpfs ...:rw,noexec,nosuid,size=...`) |
| Capacidades | Todas retiradas (`--cap-drop ALL`) y `--security-opt no-new-privileges` |
| Recursos | Límites de memoria, CPU y número de procesos (`--memory`, `--cpus`, `--pids-limit`) |
| Tiempo | Vigilancia del orquestador que detiene el contenedor al agotarse el tiempo; el escaneo YARA tiene además su propio `timeout` |
| Vida | Un contenedor por análisis, eliminado al terminar (`--rm`) |

Reglas adicionales:

- **Nunca se ejecuta el archivo**: solo se leen sus bytes. No hay emulación ni descompresión recursiva.
- **Un archivo por trabajo**, con tamaño máximo configurable y comprobado antes de lanzar el contenedor.
- **Limpieza garantizada:** el directorio temporal se borra en todos los caminos, incluida la salida anormal; una prueba lo comprueba tras un agotamiento de tiempo.
- **Imagen mínima y fijada** por huella, sin compiladores ni herramientas de red.
- **Salida acotada:** el worker devuelve un resultado JSON de tamaño máximo; cualquier otra salida se descarta.

## Consecuencias

- El plano de análisis necesita un motor de contenedores configurado con cuidado; la configuración forma parte del repositorio y de la revisión.
- Hay pruebas de aislamiento propias: intento de conexión de red, escritura fuera del directorio de trabajo y proceso que excede el límite de memoria.
- El contenedor reduce el daño de un fallo del analizador, pero no sustituye la regla principal: no ejecutar nada.

## Referencias

- [Docker: límites de recursos](https://docs.docker.com/engine/containers/resource_constraints/) y [seguridad del motor](https://docs.docker.com/engine/security/)
- [OWASP: hoja de seguridad de Docker](https://cheatsheetseries.owasp.org/cheatsheets/Docker_Security_Cheat_Sheet.html)
- [gVisor](https://gvisor.dev/docs/)
- [Firecracker](https://firecracker-microvm.github.io/)
