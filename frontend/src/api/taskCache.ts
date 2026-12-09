import type { QueryClient, QueryKey } from '@tanstack/react-query';
import type { Task, TaskStatus } from './tasks';

// Every task list in the cache is stored under ['tasks', filter], where filter is '' (all) or a status.
// Updating all of them at once keeps lists of other filters correct, so switching filters does not
// show a stale list that changes again when the refetch arrives.

type Snapshot = Array<[QueryKey, Task[] | undefined]>;

const fits = (task: Task, key: QueryKey): boolean => {
  const filter = (key[1] ?? '') as TaskStatus | '';
  return !filter || task.status === filter;
};

const newestFirst = (a: Task, b: Task): number => Date.parse(b.createdAt) - Date.parse(a.createdAt);

export const snapshotTasks = (queryClient: QueryClient): Snapshot =>
  queryClient.getQueriesData<Task[]>({ queryKey: ['tasks'] });

export const restoreTasks = (queryClient: QueryClient, snapshot: Snapshot): void => {
  for (const [key, list] of snapshot) {
    queryClient.setQueryData(key, list);
  }
};

export const putTask = (queryClient: QueryClient, task: Task): void => {
  for (const [key, list] of snapshotTasks(queryClient)) {
    if (!list) continue;
    const others = list.filter((item) => item.id !== task.id);
    queryClient.setQueryData<Task[]>(key, fits(task, key) ? [...others, task].sort(newestFirst) : others);
  }
};

export const removeTask = (queryClient: QueryClient, id: number): void => {
  for (const [key, list] of snapshotTasks(queryClient)) {
    if (list) queryClient.setQueryData<Task[]>(key, list.filter((item) => item.id !== id));
  }
};
