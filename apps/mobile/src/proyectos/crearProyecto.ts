import { nombreRepetido, proyectosConMismoContrato, validarProyectoNuevo, type ProyectoNuevo } from '@silvatrack/shared';
import type { RepoProyectos } from './tipos';

export type ResultadoCrear =
  | { tipo: 'creado'; proyecto: ProyectoNuevo }
  | { tipo: 'invalido'; errores: Partial<Record<keyof ProyectoNuevo, string>> }
  | { tipo: 'confirmar_contrato'; proyectos: string[] };

export type OpcionesCrear = {
  nuevoId: () => string;
  /** El Contratista ya confirmó que quiere repetir el contrato (CA-01.2). */
  confirmarContratoDuplicado?: boolean;
};

/** HU-01 · Crear proyecto. */
export async function crearProyecto(
  repo: RepoProyectos,
  entrada: Record<string, unknown>,
  opciones: OpcionesCrear,
): Promise<ResultadoCrear> {
  const validacion = validarProyectoNuevo({ ...entrada, id: opciones.nuevoId() });
  if (!validacion.ok) return { tipo: 'invalido', errores: validacion.errores };

  const proyecto = validacion.datos;
  const existentes = await repo.listar();
  if (nombreRepetido(proyecto.nombre, existentes)) {
    return { tipo: 'invalido', errores: { nombre: 'Ya tienes un proyecto con ese nombre' } };
  }
  if (!opciones.confirmarContratoDuplicado) {
    const repetidos = proyectosConMismoContrato(proyecto.contrato, existentes);
    if (repetidos.length > 0) return { tipo: 'confirmar_contrato', proyectos: repetidos.map((p) => p.nombre) };
  }

  await repo.insertar(proyecto);
  return { tipo: 'creado', proyecto };
}
