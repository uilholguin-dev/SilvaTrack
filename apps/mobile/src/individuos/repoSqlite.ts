import type { SQLiteDatabase } from 'expo-sqlite';
import type { RepoIndividuos } from './tipos';

export class RepoIndividuosSqlite implements RepoIndividuos {
  constructor(private readonly db: SQLiteDatabase) {}

  async codigosDelProyecto(proyectoId: string): Promise<string[]> {
    const filas = await this.db.getAllAsync<{ codigo: string }>(
      'select codigo from individuo where proyecto_id = ?',
      proyectoId,
    );
    return filas.map((f) => f.codigo);
  }
}
