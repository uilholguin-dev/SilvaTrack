import type { RepoProyectos } from '../proyectos/tipos';
import { importarOrtofoto, type AlmacenTeselas, type FuenteMbtiles, type ResultadoImportacion } from './importar';

/** HU-02 · importa la ortofoto del proyecto y guarda su `mbtiles_ref` (D-07). */
export async function cargarOrtofoto(
  repo: RepoProyectos,
  proyectoId: string,
  fuente: FuenteMbtiles,
  almacen: AlmacenTeselas,
  alAvanzar?: (hechas: number, total: number) => void,
): Promise<ResultadoImportacion> {
  const carpeta = `tiles/${proyectoId}`;
  await almacen.borrarCarpeta(carpeta); // si había una ortofoto anterior, se reemplaza
  const r = await importarOrtofoto(fuente, almacen, carpeta, alAvanzar);
  if (r.ok) await repo.guardarOrtofoto(proyectoId, r.ref);
  return r;
}
