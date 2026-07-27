import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRENDA_EQUIPADA_INITIAL,
  canEquipPrenda,
  equipPrenda,
  getEquippedPrendaIds,
  prendaEquipadaFromOutfit,
  syncPrendaEquipadaWithInventario,
  unequipPrendaById,
} from '../src/constants/prendaEquipada.js';

const prendaSuperior = {
  id: 1,
  nombre: 'Camiseta',
  categoria: 'Superior',
  estado: 'Limpia',
  url_imagen: 'https://example.com/camiseta.jpg',
};

const prendaInferior = {
  id: 2,
  nombre: 'Pantalón',
  categoria: 'Inferior',
  estado: 'Limpia',
  url_imagen: 'https://example.com/pantalon.jpg',
};

test('unequipPrendaById limpia solo el slot de la prenda indicada', () => {
  const equipped = equipPrenda(
    equipPrenda(PRENDA_EQUIPADA_INITIAL, prendaSuperior),
    prendaInferior,
  );

  const next = unequipPrendaById(equipped, prendaSuperior.id);

  assert.equal(next.superior, null);
  assert.equal(next.inferior?.id, prendaInferior.id);
});

test('unequipPrendaById no muta si la prenda no está equipada', () => {
  const equipped = equipPrenda(PRENDA_EQUIPADA_INITIAL, prendaInferior);
  const next = unequipPrendaById(equipped, prendaSuperior.id);
  assert.equal(next, equipped);
});

test('syncPrendaEquipadaWithInventario quita prendas sucias o desechadas', () => {
  const equipped = equipPrenda(
    equipPrenda(PRENDA_EQUIPADA_INITIAL, prendaSuperior),
    prendaInferior,
  );

  const inventario = [
    { ...prendaSuperior, estado: 'Sucia' },
    prendaInferior,
  ];

  const next = syncPrendaEquipadaWithInventario(equipped, inventario);

  assert.equal(next.superior, null);
  assert.equal(next.inferior?.id, prendaInferior.id);
});

test('canEquipPrenda rechaza prendas sucias y desechadas', () => {
  assert.equal(canEquipPrenda({ ...prendaSuperior, estado: 'Sucia' }), false);
  assert.equal(canEquipPrenda({ ...prendaSuperior, estado: 'Desechada' }), false);
  assert.equal(canEquipPrenda(prendaSuperior), true);
});

test('getEquippedPrendaIds y prendaEquipadaFromOutfit son inversos funcionales por slot', () => {
  const equipped = equipPrenda(
    equipPrenda(PRENDA_EQUIPADA_INITIAL, prendaSuperior),
    prendaInferior,
  );
  const ids = getEquippedPrendaIds(equipped);
  const rebuilt = prendaEquipadaFromOutfit([prendaSuperior, prendaInferior]);
  assert.deepEqual(ids.sort(), [prendaSuperior.id, prendaInferior.id].sort());
  assert.equal(rebuilt.superior?.id, prendaSuperior.id);
  assert.equal(rebuilt.inferior?.id, prendaInferior.id);
});
