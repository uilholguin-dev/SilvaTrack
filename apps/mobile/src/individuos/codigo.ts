import { codigoRepetido, normalizarCodigo, siguienteCodigo } from '@silvatrack/shared';
import type { RepoIndividuos } from './tipos';

/** HU-05 · código que se propone al crear un individuo (CA-05.1, CA-05.3). */
export async function proponerCodigo(repo: RepoIndividuos, proyectoId: string): Promise<string> {
  return siguienteCodigo(await repo.codigosDelProyecto(proyectoId));
}

export type RevisionCodigo = { ok: true; codigo: string } | { ok: false; error: string };

/** HU-05 · revisa el código (propuesto o editado) antes de guardar (CA-05.2, CA-05.6). */
export async function revisarCodigo(repo: RepoIndividuos, proyectoId: string, codigo: string): Promise<RevisionCodigo> {
  const limpio = codigo.trim();
  if (!limpio) return { ok: false, error: 'Escribe el código del árbol' };
  if (codigoRepetido(limpio, await repo.codigosDelProyecto(proyectoId))) {
    return { ok: false, error: `El código ${normalizarCodigo(limpio)} ya existe en el proyecto` };
  }
  return { ok: true, codigo: limpio };
}
