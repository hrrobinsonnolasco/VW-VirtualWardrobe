import { all, run } from '../db/index.js';
import { formatPrendaRow } from '../utils/prendaFormat.js';

function parsePrendaIds(prendaIds) {
  if (!Array.isArray(prendaIds) || prendaIds.length === 0) {
    return null;
  }

  const ids = prendaIds.map((value) => Number.parseInt(value, 10));
  if (ids.some((id) => !Number.isInteger(id) || id <= 0)) {
    return null;
  }

  return [...new Set(ids)];
}

function isOutfitDisponible(prendas) {
  return prendas.length > 0 && prendas.every((p) => p.estado === 'Limpia');
}

function groupOutfitRows(rows) {
  const outfitsMap = new Map();

  for (const row of rows) {
    if (!outfitsMap.has(row.outfit_id)) {
      outfitsMap.set(row.outfit_id, {
        id: row.outfit_id,
        nombre: row.nombre,
        fecha_creacion: row.fecha_creacion,
        prendas: [],
      });
    }

    if (row.prenda_id) {
      outfitsMap.get(row.outfit_id).prendas.push(
        formatPrendaRow({
          id: row.prenda_id,
          nombre: row.prenda_nombre,
          categoria: row.categoria,
          estado: row.estado,
          url_imagen: row.url_imagen,
          imagenes_pose: row.imagenes_pose,
        }),
      );
    }
  }

  return [...outfitsMap.values()].map((outfit) => ({
    ...outfit,
    disponible: isOutfitDisponible(outfit.prendas),
  }));
}

async function fetchOutfitById(id) {
  const rows = await all(
    `SELECT
       o.id AS outfit_id,
       o.nombre,
       o.fecha_creacion,
       p.id AS prenda_id,
       p.nombre AS prenda_nombre,
       p.categoria,
       p.estado,
       p.url_imagen,
       p.imagenes_pose
     FROM outfits o
     LEFT JOIN outfit_prenda op ON op.outfit_id = o.id
     LEFT JOIN prendas p ON p.id = op.prenda_id
     WHERE o.id = ?
     ORDER BY p.id`,
    [id],
  );

  const [outfit] = groupOutfitRows(rows);
  return outfit ?? null;
}

export async function listOutfits(_req, res) {
  try {
    const rows = await all(
      `SELECT
         o.id AS outfit_id,
         o.nombre,
         o.fecha_creacion,
         p.id AS prenda_id,
         p.nombre AS prenda_nombre,
         p.categoria,
         p.estado,
         p.url_imagen,
         p.imagenes_pose
       FROM outfits o
       LEFT JOIN outfit_prenda op ON op.outfit_id = o.id
       LEFT JOIN prendas p ON p.id = op.prenda_id
       ORDER BY o.id DESC, p.id`,
    );

    res.json(groupOutfitRows(rows));
  } catch {
    res.status(500).json({ error: 'Error al obtener los outfits' });
  }
}

export async function createOutfit(req, res) {
  try {
    const { nombre, prendaIds } = req.body;

    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    const ids = parsePrendaIds(prendaIds);
    if (!ids) {
      return res.status(400).json({ error: 'Debes incluir al menos un ID de prenda válido' });
    }

    const placeholders = ids.map(() => '?').join(', ');
    const found = await all(
      `SELECT id FROM prendas WHERE id IN (${placeholders})`,
      ids,
    );

    if (found.length !== ids.length) {
      return res.status(400).json({ error: 'Una o más prendas no existen' });
    }

    const result = await run('INSERT INTO outfits (nombre) VALUES (?)', [nombre.trim()]);

    for (const prendaId of ids) {
      await run('INSERT INTO outfit_prenda (outfit_id, prenda_id) VALUES (?, ?)', [
        result.lastID,
        prendaId,
      ]);
    }

    const outfit = await fetchOutfitById(result.lastID);
    res.status(201).json(outfit);
  } catch {
    res.status(500).json({ error: 'Error al crear el outfit' });
  }
}
