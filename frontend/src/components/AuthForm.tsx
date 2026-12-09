import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { AnimatePresence, motion, useAnimate } from 'motion/react';
import Falcon from './Falcon';
import TypeWriter from './TypeWriter';
import FieldMessage from './FieldMessage';
import PasswordRules from './PasswordRules';
import { AlertIcon, CheckIcon, EyeIcon, EyeOffIcon } from './Icons';
import {
  EMAIL_MAX,
  PASSWORD_MAX,
  validateCurrentPassword,
  validateEmail,
  validateNewPassword
} from '../validation';

type Field = 'email' | 'password';
type FieldState = 'idle' | 'valid' | 'invalid';

type AuthFormProps = {
  mode: 'login' | 'register';
  title: string;
  subtitle: string;
  submitText: string;
  isPending: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
  onSubmit: (email: string, password: string) => void;
};

const NONE: Record<Field, boolean> = { email: false, password: false };

function StateMark({ state }: { state: FieldState }) {
  return (
    <span className='auth-form__state' aria-hidden='true'>
      <AnimatePresence initial={false} mode='wait'>
        {state !== 'idle' && (
          <motion.span
            key={state}
            className={`auth-form__state-icon auth-form__state-icon--${state}`}
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.4 }}
            transition={{ type: 'spring', stiffness: 520, damping: 26 }}>
            {state === 'valid' ? <CheckIcon /> : <AlertIcon />}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

function AuthForm({
  mode,
  title,
  subtitle,
  submitText,
  isPending,
  error,
  fieldErrors,
  onSubmit
}: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState<Field | null>(null);
  const [touched, setTouched] = useState(NONE);
  const [dismissed, setDismissed] = useState(NONE);
  const [submitted, setSubmitted] = useState(false);
  const [seenErrors, setSeenErrors] = useState(fieldErrors);
  const [scope, animate] = useAnimate();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  if (seenErrors !== fieldErrors) {
    setSeenErrors(fieldErrors);
    setDismissed(NONE);
  }

  const isRegister = mode === 'register';
  const localError: Record<Field, string | null> = {
    email: validateEmail(email),
    password: isRegister ? validateNewPassword(password) : validateCurrentPassword(password)
  };

  const serverError = (field: Field) => (dismissed[field] ? null : fieldErrors[field] ?? null);
  const isShown = (field: Field) => touched[field] || submitted;

  const message = (field: Field): string | null => {
    if (serverError(field)) return serverError(field);
    if (field === 'password' && isRegister) return null;
    return isShown(field) ? localError[field] : null;
  };

  const stateOf = (field: Field): FieldState => {
    if (serverError(field) || (isShown(field) && localError[field])) return 'invalid';

    const value = field === 'email' ? email : password;
    const earned = field === 'password' ? isRegister || touched.password : touched.email;

    return earned && value && !localError[field] ? 'valid' : 'idle';
  };

  const edit = (field: Field, value: string) => {
    if (field === 'email') setEmail(value);
    else setPassword(value);
    setDismissed((current) => ({ ...current, [field]: true }));
  };

  const blur = (field: Field) => {
    setFocused(null);
    setTouched((current) => ({ ...current, [field]: true }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);

    const firstInvalid: Field | null = localError.email ? 'email' : localError.password ? 'password' : null;

    if (firstInvalid) {
      (firstInvalid === 'email' ? emailRef : passwordRef).current?.focus();
      animate(scope.current, { x: [0, -9, 8, -6, 4, 0] }, { duration: 0.42, ease: 'easeOut' });
      return;
    }

    onSubmit(email.trim(), password);
  };

  const falconMode = focused === 'password' && !showPassword ? 'password' : focused === 'email' ? 'email' : 'idle';

  return (
    <form className='auth-form' onSubmit={handleSubmit} noValidate>
      <Falcon mode={falconMode} progress={email.length} lookAt={titleRef} />
      <h1 ref={titleRef} className='auth-form__title'>
        <TypeWriter text={title} delay={300} />
      </h1>
      <p className='auth-form__subtitle'>
        <TypeWriter text={subtitle} delay={300 + title.length * 45 + 150} speed={25} />
      </p>

      <div ref={scope} className='auth-form__group'>
        <label className='auth-form__label' data-state={stateOf('email')}>
          Email
          <span className='auth-form__row'>
            <input
              ref={emailRef}
              className='auth-form__input'
              type='email'
              placeholder='name@example.com'
              autoComplete='email'
              inputMode='email'
              autoCapitalize='none'
              spellCheck={false}
              maxLength={EMAIL_MAX}
              value={email}
              onChange={(event) => edit('email', event.target.value)}
              onFocus={() => setFocused('email')}
              onBlur={() => blur('email')}
              aria-invalid={stateOf('email') === 'invalid'}
              aria-describedby='email-message'
            />
            <StateMark state={stateOf('email')} />
          </span>
        </label>

        <label className='auth-form__label' data-state={stateOf('password')}>
          Password
          <span className='auth-form__row'>
            <input
              ref={passwordRef}
              className='auth-form__input'
              type={showPassword ? 'text' : 'password'}
              placeholder={isRegister ? 'At least 12 characters' : 'Your password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              maxLength={PASSWORD_MAX}
              value={password}
              onChange={(event) => edit('password', event.target.value)}
              onFocus={() => setFocused('password')}
              onBlur={() => blur('password')}
              aria-invalid={stateOf('password') === 'invalid'}
              aria-describedby='password-message'
            />
            <StateMark state={stateOf('password')} />
            <button
              className='auth-form__reveal'
              type='button'
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => setShowPassword((current) => !current)}>
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </span>
        </label>
      </div>

      <FieldMessage id='email-message' message={message('email')} />
      <FieldMessage id='password-message' message={message('password')} />

      {isRegister && (
        <PasswordRules value={password} visible={focused === 'password' || password.length > 0} />
      )}

      <FieldMessage message={error} />

      <button className='auth-form__button' type='submit' disabled={isPending}>
        {isPending && <span className='spinner' aria-hidden='true' />}
        {isPending ? 'Please wait' : submitText}
      </button>
    </form>
  );
}

export default AuthForm;
