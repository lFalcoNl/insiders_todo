import { motion } from 'motion/react';
import { STATUS_LABELS, TASK_STATUSES } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { glassPress } from '../motion';
import LiquidThumb from './LiquidThumb';

type StatusFilterProps = {
  value: TaskStatus | '';
  onChange: (value: TaskStatus | '') => void;
};

const OPTIONS: { value: TaskStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  ...TASK_STATUSES.map((status) => ({ value: status, label: STATUS_LABELS[status] }))
];

function StatusFilter({ value, onChange }: StatusFilterProps) {
  return (
    <div className='status-filter glass'>
      {OPTIONS.map((option) => {
        const isActive = value === option.value;

        return (
          <motion.button
            key={option.value || 'all'}
            className={isActive ? 'status-filter__button status-filter__button--active' : 'status-filter__button'}
            type='button'
            onClick={() => onChange(option.value)}
            {...glassPress}>
            {isActive && (
              <LiquidThumb className='status-filter__thumb' layoutId='status-filter-thumb' />
            )}
            <span className='status-filter__label'>{option.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

export default StatusFilter;
