import { precisionAceptable, vecinosCercanos } from '@silvatrack/shared';
import { revisarCodigo } from './codigo';
import type { PuntoCapturado, RepoIndividuos } from './tipos';

export type ResultadoCaptura =
  | { tipo: 'creado'; id: string; codigo: string }
  | { tipo: 'codigo_invalido'; error: string }
  | { tipo: 'confirmar_precision'; precision_m: number | null }
  | { tipo: 'posible_duplicado'; codigos: string[] };

export type OpcionesCaptura = {
  nuevoId: () => string;
  /** El Contratista aceptó la precisión baja o ajustó el punto en el mapa (CA-04.2). */
  precisionConfirmada?: boolean;
  /** El Contratista confirmó que no es un duplicado (CA-04.3). */
  duplicadoConfirmado?: boolean;
};

/** HU-04 · Capturar punto: crea el individuo con su ubicación y su código ARB (HU-05). */
export async function capturarIndividuo(
  repo: RepoIndividuos,
  proyectoId: string,
  punto: PuntoCapturado,
  codigo: string,
  opciones: OpcionesCaptura,
): Promise<ResultadoCaptura> {
  const revision = await revisarCodigo(repo, proyectoId, codigo);
  if (!revision.ok) return { tipo: 'codigo_invalido', error: revision.error };

  if (!opciones.precisionConfirmada && !precisionAceptable(punto.precision_m)) {
    return { tipo: 'confirmar_precision', precision_m: punto.precision_m };
  }

  if (!opciones.duplicadoConfirmado) {
    const cerca = vecinosCercanos(punto, await repo.puntosDelProyecto(proyectoId));
    if (cerca.length > 0) return { tipo: 'posible_duplicado', codigos: cerca.map((c) => c.codigo) };
  }

  const id = opciones.nuevoId();
  await repo.insertarIndividuo({ id, proyecto_id: proyectoId, codigo: revision.codigo, ...punto });
  return { tipo: 'creado', id, codigo: revision.codigo };
}
