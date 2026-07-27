import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { DB_PATH, initDatabase, close } from './index.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.dirname(DB_PATH);

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

try {
  await initDatabase();
  console.log(`Base de datos inicializada en: ${DB_PATH}`);
} catch (err) {
  console.error('Error al inicializar la base de datos:', err.message);
  process.exit(1);
} finally {
  await close();
}
