# Arquitectura de Code Containment Lab

Este documento sigue el esquema [arc42](https://arc42.org/) en versión reducida y usa el modelo [C4](https://c4model.com/) para los diagramas. Describe dos cosas por separado, para que nadie confunda una con la otra:

- **Prototipo (hoy):** lo que el repositorio ejecuta realmente.
- **Producción (objetivo):** el diseño al que se llegaría, derivado de la [especificación](SPEC.md) y razonado en los [ADR](adr).

## 1. Objetivos y alcance

Code Containment Lab es un laboratorio de **análisis estático defensivo**: dado un archivo, calcula su huella (SHA-256), tamaño y tipo, extrae metadatos básicos, busca coincidencias con reglas YARA curadas y produce un informe que presenta **evidencia, no un veredicto**. Nunca ejecuta el archivo.

| Objetivo | Cómo se mide |
|---|---|
| El análisis es reproducible | Los mismos bytes con la misma versión de reglas y de herramientas producen los mismos hallazgos y el mismo SHA-256 |
| Nada se ejecuta | El análisis solo lee bytes; el worker no tiene red ni privilegios y un tiempo límite lo detiene |
| Lo que se publica no puede dañar | La demostración pública sirve solo informes precalculados de ejemplos sintéticos; no hay carga pública |
| El informe no sobreafirma | Todo informe distingue hallazgo de veredicto y nunca dice que un archivo es «seguro» |
| No quedan restos | Los archivos temporales se borran al terminar o al agotarse el tiempo; solo se guardan hash y metadatos |

**Fuera de alcance:** análisis dinámico, malware real en el repositorio o en un despliegue público, explotación, entorno público de ejecución y servicios antivirus comerciales.

## 2. Restricciones

- Sin ejecución de binarios, emulación ni descompresión recursiva.
- En la demostración pública, solo ejemplos sintéticos seleccionables; **sin punto de carga pública**. Los únicos puntos públicos son `/fixtures` y `/reports/{id}`.
- El worker corre únicamente en un entorno local autorizado, con límites de memoria, CPU y tiempo, sistema de archivos temporal, usuario sin privilegios y red deshabilitada.
- Las reglas YARA son curadas y no las edita ningún visitante.
- No se guardan muestras externas en el repositorio ni en la base de datos.

## 3. Contexto

```mermaid
flowchart LR
    visitor(["Visitante<br/>demostración pública"])
    analyst(["Analista<br/>entorno local autorizado"])
    lab["Code Containment Lab<br/>análisis estático<br/>e informes"]
    rules["Repositorio de reglas YARA<br/>curadas y revisadas"]
    av["Servicios antivirus comerciales<br/>fuera de alcance"]
    visitor -->|"lee informes"| lab
    analyst -->|"analiza archivos"| lab
    rules -->|"versiones de reglas"| lab
    lab -.-> av
    classDef out stroke-dasharray: 4 3,color:#5b6470
    class av out
```

## 4. Estrategia de la solución

| Decisión | Prototipo (hoy) | Producción (objetivo) | Registro |
|---|---|---|---|
| Qué ve el público | Tres informes precalculados | Informes precalculados publicados como archivos estáticos con el mismo contrato que la API | [ADR 0002](adr/0002-api-de-solo-lectura-fastapi-postgresql.md) |
| Dónde se analiza | En ningún sitio | Worker aislado en un entorno local autorizado | [ADR 0003](adr/0003-aislamiento-del-worker-de-analisis.md) |
| Cómo se detecta | Un marcador de texto fijo | Reglas YARA curadas, versionadas e inmutables | [ADR 0004](adr/0004-reglas-yara-curadas-y-hallazgo-no-veredicto.md) |
| Qué se afirma | «Evidencia, no un veredicto» | Igual, con un código de conclusión fijo en cada informe | ADR 0004 |
| Datos del prototipo | Ejemplos fijos y `localStorage` | PostgreSQL en el plano de análisis | [ADR 0001](adr/0001-informes-precalculados.md) |

## 5. Vista de bloques

### 5.1 Prototipo (hoy)

```mermaid
flowchart TB
    subgraph browser["Navegador"]
        ui["Interfaz React<br/>bandeja · informe · historial"]
        domain["Dominio y esquemas Zod<br/>domain.ts"]
        fixtures["Tres ejemplos fijos<br/>fixtures.json y textos"]
        store[("localStorage<br/>historial de 10 aperturas")]
        pdf["Exportación<br/>JSON y PDF bajo demanda"]
    end
    ui --> domain
    domain --> fixtures
    domain --> store
    ui --> pdf
```

Los únicos informes proceden de `src/fixtures.json` y tienen hashes verificables de textos fijos inofensivos. La interfaz no acepta archivos ni procesa contenidos. El historial conserva identificadores y fechas, no contenido.

### 5.2 Producción (objetivo): dos planos

```mermaid
flowchart TB
    subgraph analisis["Plano de análisis · entorno local autorizado"]
        analyst(["Analista"])
        priv["API privada FastAPI<br/>recibe, valida y encola"]
        db[("PostgreSQL<br/>análisis, reglas, hallazgos, informes")]
        worker["Worker aislado<br/>contenedor sin red ni privilegios"]
        rules["Reglas YARA<br/>versión revisada"]
    end
    subgraph publico["Plano público · portafolio"]
        cdn["Archivos estáticos<br/>fixtures.json y reports/id.json"]
        spa["SPA React<br/>solo lectura"]
    end
    visitor(["Visitante"])
    analyst --> priv
    priv --> db
    priv --> worker
    rules --> worker
    worker --> db
    db -->|"publicación revisada"| cdn
    visitor --> spa
    spa --> cdn
```

Ninguna conexión va del plano público al de análisis: la publicación es un paso explícito y revisado que exporta informes ya terminados. Así, un visitante nunca puede alcanzar el worker, la base de datos ni una ruta de carga.

## 6. Vista de ejecución

### 6.1 Apertura de un informe en el prototipo

```mermaid
flowchart TD
    pick(["Elegir un ejemplo"]) --> valid{"Identificador<br/>válido"}
    valid -->|"no"| ignore["Ignorar"]
    valid -->|"sí"| open["Abrir el informe precalculado"]
    open --> hist["Añadir al historial<br/>máximo 10, con fecha"]
    hist --> tabs["Pestañas: resumen, evidencia, metadatos"]
    tabs --> exp{"Exportar"}
    exp -->|"JSON"| json["Descargar JSON ilustrativo"]
    exp -->|"PDF"| lazy["Cargar jsPDF bajo demanda"]
    lazy -->|"error"| keep["Mantener el JSON disponible"]
    lazy -->|"correcto"| pdfok["Descargar PDF ilustrativo"]
```

### 6.2 Análisis de un archivo en el plano de análisis (objetivo)

```mermaid
sequenceDiagram
    actor A as Analista
    participant P as API privada
    participant D as PostgreSQL
    participant W as Worker aislado
    A->>P: Enviar un archivo
    P->>P: Rechazar si supera el tamano maximo o el tipo no esta permitido
    P->>D: Crear el analisis en estado recibido con la version de reglas
    P->>W: Lanzar el contenedor con el archivo en solo lectura
    Note over W: Sin red, sin privilegios, sistema de archivos de solo lectura y limites de memoria, CPU y procesos
    W->>W: Calcular SHA-256 y tamano, detectar el tipo por su contenido
    W->>W: Extraer metadatos basicos sin ejecutar nada
    W->>W: Buscar coincidencias de reglas YARA con tiempo limite
    alt Termina a tiempo
        W->>D: Guardar hallazgos y el informe, estado completado
    else Se agota el tiempo o falla
        W->>D: Registrar estado fallido con su codigo
    end
    W->>W: Borrar el directorio temporal
    P-->>A: Resultado y enlace al informe
```

El watchdog del orquestador detiene el contenedor si el tiempo se agota y borra el directorio temporal en todos los casos, también cuando el proceso termina de forma anormal.

### 6.3 Estados de un análisis (objetivo)

```mermaid
stateDiagram-v2
    [*] --> Recibido
    Recibido --> Rechazado: tamano o tipo no permitido
    Recibido --> EnCola: validado
    EnCola --> EnAnalisis: worker disponible
    EnAnalisis --> Completado: hallazgos e informe guardados
    EnAnalisis --> Fallido: error del analizador
    EnAnalisis --> TiempoAgotado: limite de tiempo
    Rechazado --> [*]
    Completado --> Publicado: revision y publicacion
    Completado --> [*]
    Fallido --> [*]
    TiempoAgotado --> [*]
    Publicado --> [*]
```

### 6.4 Publicación de un informe (objetivo)

```mermaid
sequenceDiagram
    actor R as Revisor
    participant D as PostgreSQL
    participant X as Exportador
    participant S as Sitio estatico
    R->>D: Revisar el informe y marcarlo como publicable
    R->>X: Ejecutar la publicacion
    X->>D: Leer solo informes publicables de ejemplos sinteticos
    X->>X: Validar contra el esquema y calcular el SHA-256 del JSON
    X->>S: Subir fixtures.json y reports con su identificador
    S-->>R: Informes disponibles en solo lectura
```

## 7. Vista de despliegue

- **Prototipo y plano público:** archivos estáticos en cualquier alojamiento; no hay servidor propio.
- **Plano de análisis:** una máquina local autorizada, no expuesta a Internet, con la API privada, PostgreSQL y un motor de contenedores en modo sin privilegios (*rootless*) donde sea posible. La publicación copia los informes ya terminados al plano público.

## 8. Modelo de datos

### 8.1 Prototipo: entidades de los esquemas Zod

```mermaid
erDiagram
    FIXTURE ||--o{ HISTORY_ENTRY : "se abre en"

    FIXTURE {
        string id PK "hello config marker"
        string name
        string type "text/plain application/json"
        int size "hasta 1024"
        string sha256 "64 hexadecimales"
        boolean marker
    }
    HISTORY_ENTRY {
        string id FK
        datetime at
    }
```

El historial es una lista de hasta 10 entradas (`id` y `at`); no guarda contenido.

### 8.2 Producción: modelo relacional objetivo

Las cinco entidades de la [especificación](SPEC.md).

```mermaid
erDiagram
    FIXTURE ||--o{ ANALYSIS : "se analiza en"
    RULE_VERSION ||--o{ ANALYSIS : "se aplica en"
    ANALYSIS ||--o{ FINDING : "produce"
    ANALYSIS ||--o| REPORT : "genera"

    FIXTURE {
        uuid id PK
        text slug "unico"
        text name
        text media_type
        bigint size_bytes
        char sha256 "64 hexadecimales, unico"
        text description
        boolean is_public
        timestamptz created_at
    }
    RULE_VERSION {
        uuid id PK
        text ruleset "nombre del conjunto"
        text version "semver"
        text source_commit
        char content_sha256 "huella del conjunto"
        text status "active retired"
        timestamptz published_at
    }
    ANALYSIS {
        uuid id PK
        uuid fixture_id FK "nula si no es un ejemplo"
        uuid rule_version_id FK
        char sha256 "huella del contenido analizado"
        bigint size_bytes
        text detected_type "por contenido"
        text status "received queued running completed failed timeout rejected"
        jsonb tool_versions
        text error_code
        timestamptz started_at
        timestamptz finished_at
    }
    FINDING {
        uuid id PK
        uuid analysis_id FK
        text rule_id
        text severity "informational low medium high"
        text description
        jsonb matches "identificador, desplazamiento y longitud"
    }
    REPORT {
        uuid id PK
        uuid analysis_id FK "unico"
        int format_version
        jsonb summary
        text conclusion_code "evidence_not_verdict"
        char report_sha256 "huella del JSON"
        timestamptz published_at "nula si no esta publicado"
    }
```

Restricciones principales:

- `RULE_VERSION` es inmutable: una regla cambiada es una versión nueva.
- `FINDING.matches` guarda identificador de cadena, desplazamiento y longitud, **nunca los bytes coincidentes**.
- Solo `REPORT` con `published_at` no nulo y `FIXTURE.is_public` verdadero se exportan al plano público.
- No hay columna que guarde el contenido de un archivo: solo huella y metadatos.

## 9. Conceptos transversales

| Tema | Decisión |
|---|---|
| Modelo de amenazas | Ver la tabla siguiente |
| Contrato público | `GET /fixtures` y `GET /reports/{id}`, de solo lectura, con esquema versionado |
| Honestidad del informe | Texto fijo en cada informe: una coincidencia no es un diagnóstico y la ausencia de coincidencias no demuestra seguridad |
| Observabilidad | Registros del plano de análisis con identificador de análisis, estado y duración; sin contenido de archivos |
| Seguridad del código | Dependencias fijadas, auditoría en CI, reglas revisadas con casos de prueba positivos y negativos inofensivos |
| Accesibilidad | WCAG 2.2 AA: severidad en texto, no solo color; pestañas con teclado completo |

### Amenazas y controles

| Amenaza | Control |
|---|---|
| Un archivo malicioso explota el analizador | Contenedor sin red, sin privilegios, de solo lectura y con límites; el análisis no ejecuta el contenido ([ADR 0003](adr/0003-aislamiento-del-worker-de-analisis.md)) |
| Un archivo comprimido agota los recursos | Sin descompresión recursiva; tamaño máximo; límites de memoria y de tiempo |
| Un visitante sube un archivo | No existe punto de carga público |
| Una regla maliciosa o ineficiente consume CPU | Reglas curadas y revisadas; tiempo límite de escaneo; los visitantes no editan reglas |
| Un informe se manipula tras publicarse | Huella SHA-256 del JSON y publicación desde la base de datos, no desde ediciones manuales |
| Fuga de datos | Solo hash y metadatos; temporales borrados; ninguna muestra externa en la base de datos ni en el repositorio |
| Se interpreta una coincidencia como diagnóstico | Conclusión fija «evidencia, no un veredicto» en cada informe y en la interfaz |

## 10. Calidad

| Escenario | Respuesta esperada |
|---|---|
| Dos ejemplos inofensivos | Hashes reproducibles y las coincidencias esperadas |
| Un archivo de prueba inválido | Rechazado en local con un código de error |
| Un análisis agota el tiempo | El contenedor se detiene, se limpian los temporales y el estado es `timeout` |
| La demostración pública recibe una petición de carga | No existe la ruta |
| El informe de un ejemplo sin coincidencias | Dice que no hubo coincidencias, sin afirmar que sea seguro |

## 11. Riesgos y deuda técnica

| Riesgo | Mitigación |
|---|---|
| El aislamiento por contenedor no es una frontera absoluta | Defensa en profundidad: sin ejecución, sin red, perfiles de seguridad; evaluar un entorno de ejecución más aislado si se analizan muestras no confiables |
| Las reglas curadas dan falsos positivos o negativos | Informe como evidencia; versiones de reglas inmutables; casos de prueba por regla |
| La publicación manual puede cometer errores | El exportador valida contra el esquema y solo lee informes marcados como publicables |
| La detección del tipo por contenido es imperfecta | Se informa el tipo detectado y el declarado por separado |

## 12. Glosario

- **Análisis estático:** examinar los bytes de un archivo sin ejecutarlo.
- **YARA:** lenguaje de reglas para describir patrones en archivos.
- **Hallazgo (finding):** coincidencia de una regla con el contenido.
- **Veredicto:** afirmación de que un archivo es seguro o peligroso; este producto no la emite.
- **Ejemplo (fixture):** archivo sintético e inofensivo usado en la demostración.
- **Plano de análisis y plano público:** entornos separados; el segundo solo lee informes ya publicados.
