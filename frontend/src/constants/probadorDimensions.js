export const BODY_DEFAULTS = {
  estatura: 1.75,
  peso: 1,
};

export const BODY_RANGES = {
  estatura: { min: 1.5, max: 2.0, step: 0.01 },
  peso: { min: 0.5, max: 1.5, step: 0.01 },
};

const BASE_ESTATURA = BODY_DEFAULTS.estatura;

/** scaleY para CSS transform (estatura). */
export function getEstaturaScaleY(estatura) {
  return estatura / BASE_ESTATURA;
}

/** scaleX para CSS transform (peso / contextura). */
export function getPesoScaleX(peso) {
  return peso;
}

export function getProbadorTransform(estatura, peso) {
  return {
    scaleX: getPesoScaleX(peso),
    scaleY: getEstaturaScaleY(estatura),
  };
}
