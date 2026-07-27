/** Serializa imagenes_pose para SQLite; devuelve null si está vacío. */
export function serializeImagenesPose(value) {
  if (value == null) return null;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return null;
    JSON.parse(trimmed);
    return trimmed;
  }
  if (typeof value === 'object' && Object.keys(value).length > 0) {
    return JSON.stringify(value);
  }
  return null;
}

/** Formatea fila de prenda con imagenes_pose parseado. */
export function formatPrendaRow(row) {
  if (!row) return row;
  let imagenes_pose = null;
  if (row.imagenes_pose) {
    try {
      imagenes_pose = JSON.parse(row.imagenes_pose);
    } catch {
      imagenes_pose = null;
    }
  }
  return { ...row, imagenes_pose };
}

export const PRENDA_SELECT =
  'id, nombre, categoria, estado, url_imagen, imagenes_pose';
