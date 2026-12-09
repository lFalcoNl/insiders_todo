import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { glassPress } from '../motion';
import LiquidThumb from './LiquidThumb';
import { AutoThemeIcon, MoonIcon, SunIcon } from './Icons';

type Theme = 'system' | 'light' | 'dark';

const OPTIONS = [
  { value: 'system', label: 'Use system theme', Icon: AutoThemeIcon },
  { value: 'light', label: 'Light theme', Icon: SunIcon },
  { value: 'dark', label: 'Dark theme', Icon: MoonIcon }
] as const;

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' ? saved : 'system';
  } catch {
    return 'system';
  }
}

function applyTheme(value: Theme) {
  const root = document.documentElement;

  if (value === 'system') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', value);
  }

  try {
    if (value === 'system') {
      localStorage.removeItem('theme');
    } else {
      localStorage.setItem('theme', value);
    }
  } catch {
    return;
  }
}

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const handleSelect = (value: Theme) => {
    if (value === theme) {
      setIsOpen((open) => !open);
      return;
    }

    setTheme(value);
    applyTheme(value);
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setIsOpen(false), 450);
  };

  return (
    <div
      ref={rootRef}
      className='theme-toggle glass'
      data-open={isOpen}
      role='radiogroup'
      aria-label='Theme'
      onPointerLeave={(event) => {
        if (event.pointerType === 'mouse') {
          setIsOpen(false);
        }
      }}>
      {OPTIONS.map(({ value, label, Icon }) => {
        const isActive = theme === value;

        return (
          <motion.button
            key={value}
            className={isActive ? 'theme-toggle__button theme-toggle__button--active' : 'theme-toggle__button'}
            type='button'
            role='radio'
            aria-checked={isActive}
            aria-label={label}
            title={label}
            onClick={() => handleSelect(value)}
            {...glassPress}>
            {isActive && (
              <LiquidThumb className='theme-toggle__thumb' layoutId='theme-thumb' />
            )}
            <Icon />
          </motion.button>
        );
      })}
    </div>
  );
}

export default ThemeToggle;
