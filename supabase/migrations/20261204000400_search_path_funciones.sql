-- Corrige avisos del linter de Supabase (function_search_path_mutable)
alter function silvatrack.dap_equivalente(numeric[]) set search_path = pg_catalog;
alter function silvatrack.tocar_version() set search_path = pg_catalog;
