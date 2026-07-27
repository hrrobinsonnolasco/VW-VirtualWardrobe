import { Router } from 'express';
import {
  createPrenda,
  deletePrenda,
  listPrendas,
  updatePrendaEstado,
} from '../controllers/prendasController.js';

const router = Router();

router.get('/', listPrendas);
router.post('/', createPrenda);
router.patch('/:id/estado', updatePrendaEstado);
router.delete('/:id', deletePrenda);

export default router;
