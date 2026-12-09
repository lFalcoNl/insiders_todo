import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { getErrorMessage } from '../api/errors';
import ThemeToggle from '../components/ThemeToggle';
import AuthForm from '../components/AuthForm';

function LoginPage() {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      navigate('/');
    }
  });

  return (
    <div className='auth-page'>
      <div className='auth-page__theme'>
        <ThemeToggle />
      </div>
      <AuthForm
        title='Welcome back'
        subtitle='Sign in to see your tasks.'
        submitText='Sign in'
        isPending={mutation.isPending}
        error={mutation.error ? getErrorMessage(mutation.error) : null}
        onSubmit={(email, password) => mutation.mutate({ email, password })}
      />

      <p className='auth-page__link'>
        New here? <Link to='/register'>Create an account</Link>
      </p>
    </div>
  );
}

export default LoginPage;
