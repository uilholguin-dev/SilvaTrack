import type { EstadoFlujo, IntervencionParaEstado, ProyectoNuevo } from '@silvatrack/shared';
import { estadoDelIndividuo, resumirIndividuos } from '@silvatrack/shared';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { ProyectoResumen, RepoProyectos } from './tipos';

type FilaProyecto = Omit<ProyectoResumen, 'total_individuos' | 'conteos'>;
type FilaIntervencion = { proyecto_id: string; individuo_id: string; eliminado: number } & Partial<IntervencionParaEstado>;

/** Repositorio de la app: base SQLite local (sin conexión, RNF-01). */
export class RepoProyectosSqlite implements RepoProyectos {
  constructor(private readonly db: SQLiteDatabase) {}

  async listar(): Promise<ProyectoResumen[]> {
    const proyectos = await this.db.getAllAsync<FilaProyecto>(
      `select id, nombre, contrato, municipio, comuna, plantilla, fecha_inicio_contrato, estado, mbtiles_ref
         from proyecto
        where deleted_at is null
        order by created_at desc`,
    );
    // Una fila por intervención (o una sola fila vacía si el individuo no tiene).
    // El estado se decide con la regla compartida D-05, no en SQL.
    const filas = await this.db.getAllAsync<FilaIntervencion>(
      `select i.proyecto_id, i.id as individuo_id, (i.deleted_at is not null) as eliminado,
              v.fecha, v.created_at as creado, v.estado_flujo
         from individuo i
         left join intervencion v on v.individuo_id = i.id and v.deleted_at is null`,
    );

    const porIndividuo = new Map<string, { proyecto_id: string; eliminado: boolean; intervenciones: IntervencionParaEstado[] }>();
    for (const f of filas) {
      let ind = porIndividuo.get(f.individuo_id);
      if (!ind) {
        ind = { proyecto_id: f.proyecto_id, eliminado: f.eliminado === 1, intervenciones: [] };
        porIndividuo.set(f.individuo_id, ind);
      }
      if (f.fecha && f.creado && f.estado_flujo) {
        ind.intervenciones.push({ fecha: f.fecha, creado: f.creado, estado_flujo: f.estado_flujo as EstadoFlujo });
      }
    }

    const estados = new Map<string, { eliminado: boolean; estado: EstadoFlujo | null }[]>();
    for (const ind of porIndividuo.values()) {
      const lista = estados.get(ind.proyecto_id) ?? [];
      lista.push({ eliminado: ind.eliminado, estado: ind.intervenciones.length ? estadoDelIndividuo(ind.intervenciones) : null });
      estados.set(ind.proyecto_id, lista);
    }

    return proyectos.map((p) => {
      const r = resumirIndividuos(estados.get(p.id) ?? []);
      return { ...p, total_individuos: r.total, conteos: r.conteos };
    });
  }

  async guardarOrtofoto(proyectoId: string, ref: string): Promise<void> {
    await this.db.runAsync(
      `update proyecto set mbtiles_ref = ?, version = version + 1,
              updated_at = strftime('%Y-%m-%dT%H:%M:%fZ','now')
        where id = ?`,
      ref, proyectoId,
    );
  }

  async insertar(p: ProyectoNuevo): Promise<void> {
    await this.db.runAsync(
      `insert into proyecto (id, nombre, contrato, municipio, comuna, plantilla, fecha_inicio_contrato)
       values (?, ?, ?, ?, ?, ?, ?)`,
      p.id, p.nombre, p.contrato, p.municipio, p.comuna, p.plantilla, p.fecha_inicio_contrato,
    );
  }
}
