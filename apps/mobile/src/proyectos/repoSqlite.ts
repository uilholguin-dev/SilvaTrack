import type { ProyectoNuevo } from '@silvatrack/shared';
import type { SQLiteDatabase } from 'expo-sqlite';
import type { ProyectoResumen, RepoProyectos } from './tipos';

/** Repositorio de la app: base SQLite local (sin conexión, RNF-01). */
export class RepoProyectosSqlite implements RepoProyectos {
  constructor(private readonly db: SQLiteDatabase) {}

  listar(): Promise<ProyectoResumen[]> {
    return this.db.getAllAsync<ProyectoResumen>(
      `select p.id, p.nombre, p.contrato, p.municipio, p.comuna, p.plantilla,
              p.fecha_inicio_contrato, p.estado,
              (select count(*) from individuo i
                where i.proyecto_id = p.id and i.deleted_at is null) as total_individuos
         from proyecto p
        where p.deleted_at is null
        order by p.created_at desc`,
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
