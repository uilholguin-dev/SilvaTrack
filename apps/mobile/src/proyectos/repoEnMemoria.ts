import type { ProyectoNuevo } from '@silvatrack/shared';
import type { ProyectoResumen, RepoProyectos } from './tipos';

/** Repositorio para pruebas: guarda los proyectos en memoria. */
export class RepoProyectosEnMemoria implements RepoProyectos {
  private proyectos: ProyectoResumen[] = [];

  async listar(): Promise<ProyectoResumen[]> {
    return this.proyectos.map((p) => ({ ...p }));
  }

  async insertar(proyecto: ProyectoNuevo): Promise<void> {
    this.proyectos.push({ ...proyecto, estado: 'activo', total_individuos: 0 });
  }
}
