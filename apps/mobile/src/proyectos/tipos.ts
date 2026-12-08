import type { EstadoProyecto, ProyectoNuevo, ResumenPanel } from '@silvatrack/shared';

export type ProyectoResumen = ProyectoNuevo & {
  estado: EstadoProyecto;
  total_individuos: number;
  /** Desglose por estado del flujo (HU-03, D-05). */
  conteos: ResumenPanel['conteos'];
  /** Carpeta de la ortofoto extraída (D-07), o null si no tiene. */
  mbtiles_ref: string | null;
};

/** Almacenamiento local de proyectos (SQLite en la app, memoria en las pruebas). */
export interface RepoProyectos {
  listar(): Promise<ProyectoResumen[]>;
  insertar(proyecto: ProyectoNuevo): Promise<void>;
  guardarOrtofoto(proyectoId: string, ref: string): Promise<void>;
}
