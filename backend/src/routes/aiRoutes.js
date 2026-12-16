import { Router } from 'express';
import {
  suggestBreakdown,
  suggestDescription,
  suggestPlan,
} from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/description', suggestDescription);
router.post('/breakdown', suggestBreakdown);
router.post('/plan', suggestPlan);

export default router;

