import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultPath = path.join(__dirname, '../../data/armario.db');

const DB_PATH = process.env.DB_PATH || defaultPath;

let db = null;
let ready = null;

function openDatabase() {
  if (!ready) {
    ready = new Promise((resolve, reject) => {
      db = new sqlite3.Database(DB_PATH, (err) => {
        if (err) {
          ready = null;
          reject(err);
          return;
        }
        db.run('PRAGMA foreign_keys = ON', (pragmaErr) => {
          if (pragmaErr) {
            ready = null;
            reject(pragmaErr);
          } else {
            resolve(db);
          }
        });
      });
    });
  }
  return ready;
}

async function getDb() {
  return openDatabase();
}

async function run(sql, params = []) {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    database.run(sql, params, function onRun(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

async function get(sql, params = []) {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    database.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

async function all(sql, params = []) {
  const database = await getDb();
  return new Promise((resolve, reject) => {
    database.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

async function close() {
  if (!ready) return;
  const database = await getDb();
  await new Promise((resolve, reject) => {
    database.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
  db = null;
  ready = null;
}

export { DB_PATH, getDb, run, get, all, close };
