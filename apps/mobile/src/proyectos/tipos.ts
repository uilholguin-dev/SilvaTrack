import type { EstadoProyecto, ProyectoNuevo, ResumenPanel } from '@silvatrack/shared';

export type ProyectoResumen = ProyectoNuevo & {
  estado: EstadoProyecto;
  total_individuos: number;
  /** Desglose por estado del flujo (HU-03, D-05). */
  conteos: ResumenPanel['conteos'];
};

/** Almacenamiento local de proyectos (SQLite en la app, memoria en las pruebas). */
export interface RepoProyectos {
  listar(): Promise<ProyectoResumen[]>;
  insertar(proyecto: ProyectoNuevo): Promise<void>;
}
