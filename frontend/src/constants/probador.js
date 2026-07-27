/** Poses disponibles en el probador 2D. */
export const PROBADOR_POSES = [
  { id: 'frente_brazos_abajo', label: 'Frente — brazos abajo' },
  { id: 'frente_manos_cintura', label: 'Frente — manos cintura' },
];

export const DEFAULT_POSE = 'frente_brazos_abajo';

/** Orden de capas (z-index Tailwind). */
export const PROBADOR_LAYERS = {
  modelo: 0,
  calzado: 10,
  inferior: 20,
  superior: 30,
  abrigo: 40,
};

export const Z_INDEX_CLASS = {
  0: 'z-0',
  10: 'z-10',
  20: 'z-20',
  30: 'z-30',
  40: 'z-40',
};

export function getModeloBasePath(poseActiva) {
  return `/assets/models/${poseActiva}/base.svg`;
}
