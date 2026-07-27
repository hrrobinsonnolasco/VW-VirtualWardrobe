import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getProbadorTransform,
} from '../src/constants/probadorDimensions.js';
import {
  equipPrenda,
  getEquippedPrendaIds,
  prendaEquipadaFromOutfit,
  PRENDA_EQUIPADA_INITIAL,
} from '../src/constants/prendaEquipada.js';

const camiseta = {
  id: 1,
  nombre: 'Camiseta',
  categoria: 'Superior',
  estado: 'Limpia',
  url_imagen: 'https://example.com/c.jpg',
};

const pantalon = {
  id: 2,
  nombre: 'Pantalón',
  categoria: 'Inferior',
  estado: 'Limpia',
  url_imagen: 'https://example.com/p.jpg',
};

const zapatos = {
  id: 3,
  nombre: 'Zapatos',
  categoria: 'Calzado',
  estado: 'Limpia',
  url_imagen: 'https://example.com/z.jpg',
};

test('getEquippedPrendaIds devuelve los IDs equipados', () => {
  const equipped = equipPrenda(
    equipPrenda(PRENDA_EQUIPADA_INITIAL, camiseta),
    pantalon,
  );
  assert.deepEqual(getEquippedPrendaIds(equipped).sort(), [1, 2]);
});

test('prendaEquipadaFromOutfit mapea prendas por categoría al probador', () => {
  const next = prendaEquipadaFromOutfit([camiseta, pantalon, zapatos]);
  assert.equal(next.superior?.id, 1);
  assert.equal(next.inferior?.id, 2);
  assert.equal(next.calzado?.id, 3);
});

test('prendaEquipadaFromOutfit ignora prendas sucias o desechadas', () => {
  const next = prendaEquipadaFromOutfit([
    { ...camiseta, estado: 'Sucia' },
    pantalon,
  ]);
  assert.equal(next.superior, null);
  assert.equal(next.inferior?.id, 2);
});

test('getProbadorTransform escala estatura y peso de forma independiente', () => {
  const base = getProbadorTransform(1.75, 1);
  const tall = getProbadorTransform(1.95, 1);
  const wide = getProbadorTransform(1.75, 1.3);

  assert.ok(tall.scaleY > base.scaleY);
  assert.equal(tall.scaleX, base.scaleX);
  assert.ok(wide.scaleX > base.scaleX);
  assert.equal(wide.scaleY, base.scaleY);
});
