import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export const CODE_LENGTH = 6;

type CodeInputProps = {
  value: string;
  onChange: (value: string) => void;
  status: 'idle' | 'error' | 'success';
  disabled: boolean;
  describedBy?: string;
};

function CodeInput({ value, onChange, status, disabled, describedBy }: CodeInputProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <div className='code-input' data-status={status}>
      <div className='code-input__cells' aria-hidden='true'>
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <span
            key={index}
            className={
              isFocused && index === Math.min(value.length, CODE_LENGTH - 1)
                ? 'code-input__cell code-input__cell--active'
                : 'code-input__cell'
            }>
            <AnimatePresence initial={false}>
              {value[index] && (
                <motion.span
                  key={`${index}-${value[index]}`}
                  initial={{ opacity: 0, scale: 0.4, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.6 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 28 }}>
                  {value[index]}
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        ))}
      </div>
      <input
        className='code-input__field'
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, CODE_LENGTH))}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        inputMode='numeric'
        autoComplete='one-time-code'
        maxLength={CODE_LENGTH}
        disabled={disabled}
        autoFocus
        aria-label={`${CODE_LENGTH} digit verification code`}
        aria-invalid={status === 'error'}
        aria-describedby={describedBy}
      />
    </div>
  );
}

export default CodeInput;
