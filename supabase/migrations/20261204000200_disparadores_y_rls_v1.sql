-- Disparadores de versión, auditoría y sync + RLS v1 (un solo rol: dueño del proyecto)
create or replace function silvatrack.proyecto_de_intervencion(p_intervencion uuid)
returns uuid language sql stable security definer set search_path = silvatrack as $$
  select i.proyecto_id from silvatrack.intervencion v join silvatrack.individuo i on i.id = v.individuo_id
  where v.id = p_intervencion
$$;

create or replace function silvatrack.es_dueno(p_proyecto uuid)
returns boolean language sql stable security definer set search_path = silvatrack as $$
  select exists (select 1 from silvatrack.proyecto p where p.id = p_proyecto and p.owner_id = auth.uid())
$$;

create or replace function silvatrack.tocar_version()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin
  new.version := old.version + 1;
  new.updated_at := now();
  return new;
end $$;

create trigger tocar_version before update on silvatrack.proyecto     for each row execute function silvatrack.tocar_version();
create trigger tocar_version before update on silvatrack.individuo    for each row execute function silvatrack.tocar_version();
create trigger tocar_version before update on silvatrack.intervencion for each row execute function silvatrack.tocar_version();

create or replace function silvatrack.registrar_cambio()
returns trigger language plpgsql security definer set search_path = silvatrack as $$
declare
  fila jsonb := case when tg_op = 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
  v_id uuid := coalesce((fila->>'id')::uuid, (fila->>'intervencion_id')::uuid);
  v_proyecto uuid;
begin
  v_proyecto := case tg_table_name
    when 'proyecto'  then (fila->>'id')::uuid
    when 'individuo' then (fila->>'proyecto_id')::uuid
    when 'intervencion' then (select i.proyecto_id from silvatrack.individuo i where i.id = (fila->>'individuo_id')::uuid)
    else silvatrack.proyecto_de_intervencion((fila->>'intervencion_id')::uuid)
  end;

  insert into silvatrack.auditoria (entidad, entidad_id, accion, usuario_id, antes, despues)
  values (tg_table_name, v_id, lower(tg_op), auth.uid(),
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);

  if v_proyecto is not null then
    insert into silvatrack.cambio_sync (proyecto_id, entidad, entidad_id, version)
    values (v_proyecto, tg_table_name, v_id, coalesce((fila->>'version')::int, 0));
  end if;
  return null;
end $$;

create trigger registrar_cambio after insert or update or delete on silvatrack.proyecto     for each row execute function silvatrack.registrar_cambio();
create trigger registrar_cambio after insert or update or delete on silvatrack.individuo    for each row execute function silvatrack.registrar_cambio();
create trigger registrar_cambio after insert or update or delete on silvatrack.intervencion for each row execute function silvatrack.registrar_cambio();
create trigger registrar_cambio after insert or update or delete on silvatrack.medicion     for each row execute function silvatrack.registrar_cambio();
create trigger registrar_cambio after insert or update or delete on silvatrack.condicion    for each row execute function silvatrack.registrar_cambio();
create trigger registrar_cambio after insert or update or delete on silvatrack.foto         for each row execute function silvatrack.registrar_cambio();

alter table silvatrack.catalogo     enable row level security;
alter table silvatrack.especie      enable row level security;
alter table silvatrack.proyecto     enable row level security;
alter table silvatrack.individuo    enable row level security;
alter table silvatrack.intervencion enable row level security;
alter table silvatrack.medicion     enable row level security;
alter table silvatrack.condicion    enable row level security;
alter table silvatrack.foto         enable row level security;
alter table silvatrack.auditoria    enable row level security;
alter table silvatrack.cambio_sync  enable row level security;

grant usage on schema silvatrack to authenticated;
grant select on silvatrack.catalogo, silvatrack.especie to authenticated;
grant select, insert, update, delete on silvatrack.proyecto, silvatrack.individuo, silvatrack.intervencion,
  silvatrack.medicion, silvatrack.condicion, silvatrack.foto to authenticated;
grant select on silvatrack.auditoria, silvatrack.cambio_sync to authenticated;
revoke insert, update, delete on silvatrack.auditoria from authenticated, anon;

create policy catalogo_lectura on silvatrack.catalogo for select to authenticated using (true);
create policy especie_lectura  on silvatrack.especie  for select to authenticated using (true);
create policy proyecto_dueno on silvatrack.proyecto for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create policy individuo_dueno on silvatrack.individuo for all to authenticated
  using (silvatrack.es_dueno(proyecto_id)) with check (silvatrack.es_dueno(proyecto_id));
create policy intervencion_dueno on silvatrack.intervencion for all to authenticated
  using (silvatrack.es_dueno((select i.proyecto_id from silvatrack.individuo i where i.id = individuo_id)))
  with check (silvatrack.es_dueno((select i.proyecto_id from silvatrack.individuo i where i.id = individuo_id)));
create policy medicion_dueno on silvatrack.medicion for all to authenticated
  using (silvatrack.es_dueno(silvatrack.proyecto_de_intervencion(intervencion_id)))
  with check (silvatrack.es_dueno(silvatrack.proyecto_de_intervencion(intervencion_id)));
create policy condicion_dueno on silvatrack.condicion for all to authenticated
  using (silvatrack.es_dueno(silvatrack.proyecto_de_intervencion(intervencion_id)))
  with check (silvatrack.es_dueno(silvatrack.proyecto_de_intervencion(intervencion_id)));
create policy foto_dueno on silvatrack.foto for all to authenticated
  using (silvatrack.es_dueno(silvatrack.proyecto_de_intervencion(intervencion_id)))
  with check (silvatrack.es_dueno(silvatrack.proyecto_de_intervencion(intervencion_id)));
create policy auditoria_propia on silvatrack.auditoria for select to authenticated using (usuario_id = auth.uid());
create policy cambio_sync_dueno on silvatrack.cambio_sync for select to authenticated using (silvatrack.es_dueno(proyecto_id));
