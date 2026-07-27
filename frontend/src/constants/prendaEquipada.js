/** Estado inicial de prendas equipadas en el probador 2D. */
export const PRENDA_EQUIPADA_INITIAL = {
  superior: null,
  inferior: null,
  calzado: null,
};

/** Mapeo categoría de inventario → slot del probador. */
export const CATEGORIA_TO_EQUIP_SLOT = {
  Superior: 'superior',
  Inferior: 'inferior',
  Calzado: 'calzado',
};

export function getEquipSlotForCategoria(categoria) {
  return CATEGORIA_TO_EQUIP_SLOT[categoria] ?? null;
}

export function canEquipPrenda(prenda) {
  return prenda.estado === 'Limpia' && Boolean(getEquipSlotForCategoria(prenda.categoria));
}

export function equipPrenda(prev, prenda) {
  if (!canEquipPrenda(prenda)) return prev;
  const slot = getEquipSlotForCategoria(prenda.categoria);
  return { ...prev, [slot]: prenda };
}

export function isPrendaEquipped(prendaEquipada, prenda) {
  const slot = getEquipSlotForCategoria(prenda.categoria);
  if (!slot) return false;
  return prendaEquipada[slot]?.id === prenda.id;
}

export function countPrendasEquipadas(prendaEquipada) {
  return Object.values(prendaEquipada).filter(Boolean).length;
}

export function getEquippedPrendaIds(prendaEquipada) {
  return Object.values(prendaEquipada)
    .filter(Boolean)
    .map((prenda) => prenda.id);
}

export function prendaEquipadaFromOutfit(prendas) {
  const next = { ...PRENDA_EQUIPADA_INITIAL };

  for (const prenda of prendas) {
    if (!canEquipPrenda(prenda)) continue;
    const slot = getEquipSlotForCategoria(prenda.categoria);
    if (slot) next[slot] = prenda;
  }

  return next;
}

/** Quita del probador cualquier slot que tenga la prenda con ese id. */
export function unequipPrendaById(prev, prendaId) {
  let changed = false;
  const next = { ...prev };

  for (const slot of Object.keys(next)) {
    if (next[slot]?.id === prendaId) {
      next[slot] = null;
      changed = true;
    }
  }

  return changed ? next : prev;
}

/** Sincroniza slots equipados con el inventario (estado Limpia obligatorio). */
export function syncPrendaEquipadaWithInventario(prev, inventario) {
  let next = prev;

  for (const slot of Object.keys(prev)) {
    const equipped = prev[slot];
    if (!equipped) continue;

    const fresh = inventario.find((p) => p.id === equipped.id);
    if (!fresh || !canEquipPrenda(fresh)) {
      if (next === prev) next = { ...prev };
      next[slot] = null;
    } else if (fresh !== equipped) {
      if (next === prev) next = { ...prev };
      next[slot] = fresh;
    }
  }

  return next;
}
