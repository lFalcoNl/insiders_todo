import type { QueryClient } from '@tanstack/react-query';
import { api } from './client';

export const TITLE_MAX = 120;
export const DESCRIPTION_MAX = 1000;

export const TASK_STATUSES = ['todo', 'in_progress', 'done'] as const;

export type TaskStatus = (typeof TASK_STATUSES)[number];

export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  done: 'Done'
};

export type Task = {
  id: number;
  title: string;
  description: string | null;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

export type TaskInput = {
  title: string;
  description: string | null;
  status: TaskStatus;
};

export const getTasks = async (status?: TaskStatus): Promise<Task[]> => {
  const response = await api.get<Task[]>('/tasks', {
    params: status ? { status } : {}
  });
  return response.data;
};

export const createTask = async (data: TaskInput): Promise<Task> => {
  const response = await api.post<Task>('/tasks', data);
  return response.data;
};

export const updateTask = async (id: number, data: Partial<TaskInput>): Promise<Task> => {
  const response = await api.patch<Task>(`/tasks/${id}`, data);
  return response.data;
};

export const deleteTask = async (id: number): Promise<void> => {
  await api.delete(`/tasks/${id}`);
};

export const syncTaskLists = (queryClient: QueryClient, id: number, task: Task | null) => {
  for (const [key, list] of queryClient.getQueriesData<Task[]>({ queryKey: ['tasks'] })) {
    if (!list) continue;
    const rest = list.filter((item) => item.id !== id);
    const fits = task && (!key[1] || key[1] === task.status);
    queryClient.setQueryData(key, fits ? [...rest, task].sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : rest);
  }
};
