import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFormValidation } from '../hooks/useFormValidation';
import { authAPI, userAPI } from '../api/authapi/authAPI';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Lock } from 'lucide-react';
import { IconTile } from '@/components/kit';

const ResetPassword = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [apiMessage, setApiMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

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
    ]
  };

  const {
    values,
    errors,
    isSubmitting,
    handleChange,
    handleBlur,
    handleSubmit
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
    <div className="min-h-screen bg-lp-surface relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="hidden" />
        <div className="hidden" />
      </div>

      <div className="relative flex min-h-screen">
        <Card className="min-h-screen w-full overflow-hidden border-0 bg-lp-surface shadow-none" style={{ borderRadius: 0 }}>
          <CardContent className="h-full p-0">
            <div className="grid min-h-screen grid-cols-1 gap-0 min-[901px]:grid-cols-[minmax(380px,5fr)_7fr]">
              <div
                className="lp-tone--blue relative hidden flex-col justify-center overflow-hidden border-r border-[color:var(--t-border)] p-10 text-lp-ink min-[901px]:flex"
                style={{ background: 'linear-gradient(150deg, var(--t-soft) 0%, var(--lp-surface) 72%)' }}
              >
                <div className="lp-tone--violet pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full border border-[color:var(--t-border)] bg-[color:var(--t-soft)]" />
                <div className="lp-tone--blue pointer-events-none absolute -right-16 top-16 h-40 w-40 rounded-full bg-[color:var(--t-border)]" />
                <div className="relative space-y-4">
                  <div className="lp-tone--violet inline-flex items-center gap-2 rounded-full border border-[color:var(--t-border)] bg-lp-surface px-3 py-1 text-xs font-semibold text-[color:var(--t-ink)]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--t-strong)]" />
                    Secure reset
                  </div>
                  <div className="space-y-2">
                    <p className="text-[13px] font-semibold text-[color:var(--t-ink)]">Password recovery</p>
                    <h1 className="text-2xl leading-10 font-semibold tracking-[-0.02em] text-lp-ink">Almost there 🎉 <span className="text-[color:var(--t-strong)]">Pick a fresh, strong password.</span></h1>
                    <p className="max-w-sm text-[15px] leading-6 text-lp-ink-muted">Finish this quick step to keep your employee account protected and continue where you left off.</p>
                  </div>
                  <div className="space-y-3 text-sm text-lp-ink">
                    <div className="flex items-center gap-3 rounded-xl border border-lp-border bg-lp-surface px-3 py-2.5 shadow-xs">
                      <IconTile tone="violet" icon={Lock} size="sm" />
                      <div>
                        <p className="font-semibold">Enterprise-grade security</p>
                        <p className="text-[13px] text-lp-ink-muted">Passwords are encrypted in transit and at rest.</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 rounded-xl border border-lp-border bg-lp-surface px-3 py-2.5 shadow-xs">
                      <div className="lp-icontile lp-icontile--sm lp-tone--green">
                        <span className="text-xs font-semibold">1m</span>
                      </div>
                      <div>
                        <p className="font-semibold">Takes ~1 minute</p>
                        <p className="text-[13px] text-lp-ink-muted">Update your credentials and get back to work seamlessly.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center bg-lp-surface px-4 py-8 sm:px-4">
                <div className="w-full max-w-[400px] space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-primary-ink">Step 2 of 3</p>
                    <div>
                      <h2 className="text-xl font-semibold leading-7 tracking-[-0.02em] text-lp-ink">Set a new password</h2>
                      <p className="mt-1 text-sm text-lp-ink-muted">Choose a unique passphrase to secure your employee account.</p>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-2 text-xs text-lp-ink-subtle">
                    <div className="h-10 w-10 rounded-full bg-lp-primary-soft flex items-center justify-center font-semibold text-lp-primary-ink">02</div>
                    <div>
                      <p className="text-lp-ink font-semibold">Reset & verify</p>
                      <p>Next: login</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="h-1.5 w-full rounded-full bg-lp-sunken overflow-hidden">
                    <div className="h-full w-4/5 rounded-full bg-lp-primary" />
                  </div>
                  <div className="flex justify-between text-xs text-lp-ink-subtle">
                    <span>Request</span>
                    <span className="font-semibold text-lp-primary-ink">Reset</span>
                    <span>Login</span>
                  </div>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[13px]">
                      <Label htmlFor="password" className="font-medium text-lp-ink">New password</Label>
                      <span className="text-xs text-lp-ink-subtle">Minimum 6 characters</span>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-lp-ink-subtle" />
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        value={values.password}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="h-10 pl-9"
                        placeholder="Enter a new password"
                      />
                    </div>
                    {errors.password && <p className="text-xs text-lp-danger">{errors.password}</p>}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[13px]">
                      <Label htmlFor="confirmPassword" className="font-medium text-lp-ink">Confirm password</Label>
                      <span className="text-xs text-lp-ink-subtle">Must match exactly</span>
                    </div>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4 w-4 text-lp-ink-subtle" />
                      <Input
                        id="confirmPassword"
                        name="confirmPassword"
                        type="password"
                        value={values.confirmPassword}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="h-10 pl-9"
                        placeholder="Re-enter password"
                      />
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

                  <div className="space-y-3">
                    <Button
                      type="submit"
                      className="h-10 w-full rounded-lg text-[15px] font-semibold shadow-sm"
                      disabled={isSubmitting || !token}
                    >
                      {isSubmitting ? 'Resetting...' : 'Reset password'}
                    </Button>
                    <p className="text-xs text-lp-ink-subtle text-center">By continuing you confirm this device is trusted.</p>
                  </div>
                </form>

                <div className="lp-tone--amber mt-4 rounded-xl border border-[color:var(--t-border)] bg-[color:var(--t-soft)] px-4 py-3">
                  <p className="text-[13px] font-semibold text-[color:var(--t-ink)]">💡 Password tips</p>
                  <ul className="mt-2 list-inside list-disc space-y-1 text-[13px] text-lp-ink-muted">
                    <li>Use a phrase with letters, numbers, and symbols.</li>
                    <li>Avoid reusing work or personal passwords.</li>
                    <li>Consider a password manager for secure storage.</li>
                  </ul>
                </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ResetPassword;
