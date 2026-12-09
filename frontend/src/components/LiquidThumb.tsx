import { motion } from 'motion/react';

type LiquidThumbProps = {
  layoutId: string;
  className: string;
};

function LiquidThumb({ layoutId, className }: LiquidThumbProps) {
  return (
    <motion.span
      className={className}
      layoutId={layoutId}
      transition={{ type: 'spring', stiffness: 280, damping: 30 }}>
      <motion.span
        className='liquid-fill'
        animate={{
          scaleX: [1, 1.1, 1],
          scaleY: [1, 0.94, 1]
        }}
        transition={{ duration: 0.42, times: [0, 0.4, 1], ease: [0.32, 0.72, 0, 1] }}
      />
    </motion.span>
  );
}

export default LiquidThumb;
