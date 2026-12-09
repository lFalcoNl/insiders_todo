import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, STATUS_LABELS, TASK_STATUSES } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { getErrorMessage } from '../api/errors';

function TaskForm() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');

  const mutation = useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      setTitle('');
      setDescription('');
      setStatus('todo');
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    mutation.mutate({
      title,
      description: description.trim() ? description : null,
      status
    });
  };

  return (
    <form className='task-form' onSubmit={handleSubmit}>
      <input
        className='task-form__input'
        placeholder='Task title'
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={255}
        required
      />

      <textarea
        className='task-form__textarea'
        placeholder='Description (optional)'
        value={description}
        onChange={(event) => setDescription(event.target.value)}
      />

      <select
        className='task-form__select'
        value={status}
        onChange={(event) => setStatus(event.target.value as TaskStatus)}>
        {TASK_STATUSES.map((item) => (
          <option key={item} value={item}>
            {STATUS_LABELS[item]}
          </option>
        ))}
      </select>

      {mutation.error && <p className='task-form__error'>{getErrorMessage(mutation.error)}</p>}

      <button className='task-form__button' type='submit' disabled={mutation.isPending}>
        {mutation.isPending ? 'Adding...' : 'Add task'}
      </button>
    </form>
  );
}

export default TaskForm;
