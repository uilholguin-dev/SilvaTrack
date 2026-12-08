import type { ProyectoResumen, RepoProyectos } from './tipos';

/** Datos del Panel forestal: total de árboles y desglose por estado (HU-01, HU-03). */
export function cargarPanel(repo: RepoProyectos): Promise<ProyectoResumen[]> {
  return repo.listar();
}
