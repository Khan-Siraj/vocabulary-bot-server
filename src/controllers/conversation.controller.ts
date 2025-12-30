import { Request, Response } from 'express';
import { llmService } from '../services/llm.service';

/**
 * Generate a conversation using LLM
 */
export const generateConversation = async (req: Request, res: Response) => {
    try {
        const { topic, difficulty, tone, wordLimit, vocabularyWords } = req.body;

        // Validate required fields
        if (!topic) {
            return res.status(400).json({ message: 'Topic is required' });
        }

        if (!difficulty || !['easy', 'medium', 'hard'].includes(difficulty)) {
            return res.status(400).json({
                message: 'Difficulty must be one of: easy, medium, hard'
            });
        }

        if (!tone || !['formal', 'informal', 'neutral'].includes(tone)) {
            return res.status(400).json({
                message: 'Tone must be one of: formal, informal, neutral'
            });
        }

        const limit = parseInt(wordLimit) || 100;
        if (limit < 20 || limit > 2000) {
            return res.status(400).json({
                message: 'Word limit must be between 20 and 2000'
            });
        }

        // Generate conversation
        const conversation = await llmService.generateConversation({
            topic,
            difficulty,
            tone,
            wordLimit: limit,
            vocabularyWords,
        });

        // Calculate word count
        const wordCount = conversation.reduce((count, line) => {
            return count + line.text.split(/\s+/).length;
        }, 0);
        console.log('Word count:', wordCount);
        res.json({
            conversation,
            metadata: {
                wordCount,
                generatedAt: new Date().toISOString(),
            },
        });
    } catch (error: any) {
        console.error('Generate conversation error:', error);

        // Check for Ollama-specific errors
        if (error.message?.includes('Ollama server is not running')) {
            return res.status(503).json({
                message: 'Ollama server is not available. Please ensure Ollama is running.',
                error: error.message,
            });
        }

        res.status(500).json({
            message: 'Failed to generate conversation',
            error: error.message,
        });
    }
};

/**
 * Check Ollama service health
 */
export const checkHealth = async (_req: Request, res: Response) => {
    try {
        const isAvailable = await llmService.checkAvailability();

        if (isAvailable) {
            res.json({
                status: 'ok',
                message: 'Ollama is available',
            });
        } else {
            res.status(503).json({
                status: 'unavailable',
                message: 'Ollama server is not running',
            });
        }
    } catch (error: any) {
        res.status(500).json({
            status: 'error',
            message: error.message,
        });
    }
};
