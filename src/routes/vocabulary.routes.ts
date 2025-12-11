import { Router } from 'express';
import { vocabularyController } from '../controllers/vocabulary.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

// Protect all vocabulary routes
router.use(authenticate);

// Update progress (upsert)
router.post('/progress', vocabularyController.updateProgress);

// Get stats
router.get('/stats', vocabularyController.getStats);

// Get list
router.get('/list', vocabularyController.getList);

export default router;
