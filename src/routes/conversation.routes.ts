import { Router } from 'express';
import * as conversationController from '../controllers/conversation.controller';

const router = Router();

/**
 * @route   POST /api/conversation/generate
 * @desc    Generate a conversation using LLM
 * @access  Public (no authentication required)
 */
router.post('/generate', conversationController.generateConversation);

/**
 * @route   GET /api/conversation/health
 * @desc    Check if Ollama service is available
 * @access  Public
 */
router.get('/health', conversationController.checkHealth);

export default router;
