import { AnimatePresence, motion } from 'motion/react';
import { AlertIcon } from './Icons';

type FieldMessageProps = {
  id?: string;
  message: string | null | undefined;
  tone?: 'error' | 'info' | 'success';
};

function FieldMessage({ id, message, tone = 'error' }: FieldMessageProps) {
  return (
    <div className='field-message-slot' aria-live='polite'>
      <AnimatePresence initial={false} mode='wait'>
        {message && (
          <motion.p
            key={message}
            id={id}
            className={`field-message field-message--${tone}`}
            role={tone === 'error' ? 'alert' : undefined}
            initial={{ opacity: 0, height: 0, y: -6 }}
            animate={{ opacity: 1, height: 'auto', y: 0 }}
            exit={{ opacity: 0, height: 0, y: -4 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}>
            {tone === 'error' && <AlertIcon />}
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default FieldMessage;
