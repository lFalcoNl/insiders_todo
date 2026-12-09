import type { RequestHandler } from 'express';
import { Task } from '../models';
import { HttpError } from '../common/error-handler';
import { statusQuerySchema } from './task.schema';
import type { CreateTaskInput, UpdateTaskInput } from './task.schema';

const MAX_ID = 2147483647;

const getUserId = (userId: number | undefined): number => {
  if (userId === undefined) {
    throw new HttpError(401, 'Unauthorized');
  }
  return userId;
};

const findOwnTask = async (
  rawId: string | string[] | undefined,
  userId: number
) => {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id < 1 || id > MAX_ID) {
    throw new HttpError(404, 'Task not found');
  }

  const task = await Task.findOne({ where: { id, userId } });
  if (!task) {
    throw new HttpError(404, 'Task not found');
  }
  return task;
};
export const listTasks: RequestHandler = async (req, res) => {
  const userId = getUserId(req.userId);

  const parsed = statusQuerySchema.safeParse(req.query.status);
  if (!parsed.success) {
    throw new HttpError(400, 'Invalid status filter');
  }

  const tasks = await Task.findAll({
    where: parsed.data ? { userId, status: parsed.data } : { userId },
    order: [['createdAt', 'DESC']]
  });

  res.status(200).json(tasks);
};

export const getTask: RequestHandler = async (req, res) => {
  const task = await findOwnTask(req.params.id, getUserId(req.userId));
  res.status(200).json(task);
};

export const createTask: RequestHandler = async (req, res) => {
  const userId = getUserId(req.userId);
  const { title, description, status } = req.body as CreateTaskInput;

  const task = await Task.create({
    title,
    description: description ?? null,
    ...(status && { status }),
    userId
  });

  res.status(201).json(task);
};

export const updateTask: RequestHandler = async (req, res) => {
  const task = await findOwnTask(req.params.id, getUserId(req.userId));
  const { title, description, status } = req.body as UpdateTaskInput;

  await task.update({
    ...(title !== undefined && { title }),
    ...(description !== undefined && { description }),
    ...(status !== undefined && { status })
  });

  res.status(200).json(task);
};

export const deleteTask: RequestHandler = async (req, res) => {
  const task = await findOwnTask(req.params.id, getUserId(req.userId));
  await task.destroy();
  res.status(204).send();
};
