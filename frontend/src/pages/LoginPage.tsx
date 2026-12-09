import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { getErrorMessage } from '../api/errors';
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
      <AuthForm
        title='Login'
        submitText='Log in'
        isPending={mutation.isPending}
        error={mutation.error ? getErrorMessage(mutation.error) : null}
        onSubmit={(email, password) => mutation.mutate({ email, password })}
      />
      <p className='auth-page__link'>
        not registered? <Link to='/register'>Register</Link>
      </p>
    </div>
  );
}

export default LoginPage;
