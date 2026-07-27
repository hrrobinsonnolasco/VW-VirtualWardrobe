import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  getEstaturaScaleY,
  getPesoScaleX,
  getProbadorTransform,
} from '../src/constants/probadorDimensions.js';
import { getPrendaImageForPose, parseImagenesPose } from '../src/utils/prendaImagen.js';

test('getProbadorTransform escala estatura y peso de forma independiente', () => {
  const base = getProbadorTransform(1.75, 1);
  const tall = getProbadorTransform(1.95, 1);
  const wide = getProbadorTransform(1.75, 1.3);

  assert.ok(tall.scaleY > base.scaleY);
  assert.equal(tall.scaleX, base.scaleX);
  assert.ok(wide.scaleX > base.scaleX);
  assert.equal(wide.y, undefined);
  assert.equal(wide.scaleY, base.scaleY);
});

test('getEstaturaScaleY y getPesoScaleX usan valores base', () => {
  assert.equal(getEstaturaScaleY(1.75), 1);
  assert.equal(getPesoScaleX(1), 1);
});

test('parseImagenesPose acepta objeto o JSON string', () => {
  const obj = { frente_brazos_abajo: '/a.svg' };
  assert.deepEqual(parseImagenesPose(obj), obj);
  assert.deepEqual(parseImagenesPose(JSON.stringify(obj)), obj);
  assert.equal(parseImagenesPose(null), null);
});

test('getPrendaImageForPose prioriza imagenes_pose sobre url_imagen', () => {
  const prenda = {
    url_imagen: 'https://example.com/thumb.jpg',
    imagenes_pose: {
      frente_brazos_abajo: '/assets/clothes/superior-camiseta/frente_brazos_abajo.svg',
    },
  };
  assert.equal(
    getPrendaImageForPose(prenda, 'frente_brazos_abajo'),
    '/assets/clothes/superior-camiseta/frente_brazos_abajo.svg',
  );
});

test('getPrendaImageForPose usa mock por categoría si no hay imagenes_pose', () => {
  const prenda = {
    nombre: 'Camiseta negra',
    categoria: 'Superior',
    url_imagen: 'https://example.com/thumb.jpg',
  };
  assert.match(
    getPrendaImageForPose(prenda, 'frente_brazos_abajo'),
    /\/assets\/clothes\/superior-camiseta\/frente_brazos_abajo\.svg$/,
  );
});
