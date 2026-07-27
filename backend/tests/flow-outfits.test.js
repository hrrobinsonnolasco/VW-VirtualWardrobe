import fs from 'fs';
import os from 'os';
import path from 'path';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const testDbPath = path.join(os.tmpdir(), `armario-flow-outfits-${Date.now()}.db`);
process.env.DB_PATH = testDbPath;

let createApp;
let close;
let app;
let server;
let baseUrl;

before(async () => {
  ({ createApp } = await import('../src/app.js'));
  ({ close } = await import('../src/db/index.js'));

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

async function api(method, urlPath, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  const res = await fetch(`${baseUrl}${urlPath}`, options);
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  return { status: res.status, data };
}

test('flujo MVP: crear prendas, guardar outfit, marcar sucia y bloquear outfit', async () => {
  const camiseta = await api('POST', '/api/prendas', {
    nombre: 'Camiseta verano',
    categoria: 'Superior',
    url_imagen: 'https://example.com/camiseta.jpg',
  });
  assert.equal(camiseta.status, 201);

  const pantalon = await api('POST', '/api/prendas', {
    nombre: 'Pantalón lino',
    categoria: 'Inferior',
    url_imagen: 'https://example.com/pantalon.jpg',
  });
  assert.equal(pantalon.status, 201);

  const created = await api('POST', '/api/outfits', {
    nombre: 'Outfit de Verano',
    prendaIds: [camiseta.data.id, pantalon.data.id],
  });
  assert.equal(created.status, 201);
  assert.equal(created.data.disponible, true);

  const listBefore = await api('GET', '/api/outfits');
  assert.equal(listBefore.data[0].disponible, true);

  const dirty = await api('PATCH', `/api/prendas/${camiseta.data.id}/estado`, {
    estado: 'Sucia',
  });
  assert.equal(dirty.status, 200);

  const listAfter = await api('GET', '/api/outfits');
  assert.equal(listAfter.data[0].disponible, false);
  assert.equal(listAfter.data[0].prendas.find((p) => p.id === camiseta.data.id).estado, 'Sucia');
});
