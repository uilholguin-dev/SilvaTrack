import type { EstadoProyecto, ProyectoNuevo } from '@silvatrack/shared';

export type ProyectoResumen = ProyectoNuevo & {
  estado: EstadoProyecto;
  total_individuos: number;
};

/** Almacenamiento local de proyectos (SQLite en la app, memoria en las pruebas). */
export interface RepoProyectos {
  listar(): Promise<ProyectoResumen[]>;
  insertar(proyecto: ProyectoNuevo): Promise<void>;
}
