import { DEFAULT_POSE } from '../constants/probador.js';
import { findMockImagenesPose } from '../data/mockProbadorAssets.js';

export function parseImagenesPose(value) {
  if (!value) return null;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

export function getPrendaImageForPose(prenda, poseActiva = DEFAULT_POSE) {
  const imagenes = parseImagenesPose(prenda.imagenes_pose);
  if (imagenes?.[poseActiva]) return imagenes[poseActiva];

  const mock = findMockImagenesPose(prenda);
  if (mock?.[poseActiva]) return mock[poseActiva];

  return prenda.url_imagen ?? null;
}
