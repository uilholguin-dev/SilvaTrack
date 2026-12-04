# ADR 0004 · Sincronización con outbox y control de versión

- **Estado:** Aceptada (2026-12-03, D-04)
- **Contexto:** La captura ocurre sin conexión y puede editarse en más de un equipo.
- **Decisión:** UUID v7 generados en el celular; cada cambio local entra a una cola (outbox) con `version_base`. `POST /sync/push` es idempotente; `GET /sync/pull` usa un cursor de la tabla `cambio_sync`. Si la versión del servidor es mayor, gana el servidor y la copia local queda como conflicto para que el usuario decida.
- **Alternativas:** Bases sincronizadas listas (PowerSync, ElectricSQL): menos código, pero otra dependencia y otro costo.
- **Consecuencias:** El sprint S3 se dedica a la sincronización. Las fotos se suben aparte con URL firmadas.
