
import { Router } from 'express';
import { body } from 'express-validator';
import { authenticate } from '../middleware/auth.middleware';
import { ListsController } from '../controllers/lists.controller';

const router = Router();

// Apply auth middleware to all routes
router.use(authenticate);

// Validation rules
const createListValidation = [
  body('name').trim().notEmpty().withMessage('List name is required').isLength({ max: 50 }).withMessage('Name too long'),
  body('words').optional().isArray().withMessage('Words must be an array of strings')
];

// Routes
router.get('/', ListsController.getLists);
router.get('/:id', ListsController.getList);
router.post('/', createListValidation, ListsController.createList);
router.put('/:id', ListsController.updateList);
router.delete('/:id', ListsController.deleteList);

export default router;
