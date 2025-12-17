
import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import prisma from '../config/database';

export const ListsController = {
  
  /**
   * Get all lists for the current user
   */
  getLists: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const lists = await prisma.vocabularyList.findMany({
        where: { userId },
        orderBy: { updatedAt: 'desc' }
      });
      res.json(lists);
    } catch (error) {
      console.error('Get lists error:', error);
      res.status(500).json({ message: 'Error fetching lists' });
    }
  },

  /**
   * Get a single list details
   */
  getList: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const listId = req.params.id;

      const list = await prisma.vocabularyList.findFirst({
        where: { id: listId, userId }
      });

      if (!list) {
        return res.status(404).json({ message: 'List not found' });
      }

      res.json(list);
    } catch (error) {
      console.error('Get list error:', error);
      res.status(500).json({ message: 'Error fetching list' });
    }
  },

  /**
   * Create a new list
   */
  createList: async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = (req as any).user.userId;
      const { name, description, words } = req.body;

      const newList = await prisma.vocabularyList.create({
        data: {
          userId,
          name,
          description,
          words: words || [] // Optional initial words
        }
      });

      res.status(201).json(newList);
    } catch (error) {
      console.error('Create list error:', error);
      res.status(500).json({ message: 'Error creating list' });
    }
  },

  /**
   * Update a list (name, description, or words)
   */
  updateList: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const listId = req.params.id;
      const { name, description, words } = req.body;

      // Check ownership
      const existingList = await prisma.vocabularyList.findFirst({
        where: { id: listId, userId }
      });

      if (!existingList) {
        return res.status(404).json({ message: 'List not found' });
      }

      const updatedList = await prisma.vocabularyList.update({
        where: { id: listId },
        data: {
          name,
          description,
          words // Replace entire list array if provided
        }
      });

      res.json(updatedList);
    } catch (error) {
      console.error('Update list error:', error);
      res.status(500).json({ message: 'Error updating list' });
    }
  },

  /**
   * Delete a list
   */
  deleteList: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user.userId;
      const listId = req.params.id;

      const result = await prisma.vocabularyList.deleteMany({
        where: { id: listId, userId }
      });

      if (result.count === 0) {
        return res.status(404).json({ message: 'List not found' });
      }

      res.json({ message: 'List deleted successfully' });
    } catch (error) {
      console.error('Delete list error:', error);
      res.status(500).json({ message: 'Error deleting list' });
    }
  },
  
  /**
   * Start a session/conversation with words from this list
   * (Helper to just return the words for the frontend to use in prompt)
   */
  generateFromList: async (req: Request, res: Response) => {
     // This might just be handled by the frontend passing the words to the LLM
     // But we could add specific server-side logic here later.
     // For now, GET /lists/:id is enough.
     res.status(501).json({ message: 'Not implemented yet' });
  }

};
