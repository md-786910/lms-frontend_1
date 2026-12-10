import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useFormValidation } from '../hooks/useFormValidation';
import { authAPI } from '../api/authapi/authAPI';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import AuthShell from '@/components/marketing/AuthShell';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [apiMessage, setApiMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      setApiMessage('Invalid or missing token.');
    }
  }, [token]);

  const validationSchema = {
    password: [
      { type: 'required', message: 'Password is required.' },
      { type: 'minLength', value: 6, message: 'Password must be at least 6 characters.' },
    ],
    confirmPassword: [
      { type: 'required', message: 'Please confirm your password.' },
      { type: 'match', field: 'password', message: 'Passwords do not match.' },
    ],
  };

  const {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit,
  } = useFormValidation(
    { password: '', confirmPassword: '' },
    validationSchema
  );

  const onSubmit = async (formValues) => {
    setApiMessage('');
    setIsSuccess(false);

    if (!token) return;

    try {
      const res = await authAPI.resetPassword({ token, password: formValues.password });
      if (res.status) {
        setIsSuccess(true);
        setApiMessage('Password has been reset successfully. Redirecting to login...');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setApiMessage(res.message || 'Failed to reset password.');
      }
    } catch (error) {
      setApiMessage(error?.response?.data?.message || 'Something went wrong.');
    }
  };

  return (
    <AuthShell
      title="Almost there. Pick a new password."
      subtitle="Finish this step to protect your account and continue where you left off."
      topAction={
        <Link to="/login" className="mk-link inline-flex items-center gap-1.5">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to login
        </Link>
      }
    >
        <div className="flex flex-col gap-6">
          <div className="space-y-1.5">
            <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-primary-ink">
              Step 2 of 3 · Password Reset
            </p>
            <h1 className="mk-auth__heading">
              Set a new password
            </h1>
            <p className="text-sm text-lp-ink-muted">
              Choose a unique passphrase to secure your account.
            </p>
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-lp-sunken">
              <div className="h-full w-2/3 rounded-full bg-lp-primary transition-all" />
            </div>
            <div className="flex justify-between text-xs text-lp-ink-subtle">
              <span>Request</span>
              <span className="font-semibold text-lp-primary-ink">Reset</span>
              <span>Login</span>
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[13px]">
                <Label htmlFor="password" className="font-medium text-lp-ink">New password</Label>
                <span className="text-xs text-lp-ink-subtle">Min. 6 characters</span>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-lp-ink-subtle" />
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="h-10 pl-9 pr-10"
                  placeholder="Enter a new password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-lp-ink-subtle hover:text-lp-ink"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-lp-danger">{errors.password}</p>}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPassword" className="text-[13px] font-medium text-lp-ink">
                Confirm password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-4 w-4 text-lp-ink-subtle" />
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? 'text' : 'password'}
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="h-10 pl-9 pr-10"
                  placeholder="Re-enter password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-lp-ink-subtle hover:text-lp-ink"
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-xs text-lp-danger">{errors.confirmPassword}</p>}
            </div>

            {apiMessage && (
              <Alert className={isSuccess ? 'rounded-md border-lp-success bg-lp-success-soft' : 'rounded-md border-lp-danger bg-lp-danger-soft'}>
                <AlertDescription className={isSuccess ? 'text-[13px] font-medium text-lp-success' : 'text-[13px] font-medium text-lp-danger'}>
                  {apiMessage}
                </AlertDescription>
              </Alert>
            )}

            <Button
              type="submit"
              className="h-10 w-full font-semibold"
              disabled={isSubmitting || !token}
            >
              {isSubmitting ? 'Resetting...' : 'Reset password'}
            </Button>
          </form>

          <div className="rounded-lg border border-lp-border bg-lp-canvas px-4 py-3">
            <p className="text-[12.5px] font-semibold text-lp-ink">Password guidelines</p>
            <ul className="mt-1.5 list-inside list-disc space-y-1 text-xs text-lp-ink-muted">
              <li>Use a mix of letters, numbers, and symbols.</li>
              <li>Avoid reusing work or personal passwords.</li>
            </ul>
          </div>

          <p className="mk-small text-center">
            Remembered your password?{' '}
            <Link to="/login" className="font-medium text-lp-primary-ink hover:underline">
              Sign in
            </Link>
          </p>
        </div>
    </AuthShell>
  );
};

export default ResetPassword;
