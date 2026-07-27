import { Router } from 'express';
import { createOutfit, listOutfits } from '../controllers/outfitsController.js';

const router = Router();

router.get('/', listOutfits);
router.post('/', createOutfit);

export default router;
