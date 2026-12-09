import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { getTasks } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { getErrorMessage } from '../api/errors';
import StatusFilter from '../components/StatusFilter';
import TaskForm from '../components/TaskForm';
import TaskItem from '../components/TaskItem';

function TasksPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');

  const tasksQuery = useQuery({
    queryKey: ['tasks', statusFilter],
    queryFn: () => getTasks(statusFilter || undefined)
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
        <button className='tasks-page__logout' type='button' onClick={handleLogout}>
          Log out
        </button>
      </header>

      <TaskForm />

      <StatusFilter value={statusFilter} onChange={setStatusFilter} />

      {tasksQuery.isPending && <p className='tasks-page__message'>Loading...</p>}

      {tasksQuery.isError && (
        <p className='tasks-page__error'>{getErrorMessage(tasksQuery.error)}</p>
      )}

      {tasksQuery.data && tasksQuery.data.length === 0 && (
        <p className='tasks-page__message'>No tasks here yet</p>
      )}

      <ul className='task-list'>
        {tasksQuery.data?.map((task) => (
          <TaskItem key={task.id} task={task} />
        ))}
      </ul>
    </div>
  );
}

export default TasksPage;
