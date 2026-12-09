import { useLayoutEffect, useRef, useState } from 'react';
import type { Ref } from 'react';
import { motion } from 'motion/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { DESCRIPTION_MAX, deleteTask, TITLE_MAX, updateTask } from '../api/tasks';
import type { Task, TaskInput, TaskStatus } from '../api/tasks';
import { getErrorMessage } from '../api/errors';
import { putTask, removeTask, restoreTasks, snapshotTasks } from '../api/taskCache';
import { contentPress, liquidSpring } from '../motion';
import { ChevronDownIcon, PencilIcon } from './Icons';
import DeleteMenu from './DeleteMenu';
import FieldMessage from './FieldMessage';
import StatusMenu from './StatusMenu';

type TaskItemProps = {
  task: Task;
  ref?: Ref<HTMLLIElement>;
};

function TaskItem({ task, ref }: TaskItemProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(true);
  const [isLong, setIsLong] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState<number | null>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const text = textRef.current;

    if (!text || !isClamped) {
      return;
    }

    const observer = new ResizeObserver(() => {
      const lines = text.querySelectorAll<HTMLElement>('.task-item__title, .task-item__description');
      setIsLong([...lines].some((line) => line.scrollHeight > line.clientHeight + 1));
      setCollapsedHeight(text.offsetHeight);
    });

    observer.observe(text);
    return () => observer.disconnect();
  }, [task.title, task.description, isClamped, isEditing]);

  const toggleExpanded = () => {
    if (isExpanded) {
      setIsExpanded(false);
    } else {
      setIsClamped(false);
      setIsExpanded(true);
    }
  };

  const refreshTasks = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const updateMutation = useMutation({
    mutationFn: (data: Partial<TaskInput>) => updateTask(task.id, data),
    onMutate: async (data) => {
      if (!data.status) return undefined;
      // a status change shows at once in every list; the snapshot undoes it if the request fails
      await queryClient.cancelQueries({ queryKey: ['tasks'] });
      const snapshot = snapshotTasks(queryClient);
      putTask(queryClient, { ...task, status: data.status });
      return snapshot;
    },
    onError: (_error, _data, snapshot) => {
      if (snapshot) restoreTasks(queryClient, snapshot);
    },
    onSuccess: (updated) => {
      setIsEditing(false);
      putTask(queryClient, updated);
    },
    onSettled: refreshTasks
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(task.id),
    onSuccess: () => {
      removeTask(queryClient, task.id);
      refreshTasks();
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      title: title.trim(),
      description: description.trim() ? description.trim() : null
    });
  };

  const handleCancel = () => {
    setTitle(task.title);
    setDescription(task.description ?? '');
    setIsEditing(false);
  };

  const error = updateMutation.error ?? deleteMutation.error;

  const status = task.status;
  const changeStatus = (next: TaskStatus) => updateMutation.mutate({ status: next });

  return (
    <motion.li
      ref={ref}
      className={`task-item task-item--${status}`}
      layout='position'
      initial={{ opacity: 0, scale: 0.94, filter: 'blur(8px)' }}
      animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
      exit={{ opacity: 0, scale: 0.94, filter: 'blur(8px)', transition: { duration: 0.22, ease: [0.4, 0, 1, 1] } }}
      transition={liquidSpring}>
      <button
        className='task-item__mark'
        type='button'
        onClick={() => changeStatus(status === 'done' ? 'todo' : 'done')}
        aria-label={status === 'done' ? 'Mark as to do' : 'Mark as done'}
        title={status === 'done' ? 'Mark as to do' : 'Mark as done'}
      />

      {isEditing ? (
        <div className='task-item__edit'>
          <input
            className='task-item__input'
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={TITLE_MAX}
            aria-invalid={!title.trim()}
            aria-label='Title'
          />
          <FieldMessage message={title.trim() ? null : 'Title cannot be empty'} />
          <textarea
            className='task-item__textarea'
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            maxLength={DESCRIPTION_MAX}
            aria-label='Notes'
          />
          <div className='task-item__actions'>
            <motion.button {...contentPress} type='button' onClick={handleSave} disabled={updateMutation.isPending || !title.trim()}>
              Save
            </motion.button>
            <motion.button {...contentPress} type='button' onClick={handleCancel}>
              Cancel
            </motion.button>
          </div>
        </div>
      ) : (
        <div className='task-item__content'>
          <motion.div
            className='task-item__clip'
            initial={false}
            animate={{ height: isExpanded || collapsedHeight === null ? 'auto' : collapsedHeight }}
            transition={liquidSpring}
            onAnimationComplete={() => {
              if (!isExpanded) {
                setIsClamped(true);
              }
            }}>
            <div ref={textRef} className={isClamped ? 'task-item__text task-item__text--clamped' : 'task-item__text'}>
              <h3 className='task-item__title'>{task.title}</h3>
              {task.description && <p className='task-item__description'>{task.description}</p>}
            </div>
          </motion.div>

          {(isLong || isExpanded) && (
            <button
              className={isExpanded ? 'task-item__more task-item__more--open' : 'task-item__more'}
              type='button'
              onClick={toggleExpanded}
              aria-expanded={isExpanded}>
              {isExpanded ? 'Show less' : 'Show more'}
              <ChevronDownIcon />
            </button>
          )}
        </div>
      )}

      <div className='task-item__controls'>
        <StatusMenu value={status} onChange={changeStatus} />

        {!isEditing && (
          <motion.button
            {...contentPress}
            className='task-item__icon-button'
            type='button'
            onClick={() => setIsEditing(true)}
            aria-label='Edit task'
            title='Edit'>
            <PencilIcon />
          </motion.button>
        )}

        <DeleteMenu onDelete={() => deleteMutation.mutate()} disabled={deleteMutation.isPending} />
      </div>

      {error && <p className='task-item__error'>{getErrorMessage(error)}</p>}
    </motion.li>
  );
}

export default TaskItem;
