import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { contentPress } from '../motion';
import { TrashIcon } from './Icons';

type DeleteMenuProps = {
  onDelete: () => void;
  disabled?: boolean;
};

type Position = { top: number; right: number; fromBottom: boolean };

const MENU_HEIGHT = 64;
const TAB_BAR_SPACE = 96;

function DeleteMenu({ onDelete, disabled }: DeleteMenuProps) {
  const [position, setPosition] = useState<Position | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const isOpen = position !== null;

  const open = () => {
    const rect = triggerRef.current!.getBoundingClientRect();
    const fromBottom = rect.bottom + MENU_HEIGHT > window.innerHeight - TAB_BAR_SPACE;
    setPosition({
      top: fromBottom ? rect.top - 4 : rect.bottom + 4,
      right: Math.max(8, window.innerWidth - rect.right),
      fromBottom
    });
  };

  const close = (returnFocus: boolean) => {
    setPosition(null);
    if (returnFocus) triggerRef.current?.focus();
  };

  useLayoutEffect(() => {
    if (isOpen) menuRef.current?.querySelector<HTMLElement>('button')?.focus();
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

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      close(true);
    }
  };

  return (
    <>
      <motion.button
        {...contentPress}
        ref={triggerRef}
        className='task-item__icon-button task-item__icon-button--danger'
        type='button'
        onClick={() => (isOpen ? close(false) : open())}
        disabled={disabled}
        aria-haspopup='menu'
        aria-expanded={isOpen}
        aria-label='Delete task'
        title='Delete'>
        <TrashIcon />
      </motion.button>

      {createPortal(
        <AnimatePresence>
          {position && (
            <motion.div
              ref={menuRef}
              className='status-menu status-menu--compact glass'
              role='menu'
              aria-label='Delete task'
              onKeyDown={handleKeyDown}
              style={{
                top: position.top,
                right: position.right,
                transformOrigin: `${position.fromBottom ? 'bottom' : 'top'} right`,
                translateY: position.fromBottom ? '-100%' : 0
              }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8, transition: { duration: 0.15 } }}
              transition={{ type: 'spring', stiffness: 420, damping: 32 }}>
              <button
                className='status-menu__item status-menu__item--danger'
                type='button'
                role='menuitem'
                onClick={() => {
                  close(false);
                  onDelete();
                }}>
                Delete task
                <TrashIcon />
              </button>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}

export default DeleteMenu;
