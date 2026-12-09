import { useState } from 'react';
import type { FormEvent } from 'react';

type AuthFormProps = {
  title: string;
  submitText: string;
  isPending: boolean;
  error: string | null;
  onSubmit: (email: string, password: string) => void;
};

function AuthForm({
  title,
  submitText,
  isPending,
  error,
  onSubmit
}: AuthFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(email, password);
  };

  return (
    <form
      className='auth-form'
      onSubmit={handleSubmit}>
      <h1 className='auth-form__title'>{title}</h1>

      <label className='auth-form__label'>
        Email
        <input
          className='auth-form__input'
          type='email'
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </label>

      <label className='auth-form__label'>
        Password
        <input
          className='auth-form__input'
          type='password'
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          minLength={8}
          required
        />
      </label>

      {error && <p className='auth-form__error'>{error}</p>}

      <button
        className='auth-form__button'
        type='submit'
        disabled={isPending}>
        {isPending ? 'Please wait...' : submitText}
      </button>
    </form>
  );
}

export default AuthForm;
