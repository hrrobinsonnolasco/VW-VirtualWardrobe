import fs from 'fs';
import os from 'os';
import path from 'path';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const testDbPath = path.join(os.tmpdir(), `armario-flow-${Date.now()}.db`);
process.env.DB_PATH = testDbPath;

let createApp;
let close;
let server;
let baseUrl;

before(async () => {
  ({ createApp } = await import('../src/app.js'));
  ({ close } = await import('../src/db/index.js'));

  const app = await createApp();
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

test('flujo integral: alta → listado → filtro → marcar sucia', async () => {
  const nueva = await api('POST', '/api/prendas', {
    nombre: 'Sudadera gris',
    categoria: 'Superior',
    estado: 'Limpia',
    url_imagen: 'https://example.com/sudadera.jpg',
  });
  assert.equal(nueva.status, 201);
  assert.equal(nueva.data.nombre, 'Sudadera gris');
  assert.equal(nueva.data.estado, 'Limpia');

  const listado = await api('GET', '/api/prendas');
  assert.equal(listado.status, 200);
  assert.ok(listado.data.some((p) => p.id === nueva.data.id));

  const filtroCategoria = await api('GET', '/api/prendas?categoria=Superior');
  assert.equal(filtroCategoria.status, 200);
  assert.ok(filtroCategoria.data.some((p) => p.nombre === 'Sudadera gris'));

  const filtroLimpia = await api('GET', '/api/prendas?estado=Limpia');
  assert.ok(filtroLimpia.data.some((p) => p.id === nueva.data.id));

  const marcadaSucia = await api('PATCH', `/api/prendas/${nueva.data.id}/estado`, {
    estado: 'Sucia',
  });
  assert.equal(marcadaSucia.status, 200);
  assert.equal(marcadaSucia.data.estado, 'Sucia');

  const seccionSucia = await api('GET', '/api/prendas?estado=Sucia');
  assert.ok(seccionSucia.data.some((p) => p.id === nueva.data.id));

  const yaNoLimpia = await api('GET', '/api/prendas?estado=Limpia');
  assert.ok(!yaNoLimpia.data.some((p) => p.id === nueva.data.id));
});
