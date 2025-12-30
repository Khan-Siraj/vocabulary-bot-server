import { Router } from 'express';
import authRoutes from './auth.routes';
import userRoutes from './user.routes';
import vocabularyRoutes from './vocabulary.routes';
import listsRoutes from './lists.routes';
import conversationRoutes from './conversation.routes';

const router = Router();

// Health check endpoint
router.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Mount route modules
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/vocabulary', vocabularyRoutes);
router.use('/lists', listsRoutes);
router.use('/conversation', conversationRoutes);

export default router;
