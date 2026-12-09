import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware';
import { validate } from '../common/validate';
import { createTaskSchema, updateTaskSchema } from './task.schema';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask
} from './task.controller';

const router = Router();

router.use(requireAuth);

router.get('/', listTasks);
router.get('/:id', getTask);
router.post('/', validate(createTaskSchema), createTask);
router.patch('/:id', validate(updateTaskSchema), updateTask);
router.delete('/:id', deleteTask);

export default router;
