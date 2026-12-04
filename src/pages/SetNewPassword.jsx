import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFormValidation } from '../hooks/useFormValidation';
import { userAPI } from '../api/authapi/authAPI';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Lock, Mail } from 'lucide-react';
import { jwtDecode } from "jwt-decode";

const SetNewPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [email, setEmail] = useState('');
    const [tokenError, setTokenError] = useState('');
    const [apiMessage, setApiMessage] = useState('');
    const [isSuccess, setIsSuccess] = useState(false);
    

    useEffect(() => {
        if (!token) {
            setTokenError('Token missing from URL.');
            return;
        }
        const decoded = jwtDecode(token);
        setEmail(decoded?.sub?.email)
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
        try {
            const res = await userAPI.setNewPassword({ token, password: formValues.password }); // create this method too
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
            <aside
                className="lp-auth__art lp-tone--blue border-r border-[color:var(--t-border)] text-lp-ink"
                style={{ background: 'linear-gradient(150deg, var(--t-soft) 0%, var(--lp-surface) 72%)' }}
                aria-hidden="true"
            >
                <div className="lp-tone--violet pointer-events-none absolute -bottom-28 -right-24 h-80 w-80 rounded-full border border-[color:var(--t-border)] bg-[color:var(--t-soft)]" />
                <div className="lp-tone--blue pointer-events-none absolute -right-16 top-16 h-40 w-40 rounded-full bg-[color:var(--t-border)]" />
                <div className="lp-tone--pink pointer-events-none absolute bottom-40 right-40 h-16 w-16 rounded-full bg-[color:var(--t-border)]" />
                <div className="lp-auth__brand relative">
                    <span className="lp-sidebar__logo">
                        <Building2 className="h-4 w-4" />
                    </span>
                    <b className="font-semibold text-lp-ink">Leanport HR</b>
                </div>
                <div className="relative">
                    <h1 className="lp-auth__headline text-lp-ink">
                        Welcome aboard 👋 <span className="text-[color:var(--t-strong)]">Let's activate your account.</span>
                    </h1>
                    <p className="lp-auth__sub text-[15px] leading-6 text-lp-ink-muted">
                        Choose a strong password to finish setting up your employee account.
                    </p>
                </div>
                <p className="relative text-[13px] text-lp-ink-subtle">Leanport HR</p>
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
                        <CardTitle className="text-xl font-semibold leading-7 tracking-[-0.02em] text-lp-ink">Set new password</CardTitle>
                        <CardDescription className="text-sm text-lp-ink-muted">
                            Enter a strong password below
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
                                <div className="space-y-2">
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

                                <div className="space-y-2">
                                    <Label htmlFor="password" className="text-[13px] font-medium text-lp-ink">New password</Label>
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
                                            placeholder="Enter new password"
                                        />
                                    </div>
                                    {errors.password && <p className="text-xs text-lp-danger">{errors.password}</p>}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="confirmPassword" className="text-[13px] font-medium text-lp-ink">Confirm password</Label>
                                    <Input
                                        id="confirmPassword"
                                        name="confirmPassword"
                                        type="password"
                                        value={values.confirmPassword}
                                        onChange={handleChange}
                                        onBlur={handleBlur}
                                        className="h-10 w-full"
                                        placeholder="Confirm password"
                                    />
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
                                    className="h-10 w-full rounded-lg text-[15px] font-semibold shadow-sm"
                                    disabled={isSubmitting || !email}
                                >
                                    {isSubmitting ? 'Saving...' : 'Set new password'}
                                </Button>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
            </main>
        </div>
    );
};

export default SetNewPassword;