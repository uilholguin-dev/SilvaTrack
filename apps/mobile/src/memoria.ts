import type { IntervencionParaEstado, ProyectoNuevo } from '@silvatrack/shared';
import { estadoDelIndividuo, resumirIndividuos } from '@silvatrack/shared';
import type { RepoIndividuos } from './individuos/tipos';
import type { ProyectoResumen, RepoProyectos } from './proyectos/tipos';

type IndividuoEnMemoria = {
  proyecto_id: string;
  codigo: string;
  eliminado: boolean;
  intervenciones: IntervencionParaEstado[];
};

/** Base de datos en memoria para las pruebas. Implementa los mismos repositorios que SQLite. */
export class AlmacenEnMemoria implements RepoProyectos, RepoIndividuos {
  private proyectos: (ProyectoNuevo & { estado: 'activo' | 'cerrado'; mbtiles_ref: string | null })[] = [];
  private individuos: IndividuoEnMemoria[] = [];

  async listar(): Promise<ProyectoResumen[]> {
    return this.proyectos.map((p) => {
      const resumen = resumirIndividuos(
        this.individuos
          .filter((i) => i.proyecto_id === p.id)
          .map((i) => ({
            eliminado: i.eliminado,
            estado: i.intervenciones.length ? estadoDelIndividuo(i.intervenciones) : null,
          })),
      );
      return { ...p, total_individuos: resumen.total, conteos: resumen.conteos };
    });
  }

  async insertar(proyecto: ProyectoNuevo): Promise<void> {
    this.proyectos.push({ ...proyecto, estado: 'activo', mbtiles_ref: null });
  }

  async guardarOrtofoto(proyectoId: string, ref: string): Promise<void> {
    const p = this.proyectos.find((x) => x.id === proyectoId);
    if (p) p.mbtiles_ref = ref;
  }

  async codigosDelProyecto(proyectoId: string): Promise<string[]> {
    return this.individuos.filter((i) => i.proyecto_id === proyectoId).map((i) => i.codigo);
  }

  /** Solo para pruebas: la captura real llega con HU-04. */
  agregarIndividuo(
    proyectoId: string,
    codigo: string,
    extra: { eliminado?: boolean; intervenciones?: IntervencionParaEstado[] } = {},
  ): void {
    this.individuos.push({
      proyecto_id: proyectoId,
      codigo,
      eliminado: extra.eliminado ?? false,
      intervenciones: extra.intervenciones ?? [],
    });
  }
}
