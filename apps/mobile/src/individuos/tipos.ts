export type PuntoCapturado = {
  lat: number;
  lng: number;
  /** Precisión horizontal del GPS en metros. */
  precision_m: number | null;
  /** Hora de la captura (ISO 8601). */
  capturado_en: string;
};

export type IndividuoEnMapa = PuntoCapturado & { id: string; codigo: string };

export type IndividuoNuevo = PuntoCapturado & { id: string; proyecto_id: string; codigo: string };

export interface RepoIndividuos {
  /** Todos los códigos del proyecto, incluidos los de individuos eliminados (D-06). */
  codigosDelProyecto(proyectoId: string): Promise<string[]>;
  /** Individuos no eliminados con su punto, para el mapa y el aviso de duplicados (HU-04). */
  puntosDelProyecto(proyectoId: string): Promise<IndividuoEnMapa[]>;
  insertarIndividuo(individuo: IndividuoNuevo): Promise<void>;
}
