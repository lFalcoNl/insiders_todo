import { useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Falcon from './Falcon';
import TypeWriter from './TypeWriter';

type AuthFormProps = {
  title: string;
  subtitle: string;
  submitText: string;
  isPending: boolean;
  error: string | null;
  onSubmit: (email: string, password: string) => void;
};

function AuthForm({
  title,
  subtitle,
  submitText,
  isPending,
  error,
  onSubmit
}: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [focused, setFocused] = useState<'email' | 'password' | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form
      className='auth-form'
      onSubmit={handleSubmit}>
      <Falcon mode={focused ?? 'idle'} progress={email.length} lookAt={titleRef} />
      <h1 ref={titleRef} className='auth-form__title'>
        <TypeWriter text={title} delay={300} />
      </h1>
      <p className='auth-form__subtitle'>
        <TypeWriter text={subtitle} delay={300 + title.length * 45 + 150} speed={25} />
      </p>

      <label className='auth-form__label'>
        Email
        <input
          className='auth-form__input'
          type='email'
          placeholder='name@example.com'
          autoComplete='email'
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          onFocus={() => setFocused('email')}
          onBlur={() => setFocused(null)}
          required
        />
      </label>

      <label className='auth-form__label'>
        Password
        <input
          className='auth-form__input'
          type='password'
          placeholder='At least 8 characters'
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          onFocus={() => setFocused('password')}
          onBlur={() => setFocused(null)}
          minLength={8}
          maxLength={72}
          required
        />
      </label>

      {error && <p className='auth-form__error'>{error}</p>}

      <button
        className='auth-form__button'
        type='submit'
        disabled={isPending}>
        {isPending ? 'Please wait…' : submitText}
      </button>
    </form>
  );
}

export default AuthForm;
