import { useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, DESCRIPTION_MAX, TITLE_MAX } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { getErrorMessage } from '../api/errors';
import { PlusIcon } from './Icons';
import StatusMenu from './StatusMenu';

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

  const titleLeft = TITLE_MAX - title.length;
  const descriptionLeft = DESCRIPTION_MAX - description.length;
  const hint =
    titleLeft <= 20 ? `${titleLeft} characters left in the title` :
    descriptionLeft <= 100 ? `${descriptionLeft} characters left in the notes` :
    null;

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
        placeholder='New task'
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={TITLE_MAX}
        required
      />

      <textarea
        className='task-form__textarea'
        placeholder='Add notes'
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={DESCRIPTION_MAX}
      />

      <StatusMenu className='task-form__select' value={status} onChange={setStatus} />

      {hint && !mutation.error && <p className='task-form__hint'>{hint}</p>}

      {mutation.error && <p className='task-form__error'>{getErrorMessage(mutation.error)}</p>}

      <button className='task-form__button' type='submit' disabled={mutation.isPending || !title.trim()}>
        <PlusIcon />
        {mutation.isPending ? 'Adding…' : 'Add task'}
      </button>
    </form>
  );
}

export default TaskForm;
