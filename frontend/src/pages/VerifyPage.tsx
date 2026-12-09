import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { motion, useAnimate } from 'motion/react';
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { resendCode, verifyEmail } from '../api/auth';
import { parseApiError } from '../api/errors';
import CodeInput, { CODE_LENGTH } from '../components/CodeInput';
import FieldMessage from '../components/FieldMessage';
import Falcon from '../components/Falcon';
import ThemeToggle from '../components/ThemeToggle';
import { validateEmail } from '../validation';

function VerifyPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const email = params.get('email') ?? '';
  const routeState = location.state as { resendIn?: number; demoCode?: string } | null;
  const initialWait = routeState?.resendIn ?? 0;

  const [code, setCode] = useState('');
  const [seconds, setSeconds] = useState(initialWait);
  const [demoCode, setDemoCode] = useState(routeState?.demoCode ?? null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [scope, animate] = useAnimate();
  const titleRef = useRef<HTMLHeadingElement>(null);

  const verifyMutation = useMutation({
    mutationFn: verifyEmail,
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      setIsDone(true);
    },
    onError: () => {
      setCode('');
      animate(scope.current, { x: [0, -10, 9, -6, 4, 0] }, { duration: 0.42, ease: 'easeOut' });
    }
  });

  const resendMutation = useMutation({
    mutationFn: resendCode,
    onSuccess: (data) => {
      setSeconds(data.resendIn);
      setDemoCode(data.demoCode ?? null);
      setNotice('A new code is on its way');
    },
    onError: (error) => {
      const apiError = parseApiError(error);
      if (apiError.retryAfter) {
        setSeconds(apiError.retryAfter);
      }
    }
  });

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  useEffect(() => {
    if (!isDone) {
      return;
    }
    const timer = window.setTimeout(() => navigate('/', { replace: true }), 1500);
    return () => window.clearTimeout(timer);
  }, [isDone, navigate]);

  if (validateEmail(email)) {
    return <Navigate to='/register' replace />;
  }

  const handleChange = (value: string) => {
    setCode(value);
    setNotice(null);

    if (verifyMutation.isError) {
      verifyMutation.reset();
    }

    if (value.length === CODE_LENGTH && !verifyMutation.isPending) {
      verifyMutation.mutate({ email, code: value });
    }
  };

  const handleResend = () => {
    setNotice(null);
    verifyMutation.reset();
    resendMutation.mutate(email);
  };

  const verifyError = verifyMutation.error ? parseApiError(verifyMutation.error).message : null;
  const resendError =
    resendMutation.isError && resendMutation.error ? parseApiError(resendMutation.error).message : null;
  const errorMessage = verifyError ?? resendError;
  const status = isDone ? 'success' : verifyError ? 'error' : 'idle';

  return (
    <div className='auth-page'>
      <div className='auth-page__theme'>
        <ThemeToggle />
      </div>

      <div className='auth-form verify'>
        <Falcon mode='idle' progress={0} lookAt={titleRef} />

        <h1 ref={titleRef} className='auth-form__title'>
          {isDone ? 'Email verified' : 'Check your email'}
        </h1>
        <p className='auth-form__subtitle'>
          {isDone ? (
            'Taking you to your tasks'
          ) : (
            <>
              We sent a 6 digit code to <strong className='verify__email'>{email}</strong>
            </>
          )}
        </p>

        {isDone ? (
          <motion.div
            className='verify__done'
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}>
            <svg viewBox='0 0 52 52' aria-hidden='true'>
              <motion.circle
                cx='26'
                cy='26'
                r='23'
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
              <motion.path
                d='M15 27.5 22.5 35 37 18.5'
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.35, delay: 0.4, ease: 'easeOut' }}
              />
            </svg>
          </motion.div>
        ) : (
          <>
            <div ref={scope}>
              <CodeInput
                value={code}
                onChange={handleChange}
                status={status}
                disabled={verifyMutation.isPending}
                describedBy='code-message'
              />
            </div>

            <FieldMessage id='code-message' message={errorMessage} />
            <FieldMessage message={errorMessage ? null : notice} tone='info' />
            <FieldMessage message={demoCode && `Demo mode: your code is ${demoCode}`} tone='info' />

            <button
              className='verify__resend'
              type='button'
              onClick={handleResend}
              disabled={seconds > 0 || resendMutation.isPending}>
              {seconds > 0 ? `Send a new code in ${seconds}s` : 'Send a new code'}
            </button>
          </>
        )}
      </div>

      {!isDone && (
        <p className='auth-page__link'>
          <Link to='/register'>Use a different email</Link> · <Link to='/login'>Back to sign in</Link>
        </p>
      )}
    </div>
  );
}

export default VerifyPage;
