import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { STATUS_LABELS, TASK_STATUSES } from '../api/tasks';
import type { TaskStatus } from '../api/tasks';
import { CheckIcon, ChevronDownIcon } from './Icons';

type StatusMenuProps = {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  className?: string;
};

type Position = { top: number; left?: number; right?: number; fromBottom: boolean };

const MENU_HEIGHT = 156;
const MENU_WIDTH = 200;
const TAB_BAR_SPACE = 96;

function StatusMenu({ value, onChange, className }: StatusMenuProps) {
  const [position, setPosition] = useState<Position | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpen = position !== null;

  const open = () => {
    const rect = triggerRef.current!.getBoundingClientRect();
    const fromBottom = rect.bottom + MENU_HEIGHT > window.innerHeight - TAB_BAR_SPACE;
    const alignLeft = rect.right - MENU_WIDTH < 8;
    setPosition({
      top: fromBottom ? rect.top - 4 : rect.bottom + 4,
      ...(alignLeft ? { left: rect.left } : { right: window.innerWidth - rect.right }),
      fromBottom
    });
  };

  const close = (returnFocus: boolean) => {
    setPosition(null);
    if (returnFocus) triggerRef.current?.focus();
  };

  const choose = (status: TaskStatus) => {
    close(true);
    if (status !== value) onChange(status);
  };

  useLayoutEffect(() => {
    if (isOpen) menuRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!menuRef.current?.contains(target) && !triggerRef.current?.contains(target)) close(false);
    };
    const handleDismiss = () => close(false);

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('scroll', handleDismiss, { passive: true });
    window.addEventListener('resize', handleDismiss);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('scroll', handleDismiss);
      window.removeEventListener('resize', handleDismiss);
    };
  }, [isOpen]);

  const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [...menuRef.current!.querySelectorAll<HTMLElement>('[role="menuitemradio"]')];
    const index = items.indexOf(document.activeElement as HTMLElement);

    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      close(true);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      items[(index + 1) % items.length].focus();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length].focus();
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        className={`status-menu__trigger status-menu__trigger--${value}${className ? ` ${className}` : ''}`}
        type='button'
        onClick={() => (isOpen ? close(false) : open())}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-label={`Status: ${STATUS_LABELS[value]}. Change status`}>
        <span className='status-menu__dot' />
        {STATUS_LABELS[value]}
        <ChevronDownIcon />
      </button>

      {createPortal(
        <AnimatePresence>
          {position && (
            <motion.div
              ref={menuRef}
              className='status-menu glass'
              role='menu'
              aria-label='Change status'
              onKeyDown={handleMenuKeyDown}
              style={{
                top: position.top,
                left: position.left,
                right: position.right,
                transformOrigin: `${position.fromBottom ? 'bottom' : 'top'} ${position.left === undefined ? 'right' : 'left'}`,
                translateY: position.fromBottom ? '-100%' : 0
              }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
              {TASK_STATUSES.map((status) => (
                <button
                  key={status}
                  className={`status-menu__item status-menu__item--${status}`}
                  type='button'
                  role='menuitemradio'
                  aria-checked={status === value}
                  onClick={() => choose(status)}>
                  <CheckIcon className='status-menu__check' />
                  {STATUS_LABELS[status]}
                  <span className='status-menu__dot' />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}

export default StatusMenu;
