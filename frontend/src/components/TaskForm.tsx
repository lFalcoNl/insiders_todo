import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { putTask } from '../api/taskCache';
import { useAnimate } from 'motion/react';
import { createTask, DESCRIPTION_MAX, TITLE_MAX } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { parseApiError } from '../api/errors';
import { CheckIcon, PlusIcon } from './Icons';
import FieldMessage from './FieldMessage';
import StatusMenu from './StatusMenu';

function TaskForm() {
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>('todo');
  const [attempted, setAttempted] = useState(false);
  const [isAdded, setIsAdded] = useState(false);
  const [scope, animate] = useAnimate();
  const titleRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: createTask,
    onSuccess: (created) => {
      putTask(queryClient, created);
      setTitle('');
      setDescription('');
      setStatus('todo');
      setAttempted(false);
      setIsAdded(true);
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    }
  });

  useEffect(() => {
    if (!isAdded) {
      return;
    }
    const timer = window.setTimeout(() => setIsAdded(false), 1600);
    return () => window.clearTimeout(timer);
  }, [isAdded]);

  const apiError = mutation.error ? parseApiError(mutation.error) : null;
  const titleBlank = !title.trim();
  const titleError = attempted && titleBlank ? 'Give the task a title' : null;
  const invalid = Boolean(titleError || apiError?.fieldErrors.title);

  const titleLeft = TITLE_MAX - title.length;
  const descriptionLeft = DESCRIPTION_MAX - description.length;
  const hint =
    titleLeft <= 20 ? `${titleLeft} characters left in the title` :
    descriptionLeft <= 100 ? `${descriptionLeft} characters left in the notes` :
    null;

  const errorMessage = titleError ?? apiError?.message ?? null;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (titleBlank) {
      setAttempted(true);
      titleRef.current?.focus();
      animate(scope.current, { x: [0, -8, 7, -5, 3, 0] }, { duration: 0.4, ease: 'easeOut' });
      return;
    }

    mutation.mutate({
      title: title.trim(),
      description: description.trim() ? description.trim() : null,
      status
    });
  };

  return (
    <form ref={scope} className='task-form' onSubmit={handleSubmit} noValidate>
      <input
        ref={titleRef}
        className={invalid ? 'task-form__input task-form__input--invalid' : 'task-form__input'}
        placeholder='New task'
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          setAttempted(true);
          if (mutation.isError) {
            mutation.reset();
          }
        }}
        maxLength={TITLE_MAX}
        aria-invalid={invalid}
        aria-describedby='task-form-message'
      />

      <textarea
        className='task-form__textarea'
        placeholder='Add notes'
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={DESCRIPTION_MAX}
        aria-label='Notes'
      />

      <StatusMenu className='task-form__select' value={status} onChange={setStatus} />

      <div className='task-form__messages'>
        <FieldMessage id='task-form-message' message={errorMessage} />
        <FieldMessage message={errorMessage ? null : hint} tone='info' />
      </div>

      <button
        className={isAdded ? 'task-form__button task-form__button--added' : 'task-form__button'}
        type='submit'
        disabled={mutation.isPending}>
        {isAdded ? <CheckIcon /> : <PlusIcon />}
        {mutation.isPending ? 'Adding…' : isAdded ? 'Added' : 'Add task'}
      </button>
    </form>
  );
}

export default TaskForm;
