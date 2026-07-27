async function handleResponse(res, fallbackError) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || fallbackError);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function fetchPrendas({ categoria, estado } = {}) {
  const params = new URLSearchParams();
  if (categoria) params.set('categoria', categoria);
  if (estado) params.set('estado', estado);

  const query = params.toString();
  const url = query ? `/api/prendas?${query}` : '/api/prendas';

  const res = await fetch(url);
  return handleResponse(res, 'Error al cargar las prendas');
}

export async function createPrenda(prenda) {
  const res = await fetch('/api/prendas', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(prenda),
  });
  return handleResponse(res, 'Error al crear la prenda');
}

export async function updatePrendaEstado(id, estado) {
  const res = await fetch(`/api/prendas/${id}/estado`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ estado }),
  });
  return handleResponse(res, 'Error al actualizar el estado');
}

export async function deletePrenda(id) {
  const res = await fetch(`/api/prendas/${id}`, { method: 'DELETE' });
  return handleResponse(res, 'Error al eliminar la prenda');
}
