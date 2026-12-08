export interface RepoIndividuos {
  /** Todos los códigos del proyecto, incluidos los de individuos eliminados (D-06). */
  codigosDelProyecto(proyectoId: string): Promise<string[]>;
}
