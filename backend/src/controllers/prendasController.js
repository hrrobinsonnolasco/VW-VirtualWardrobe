import { all, get, run } from '../db/index.js';
import { CATEGORIAS, ESTADOS, isValidCategoria, isValidEstado } from '../constants/prendas.js';
import {
  formatPrendaRow,
  PRENDA_SELECT,
  serializeImagenesPose,
} from '../utils/prendaFormat.js';

export async function listPrendas(req, res) {
  try {
    const { categoria, estado } = req.query;
    const conditions = [];
    const params = [];

    if (categoria) {
      if (!isValidCategoria(categoria)) {
        return res.status(400).json({
          error: 'Categoría inválida',
          valoresPermitidos: CATEGORIAS,
        });
      }
      conditions.push('categoria = ?');
      params.push(categoria);
    }

    if (estado) {
      if (!isValidEstado(estado)) {
        return res.status(400).json({
          error: 'Estado inválido',
          valoresPermitidos: ESTADOS,
        });
      }
      conditions.push('estado = ?');
      params.push(estado);
    }

    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const rows = await all(
      `SELECT ${PRENDA_SELECT} FROM prendas ${where} ORDER BY id DESC`,
      params,
    );

    res.json(rows.map(formatPrendaRow));
  } catch (err) {
    res.status(500).json({ error: 'Error al obtener las prendas' });
  }
}

export async function createPrenda(req, res) {
  try {
    const { nombre, categoria, estado = 'Limpia', url_imagen, imagenes_pose } = req.body;

    if (!nombre?.trim()) {
      return res.status(400).json({ error: 'El nombre es obligatorio' });
    }

    if (!categoria || !isValidCategoria(categoria)) {
      return res.status(400).json({
        error: 'Categoría inválida',
        valoresPermitidos: CATEGORIAS,
      });
    }

    if (!isValidEstado(estado)) {
      return res.status(400).json({
        error: 'Estado inválido',
        valoresPermitidos: ESTADOS,
      });
    }

    if (!url_imagen?.trim()) {
      return res.status(400).json({ error: 'La URL de imagen es obligatoria' });
    }

    let imagenesPoseJson;
    try {
      imagenesPoseJson = serializeImagenesPose(imagenes_pose);
    } catch {
      return res.status(400).json({ error: 'imagenes_pose debe ser JSON válido' });
    }

    const result = await run(
      `INSERT INTO prendas (nombre, categoria, estado, url_imagen, imagenes_pose)
       VALUES (?, ?, ?, ?, ?)`,
      [nombre.trim(), categoria, estado, url_imagen.trim(), imagenesPoseJson],
    );

    const row = await get(`SELECT ${PRENDA_SELECT} FROM prendas WHERE id = ?`, [
      result.lastID,
    ]);

    res.status(201).json(formatPrendaRow(row));
  } catch (err) {
    if (/CHECK constraint failed/i.test(err.message)) {
      return res.status(400).json({ error: 'Datos inválidos para la prenda' });
    }
    res.status(500).json({ error: 'Error al crear la prenda' });
  }
}

function parsePrendaId(idParam) {
  const id = Number.parseInt(idParam, 10);
  if (!Number.isInteger(id) || id <= 0) {
    return null;
  }
  return id;
}

export async function updatePrendaEstado(req, res) {
  try {
    const id = parsePrendaId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de prenda inválido' });
    }

    const { estado } = req.body;
    if (!estado || !isValidEstado(estado)) {
      return res.status(400).json({
        error: 'Estado inválido',
        valoresPermitidos: ESTADOS,
      });
    }

    const existing = await get('SELECT id FROM prendas WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Prenda no encontrada' });
    }

    await run('UPDATE prendas SET estado = ? WHERE id = ?', [estado, id]);

    const row = await get(`SELECT ${PRENDA_SELECT} FROM prendas WHERE id = ?`, [id]);

    res.json(formatPrendaRow(row));
  } catch (err) {
    if (/CHECK constraint failed/i.test(err.message)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }
    res.status(500).json({ error: 'Error al actualizar el estado de la prenda' });
  }
}

export async function deletePrenda(req, res) {
  try {
    const id = parsePrendaId(req.params.id);
    if (!id) {
      return res.status(400).json({ error: 'ID de prenda inválido' });
    }

    const existing = await get('SELECT id FROM prendas WHERE id = ?', [id]);
    if (!existing) {
      return res.status(404).json({ error: 'Prenda no encontrada' });
    }

    await run('DELETE FROM outfit_prenda WHERE prenda_id = ?', [id]);
    await run('DELETE FROM prendas WHERE id = ?', [id]);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Error al eliminar la prenda' });
  }
}
