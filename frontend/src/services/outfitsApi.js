async function handleResponse(res, fallbackError) {
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || fallbackError);
  }
  if (res.status === 204) return null;
  return res.json();
}

export async function fetchOutfits() {
  const res = await fetch('/api/outfits');
  return handleResponse(res, 'Error al cargar los outfits');
}

export async function createOutfit({ nombre, prendaIds }) {
  const res = await fetch('/api/outfits', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ nombre, prendaIds }),
  });
  return handleResponse(res, 'Error al guardar el outfit');
}
