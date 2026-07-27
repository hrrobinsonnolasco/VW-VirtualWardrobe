export const CATEGORIAS = ['Superior', 'Inferior', 'Calzado', 'Accesorio'];
export const ESTADOS = ['Limpia', 'Sucia', 'Desechada'];

export function isValidCategoria(value) {
  return CATEGORIAS.includes(value);
}

export function isValidEstado(value) {
  return ESTADOS.includes(value);
}
