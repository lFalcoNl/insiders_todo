import { useState } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { AnimatePresence, motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { getTasks } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { getErrorMessage } from '../api/errors';
import StatusFilter from '../components/StatusFilter';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';
import ThemeToggle from '../components/ThemeToggle';
import { glassPress, liquidSpring } from '../motion';
import { ChecklistIcon, SignOutIcon } from '../components/Icons';

const EMPTY_TITLES: Record<TaskStatus, string> = {
  todo: 'No tasks to do',
  in_progress: 'No tasks in progress',
  done: 'No completed tasks'
};

function TasksPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');

  const tasksQuery = useQuery({
    queryKey: ['tasks', statusFilter],
    queryFn: () => getTasks(statusFilter || undefined),
    placeholderData: keepPreviousData
  });

  const handleLogout = () => {
    localStorage.removeItem('token');
    queryClient.clear();
    navigate('/login');
  };

  return (
    <div className='tasks-page'>
      <header className='tasks-page__header'>
        <h1 className='tasks-page__title'>My tasks</h1>
        <div className='tasks-page__actions'>
          <ThemeToggle />
          <motion.button {...glassPress} className='tasks-page__logout glass' type='button' onClick={handleLogout}>
            <SignOutIcon />
            Sign out
          </motion.button>
        </div>
      </header>

      <TaskForm />

      <StatusFilter value={statusFilter} onChange={setStatusFilter} />

      {tasksQuery.isPending && <p className='tasks-page__message'>Loading tasks…</p>}

      {tasksQuery.isError && (
        <p className='tasks-page__error'>{getErrorMessage(tasksQuery.error)}</p>
      )}

      {tasksQuery.data && tasksQuery.data.length === 0 && (
        <div className='tasks-page__empty'>
          <ChecklistIcon />
          <p className='tasks-page__empty-title'>
            {statusFilter ? EMPTY_TITLES[statusFilter] : 'No tasks yet'}
          </p>
          <p className='tasks-page__message'>
            {statusFilter ? 'Tasks with this status will appear here.' : 'Add your first task above to get started.'}
          </p>
        </div>
      )}

      <motion.ul className='task-list' layout style={{ borderRadius: 12 }} transition={liquidSpring}>
        <AnimatePresence initial={false} mode='popLayout'>
          {tasksQuery.data?.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}

export default TasksPage;
