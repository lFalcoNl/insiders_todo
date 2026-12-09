import { z } from 'zod';
import { TASK_STATUSES } from '../models';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(255),
  description: z.string().trim().nullish(),
  status: z.enum(TASK_STATUSES).optional()
});

export const updateTaskSchema = createTaskSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required'
  });

export const statusQuerySchema = z.enum(TASK_STATUSES).optional();

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
