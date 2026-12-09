import { AnimatePresence, motion } from 'motion/react';
import { PASSWORD_RULES } from '../validation';

type PasswordRulesProps = {
  value: string;
  visible: boolean;
};

function RuleMark({ done }: { done: boolean }) {
  return (
    <svg className='rule__mark' viewBox='0 0 20 20' aria-hidden='true'>
      <motion.circle
        cx='10'
        cy='10'
        r='8.5'
        initial={false}
        animate={{ scale: done ? [1, 1.18, 1] : 1 }}
        transition={{ duration: 0.35 }}
      />
      <motion.path
        d='M6 10.3 8.8 13 14 7.4'
        initial={false}
        animate={{ pathLength: done ? 1 : 0, opacity: done ? 1 : 0 }}
        transition={{ duration: 0.28, ease: 'easeOut' }}
      />
    </svg>
  );
}

function PasswordRules({ value, visible }: PasswordRulesProps) {
  const passed = PASSWORD_RULES.filter((rule) => rule.test(value)).length;
  const level = passed === PASSWORD_RULES.length ? 'strong' : passed >= 3 ? 'fair' : 'weak';

  return (
    <AnimatePresence initial={false}>
      {visible && (
        <motion.div
          className='password-rules'
          data-level={value ? level : 'none'}
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ type: 'spring', stiffness: 360, damping: 34 }}>
          <div className='password-rules__bar' aria-hidden='true' style={{ gridTemplateColumns: `repeat(${PASSWORD_RULES.length}, 1fr)` }}>
            {PASSWORD_RULES.map((rule, index) => (
              <span key={rule.id} className={index < passed ? 'is-filled' : ''} />
            ))}
          </div>
          <ul className='password-rules__list' aria-label='Password requirements'>
            {PASSWORD_RULES.map((rule) => {
              const done = rule.test(value);
              return (
                <li
                  key={rule.id}
                  className={done ? 'rule rule--done' : 'rule'}
                  aria-label={`${rule.label}: ${done ? 'done' : 'not yet'}`}>
                  <RuleMark done={done} />
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default PasswordRules;
