import { Request, Response } from 'express';
import { PrismaClient, WordStatus } from '@prisma/client';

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
};
