import type { SQLiteDatabase } from 'expo-sqlite';
import type { IndividuoEnMapa, IndividuoNuevo, RepoIndividuos } from './tipos';

export class RepoIndividuosSqlite implements RepoIndividuos {
  constructor(private readonly db: SQLiteDatabase) {}

  async codigosDelProyecto(proyectoId: string): Promise<string[]> {
    const filas = await this.db.getAllAsync<{ codigo: string }>(
      'select codigo from individuo where proyecto_id = ?',
      proyectoId,
    );
    return filas.map((f) => f.codigo);
  }

  puntosDelProyecto(proyectoId: string): Promise<IndividuoEnMapa[]> {
    return this.db.getAllAsync<IndividuoEnMapa>(
      `select id, codigo, lat, lng, precision_m, capturado_en from individuo
        where proyecto_id = ? and deleted_at is null and lat is not null and lng is not null`,
      proyectoId,
    );
  }

  async insertarIndividuo(i: IndividuoNuevo): Promise<void> {
    await this.db.runAsync(
      `insert into individuo (id, proyecto_id, codigo, lat, lng, precision_m, capturado_en)
       values (?, ?, ?, ?, ?, ?, ?)`,
      i.id, i.proyecto_id, i.codigo, i.lat, i.lng, i.precision_m, i.capturado_en,
    );
  }
}
