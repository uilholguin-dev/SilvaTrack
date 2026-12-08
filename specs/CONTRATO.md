# SilvaTrack — Contrato de especificación (Spec-Driven Development)

Versión 1.0 · 3 de diciembre de 2026 · Aprobado por Uildeman Holguín

Fuente viva: [https://claude.ai/artifact/Si2cP5iNre5tCraoRobNEi](https://claude.ai/artifact/Si2cP5iNre5tCraoRobNEi)

## 1. Propósito y alcance

SilvaTrack es una app móvil que funciona sin conexión para el inventario y seguimiento del arbolado urbano. Sus registros salen listos para cargarlos en el SAU (Sistema de Árbol Urbano) de Medellín y el Área Metropolitana. Este documento es el contrato de especificación: nada se programa si no está aquí, y nada se da por terminado sin pasar sus criterios de aceptación.

**Problema que resuelve.** Hoy el contratista mide en campo y digita después en el SAU, que solo funciona en línea, sobre un visor web y con formularios largos. SilvaTrack captura en campo con GPS, mapa sin conexión y fotos, valida en el momento con las reglas del SAU y exporta o sincroniza después.

**Objetivo: mejorar el SAU.** SilvaTrack no reemplaza el sistema oficial; corrige sus puntos débiles en campo y en revisión. Estas son las mejoras que se comprometen, observadas en el visor actual (diciembre de 2026):

| Aspecto | SAU hoy | SilvaTrack |
| --- | --- | --- |
| Captura en campo | Formulario web, requiere conexión | App móvil sin conexión, sincroniza después |
| Ubicación del árbol | Se digita o se marca en un visor de escritorio | GPS del celular + mapa MBTiles sin conexión, con precisión registrada |
| Validación | Errores detectados por el interventor después | Campos obligatorios según el tipo de intervención, validados al guardar |
| Especies | Listas desplegables de \~1.750 nombres | Búsqueda difusa por nombre común o científico, con las últimas usadas primero |
| DAP con varios tallos | Cálculo manual | Varias CAP por individuo; el DAP equivalente se calcula solo |
| Fotos | Se cargan después desde el computador | Cámara integrada con fecha, hora y coordenada en la foto |
| Revisión | Uno a uno en el visor web | Bandeja del interventor con filtros, mapa y aprobación en lote con observación |
| Integración | Sin API pública; exportes Excel, PDF y Shp | API REST documentada (OpenAPI) + exportes compatibles con el SAU |
| Interfaz | Visor de escritorio, no pensado para celular | Diseño para celular, una mano y pleno sol |

**Dentro del alcance (v1)**

- Proyectos de inventario (un contrato o una zona) con su mapa base sin conexión (MBTiles).
- Captura de individuos: punto GPS, especie, dendrometría, fenología, estado, riesgo, daños, recomendaciones y fotos.
- Registro de intervenciones por individuo, con los 37 tipos del catálogo SAU.
- Validación de campos obligatorios según el tipo de intervención (Tabla 1 de la Guía SAU 2025).
- Flujo de revisión Contratista → Interventor → Funcionario.
- Exportación a Excel/CSV, Shapefile/GeoJSON y ficha técnica PDF por árbol.
- Sincronización con un servidor central cuando hay señal.

**Fuera del alcance (v1)**

- Escribir directamente en el SAU: no tiene API pública, así que se entrega un archivo compatible.
- Inventarios forestales rurales por parcelas (capítulo 7 de la guía): pasan a la fase 3.
- Portal ciudadano público.

**Reglas del contrato (Spec-Driven Development)**

1. La especificación manda: el código sigue al documento, no al revés. Si cambia una regla, primero se cambia aquí.
2. Cada requisito tiene un ID (RF-xx, RNF-xx, VAL-xx) y al menos un criterio de aceptación que se pueda probar.
3. Cada criterio de aceptación se convierte en una prueba automática antes de escribir la funcionalidad.
4. El modelo de datos y la API son contratos versionados: un cambio que rompa la compatibilidad sube la versión mayor.
5. Fuente de verdad del dominio: [SAU Medellín](https://www.medellin.gov.co/sau/) y la Guía de Medición y Registro SAU 2025.

## 2. Actores y flujo de aprobación

SilvaTrack usa los mismos cinco perfiles del SAU, más un rol técnico de campo que mide pero no firma.

**Decisión (3 dic 2026): la v1 tiene un solo rol, el Contratista.** El Contratista crea los proyectos, ingresa los datos en campo, los revisa y los exporta. Donde este documento dice Técnico o Administrador, en la v1 se refiere al Contratista. El flujo v1 es Borrador → Revisado → Exportado al SAU, y un registro revisado se puede reabrir con una observación. El Interventor, el Funcionario y el Ciudadano pasan a la fase 2. El modelo de datos ya guarda el usuario y el estado del flujo para no migrar después. El diagrama muestra el flujo completo, que es el destino.

| Perfil | Qué hace en SilvaTrack | Puede aprobar |
| --- | --- | --- |
| Administrador | Crea proyectos y contratos, asigna usuarios y carga catálogos | No |
| Contratista | Responde por el contrato: envía a revisión, corrige devoluciones | No |
| Técnico de campo | Captura individuos e intervenciones sin conexión | No |
| Interventor | Revisa uno a uno; da visto bueno (VB) o devuelve con observación | VB |
| Funcionario | Revisa lo que tiene VB; aprueba o devuelve | Sí |
| Ciudadano | Consulta la ficha pública de un árbol aprobado (fase 3) | No |

> Diagrama «Estados de un registro · 5 estados, 2 revisiones»: ver el [documento original](https://claude.ai/artifact/Si2cP5iNre5tCraoRobNEi).

Un registro devuelto vuelve a Ingreso cuando el contratista lo corrige; nunca salta una revisión. «Eliminado» es un borrado lógico que solo hace el Administrador y queda auditado.

## 3. Historias de usuario y criterios de aceptación

Son 18 historias en 7 épicas. Cada criterio se escribe como Dado / Cuando / Entonces y se convierte en una prueba automática con el mismo ID. La prioridad usa MoSCoW: M = obligatoria en la v1, S = debería ir, C = puede esperar.

### E1. Proyectos y mapa sin conexión

**HU-01 · Crear proyecto (M).** Como Administrador quiero crear un proyecto con nombre, contrato, municipio y plantilla para organizar el inventario por contrato.

- CA-01.1 Dado un nombre vacío, cuando pulso Crear, entonces la app no guarda y marca el campo.
- CA-01.2 Dado un contrato que ya existe en otro proyecto activo, cuando guardo, entonces se pide confirmación.
- CA-01.3 Dado un proyecto creado, cuando vuelvo al Panel, entonces aparece con 0 individuos.
- CA-01.4 Dado un nombre que ya usa otro proyecto del Contratista (sin importar mayúsculas ni espacios), cuando guardo, entonces se rechaza y se marca el campo (regla `nombre único` de la sección 4; en la v1 la organización es el Contratista).

**HU-02 · Cargar mapa MBTiles (M).** Como Técnico quiero cargar un archivo .mbtiles para ver la ortofoto sin señal.

- CA-02.1 Dado un .mbtiles válido de hasta 2 GB, cuando lo cargo, entonces el mapa se ve en modo avión.
- CA-02.2 Dado un archivo que no es MBTiles (no es SQLite, le faltan las tablas `tiles` o `metadata`, o no tiene teselas), cuando lo cargo, entonces se rechaza con un mensaje claro.
- CA-02.3 Dado un MBTiles vectorial (PBF), cuando lo cargo, entonces se rechaza porque el mapa solo dibuja imágenes PNG, JPG o WEBP (D-07).
- CA-02.4 Dado un archivo de más de 2 GB, cuando lo cargo, entonces se rechaza antes de copiarlo (D-07).
- CA-02.5 Dado un MBTiles válido, cuando se extrae, entonces cada tesela queda en `tiles/{proyecto}/{z}/{x}/{y}.{formato}` con la fila Y invertida (TMS a XYZ) y un `metadata.json` con formato, zooms y límites (D-07).
- CA-02.6 Dado un proyecto ya creado sin ortofoto, cuando abro su tarjeta en el Panel, entonces puedo cargarla desde ahí (D-07).

**HU-03 · Ver panel (M).** Como Contratista quiero ver los proyectos con el total de individuos y su estado para saber el avance.

- CA-03.1 Dado un proyecto con 242 individuos, cuando abro el Panel, entonces ve «242 árboles en base» y el desglose por estado.
- CA-03.2 Dado un individuo con varias intervenciones, cuando abro el Panel, entonces cuenta en el estado de su intervención más reciente (D-05).
- CA-03.3 Dado un individuo sin intervenciones, cuando abro el Panel, entonces cuenta como Borrador (D-05).
- CA-03.4 Dado un individuo eliminado (`deleted_at`), cuando abro el Panel, entonces no se cuenta ni en el total ni en el desglose (D-05).

### E2. Captura del individuo

**HU-04 · Capturar punto (M).** Como Técnico quiero marcar el árbol con el GPS para ubicarlo sin digitar coordenadas.

- CA-04.1 Dado un GPS con precisión de 10 m o menos, cuando pulso Capturar punto, entonces se guardan la latitud, la longitud, la precisión y la hora.
- CA-04.2 Dado una precisión peor que 10 m, cuando capturo, entonces se pide confirmar o ajustar el punto en el mapa.
- CA-04.3 Dado un punto a menos de 1 m de otro individuo del proyecto, cuando guardo, entonces se avisa de un posible duplicado.

**HU-05 · Código automático (M).** Como Técnico quiero que cada individuo reciba un código consecutivo (ARB-001) editable para no llevar la cuenta a mano.

- CA-05.1 Dado que el último código es ARB-041, cuando creo un individuo, entonces recibe ARB-042.
- CA-05.2 Dado un código editado que ya existe en el proyecto, cuando guardo, entonces se rechaza.
- CA-05.3 Dado un proyecto sin individuos, cuando creo el primero, entonces recibe ARB-001 (D-06).
- CA-05.4 Dado que el último código es ARB-999, cuando creo un individuo, entonces recibe ARB-1000 (D-06).
- CA-05.5 Dado un código editado fuera del formato (ARB-041A), cuando calculo el siguiente, entonces no cuenta para el consecutivo (D-06).
- CA-05.6 Dado un código que solo cambia en mayúsculas o espacios, o que es de un individuo eliminado, cuando guardo, entonces se rechaza como repetido (D-06).

**HU-06 · Buscar especie (M).** Como Técnico quiero escribir parte del nombre común o científico y elegir la especie para registrarla sin errores.

- CA-06.1 Dado el texto «guaya», cuando escribo, entonces aparecen las especies que coinciden en menos de 300 ms, sin conexión.
- CA-06.2 Dado una especie elegida, entonces se llenan solos la familia, el nombre común y la procedencia.

**HU-07 · Dendrometría (M).** Como Técnico quiero registrar la altura total, la altura de copa, el número de tallos y una CAP por tallo para que el DAP se calcule solo.

- CA-07.1 Dado 1 tallo con CAP de 94,2 cm, cuando guardo, entonces el DAP queda en 30,0 cm (CAP / π).
- CA-07.2 Dado 3 tallos, entonces la app pide 3 CAP y calcula el DAP equivalente como √(Σ DAP²).
- CA-07.3 Dado una altura de copa mayor que la altura total, cuando guardo, entonces se rechaza.

**HU-08 · Estado, fenología y riesgo (M).** Como Técnico quiero marcar el estado, la fenología (florecido, fructificado, defoliado), el riesgo, los agentes y síntomas de daño y las recomendaciones usando los catálogos del SAU.

- CA-08.1 Dado cada catálogo, entonces sus opciones son las mismas del SAU (sección 4).

**HU-09 · Fotos (M).** Como Técnico quiero tomar entre 1 y 6 fotos por visita con fecha y coordenada para evidenciar el trabajo.

- CA-09.1 Dado una foto tomada, entonces se guarda comprimida a 1600 px como máximo, con la fecha y la coordenada en sus metadatos y estampadas en la imagen.

### E3. Intervenciones

**HU-10 · Registrar intervención (M).** Como Técnico quiero elegir el tipo de intervención (37 tipos del SAU) y diligenciar solo lo que exige ese tipo.

- CA-10.1 Dado el tipo Tala, entonces no se piden especie ni dendrometría, y sí estado, riesgo, recomendaciones y foto (sección 5).
- CA-10.2 Dado un individuo con intervenciones, cuando abro su ficha, entonces las veo en orden cronológico.

### E4. Validación

**HU-11 · Validar al guardar (M).** Como Contratista quiero que la app no permita enviar un registro incompleto para no recibir devoluciones.

- CA-11.1 Dado un campo obligatorio vacío, cuando pulso Finalizar registro, entonces se señala el campo y el registro sigue en Borrador.
- CA-11.2 Dado un valor fuera de rango (por ejemplo, una altura mayor de 60 m), entonces se pide confirmarlo.

### E5. Sincronización

**HU-12 · Sincronizar (M).** Como Técnico quiero que los registros se envíen solos cuando haya señal para no perder trabajo.

- CA-12.1 Dado 50 registros en Borrador listos y señal disponible, cuando sincronizo, entonces pasan a Ingreso y se suben las fotos.
- CA-12.2 Dado un corte de red a mitad de la sincronización, entonces no se duplica ni se pierde ningún registro (idempotencia).
- CA-12.3 Dado un conflicto (el mismo registro editado en dos equipos), entonces gana la versión del servidor y la otra queda como copia para revisar.

### E6. Revisión (v1: solo el contratista)

**HU-19 · Revisión antes de exportar (M, v1).** Como Contratista quiero revisar en lista y en mapa todo lo que ingresé, y marcarlo como revisado, para entregar al SAU solo información verificada.

- CA-19.1 Dado un registro completo, cuando lo marco Revisado, entonces queda bloqueado para edición, con la fecha y la hora.
- CA-19.2 Dado un registro revisado con un error, cuando lo reabro, entonces la observación es obligatoria y el registro vuelve a Borrador; el cambio queda en la auditoría.
- CA-19.3 Dado un filtro por fecha, tipo de intervención o estado, cuando lo aplico, entonces la lista y el mapa muestran lo mismo.
- CA-19.4 Dado registros revisados y sin revisar, cuando exporto (HU-16), entonces solo salen los revisados.

**HU-13 · Bandeja del interventor (fase 2).** Como Interventor quiero ver los registros en Ingreso en lista y en mapa, con filtros, para revisarlos uno a uno.

- CA-13.1 Dado un registro revisado, cuando doy VB, entonces pasa a VB Interventor con mi usuario y la hora.
- CA-13.2 Dado un rechazo, entonces la observación es obligatoria y el registro vuelve al contratista.

**HU-14 · Aprobación en lote (fase 2).** Como Funcionario quiero aprobar varios registros con VB a la vez para ahorrar tiempo.

- CA-14.1 Dado 20 registros seleccionados, cuando apruebo, entonces los 20 quedan Aprobados con una sola observación y cada uno conserva su auditoría.

**HU-15 · Historial y auditoría (M).** Como Funcionario quiero ver quién cambió qué y cuándo en cada registro.

- CA-15.1 Dado cualquier cambio de estado o de dato, entonces queda en el historial con usuario, fecha, valor anterior y valor nuevo.

### E7. Salidas

**HU-16 · Exportar al SAU (M).** Como Contratista quiero exportar lo aprobado en Excel/CSV con las columnas del SAU para cargarlo sin redigitar.

- CA-16.1 Dado un proyecto con registros aprobados, cuando exporto, entonces el archivo trae las columnas y los valores de catálogo del SAU.

**HU-17 · Exportar SIG (S).** Como Funcionario quiero exportar en GeoJSON y Shapefile en MAGNA-SIRGAS para analizarlo en QGIS o ArcGIS.

**HU-18 · Ficha técnica PDF (S).** Como Contratista quiero generar la ficha del árbol (información general, galería e intervenciones) con el mismo esquema que la ficha del SAU.

## 4. Modelo de datos (contrato de datos v1.0)

Ocho entidades. Todas usan UUID v7 generado en el celular para poder crear registros sin conexión, más `created_at`, `updated_at`, `version` (entero que sube en cada cambio) y `deleted_at` (borrado lógico). Las coordenadas se guardan en WGS84 (EPSG:4326) y se exportan en MAGNA-SIRGAS Origen Nacional (EPSG:9377).

| Entidad | Campos clave | Reglas |
| --- | --- | --- |
| `proyecto` | nombre, contrato, municipio, comuna?, plantilla, mbtiles\_ref, estado (activo/cerrado) | contrato obligatorio; nombre único por organización |
| `individuo` | proyecto\_id, codigo (ARB-###), codigo\_sau?, especie\_id, forma\_crecimiento, procedencia, estado\_madurez, tipo\_arbol, ubicacion, localizacion, geom (punto), precision\_m | codigo único por proyecto; geom obligatoria |
| `intervencion` | individuo\_id, tipo\_intervencion, intervenciones\_secundarias\[\], fecha, actor, operador, estado\_flujo, observacion, aiev? | una o más por individuo; estado\_flujo según la sección 2 |
| `medicion` | intervencion\_id, altura\_total\_m, altura\_copa\_m, diametro\_copa\_m, n\_tallos, cap\_cm\[\], dap\_cm (calculado) | dap\_cm = √(Σ (cap/π)²); 0 < altura ≤ 60 |
| `condicion` | intervencion\_id, estado\_arbol, fenologia{florecido, fructificado, defoliado}, riesgo, agentes\_dano\[\], sintomas\_dano\[\], entorno, recomendaciones\[\] | valores solo de catálogo |
| `foto` | intervencion\_id, uri\_local, url\_remota, tomada\_en, geom, sha256 | 1 a 6 por intervención; se sube después del registro |
| `especie` | nombre\_cientifico, nombres\_comunes\[\], familia, habito\_crecimiento, tipo\_origen, activo | catálogo de 813 especies tomado del módulo Buscar Especies del SAU |
| `auditoria` | entidad, entidad\_id, accion, usuario\_id, antes (JSON), despues (JSON), ocurrido\_en | solo se agrega; nunca se edita |

**Catálogos (tabla `catalogo`: tipo, codigo, etiqueta, activo).** Se cargan los del SAU:

- **Tipo de intervención (37):** Aplicación de material vegetal picado, Cerramiento, Cicatrización, Control fitosanitario, Drenaje del terreno, Drench, Duchas, Eliminación de cerramiento, Eliminación de piso duro, Endoterapia, Fertilización, Inhibidores de crecimiento, Inventario inicial, Limpieza, Mantenimiento, Monitoreo de variables dasométricas, Plateo, Poda de aclareo, Poda de corrección, Poda de estabilidad – compensación, Poda de formación, Poda de mantenimiento, Poda de raíces, Poda de realce, Poda de reducción de copa, Poda en túnel, Poda en V, Podas, Reconstrucción de andén, Retiro de árbol volcado, Siembra, Tala, Tomografía, Trasplante, Tutor, Visita AMVA, Visita del municipio por árbol en riesgo.
- **Tipo de árbol:** Común, Especial, Patrimonio Cultural.
- **Municipio:** Barbosa, Bello, Caldas, Copacabana, Envigado, Girardota, Itagüí, La Estrella, Medellín, Sabaneta.
- **Estado del flujo:** Borrador, Ingreso, VB Interventor, Aprobado, No aprobado por el interventor, No aprobado por el funcionario, Eliminado.
- **Rangos de consulta:** altura 0–4, 4–8, 8–12, 12–16, >16 m · DAP 0–10, 10–30, 30–50, 50–80, 80–100, >100 cm.
- **Por confirmar con la guía (cap. 2 y 4):** forma de crecimiento, procedencia, estado de madurez, ubicación, localización, estado del árbol, riesgo, agentes y síntomas de daño, entorno y recomendaciones. Ver la sección de decisiones abiertas.

## 5. Reglas de validación por tipo de intervención

El formulario muestra y exige solo los campos que marca esta matriz, tomada de la Tabla 1 de la Guía SAU 2025 (pág. 65). La matriz vive en el código como un archivo de configuración (`specs/rules/obligatorios.json`) y se prueba contra esta tabla. La tabla original es una imagen y se transcribió a ojo: hay que verificarla antes del sprint 2.

| Variable (numeral de la guía) | Limpieza | Siembra | Inventario inicial | Trasplante | Tala | Poda | Monitoreo | Retiro de árbol volcado |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Especie (2.2) |  | X | X |  |  |  |  | X |
| Nombre común (2.3) |  | X | X |  |  |  |  | X |
| Procedencia (2.4) |  | X | X |  |  |  |  | X |
| Ubicación (2.7) |  | X | X | X |  |  |  | X |
| Altura total (3.1.1) |  | X | X | X |  |  | X | X |
| Altura de copa (3.1.2) |  | X | X | X |  |  | X | X |
| DAP (3.1.3) |  | X | X | X |  |  | X | X |
| Tipo de intervención (4.1) | X | X | X | X | X | X | X | X |
| Intervenciones secundarias (4.3) | X |  | X |  |  | X |  |  |
| Estado del árbol (4.4) | X | X | X | X | X | X | X | X |
| Riesgo (4.5) | X |  | X |  | X | X | X |  |
| Agente de daño mecánico (4.6) | X | X | X | X | X | X | X |  |
| Síntomas de daño mecánico (4.7) | X | X | X | X | X | X | X |  |
| Recomendaciones (4.9) | X | X | X | X | X | X | X | X |
| Fotografía (5) | X | X | X | X | X | X | X | X |

**Reglas generales**

- **VAL-01** Los tipos de poda (Poda de aclareo, de corrección, en V, etc.) usan la columna Poda; los demás tipos del catálogo usan la columna Limpieza hasta que se definan sus propias reglas.
- **VAL-02** 0 < altura de copa ≤ altura total ≤ 60 m; un valor por encima de 40 m pide confirmación.
- **VAL-03** CAP entre 1 y 1.500 cm; el número de valores de CAP es igual al número de tallos.
- **VAL-04** La fecha de la intervención no puede ser futura ni anterior a la fecha de inicio del contrato.
- **VAL-05** Rechazar o no aprobar exige una observación de al menos 10 caracteres.
- **VAL-06** Un individuo talado o retirado no acepta intervenciones nuevas, salvo una Siembra de reposición vinculada.
- **VAL-07** La misma validación corre en el celular y en el servidor, con un solo esquema compartido (Zod).

## 6. Contrato de API y sincronización sin conexión

Es una API REST versionada en `/api/v1`, descrita en `specs/api/openapi.yaml`. Ese archivo es el contrato: el cliente y los mocks se generan de él, y una prueba de contrato falla si la implementación se aparta. La autenticación usa JWT con renovación, y los permisos se aplican por fila según el perfil y el proyecto.

| Método y ruta | Uso | Perfil |
| --- | --- | --- |
| `POST /auth/login` · `POST /auth/refresh` | Inicia sesión y renueva el token | Todos |
| `GET /catalogos?desde={version}` | Catálogos y especies cambiados desde una versión | Todos |
| `GET /proyectos` · `POST /proyectos` | Lista y crea proyectos | Admin crea; los demás ven los suyos |
| `POST /sync/push` | Sube un lote de cambios: `{cambios:[{entidad, id, version, op, datos}]}` | Técnico, Contratista |
| `GET /sync/pull?desde={cursor}` | Baja los cambios hechos por otros desde el cursor | Técnico, Contratista |
| `POST /fotos/{id}` | Sube la foto en multipart; se puede reintentar sin duplicar (sha256) | Técnico |
| `GET /revision?estado=Ingreso&proyecto=` | Bandeja de revisión paginada | Interventor, Funcionario |
| `POST /intervenciones/{id}/transicion` | `{accion: vb\|aprobar\|rechazar, observacion}` | Interventor, Funcionario |
| `GET /exportes/{proyecto}?formato=sau-xlsx\|csv\|geojson\|shp` | Exportes | Contratista, Funcionario |
| `GET /individuos/{id}/ficha.pdf` | Ficha técnica | Todos los de ese proyecto |

**Reglas de sincronización**

1. El celular es la fuente de verdad mientras el registro esté en Borrador; desde Ingreso lo es el servidor.
2. Cada cambio local entra en una cola (outbox) con su id y su versión. El push es idempotente: el mismo cambio enviado dos veces se aplica una sola vez.
3. Conflicto = versión del servidor mayor que la versión de base del cambio. Gana el servidor, la copia local se guarda como conflicto y el usuario decide.
4. Las fotos se suben aparte, después de confirmar su registro, con reintentos de espera creciente (1 s, 2 s, 4 s… hasta 5 min).
5. Respuestas de error con el formato estándar de RFC 9457 (`application/problem+json`).

## 7. Requisitos no funcionales y arquitectura

La propuesta es TypeScript de punta a punta: un solo lenguaje y un solo esquema de validación compartido entre el celular, la API y el panel. Es la propuesta por defecto y se puede cambiar en las decisiones abiertas.

> Diagrama «Arquitectura · 4 componentes»: ver el [documento original](https://claude.ai/artifact/Si2cP5iNre5tCraoRobNEi).

El celular nunca habla directo con la base de datos: toda escritura pasa por la API, que aplica las reglas de la sección 5 y el flujo de la sección 2.

| ID | Requisito | Meta medible |
| --- | --- | --- |
| RNF-01 | Funciona sin conexión | 100% de la captura en modo avión; 5.000 individuos por proyecto sin degradación |
| RNF-02 | Rendimiento | Abrir el formulario en menos de 1 s; buscar una especie en menos de 300 ms en un Android de gama baja (3 GB de RAM) |
| RNF-03 | Batería | Una jornada de 8 h con GPS intermitente consume menos del 40% |
| RNF-04 | Precisión | Guarda la precisión del GPS en cada punto; meta de 5 m o menos en campo abierto |
| RNF-05 | Seguridad | HTTPS, JWT de 15 min con renovación, RLS por proyecto, datos locales cifrados |
| RNF-06 | Privacidad | Cumple la Ley 1581 de 2012; las fotos no deben mostrar rostros identificables |
| RNF-07 | Usabilidad | Uso con una mano, botones de 48 px o más, contraste AA a pleno sol, todo en español |
| RNF-08 | Trazabilidad | Auditoría del 100% de los cambios (HU-15) |
| RNF-09 | Calidad | 80% o más de cobertura en dominio y validación; todos los CA automatizados |
| RNF-10 | Plataformas | Android 9 o superior primero; iOS en la fase 2 |

## 8. Plan de entregas y Definition of Done

La v1 (solo el Contratista) se entrega en 4 sprints de 2 semanas después de una semana de bases. Las duraciones son estimaciones y se ajustan al cerrar la fase 0.

> Diagrama «Hoja de ruta · 4 fases, 3 puertas»: ver el [documento original](https://claude.ai/artifact/Si2cP5iNre5tCraoRobNEi).

Cada fase se abre solo si pasa su puerta: las specs aprobadas abren la fase 1, y un piloto en campo de 50 árboles sin errores de validación abre la fase 2.

| Sprint (fase 1) | Historias | Entregable que se puede probar |
| --- | --- | --- |
| S1 | HU-01, HU-02, HU-03, HU-04, HU-05 | Crear un proyecto, ver el mapa sin señal y marcar puntos |
| S2 | HU-06, HU-07, HU-08, HU-09, HU-11 | Formulario completo con validación y fotos |
| S3 | HU-10, HU-12, HU-15 | Intervenciones, sincronización y auditoría |
| S4 | HU-19, HU-16 + piloto | Revisión, exporte compatible con el SAU y piloto en campo |

**Definition of Done (aplica a cada historia)**

- Todos sus criterios de aceptación tienen una prueba automática con el mismo ID y pasan en CI.
- El código cumple la spec; si hubo que cambiar algo, la spec se actualizó primero, en el mismo PR.
- `openapi.yaml` y el esquema Zod están al día; la prueba de contrato pasa.
- Se probó en un Android de gama baja en modo avión.
- Hay cobertura de 80% o más en dominio y validación, sin errores de lint ni de tipos.
- El CHANGELOG está actualizado y, si hubo una decisión de arquitectura, tiene su ADR.
- Otra persona (o un agente revisor) aprobó el PR.

## 9. Documentación del desarrollo

La documentación vive en el repositorio, junto al código, y este documento se copia a `specs/CONTRATO.md` como versión 1.0. Cada historia tiene su archivo de spec, y una herramienta de IA (Claude Code) trabaja leyendo primero `specs/` y `CLAUDE.md`.

```
silvatrack/
├── CLAUDE.md               # reglas para el agente: leer specs/ antes de codificar
├── README.md               # qué es, cómo correrlo en 5 min
├── CHANGELOG.md
├── specs/
│   ├── CONTRATO.md         # este documento (v1.0)
│   ├── historias/HU-01-crear-proyecto.md … HU-19.md
│   ├── api/openapi.yaml
│   ├── datos/modelo.md + schema.sql
│   ├── rules/obligatorios.json   # matriz de la sección 5
│   └── catalogos/*.csv           # intervenciones, especies, municipios
├── docs/
│   ├── adr/0001-typescript-de-punta-a-punta.md
│   ├── glosario.md
│   └── manual-contratista.md
├── apps/mobile/            # Expo
├── apps/web/               # panel Next.js + API /api/v1 (route handlers)
└── packages/shared/        # esquemas Zod, tipos, reglas
```

**Plantilla de historia (`specs/historias/HU-xx.md`)**

```markdown
# HU-07 · Dendrometría
Prioridad: M · Sprint: S2 · Estado: Lista para desarrollo

Como Contratista quiero registrar altura total, altura de copa, número de tallos y una CAP por tallo, para que el DAP se calcule solo.

## Criterios de aceptación
- CA-07.1 Dado 1 tallo con CAP 94,2 cm, cuando guardo, entonces DAP = 30,0 cm.
- CA-07.2 Dado 3 tallos, entonces se piden 3 CAP y DAP = √(Σ DAP²).
- CA-07.3 Dado altura de copa > altura total, cuando guardo, entonces se rechaza.

## Datos y reglas
Entidad: medicion · Reglas: VAL-02, VAL-03

## Fuera de alcance
Diámetro de copa (fase 2).
```

**Plantilla de PR**

- Historia: HU-xx · Criterios cubiertos: CA-xx.1, CA-xx.2
- ¿Cambia la spec? Sí/No (si sí, enlace al diff de `specs/`)
- ¿Cambia el contrato de la API? Sí/No (si sí, nueva versión de `openapi.yaml`)
- Evidencia: captura o video en un Android en modo avión

**ADR (registro de decisiones de arquitectura)**: una página con contexto, decisión, alternativas y consecuencias. Primeros ADR: 0001 TypeScript de punta a punta · 0002 Expo frente a Flutter · 0003 Supabase como backend · 0004 Estrategia de sincronización (outbox + versión).

**Glosario mínimo**

| Término | Significado |
| --- | --- |
| Individuo | Un árbol, palma, arbusto o helecho registrado, con código propio |
| Intervención | Una acción sobre un individuo en una fecha (siembra, poda, tala, etc.) |
| CAP / DAP | Circunferencia y diámetro del tronco a 1,3 m del suelo (DAP = CAP / π) |
| MBTiles | Archivo con teselas de mapa para usarlo sin conexión |
| AIEV | Campo del SAU que aparece en la ficha de intervenciones (significado por confirmar) |
| VB | Visto bueno del interventor (fase 2) |

## 10. Stack definitivo

Decidido el 3 de diciembre de 2026: TypeScript en todo el sistema, un monorepo y dos despliegues (la app en EAS y la web con su API en Vercel). Reemplaza la propuesta de la sección 7: la API ya no va en un servicio Fastify aparte, sino dentro de Next.js, para tener un solo servidor que mantener. Las versiones se fijan en la última estable al iniciar la fase 0 y quedan en el lockfile.

| Capa | Tecnología | Motivo |
| --- | --- | --- |
| Lenguaje | TypeScript (modo estricto) | Un solo lenguaje; tipos compartidos entre app, API y web |
| Monorepo | pnpm workspaces + Turborepo | Paquete `shared` con esquemas y reglas, y builds en caché |
| App móvil | Expo (React Native) + Expo Router | Build Android/iOS con EAS, actualizaciones OTA, cámara y GPS listos |
| Mapa móvil | react-native-maps con proveedor Google + capa local de teselas | Google Maps en línea; MBTiles sin conexión (sección 14) |
| Base local | expo-sqlite + Drizzle ORM | SQL tipado y migraciones en el celular |
| Estado y datos | Zustand (UI) + TanStack Query (servidor) | Simple y probado; reintentos y caché incluidos |
| Formularios | React Hook Form + Zod | La misma validación en el celular y en el servidor (VAL-07) |
| Web y API | Next.js (App Router) en Vercel; la API en route handlers `/api/v1` | Un solo despliegue para el panel y la API |
| Base de datos | Supabase: Postgres + PostGIS | SQL estándar, consultas espaciales, respaldos administrados |
| Autenticación | Supabase Auth (correo + contraseña, JWT) | Encaja con RLS por proyecto |
| Archivos | Supabase Storage (bucket privado `fotos`) | URL firmadas; el celular sube directo |
| ORM servidor | Drizzle ORM + drizzle-kit | El mismo ORM que en el celular; migraciones versionadas |
| Mapa web | Google Maps JavaScript API con `@vis.gl/react-google-maps` | Mismo proveedor que en la app |
| PDF | `@react-pdf/renderer` | Ficha técnica generada en el servidor |
| Pruebas | Vitest (unidad y contrato) · Playwright (web) · Maestro (app) | Cada CA tiene su prueba |
| Calidad | ESLint + Prettier + `tsc --noEmit` + Husky | Lint y tipos antes de cada commit |
| CI/CD | GitHub Actions + EAS Build + Vercel Preview | Cada PR genera un APK de prueba y una URL de vista previa |
| Monitoreo | Sentry (app y web) | Errores con contexto del dispositivo |

## 11. Base de datos

Es Postgres con PostGIS en Supabase, en el esquema `silvatrack`. Este SQL es el contrato: va a `specs/datos/schema.sql`, y Drizzle lo replica como migración. En el celular, SQLite tiene las mismas tablas, con la geometría guardada como `lat` y `lng` en lugar de PostGIS.

```sql
create extension if not exists postgis with schema extensions;
create schema if not exists silvatrack;
set search_path = silvatrack, public, extensions;

-- HU-07: DAP equivalente = sqrt(sum((CAP/pi)^2)), redondeado a 1 decimal
create or replace function silvatrack.dap_equivalente(cap numeric[])
returns numeric language sql immutable as $$
  select case when cap is null or cardinality(cap) = 0 then null
         else round(sqrt(sum(power(c / pi(), 2)))::numeric, 1) end
  from unnest(cap) as c
$$;

-- Columnas comunes en todas las tablas:
-- id uuid primary key (UUID v7 generado en el celular), created_at, updated_at timestamptz,
-- version int not null default 1, deleted_at timestamptz, created_by uuid references auth.users

create table catalogo (
  tipo text not null,              -- 'tipo_intervencion', 'tipo_arbol', 'municipio', 'estado_arbol', ...
  codigo text not null,
  etiqueta text not null,
  activo boolean not null default true,
  orden int,
  primary key (tipo, codigo)
);

-- Campos alineados con el módulo "Buscar Especies" del SAU (specs/catalogos/especie.csv)
create extension if not exists pg_trgm with schema extensions;
create table especie (
  id uuid primary key default gen_random_uuid(),
  nombre_cientifico text not null unique,
  nombres_comunes text[] not null default '{}',
  familia text not null,
  habito_crecimiento text,         -- catálogo habito_crecimiento
  tipo_origen text,                -- catálogo tipo_origen
  activo boolean not null default true
);
-- HU-06: búsqueda difusa en el servidor (en el celular la hace SQLite)
create index especie_busqueda_cientifico on especie using gin (lower(nombre_cientifico) gin_trgm_ops);

create table proyecto (
  id uuid primary key, nombre text not null, contrato text not null,
  municipio text not null, comuna text, plantilla text not null default 'estandar',
  fecha_inicio_contrato date not null,
  estado text not null default 'activo' check (estado in ('activo','cerrado')),
  owner_id uuid not null references auth.users,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  version int not null default 1, deleted_at timestamptz
);

create table individuo (
  id uuid primary key,
  proyecto_id uuid not null references proyecto(id),
  codigo text not null,            -- ARB-001
  codigo_sau text,                 -- se llena cuando el SAU asigna código
  especie_id uuid references especie(id),
  tipo_arbol text, estado_madurez text, ubicacion text, localizacion text,
  geom geography(Point, 4326) not null,
  precision_m numeric(6,2),
  dado_de_baja boolean not null default false,  -- talado o retirado (VAL-06)
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  version int not null default 1, deleted_at timestamptz,
  unique (proyecto_id, codigo)
);
create index individuo_geom on individuo using gist (geom);

create table intervencion (
  id uuid primary key,
  individuo_id uuid not null references individuo(id),
  tipo_intervencion text not null,
  intervenciones_secundarias text[] not null default '{}',
  fecha date not null,
  operador text,
  estado_flujo text not null default 'borrador'
    check (estado_flujo in ('borrador','revisado','exportado',
                            'ingreso','vb_interventor','aprobado',
                            'no_aprobado_interventor','no_aprobado_funcionario','eliminado')),
  observacion text,
  revisado_por uuid references auth.users, revisado_en timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  version int not null default 1, deleted_at timestamptz
);
create index intervencion_estado on intervencion (estado_flujo, fecha desc);

create table medicion (
  intervencion_id uuid primary key references intervencion(id),
  altura_total_m numeric(5,2) check (altura_total_m > 0 and altura_total_m <= 60),
  altura_copa_m numeric(5,2),
  diametro_copa_m numeric(5,2),
  n_tallos int check (n_tallos between 1 and 50),
  cap_cm numeric(7,2)[] not null default '{}',
  dap_cm numeric(7,2) generated always as (silvatrack.dap_equivalente(cap_cm)) stored,
  check (altura_copa_m is null or altura_copa_m <= altura_total_m)
);

create table condicion (
  intervencion_id uuid primary key references intervencion(id),
  estado_arbol text, riesgo text, entorno text,
  florecido boolean, fructificado boolean, defoliado boolean,
  agentes_dano text[] not null default '{}',
  sintomas_dano text[] not null default '{}',
  recomendaciones text[] not null default '{}'
);

create table foto (
  id uuid primary key,
  intervencion_id uuid not null references intervencion(id),
  storage_path text,               -- null hasta que se sube
  sha256 text not null unique,
  tomada_en timestamptz not null,
  geom geography(Point, 4326)
);

create table auditoria (
  id bigint generated always as identity primary key,
  entidad text not null, entidad_id uuid not null, accion text not null,
  usuario_id uuid, antes jsonb, despues jsonb,
  ocurrido_en timestamptz not null default now()
);

create table cambio_sync (          -- registro para pull incremental
  cursor bigint generated always as identity primary key,
  proyecto_id uuid not null, entidad text not null, entidad_id uuid not null,
  version int not null, ocurrido_en timestamptz not null default now()
);
```

**Funciones y disparadores**

- `dap_equivalente(cap numeric[])` devuelve √(Σ (cap/π)²), redondeado a 1 decimal (HU-07). Se escribe antes de la tabla `medicion`.
- Un disparador `before update` sube `version` y fija `updated_at`. Un disparador `after insert/update/delete` escribe en `auditoria` y en `cambio_sync`.
- La tabla `auditoria` no permite UPDATE ni DELETE a nadie (RNF-08).

**Seguridad por fila (RLS)**

- v1: cada usuario ve y edita solo los proyectos donde `owner_id = auth.uid()`, y los individuos, intervenciones y fotos de esos proyectos.
- Fase 2: se agrega la tabla `miembro_proyecto (proyecto_id, usuario_id, rol)` y las políticas pasan a revisar el rol.
- Las lecturas de `catalogo` y `especie` quedan abiertas a cualquier usuario autenticado.

## 12. API en detalle (v1)

La v1 expone 13 endpoints para el Contratista. Viven en `apps/web/app/api/v1/**/route.ts`; cada uno valida la entrada y la salida con los esquemas Zod de `packages/shared`, y de esos mismos esquemas se genera `openapi.yaml` (con `zod-to-openapi`). Todas las rutas, salvo login, exigen `Authorization: Bearer <JWT de Supabase>`.

| Método | Ruta | Entrada | Salida | HU |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | `{email, password}` | `{access_token, refresh_token, usuario}` | — |
| POST | `/auth/refresh` | `{refresh_token}` | `{access_token}` | — |
| GET | `/catalogos?desde=` | versión de catálogo | `{version, catalogo[], especies[]}` | HU-06, HU-08 |
| GET | `/proyectos` | — | `Proyecto[]` con conteos por estado | HU-03 |
| POST | `/proyectos` | `ProyectoNuevo` | `Proyecto` | HU-01 |
| PATCH | `/proyectos/{id}` | campos + `version` | `Proyecto` | HU-01 |
| POST | `/sync/push` | `{proyecto_id, cambios: Cambio[]}` (máx. 200) | `{aplicados[], conflictos[], cursor}` | HU-12 |
| GET | `/sync/pull?proyecto=&desde=` | cursor | `{cambios[], cursor, hay_mas}` | HU-12 |
| POST | `/fotos/firma` | `{intervencion_id, sha256, bytes}` | `{upload_url, storage_path}` (vence en 10 min) | HU-09 |
| GET | `/revision?proyecto=&estado=&tipo=&desde=&hasta=&cursor=` | filtros | `{items[], cursor}` | HU-19 |
| POST | `/intervenciones/{id}/transicion` | `{accion: revisar\|reabrir\|marcar_exportado, observacion?, version}` | `Intervencion` | HU-19 |
| GET | `/exportes/{proyecto}?formato=sau-xlsx\|csv\|geojson\|shp` | — | archivo | HU-16, HU-17 |
| GET | `/individuos/{id}/ficha.pdf` | — | PDF | HU-18 |

**Ejemplo de push**

```json
POST /api/v1/sync/push
{
  "proyecto_id": "0193a7c2-...",
  "cambios": [
    { "entidad": "individuo", "id": "0193a7c3-...", "op": "upsert", "version_base": 0,
      "datos": { "codigo": "ARB-001", "especie_id": "...", "lat": 6.2442, "lng": -75.5812, "precision_m": 4.5 } },
    { "entidad": "intervencion", "id": "0193a7c4-...", "op": "upsert", "version_base": 0,
      "datos": { "individuo_id": "0193a7c3-...", "tipo_intervencion": "inventario_inicial", "fecha": "2026-12-03" } }
  ]
}
→ 200 { "aplicados": ["0193a7c3-...", "0193a7c4-..."], "conflictos": [], "cursor": 1842 }
```

**Errores** (`application/problem+json`, RFC 9457)

| HTTP | `type` | Cuándo |
| --- | --- | --- |
| 400 | `validacion` | Falla Zod o una regla VAL-xx; `errors[]` trae el campo y el código de la regla |
| 401 | `no_autenticado` | Falta el token o venció |
| 403 | `sin_permiso` | El proyecto no es del usuario (RLS) |
| 404 | `no_encontrado` | El id no existe o está borrado |
| 409 | `conflicto_version` | `version_base` es menor que la versión del servidor; trae la versión actual |
| 422 | `transicion_invalida` | Por ejemplo, revisar algo que ya está exportado |
| 429 | `limite` | Más de 60 peticiones por minuto por usuario |

**Reglas del contrato:** los campos nuevos opcionales no rompen la versión; renombrar o quitar un campo exige `/api/v2`. Una prueba de contrato en CI compara las respuestas reales con `openapi.yaml`.

## 13. Frontend

Hay dos clientes: la **app móvil**, donde se captura y se revisa en campo, y el **panel web**, donde se revisa en pantalla grande y se exporta. Los dos usan el mismo diseño: verde forestal `#1F5D3A` como color principal, fondo claro, tarjetas redondeadas, tipografía Inter y botones de al menos 48 px. Es el estilo de las capturas de referencia.

**App móvil (Expo Router)**

| Ruta | Pantalla | Contenido | HU |
| --- | --- | --- | --- |
| `/login` | Inicio de sesión | Correo y contraseña; la sesión se recuerda | — |
| `/` | Panel forestal | Totales (proyectos, individuos), tarjetas de proyecto y botón «Nuevo inventario» | HU-03 |
| `/proyecto/nuevo` | Nuevo proyecto | Nombre, contrato, municipio, fecha de inicio, cargar MBTiles, plantilla | HU-01, HU-02 |
| `/proyecto/[id]/mapa` | Mapa | Google Maps o MBTiles, puntos por estado, mi ubicación, botón «Capturar punto» | HU-04 |
| `/proyecto/[id]/individuo/[ind]` | Ficha de captura | Encabezado ARB-001 + tipo de intervención; pestañas General (identificación, dendrometría, fenología) y Técnico (estado, riesgo, daños, recomendaciones, fotos); botón «Finalizar registro» | HU-05 a HU-11 |
| `/proyecto/[id]/revision` | Revisión | Lista y mapa con filtros; Revisar o Reabrir | HU-19 |
| `/proyecto/[id]/individuo/[ind]/historial` | Historial | Intervenciones en orden y auditoría | HU-10, HU-15 |
| `/sync` | Sincronización | Pendientes, fotos por subir, conflictos para resolver | HU-12 |

**Panel web (Next.js)**

| Ruta | Pantalla | HU |
| --- | --- | --- |
| `/login` | Inicio de sesión | — |
| `/proyectos` | Lista de proyectos con avance por estado | HU-03 |
| `/proyectos/[id]` | Mapa de Google + tabla de individuos con filtros (los mismos del SAU) | HU-19 |
| `/proyectos/[id]/individuos/[ind]` | Detalle: datos, galería e intervenciones; descargar la ficha PDF | HU-18 |
| `/proyectos/[id]/exportar` | Elegir formato y descargar (SAU xlsx, CSV, GeoJSON, Shapefile) | HU-16, HU-17 |

**Reglas de la interfaz**

- El formulario es dinámico: lee `obligatorios.json` (sección 5) y muestra solo los campos del tipo de intervención elegido.
- Los campos se guardan solos en SQLite cada vez que el usuario sale de uno; nunca se pierde lo escrito.
- Un indicador fijo muestra el estado de conexión y la cantidad de registros pendientes de sincronizar.
- Cada error de validación se muestra junto a su campo, con el código de la regla (por ejemplo, VAL-02).
- La interfaz está en español, usa números con coma decimal y cumple el contraste AA.

## 14. Integración con Google Maps

Google Maps es el mapa base cuando hay señal. Sin señal, la app muestra la ortofoto del proyecto desde un MBTiles propio. Las dos capas comparten el mismo componente de mapa, así que el usuario no cambia de pantalla.

| Modo | Capa base | Cómo funciona |
| --- | --- | --- |
| En línea | Google Maps satélite o híbrido | `react-native-maps` con `provider={PROVIDER_GOOGLE}` y `mapType="hybrid"` |
| Sin conexión | Ortofoto del proyecto (MBTiles) | Al importar, el .mbtiles se extrae a `documentDirectory/tiles/{proyecto}/{z}/{x}/{y}.{png|jpg|webp}` (D-07), invirtiendo la fila Y (TMS a XYZ), y se dibuja con `<LocalTile>` sobre `mapType="none"` |
| En línea + ortofoto | Google + MBTiles encima | El usuario activa la ortofoto como capa superpuesta para ver más detalle |
| Panel web | Google Maps JavaScript API | `@vis.gl/react-google-maps` con un Map ID propio y marcadores agrupados (clustering) |

**Reglas**

- **GM-01** Nunca se descargan ni se guardan teselas de Google para usarlas sin conexión: los términos de Google Maps Platform lo restringen. Sin conexión solo se usan MBTiles propios o de fuente abierta (por ejemplo, la ortofoto de MapGIS Medellín exportada a MBTiles).
- **GM-02** Las coordenadas se capturan del GPS del celular (`expo-location`, precisión alta), no de Google.
- **GM-03** La comuna y el barrio se calculan en PostGIS cruzando el punto con los polígonos oficiales de Medellín cargados en la tabla `limite_admin`. No se usa la Geocoding API de Google: ahorra costos y funciona sin conexión con una copia local de los polígonos.
- **GM-04** Se usan dos claves: una para Android (restringida por nombre de paquete y huella SHA-1) y otra para web (restringida por dominio). Viven en los secretos de EAS y en las variables de entorno de Vercel, nunca en el repositorio.
- **GM-05** En la consola de Google Cloud se configura una alerta de presupuesto y una cuota diaria para la API web.

**Costos.** En móvil, Google informa que el uso del [Maps SDK for Android](https://developers.google.com/maps/documentation/android-sdk/usage-and-billing) es ilimitado y sin costo. El panel web consume cargas de mapa dinámico, que tienen un tope gratuito mensual según la [lista de precios](https://developers.google.com/maps/billing-and-pricing/pricing); con un solo usuario en la v1 no debería superarse. Hay que revisarlo antes de abrir el panel a más usuarios.

## 15. Flujo de desarrollo

Cada historia recorre los mismos 8 pasos, y el paso 5 (CI) es la única puerta hacia `main`. Si durante el código aparece algo que la spec no cubre, se vuelve al paso 1: primero se cambia la spec y después el código.

> Diagrama «Flujo de desarrollo · 8 pasos, 1 control»: ver el [documento original](https://claude.ai/artifact/Si2cP5iNre5tCraoRobNEi).

**Ramas y commits**

- `main` siempre se puede desplegar. Se trabaja en ramas `hu-07-dendrometria` y nunca se hace commit directo a `main`.
- Los commits siguen Conventional Commits: `feat(HU-07): calcula DAP equivalente`, `fix(VAL-02): …`, `docs(spec): …`.
- Las versiones siguen SemVer: la v1 es `1.0.0`; un cambio que rompe `openapi.yaml` sube la versión mayor.

**Pipeline de CI (GitHub Actions, en cada PR)**

1. `pnpm install --frozen-lockfile`
2. `turbo lint typecheck`
3. `turbo test`: unidad, reglas VAL y pruebas de CA con Vitest
4. Prueba de contrato: compara las respuestas de la API con `openapi.yaml`
5. Migraciones en un Postgres temporal (`supabase start`) + pruebas de RLS
6. Si todo pasa: build de vista previa (APK de EAS y URL de Vercel) enlazada en el PR

**Cómo trabaja Claude Code en este repositorio** (reglas para `CLAUDE.md`)

- Antes de escribir código, leer `specs/CONTRATO.md` y la historia `specs/historias/HU-xx.md`.
- Escribir primero las pruebas de los CA y comprobar que fallan.
- No inventar campos, catálogos ni endpoints: si faltan, proponer el cambio de spec y detenerse.
- Cada PR nombra la historia y los CA que cubre, y pasa `turbo lint typecheck test` en local.

## 16. Decisiones

**D-01 a D-04 aprobadas por Uildeman Holguín el 3 de diciembre de 2026; D-05 a D-07, el 8 de diciembre de 2026.** Estas decisiones quedan cerradas: cambiarlas exige un ADR y una nueva versión de este contrato.

| # | Decisión | Sección | Estado |
| --- | --- | --- | --- |
| D-01 | Stack: Expo + Next.js en Vercel + Supabase (Postgres + PostGIS), todo en TypeScript | 10 | Aprobada |
| D-02 | Mapas: Google Maps con señal y ortofoto MBTiles sin señal; comuna y barrio calculados en PostGIS | 14 | Aprobada |
| D-03 | Alcance v1: un solo rol (Contratista), con el flujo Borrador → Revisado → Exportado | 2, 3 | Aprobada |
| D-04 | Flujo de desarrollo: spec → prueba → código → PR → CI → vista previa → merge → release | 15 | Aprobada |
| D-05 | Estado de un individuo en el Panel: el `estado_flujo` de su intervención más reciente; sin intervenciones cuenta como Borrador; los eliminados (`deleted_at`) no se cuentan | 3 (HU-03) | Aprobada |
| D-06 | Código del individuo: `ARB-` + al menos 3 dígitos (ARB-999 → ARB-1000); el siguiente es el número más alto del proyecto + 1, sin reutilizar huecos; los códigos editados fuera del formato no cuentan para el consecutivo; la unicidad ignora mayúsculas y espacios e incluye los eliminados | 3 (HU-05), 4 | Aprobada |
| D-07 | Ortofoto MBTiles: se aceptan teselas PNG, JPG o WEBP (no vectoriales) de hasta 2 GB; se extraen a `tiles/{proyecto}/{z}/{x}/{y}.{formato}` con un `metadata.json` (formato, zooms, límites) y `mbtiles_ref` apunta a esa carpeta; la copia del .mbtiles se borra al terminar; se carga al crear el proyecto (opcional) o después desde su tarjeta en el Panel | 3 (HU-02), 14 | Aprobada |

Costos que se deben prever antes del piloto: el plan Hobby de Vercel es solo para uso no comercial (Pro cuesta unos 20 USD al mes), y el plan gratuito de Supabase pausa los proyectos inactivos.

**Pendientes de la fase 0:**

Estas preguntas deben cerrarse antes de terminar la fase 0. Cada una se resuelve con un ADR o con un cambio en este contrato.

- [x] Crear el proyecto en Supabase, el proyecto en Vercel y las claves de Google Maps (Android y web) con alertas de presupuesto.
- [ ] Transcribir los catálogos de la Guía SAU 2025 (cap. 2 y 4): forma de crecimiento, procedencia, estado de madurez, estado, riesgo, daños, entorno y recomendaciones.
- [ ] Verificar la matriz de la sección 5 contra la página 65 de la guía.
- [ ] Conseguir un archivo de cargue real del SAU para fijar las columnas exactas del exporte (HU-16).
- [ ] ¿Qué significa AIEV y es obligatorio?
- [ ] ¿La app se usará para un contrato real de Metrosalud o del Distrito? Esto define dónde se hace el piloto y quién da el aval de la fase 2.
- [ ] ¿Se guardan los datos en un servidor propio o en la nube (Supabase)? Revisar la Ley 1581 y las políticas de la entidad.
- [ ] Pedir a la Secretaría de Medio Ambiente si hay o habrá una API del SAU para integración directa.

**Fuentes:** [SAU – Sistema de Árbol Urbano](https://www.medellin.gov.co/sau/) · [Visor MapGIS del SAU](https://www.medellin.gov.co/mapgis/mapa.jsp?aplicacion=16) · [Guía de Medición y Registro SAU 2025](https://www.medellin.gov.co/sau/manuales/GUIA%20SAU%202025.pdf)
