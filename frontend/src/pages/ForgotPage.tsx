import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAnimate } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { forgotPassword } from '../api/auth';
import { parseApiError } from '../api/errors';
import Falcon from '../components/Falcon';
import FieldMessage from '../components/FieldMessage';
import ThemeToggle from '../components/ThemeToggle';
import { EMAIL_MAX, validateEmail } from '../validation';

function ForgotPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [attempted, setAttempted] = useState(false);
  const [scope, animate] = useAnimate();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);

  const mutation = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data, variables) => {
      navigate(`/reset?email=${encodeURIComponent(variables)}`, {
        state: { resendIn: data.resendIn, demoCode: data.demoCode }
      });
    }
  });

  const localError = validateEmail(email);
  const apiError = mutation.error ? parseApiError(mutation.error) : null;
  const message = (attempted && localError) || apiError?.fieldErrors.email || apiError?.message || null;
  const invalid = Boolean(message);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAttempted(true);

    if (localError) {
      emailRef.current?.focus();
      animate(scope.current, { x: [0, -9, 8, -6, 4, 0] }, { duration: 0.42, ease: 'easeOut' });
      return;
    }

    mutation.mutate(email.trim());
  };

  return (
    <div className='auth-page'>
      <div className='auth-page__theme'>
        <ThemeToggle />
      </div>

      <form className='auth-form' onSubmit={handleSubmit} noValidate>
        <Falcon mode='idle' progress={0} lookAt={titleRef} />
        <h1 ref={titleRef} className='auth-form__title'>
          Forgot password
        </h1>
        <p className='auth-form__subtitle'>Enter your email and we will send you a 6 digit code.</p>

        <div ref={scope} className='auth-form__group'>
          <label className='auth-form__label' data-state={invalid ? 'invalid' : 'idle'}>
            Email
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
              onChange={(event) => {
                setEmail(event.target.value);
                if (mutation.isError) {
                  mutation.reset();
                }
              }}
              aria-invalid={invalid}
              aria-describedby='forgot-message'
            />
          </label>
        </div>

        <FieldMessage id='forgot-message' message={message} />

        <button className='auth-form__button' type='submit' disabled={mutation.isPending}>
          {mutation.isPending && <span className='spinner' aria-hidden='true' />}
          {mutation.isPending ? 'Please wait' : 'Send code'}
        </button>
      </form>

      <p className='auth-page__link'>
        <Link to='/login'>Back to sign in</Link>
      </p>
    </div>
  );
}

export default ForgotPage;
