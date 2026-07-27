import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { DB_PATH, initDatabase } from './db/index.js';
import { migrateDatabase } from './db/migrate.js';
import outfitsRoutes from './routes/outfitsRoutes.js';
import prendasRoutes from './routes/prendasRoutes.js';

export async function createApp() {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  await initDatabase();
  await migrateDatabase();

  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/', (_req, res) => {
    res.json({ message: 'Hello World' });
  });

  app.use('/api/prendas', prendasRoutes);
  app.use('/api/outfits', outfitsRoutes);

  return app;
}
