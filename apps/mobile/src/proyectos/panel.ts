import type { ProyectoResumen, RepoProyectos } from './tipos';

/** Datos del Panel forestal. HU-01 solo necesita el total de individuos; HU-03 agrega el desglose por estado. */
export function cargarPanel(repo: RepoProyectos): Promise<ProyectoResumen[]> {
  return repo.listar();
}
