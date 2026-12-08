import { ESTADOS_FLUJO, type EstadoFlujo } from './catalogos/estado_flujo';

export { ESTADOS_FLUJO, type EstadoFlujo };

export type IntervencionParaEstado = {
  fecha: string;
  /** Momento en que se creó el registro; desempata dos intervenciones del mismo día. */
  creado: string;
  estado_flujo: EstadoFlujo;
};

/** D-05 · estado de un individuo: el de su intervención más reciente; sin intervenciones, Borrador. */
export function estadoDelIndividuo(intervenciones: readonly IntervencionParaEstado[]): EstadoFlujo {
  let reciente: IntervencionParaEstado | undefined;
  for (const i of intervenciones) {
    if (!reciente || i.fecha > reciente.fecha || (i.fecha === reciente.fecha && i.creado > reciente.creado)) {
      reciente = i;
    }
  }
  return reciente?.estado_flujo ?? 'borrador';
}

export type ResumenPanel = {
  total: number;
  conteos: Partial<Record<EstadoFlujo, number>>;
};

/**
 * HU-03 · total y desglose por estado de un proyecto (D-05).
 * `estado` es el de la intervención más reciente, o null si el individuo no tiene intervenciones.
 */
export function resumirIndividuos(
  individuos: readonly { eliminado: boolean; estado: EstadoFlujo | null }[],
): ResumenPanel {
  const conteos: Partial<Record<EstadoFlujo, number>> = {};
  let total = 0;
  for (const ind of individuos) {
    if (ind.eliminado) continue;
    total++;
    const estado = ind.estado ?? 'borrador';
    conteos[estado] = (conteos[estado] ?? 0) + 1;
  }
  return { total, conteos };
}

/** CA-03.1 · «242 árboles en base». */
export function textoTotalArboles(total: number): string {
  return `${total} ${total === 1 ? 'árbol' : 'árboles'} en base`;
}

/** CA-03.1 · desglose por estado, en el orden del catálogo: «180 Borrador · 50 Revisado». */
export function textoDesglose(conteos: Partial<Record<EstadoFlujo, number>>): string {
  return ESTADOS_FLUJO.filter((e) => (conteos[e.codigo] ?? 0) > 0)
    .map((e) => `${conteos[e.codigo]} ${e.etiqueta}`)
    .join(' · ');
}
