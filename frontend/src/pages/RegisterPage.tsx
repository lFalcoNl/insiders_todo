import { useMutation } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { register } from '../api/auth';
import { parseApiError } from '../api/errors';
import ThemeToggle from '../components/ThemeToggle';
import AuthForm from '../components/AuthForm';

const NO_ERRORS: Record<string, string> = {};

function RegisterPage() {
  const navigate = useNavigate();

  const mutation = useMutation({
    mutationFn: register,
    onSuccess: (data) => {
      navigate(`/verify?email=${encodeURIComponent(data.email)}`, {
        state: { resendIn: data.resendIn, demoCode: data.demoCode }
      });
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
        mode='register'
        title='Create account'
        subtitle='Plan your work and track every task.'
        submitText='Create account'
        isPending={mutation.isPending}
        error={apiError && !hasFieldErrors ? apiError.message : null}
        fieldErrors={apiError?.fieldErrors ?? NO_ERRORS}
        onSubmit={(email, password) => mutation.mutate({ email, password })}
      />

      <p className='auth-page__link'>
        Already have an account? <Link to='/login'>Sign in</Link>
      </p>
    </div>
  );
}

export default RegisterPage;
