import type { IntervencionParaEstado, ProyectoNuevo } from '@silvatrack/shared';
import { estadoDelIndividuo, resumirIndividuos } from '@silvatrack/shared';
import type { IndividuoEnMapa, IndividuoNuevo, RepoIndividuos } from './individuos/tipos';
import type { ProyectoResumen, RepoProyectos } from './proyectos/tipos';

type IndividuoEnMemoria = {
  id: string;
  proyecto_id: string;
  codigo: string;
  eliminado: boolean;
  intervenciones: IntervencionParaEstado[];
  lat: number;
  lng: number;
  precision_m: number | null;
  capturado_en: string;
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

  async puntosDelProyecto(proyectoId: string): Promise<IndividuoEnMapa[]> {
    return this.individuos
      .filter((i) => i.proyecto_id === proyectoId && !i.eliminado)
      .map(({ id, codigo, lat, lng, precision_m, capturado_en }) => ({ id, codigo, lat, lng, precision_m, capturado_en }));
  }

  async insertarIndividuo(i: IndividuoNuevo): Promise<void> {
    this.individuos.push({ ...i, eliminado: false, intervenciones: [] });
  }

  /** Solo para pruebas: agrega un individuo sin pasar por la captura (HU-04). */
  agregarIndividuo(
    proyectoId: string,
    codigo: string,
    extra: { eliminado?: boolean; intervenciones?: IntervencionParaEstado[] } = {},
  ): void {
    this.individuos.push({
      id: `${proyectoId}-${codigo}`,
      proyecto_id: proyectoId,
      codigo,
      eliminado: extra.eliminado ?? false,
      intervenciones: extra.intervenciones ?? [],
      lat: 0,
      lng: 0,
      precision_m: null,
      capturado_en: '2026-01-01T00:00:00.000Z',
    });
  }
}
