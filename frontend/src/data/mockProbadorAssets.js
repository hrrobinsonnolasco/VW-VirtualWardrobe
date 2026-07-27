import { PROBADOR_POSES } from '../constants/probador.js';

const POSE_IDS = PROBADOR_POSES.map((p) => p.id);

function posePaths(folder) {
  return Object.fromEntries(POSE_IDS.map((id) => [id, `/assets/clothes/${folder}/${id}.svg`]));
}

/** Assets mock por categoría cuando la prenda no trae imagenes_pose del backend. */
export const MOCK_IMAGENES_POR_CATEGORIA = {
  Superior: {
    default: posePaths('superior-camiseta'),
    camiseta: posePaths('superior-camiseta'),
    nikes: posePaths('superior-camiseta'),
  },
  Inferior: {
    default: posePaths('inferior-pantalon'),
    pantalon: posePaths('inferior-pantalon'),
    pants: posePaths('inferior-pantalon'),
  },
  Calzado: {
    default: posePaths('calzado-zapatillas'),
    zapatillas: posePaths('calzado-zapatillas'),
    nikes: posePaths('calzado-zapatillas'),
  },
};

export function findMockImagenesPose(prenda) {
  const cat = MOCK_IMAGENES_POR_CATEGORIA[prenda.categoria];
  if (!cat) return null;

  const nombre = (prenda.nombre ?? '').toLowerCase();
  for (const [key, paths] of Object.entries(cat)) {
    if (key !== 'default' && nombre.includes(key)) return paths;
  }
  return cat.default ?? null;
}
