import { run, get } from './connection.js';

/** Añade imagenes_pose a BD existentes sin recrear la tabla. */
export async function migrateDatabase() {
  const table = await get(
    "SELECT sql FROM sqlite_master WHERE type='table' AND name='prendas'",
  );
  if (!table?.sql?.includes('imagenes_pose')) {
    await run('ALTER TABLE prendas ADD COLUMN imagenes_pose TEXT');
  }
}
