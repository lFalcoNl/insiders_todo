import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import { getErrorMessage } from '../api/errors';
import ThemeToggle from '../components/ThemeToggle';
import AuthForm from '../components/AuthForm';

function RegisterPage() {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: register,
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
        title='Create account'
        subtitle='Plan your work and track every task.'
        submitText='Create account'
        isPending={mutation.isPending}
        error={mutation.error ? getErrorMessage(mutation.error) : null}
        onSubmit={(email, password) => mutation.mutate({ email, password })}
      />

      <p className='auth-page__link'>
        Already have an account? <Link to='/login'>Sign in</Link>
      </p>
    </div>
  );
}

export default RegisterPage;
