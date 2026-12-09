import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { deleteTask, STATUS_LABELS, TASK_STATUSES, updateTask } from '../api/tasks';
import type { Task, TaskInput, TaskStatus } from '../api/tasks';
import { getErrorMessage } from '../api/errors';

type TaskItemProps = {
  task: Task;
};

function TaskItem({ task }: TaskItemProps) {
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? '');

  const refreshTasks = () => {
    queryClient.invalidateQueries({ queryKey: ['tasks'] });
  };

  const updateMutation = useMutation({
    mutationFn: (data: Partial<TaskInput>) => updateTask(task.id, data),
    onSuccess: () => {
      setIsEditing(false);
      refreshTasks();
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteTask(task.id),
    onSuccess: refreshTasks
  });

  const handleSave = () => {
    updateMutation.mutate({
      title,
      description: description.trim() ? description : null
    });
  };

  const handleCancel = () => {
    setTitle(task.title);
    setDescription(task.description ?? '');
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (window.confirm('Delete this task?')) {
      deleteMutation.mutate();
    }
  };

  const error = updateMutation.error ?? deleteMutation.error;

  return (
    <li className={`task-item task-item--${task.status}`}>
      {isEditing ? (
        <div className='task-item__edit'>
          <input
            className='task-item__input'
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            maxLength={255}
          />
          <textarea
            className='task-item__textarea'
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
          <div className='task-item__actions'>
            <button type='button' onClick={handleSave} disabled={updateMutation.isPending || !title.trim()}>
              Save
            </button>
            <button type='button' onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className='task-item__content'>
          <h3 className='task-item__title'>{task.title}</h3>
          {task.description && <p className='task-item__description'>{task.description}</p>}
        </div>
      )}

      <div className='task-item__controls'>
        <select
          className='task-item__select'
          value={task.status}
          onChange={(event) => updateMutation.mutate({ status: event.target.value as TaskStatus })}
          disabled={updateMutation.isPending}>
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>

        {!isEditing && (
          <button type='button' onClick={() => setIsEditing(true)}>
            Edit
          </button>
        )}

        <button type='button' onClick={handleDelete} disabled={deleteMutation.isPending}>
          Delete
        </button>
      </div>

      {error && <p className='task-item__error'>{getErrorMessage(error)}</p>}
    </li>
  );
}

export default TaskItem;
