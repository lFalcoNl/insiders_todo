import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAnimate } from 'motion/react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { forgotPassword, resetPassword } from '../api/auth';
import { parseApiError } from '../api/errors';
import CodeInput, { CODE_LENGTH } from '../components/CodeInput';
import Falcon from '../components/Falcon';
import FieldMessage from '../components/FieldMessage';
import { EyeIcon, EyeOffIcon } from '../components/Icons';
import PasswordRules from '../components/PasswordRules';
import ThemeToggle from '../components/ThemeToggle';
import { PASSWORD_MAX, validateEmail, validateNewPassword } from '../validation';

function ResetPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const routeState = location.state as { resendIn?: number; demoCode?: string } | null;
  const initialWait = routeState?.resendIn ?? 0;

  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isPasswordFocused, setIsPasswordFocused] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(initialWait);
  const [demoCode, setDemoCode] = useState(routeState?.demoCode ?? null);
  const [notice, setNotice] = useState<string | null>(null);
  const [scope, animate] = useAnimate();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  const shake = () => {
    animate(scope.current, { x: [0, -9, 8, -6, 4, 0] }, { duration: 0.42, ease: 'easeOut' });
  };

  const resetMutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      navigate('/login', {
        replace: true,
        state: { notice: 'Password updated. Sign in with your new password' }
      });
    },
    onError: (error) => {
      const apiError = parseApiError(error);
      if (apiError.code === 'INVALID_CODE') {
        setCode('');
      }
      shake();
    }
  });

  const resendMutation = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data) => {
      setSeconds(data.resendIn);
      setDemoCode(data.demoCode ?? null);
      setNotice('A new code is on its way');
    }
  });

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  if (validateEmail(email)) {
    return <Navigate to='/forgot' replace />;
  }

  const clearErrors = () => {
    setLocalError(null);
    setNotice(null);
    if (resetMutation.isError) {
      resetMutation.reset();
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (code.length !== CODE_LENGTH) {
      setLocalError('Enter the 6 digit code');
      shake();
      return;
    }

    if (validateNewPassword(password)) {
      setLocalError('Choose a password that meets every requirement');
      passwordRef.current?.focus();
      shake();
      return;
    }

    resetMutation.mutate({ email, code, password });
  };

  const apiError = resetMutation.error ? parseApiError(resetMutation.error) : null;
  const errorMessage = localError ?? apiError?.fieldErrors.password ?? apiError?.message ?? null;
  const codeFailed = Boolean(apiError?.code && apiError.code.includes('CODE')) || localError === 'Enter the 6 digit code';

  return (
    <div className='auth-page'>
      <div className='auth-page__theme'>
        <ThemeToggle />
      </div>

      <form className='auth-form verify' onSubmit={handleSubmit} noValidate>
        <Falcon
          mode={isPasswordFocused && !showPassword ? 'password' : 'idle'}
          progress={0}
          lookAt={titleRef}
        />
        <h1 ref={titleRef} className='auth-form__title'>
          Reset password
        </h1>
        <p className='auth-form__subtitle'>
          Enter the code sent to <strong className='verify__email'>{email}</strong> and choose a new password
        </p>

        <div ref={scope}>
          <CodeInput
            value={code}
            onChange={(value) => {
              setCode(value);
              clearErrors();
            }}
            status={codeFailed && errorMessage ? 'error' : 'idle'}
            disabled={resetMutation.isPending}
            describedBy='reset-message'
          />

          <div className='auth-form__group reset__password'>
            <label className='auth-form__label'>
              New password
              <span className='auth-form__row'>
                <input
                  ref={passwordRef}
                  className='auth-form__input'
                  type={showPassword ? 'text' : 'password'}
                  placeholder='At least 12 characters'
                  autoComplete='new-password'
                  maxLength={PASSWORD_MAX}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearErrors();
                  }}
                  onFocus={() => setIsPasswordFocused(true)}
                  onBlur={() => setIsPasswordFocused(false)}
                />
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
        </div>

        <PasswordRules value={password} visible={isPasswordFocused || password.length > 0} />

        <FieldMessage id='reset-message' message={errorMessage} />
        <FieldMessage message={errorMessage ? null : notice} tone='success' />
        <FieldMessage message={demoCode && `Demo mode: your code is ${demoCode}`} tone='info' />

        <button className='auth-form__button' type='submit' disabled={resetMutation.isPending}>
          {resetMutation.isPending && <span className='spinner' aria-hidden='true' />}
          {resetMutation.isPending ? 'Please wait' : 'Update password'}
        </button>

        <button
          className='verify__resend'
          type='button'
          onClick={() => {
            clearErrors();
            resendMutation.mutate(email);
          }}
          disabled={seconds > 0 || resendMutation.isPending}>
          {seconds > 0 ? `Send a new code in ${seconds}s` : 'Send a new code'}
        </button>
      </form>

      <p className='auth-page__link'>
        <Link to='/forgot'>Use a different email</Link> · <Link to='/login'>Back to sign in</Link>
      </p>
    </div>
  );
}

export default ResetPage;
