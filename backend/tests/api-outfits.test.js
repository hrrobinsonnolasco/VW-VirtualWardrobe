import fs from 'fs';
import os from 'os';
import path from 'path';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const testDbPath = path.join(os.tmpdir(), `armario-outfits-test-${Date.now()}.db`);
process.env.DB_PATH = testDbPath;

let createApp;
let close;
let run;
let app;
let server;
let baseUrl;

before(async () => {
  ({ createApp } = await import('../src/app.js'));
  ({ close, run } = await import('../src/db/index.js'));

  app = await createApp();
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  await close();
  if (fs.existsSync(testDbPath)) {
    fs.unlinkSync(testDbPath);
  }
});

async function request(method, urlPath, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  return fetch(`${baseUrl}${urlPath}`, options);
}

async function resetDb() {
  await run('DELETE FROM outfit_prenda');
  await run('DELETE FROM outfits');
  await run('DELETE FROM prendas');
}

async function createPrenda(payload) {
  const res = await request('POST', '/api/prendas', payload);
  assert.equal(res.status, 201);
  return res.json();
}

test('GET /api/outfits devuelve listado vacío al inicio', async () => {
  await resetDb();
  const res = await request('GET', '/api/outfits');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), []);
});

test('POST /api/outfits crea un outfit con prendas válidas', async () => {
  await resetDb();
  const camiseta = await createPrenda({
    nombre: 'Camiseta',
    categoria: 'Superior',
    url_imagen: 'https://example.com/c.jpg',
  });
  const pantalon = await createPrenda({
    nombre: 'Pantalón',
    categoria: 'Inferior',
    url_imagen: 'https://example.com/p.jpg',
  });

  const res = await request('POST', '/api/outfits', {
    nombre: 'Outfit casual',
    prendaIds: [camiseta.id, pantalon.id],
  });

  assert.equal(res.status, 201);
  const outfit = await res.json();
  assert.equal(outfit.nombre, 'Outfit casual');
  assert.equal(outfit.disponible, true);
  assert.equal(outfit.prendas.length, 2);
});

test('POST /api/outfits rechaza nombre vacío o IDs inválidos', async () => {
  await resetDb();
  const prenda = await createPrenda({
    nombre: 'Camiseta',
    categoria: 'Superior',
    url_imagen: 'https://example.com/c.jpg',
  });

  const emptyName = await request('POST', '/api/outfits', {
    nombre: '   ',
    prendaIds: [prenda.id],
  });
  assert.equal(emptyName.status, 400);

  const invalidIds = await request('POST', '/api/outfits', {
    nombre: 'Test',
    prendaIds: [],
  });
  assert.equal(invalidIds.status, 400);

  const missingPrenda = await request('POST', '/api/outfits', {
    nombre: 'Test',
    prendaIds: [999],
  });
  assert.equal(missingPrenda.status, 400);
});

test('GET /api/outfits marca disponible=false si hay prenda sucia o desechada', async () => {
  await resetDb();
  const camiseta = await createPrenda({
    nombre: 'Camiseta',
    categoria: 'Superior',
    url_imagen: 'https://example.com/c.jpg',
  });
  const pantalon = await createPrenda({
    nombre: 'Pantalón',
    categoria: 'Inferior',
    url_imagen: 'https://example.com/p.jpg',
  });

  await request('POST', '/api/outfits', {
    nombre: 'Formal',
    prendaIds: [camiseta.id, pantalon.id],
  });

  await request('PATCH', `/api/prendas/${camiseta.id}/estado`, { estado: 'Sucia' });

  const res = await request('GET', '/api/outfits');
  assert.equal(res.status, 200);
  const outfits = await res.json();
  assert.equal(outfits.length, 1);
  assert.equal(outfits[0].disponible, false);
  assert.equal(outfits[0].prendas.length, 2);
});
