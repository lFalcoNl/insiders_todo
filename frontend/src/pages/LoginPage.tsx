import { useMutation } from '@tanstack/react-query';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { login } from '../api/auth';
import { parseApiError } from '../api/errors';
import ThemeToggle from '../components/ThemeToggle';
import AuthForm from '../components/AuthForm';
import FieldMessage from '../components/FieldMessage';

const NO_ERRORS: Record<string, string> = {};

function LoginPage() {
  const navigate = useNavigate();
  const notice = (useLocation().state as { notice?: string } | null)?.notice ?? null;

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      navigate('/');
    },
    onError: (error, variables) => {
      const apiError = parseApiError(error);

      if (apiError.code === 'EMAIL_NOT_VERIFIED') {
        navigate(`/verify?email=${encodeURIComponent(variables.email)}`, {
          state: { resendIn: apiError.resendIn ?? 0, demoCode: apiError.demoCode, fromLogin: true }
        });
      }
    }
  });

  const apiError = mutation.error ? parseApiError(mutation.error) : null;
  const hasFieldErrors = apiError ? Object.keys(apiError.fieldErrors).length > 0 : false;

  return (
    <div className='auth-page'>
      <div className='auth-page__theme'>
        <ThemeToggle />
      </div>
      <AuthForm
        mode='login'
        title='Welcome back'
        subtitle='Sign in to see your tasks.'
        submitText='Sign in'
        isPending={mutation.isPending}
        error={apiError && !hasFieldErrors ? apiError.message : null}
        fieldErrors={apiError?.fieldErrors ?? NO_ERRORS}
        onSubmit={(email, password) => mutation.mutate({ email, password })}
      />

      <FieldMessage message={notice} tone='success' />

      <p className='auth-page__link'>
        <Link to='/forgot'>Forgot password?</Link>
      </p>

      <p className='auth-page__link'>
        New here? <Link to='/register'>Create an account</Link>
      </p>
    </div>
  );
}

export default LoginPage;
