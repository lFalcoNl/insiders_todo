import type { Transition } from 'motion/react';

export const liquidSpring: Transition = {
  type: 'spring',
  stiffness: 280,
  damping: 30
};

const pressSpring: Transition = {
  type: 'spring',
  stiffness: 420,
  damping: 34
};

export const glassPress = {
  whileTap: { scaleX: 1.04, scaleY: 0.98 },
  transition: { type: 'spring', stiffness: 420, damping: 34 } as Transition
};

export const contentPress = {
  whileTap: { scale: 0.88 },
  transition: pressSpring
};
