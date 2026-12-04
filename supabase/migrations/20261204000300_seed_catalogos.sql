-- Carga catálogos y especies desde specs/datos/seed/*.tsv (repo público) y quita la extensión http al final.
create extension if not exists http with schema extensions;

with src as (select (extensions.http_get('https://raw.githubusercontent.com/uilholguin-dev/SilvaTrack/main/specs/datos/seed/catalogo.tsv')).content as c),
lineas as (select l, n from src, regexp_split_to_table(src.c, E'\n') with ordinality as t(l, n) where n > 1 and l <> '')
insert into silvatrack.catalogo (tipo, codigo, etiqueta, orden)
select split_part(l, E'\t', 1), split_part(l, E'\t', 2), split_part(l, E'\t', 3), split_part(l, E'\t', 4)::int from lineas
on conflict (tipo, codigo) do update set etiqueta = excluded.etiqueta, orden = excluded.orden;

with src as (select (extensions.http_get('https://raw.githubusercontent.com/uilholguin-dev/SilvaTrack/main/specs/datos/seed/especie.tsv')).content as c),
lineas as (select l, n from src, regexp_split_to_table(src.c, E'\n') with ordinality as t(l, n) where n > 1 and l <> '')
insert into silvatrack.especie (nombre_cientifico, familia, nombres_comunes, habito_crecimiento, tipo_origen, activo)
select split_part(l, E'\t', 1), split_part(l, E'\t', 2),
       case when split_part(l, E'\t', 3) = '' then '{}'::text[] else string_to_array(split_part(l, E'\t', 3), '|') end,
       nullif(split_part(l, E'\t', 4), ''), nullif(split_part(l, E'\t', 5), ''), split_part(l, E'\t', 6) = 'si'
from lineas
on conflict (nombre_cientifico) do nothing;

drop extension if exists http;
