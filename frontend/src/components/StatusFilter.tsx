import { STATUS_LABELS, TASK_STATUSES } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';

type StatusFilterProps = {
  value: TaskStatus | '';
  onChange: (value: TaskStatus | '') => void;
};

function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <div className='status-filter'>
      <button
        className={value === '' ? 'status-filter__button status-filter__button--active' : 'status-filter__button'}
        type='button'
        onClick={() => onChange('')}>
        All
      </button>

      {TASK_STATUSES.map((status) => (
        <button
          key={status}
          className={value === status ? 'status-filter__button status-filter__button--active' : 'status-filter__button'}
          type='button'
          onClick={() => onChange(status)}>
          {STATUS_LABELS[status]}
        </button>
      ))}
    </div>
  );
}

export default StatusFilter;
