import fs from 'fs';
import os from 'os';
import path from 'path';
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

const testDbPath = path.join(os.tmpdir(), `armario-test-${Date.now()}.db`);
process.env.DB_PATH = testDbPath;

let createApp;
let close;
let run;
let all;
let app;
let server;
let baseUrl;

before(async () => {
  ({ createApp } = await import('../src/app.js'));
  ({ close, run, all } = await import('../src/db/index.js'));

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

test('GET / responde Hello World', async () => {
  const res = await request('GET', '/');
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.message, 'Hello World');
});

test('GET /api/prendas devuelve listado vacío al inicio', async () => {
  await resetDb();
  const res = await request('GET', '/api/prendas');
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), []);
});

test('POST /api/prendas crea una prenda válida', async () => {
  await resetDb();
  const res = await request('POST', '/api/prendas', {
    nombre: 'Camiseta azul',
    categoria: 'Superior',
    estado: 'Limpia',
    url_imagen: 'https://example.com/camiseta.jpg',
    imagenes_pose: {
      frente_brazos_abajo: '/assets/clothes/superior-camiseta/frente_brazos_abajo.svg',
    },
  });

  assert.equal(res.status, 201);
  const prenda = await res.json();
  assert.equal(prenda.nombre, 'Camiseta azul');
  assert.equal(prenda.categoria, 'Superior');
  assert.equal(prenda.estado, 'Limpia');
  assert.equal(
    prenda.imagenes_pose.frente_brazos_abajo,
    '/assets/clothes/superior-camiseta/frente_brazos_abajo.svg',
  );
});

test('POST /api/prendas rechaza nombre vacío', async () => {
  const res = await request('POST', '/api/prendas', {
    nombre: '   ',
    categoria: 'Superior',
    url_imagen: 'https://example.com/img.jpg',
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.match(data.error, /nombre/i);
});

test('POST /api/prendas rechaza categoría inválida', async () => {
  const res = await request('POST', '/api/prendas', {
    nombre: 'Prenda',
    categoria: 'Invalida',
    url_imagen: 'https://example.com/img.jpg',
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error, 'Categoría inválida');
});

test('POST /api/prendas rechaza estado inválido', async () => {
  const res = await request('POST', '/api/prendas', {
    nombre: 'Prenda',
    categoria: 'Superior',
    estado: 'Rota',
    url_imagen: 'https://example.com/img.jpg',
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.equal(data.error, 'Estado inválido');
});

test('POST /api/prendas rechaza url_imagen vacía', async () => {
  const res = await request('POST', '/api/prendas', {
    nombre: 'Prenda',
    categoria: 'Superior',
    url_imagen: '',
  });

  assert.equal(res.status, 400);
  const data = await res.json();
  assert.match(data.error, /URL/i);
});

test('GET /api/prendas filtra por categoría y estado', async () => {
  await resetDb();
  await request('POST', '/api/prendas', {
    nombre: 'Camiseta',
    categoria: 'Superior',
    estado: 'Limpia',
    url_imagen: 'https://example.com/a.jpg',
  });
  await request('POST', '/api/prendas', {
    nombre: 'Pantalón',
    categoria: 'Inferior',
    estado: 'Sucia',
    url_imagen: 'https://example.com/b.jpg',
  });

  const resCategoria = await request('GET', '/api/prendas?categoria=Superior');
  const porCategoria = await resCategoria.json();
  assert.equal(porCategoria.length, 1);
  assert.equal(porCategoria[0].nombre, 'Camiseta');

  const resEstado = await request('GET', '/api/prendas?estado=Sucia');
  const porEstado = await resEstado.json();
  assert.equal(porEstado.length, 1);
  assert.equal(porEstado[0].nombre, 'Pantalón');
});

test('GET /api/prendas rechaza filtros inválidos', async () => {
  const res = await request('GET', '/api/prendas?estado=Foo');
  assert.equal(res.status, 400);
});

test('PATCH /api/prendas/:id/estado actualiza el estado', async () => {
  await resetDb();
  const created = await request('POST', '/api/prendas', {
    nombre: 'Chaqueta',
    categoria: 'Superior',
    estado: 'Limpia',
    url_imagen: 'https://example.com/c.jpg',
  });
  const prenda = await created.json();

  const res = await request('PATCH', `/api/prendas/${prenda.id}/estado`, {
    estado: 'Sucia',
  });

  assert.equal(res.status, 200);
  const updated = await res.json();
  assert.equal(updated.estado, 'Sucia');
});

test('PATCH /api/prendas/:id/estado responde 404 si no existe', async () => {
  const res = await request('PATCH', '/api/prendas/9999/estado', { estado: 'Limpia' });
  assert.equal(res.status, 404);
});

test('PATCH /api/prendas/:id/estado rechaza estado inválido', async () => {
  await resetDb();
  const created = await request('POST', '/api/prendas', {
    nombre: 'Bufanda',
    categoria: 'Accesorio',
    url_imagen: 'https://example.com/d.jpg',
  });
  const prenda = await created.json();

  const res = await request('PATCH', `/api/prendas/${prenda.id}/estado`, {
    estado: 'Manchada',
  });

  assert.equal(res.status, 400);
});

test('DELETE /api/prendas/:id elimina prenda sin relaciones', async () => {
  await resetDb();
  const created = await request('POST', '/api/prendas', {
    nombre: 'Zapatos',
    categoria: 'Calzado',
    url_imagen: 'https://example.com/e.jpg',
  });
  const prenda = await created.json();

  const res = await request('DELETE', `/api/prendas/${prenda.id}`);
  assert.equal(res.status, 204);

  const list = await request('GET', '/api/prendas');
  assert.deepEqual(await list.json(), []);
});

test('DELETE /api/prendas/:id responde 404 si no existe', async () => {
  const res = await request('DELETE', '/api/prendas/9999');
  assert.equal(res.status, 404);
});

test('DELETE /api/prendas/:id elimina prenda aunque esté en un outfit', async () => {
  await resetDb();
  const created = await request('POST', '/api/prendas', {
    nombre: 'Vestido',
    categoria: 'Superior',
    url_imagen: 'https://example.com/f.jpg',
  });
  const prenda = await created.json();

  await run("INSERT INTO outfits (nombre) VALUES ('Formal')");
  await run('INSERT INTO outfit_prenda (outfit_id, prenda_id) VALUES (1, ?)', [prenda.id]);

  const res = await request('DELETE', `/api/prendas/${prenda.id}`);
  assert.equal(res.status, 204);

  const list = await request('GET', '/api/prendas');
  assert.deepEqual(await list.json(), []);

  const links = await all('SELECT * FROM outfit_prenda WHERE prenda_id = ?', [prenda.id]);
  assert.equal(links.length, 0);
});
