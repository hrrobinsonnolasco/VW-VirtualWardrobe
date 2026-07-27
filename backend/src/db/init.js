import { run } from './connection.js';

const SCHEMA = `
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS prendas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  categoria TEXT NOT NULL CHECK (categoria IN ('Superior', 'Inferior', 'Calzado', 'Accesorio')),
  estado TEXT NOT NULL CHECK (estado IN ('Limpia', 'Sucia', 'Desechada')),
  url_imagen TEXT NOT NULL,
  imagenes_pose TEXT
);

CREATE TABLE IF NOT EXISTS outfits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  fecha_creacion TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS outfit_prenda (
  outfit_id INTEGER NOT NULL,
  prenda_id INTEGER NOT NULL,
  PRIMARY KEY (outfit_id, prenda_id),
  FOREIGN KEY (outfit_id) REFERENCES outfits(id) ON DELETE CASCADE,
  FOREIGN KEY (prenda_id) REFERENCES prendas(id) ON DELETE CASCADE
);
`;

export async function initDatabase() {
  const statements = SCHEMA.split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await run(statement);
  }
}
