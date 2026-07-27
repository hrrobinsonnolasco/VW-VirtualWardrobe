import dotenv from 'dotenv';
import { createApp } from './app.js';
import { DB_PATH } from './db/index.js';

dotenv.config();

const PORT = process.env.PORT || 3001;
const app = await createApp();

app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
  console.log(`Base de datos: ${DB_PATH}`);
});
