import { Request, Response } from 'express';
import { PrismaClient, WordStatus } from '@prisma/client';
import { srsService } from '../services/srs.service';

const prisma = new PrismaClient();

export const vocabularyController = {
  /**
   * Update word progress
   */
  updateProgress: async (req: Request, res: Response) => {
    try {
      const { word, status, proficiency } = req.body;
      const userId = (req as any).user.userId;

      if (!word) {
        return res.status(400).json({ message: 'Word is required' });
      }

      // Upsert progress
      const progress = await prisma.wordProgress.upsert({
        where: {
          userId_word: {
            userId,
            word: word.toLowerCase(),
          },
        },
        update: {
          status: status || undefined,
          proficiency: proficiency !== undefined ? proficiency : undefined,
          lastReviewedAt: new Date(),
        },
        create: {
          userId,
          word: word.toLowerCase(),
          status: status || WordStatus.NEW,
          proficiency: proficiency || 0,
        },
      });

      res.json(progress);
    } catch (error) {
      console.error('Update progress error:', error);
      res.status(500).json({ message: 'Error updating word progress' });
    }
  },

  /**
   * Get vocabulary stats
   */
  getStats: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;

      // Group by status
      const stats = await prisma.wordProgress.groupBy({
        by: ['status'],
        where: { userId },
        _count: {
          status: true,
        },
      });

      // Format response
      const result = {
        total: 0,
        new: 0,
        learning: 0,
        mastered: 0,
        streak: 0, // Placeholder for now
      };

      stats.forEach((item) => {
        const count = item._count.status;
        result.total += count;
        if (item.status === WordStatus.NEW) result.new = count;
        if (item.status === WordStatus.LEARNING) result.learning = count;
        if (item.status === WordStatus.MASTERED) result.mastered = count;
      });

      res.json(result);
    } catch (error) {
      console.error('Get stats error:', error);
      res.status(500).json({ message: 'Error fetching stats' });
    }
  },

  /**
   * Get vocabulary list
   */
  getList: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      const status = req.query.status as WordStatus | undefined;
      const search = req.query.search as string | undefined;

      const skip = (page - 1) * limit;

      const whereClause: any = { userId };
      
      if (status) {
        whereClause.status = status;
      }

      if (search) {
        whereClause.word = { contains: search.toLowerCase() };
      }

      const [total, words] = await prisma.$transaction([
        prisma.wordProgress.count({ where: whereClause }),
        prisma.wordProgress.findMany({
          where: whereClause,
          skip,
          take: limit,
          orderBy: { updatedAt: 'desc' },
        }),
      ]);

      res.json({
        words,
        pagination: {
          total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
      });
    } catch (error) {
      console.error('Get list error:', error);
      res.status(500).json({ message: 'Error fetching vocabulary list' });
    }
  },

  /**
   * Get words due for review
   */
  getDueWords: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const limit = parseInt(req.query.limit as string) || 20;

      const dueWords = await prisma.wordProgress.findMany({
        where: {
          userId,
          status: { in: [WordStatus.LEARNING, WordStatus.MASTERED] },
          OR: [
            { nextReviewAt: { lte: new Date() } },
            { nextReviewAt: null }
          ]
        },
        orderBy: { nextReviewAt: 'asc' },
        take: limit
      });

      res.json(dueWords);
    } catch (error) {
      console.error('Get due words error:', error);
      res.status(500).json({ message: 'Error fetching due words' });
    }
  },

  /**
   * Submit a review for a word
   */
  reviewWord: async (req: Request, res: Response) => {
    try {
      const { word, quality } = req.body; // quality: 0-5
      const userId = (req as any).user.userId;

      if (!word || quality === undefined) {
        return res.status(400).json({ message: 'Word and quality are required' });
      }

      // Get current progress
      const currentProgress = await prisma.wordProgress.findUnique({
        where: {
          userId_word: {
            userId,
            word: word.toLowerCase()
          }
        }
      });

      if (!currentProgress) {
        return res.status(404).json({ message: 'Word not found in progress tracking' });
      }

      // Calculate new SRS parameters
      const srsResult = srsService.calculateReview(
        currentProgress.easeFactor,
        currentProgress.repetitions,
        currentProgress.interval,
        quality
      );

      // Determine new status
      let newStatus = currentProgress.status;
      if (currentProgress.status === WordStatus.NEW) {
        newStatus = WordStatus.LEARNING;
      }
      if (srsResult.repetitions >= 5) { // Arbitrary threshold for "Mastered"
        newStatus = WordStatus.MASTERED;
      }
      // If quality is low, maybe demote? (SM-2 handles interval reset, so status change might be visual only)
      if (quality < 3) {
         newStatus = WordStatus.LEARNING;
      }

      // Update database
      const updatedProgress = await prisma.wordProgress.update({
        where: {
          userId_word: {
            userId,
            word: word.toLowerCase()
          }
        },
        data: {
          easeFactor: srsResult.easeFactor,
          interval: srsResult.interval,
          repetitions: srsResult.repetitions,
          nextReviewAt: srsResult.nextReviewDate,
          lastReviewedAt: new Date(),
          status: newStatus,
          proficiency: Math.min(100, (srsResult.repetitions * 10)) // Simple proficiency calc
        }
      });

      res.json(updatedProgress);
    } catch (error) {
      console.error('Review word error:', error);
      res.status(500).json({ message: 'Error submitting review' });
    }
  }
};
