import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useFormValidation } from '../hooks/useFormValidation';
import { userAPI } from '../api/authapi/authAPI';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Eye, EyeOff, Lock, Mail } from 'lucide-react';
import { jwtDecode } from 'jwt-decode';

const SetNewPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [email, setEmail] = useState('');
  const [tokenError, setTokenError] = useState('');
  const [apiMessage, setApiMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    if (!token) {
      setTokenError('Token missing from URL.');
      return;
    }
    try {
      const decoded = jwtDecode(token);
      if (!decoded?.sub?.email) {
        setTokenError('Invalid or expired invitation token.');
      } else {
        setEmail(decoded.sub.email);
      }
    } catch {
      setTokenError('Invalid or malformed invitation token.');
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
    try {
      const res = await userAPI.setNewPassword({ token, password: formValues.password });
      if (res.status) {
        setIsSuccess(true);
        setApiMessage('Password set successfully. Redirecting to login...');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setApiMessage(res.message || 'Failed to set new password.');
      }
    } catch (error) {
      setApiMessage(error?.response?.data?.message || 'Something went wrong.');
    }
  };

  return (
    <div className="lp-auth">
      <aside className="lp-auth__art lp-tone--blue border-r border-lp-border text-lp-ink">
        <div className="lp-auth__brand relative">
          <span className="lp-sidebar__logo">
            <Building2 className="h-4 w-4" />
          </span>
          <b className="font-semibold text-lp-ink">Leanport HR</b>
        </div>
        <div className="relative">
          <h1 className="lp-auth__headline text-lp-ink">
            Welcome aboard. <span className="text-lp-primary">Let's activate your account.</span>
          </h1>
          <p className="lp-auth__sub text-[15px] leading-6 text-lp-ink-muted">
            Choose a strong password to finish setting up your employee account.
          </p>
        </div>
        <p className="relative text-[13px] text-lp-ink-subtle">Leanport HR · Enterprise Workforce Suite</p>
      </aside>

      <main className="lp-auth__main relative bg-lp-surface">
        <div className="mb-4 flex w-full max-w-[400px] items-center gap-3 min-[901px]:hidden">
          <span className="lp-sidebar__logo">
            <Building2 className="h-4 w-4" />
          </span>
          <span className="text-[15px] font-semibold text-lp-ink">
            Leanport <span className="text-lp-ink-subtle">HR</span>
          </span>
        </div>

        <div className="w-full max-w-[400px]">
          <Card className="border-0 bg-lp-surface shadow-none">
            <CardHeader className="gap-1 px-0 pt-0 pb-4">
              <CardTitle className="text-xl font-semibold leading-7 tracking-[-0.02em] text-lp-ink">
                Set new password
              </CardTitle>
              <CardDescription className="text-sm text-lp-ink-muted">
                Enter a strong password below to activate your account
              </CardDescription>
            </CardHeader>

            <CardContent className="p-0">
              {tokenError ? (
                <Alert className="mb-4 rounded-md border-lp-danger bg-lp-danger-soft">
                  <AlertDescription className="text-[13px] font-medium text-lp-danger">
                    {tokenError}
                  </AlertDescription>
                </Alert>
              ) : (
                <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-[13px] font-medium text-lp-ink">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-4 w-4 text-lp-ink-subtle" />
                      <Input
                        value={email}
                        disabled
                        className="h-10 pl-9"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-[13px] font-medium text-lp-ink">
                      New password
                    </Label>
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
                        placeholder="Enter new password"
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
                        placeholder="Confirm password"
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
                    disabled={isSubmitting || !email}
                  >
                    {isSubmitting ? 'Saving...' : 'Set new password'}
                  </Button>
                </form>
              )}
              <p className="lp-auth__foot text-center">
                Already activated?{' '}
                <Link to="/login" className="font-medium text-lp-primary-ink hover:underline">
                  Sign in
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default SetNewPassword;
