import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useFormValidation } from "../hooks/useFormValidation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { AlertCircle, ArrowRight, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { authAPI } from "../api/authapi/authAPI";
import AuthShell from "@/components/marketing/AuthShell";
import { usePageMeta } from "@/components/marketing";

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  usePageMeta({
    title: "Sign in",
    description: "Sign in to Leanport HR to manage leave, salary, documents and your team.",
  });

  // Validation schema
  const validationSchema = {
    email: [
      { type: "required", message: "Email is required." },
      { type: "email", message: "Enter a valid email address." },
    ],
    password: [
      { type: "required", message: "Password is required." },
      {
        type: "minLength",
        value: 6,
        message: "Password must be at least 6 characters.",
      },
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
    {
      email: "",
      password: "",
    },
    validationSchema
  );

  // Redirect if already authenticated (after all hooks have run)
  if (user?.role) {
    return (
      <Navigate
        to={
          user.role === "admin" || user.role === "light_admin"
            ? "/admin/dashboard"
            : "/employee/dashboard"
        }
        replace
      />
    );
  }

  const onSubmit = async (formValues) => {
    setApiError("");
    try {
      const res = await authAPI.login(formValues);
      if (res.status) {
        const { user, token } = res.data;
        setTimeout(() => {
          login(user, token);
          navigate(
            user?.role === "admin" ? "/admin/dashboard" : "/employee/dashboard"
          );
          window.location.reload();
        }, 800);
      } else {
        setApiError(res.message || "Invalid credentials. Please try again.");
      }
    } catch (error) {
      setApiError(
        error?.response?.data?.message || "An error occurred. Please try again."
      );
    }
  };

  const fieldClass = (hasError) =>
    `h-11 pl-10 text-[15px] ${hasError ? "border-lp-danger focus-visible:ring-lp-danger" : ""}`;

  return (
    <AuthShell
      title="Welcome back to your HR workspace."
      subtitle="Apply for leave, approve requests, download salary slips and keep your team in sync — all in one place."
      points={[
        "Automated leave approvals and balances",
        "Salary history and downloadable slips",
        "Real-time notifications for every role",
      ]}
      topAction={
        <>
          <span className="hidden sm:inline">New to Leanport HR? </span>
          <Link to="/company/get-started" className="lp-link">
            Create an account
          </Link>
        </>
      }
    >
      <div>
        <h1 className="m-0 text-[26px] font-semibold leading-8 tracking-[-0.02em] text-lp-ink">Sign in</h1>
        <p className="mt-2 text-[15px] text-lp-ink-muted">Enter your work email and password to continue.</p>
      </div>

      {apiError && (
        <div
          role="alert"
          className="mt-6 flex items-start gap-2.5 rounded-lg border border-lp-danger/30 bg-lp-danger-soft px-3.5 py-3 text-[14px] text-lp-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 flex-none" aria-hidden="true" />
          <span>{apiError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 flex flex-col gap-5" noValidate>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email" className="text-[14px] font-medium text-lp-ink">
            Work email
          </Label>
          <div className="mk-field">
            <Mail className="mk-field__icon" aria-hidden="true" />
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              autoFocus
              value={values.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="you@company.com"
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={fieldClass(errors.email)}
            />
          </div>
          {errors.email && (
            <p id="email-error" className="text-[13px] leading-5 text-lp-danger">
              {errors.email}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password" className="text-[14px] font-medium text-lp-ink">
              Password
            </Label>
            <button
              type="button"
              onClick={() => navigate("/forgot-password")}
              className="lp-link mk-focus rounded text-[13px] hover:underline"
            >
              Forgot password?
            </button>
          </div>
          <div className="mk-field">
            <Lock className="mk-field__icon" aria-hidden="true" />
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              value={values.password}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Enter your password"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-error" : undefined}
              className={`${fieldClass(errors.password)} pr-11`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="mk-field__action"
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p id="password-error" className="text-[13px] leading-5 text-lp-danger">
              {errors.password}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Checkbox id="remember" checked={rememberMe} onCheckedChange={setRememberMe} />
          <Label htmlFor="remember" className="cursor-pointer select-none text-[14px] font-normal text-lp-ink-muted">
            Remember me on this device
          </Label>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          aria-busy={isSubmitting}
          className="group h-11 w-full rounded-lg text-[15px] font-semibold shadow-sm"
        >
          {isSubmitting ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
              Signing in…
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </>
          )}
        </Button>
      </form>

      <p className="mt-6 text-center text-[13px] leading-5 text-lp-ink-subtle">
        By signing in you agree to our{" "}
        <Link to="/company/terms-conditions" className="lp-link">Terms</Link> and{" "}
        <Link to="/company/privacy-policy" className="lp-link">Privacy Policy</Link>.
      </p>

      <div className="mt-8 rounded-lg border border-lp-border bg-lp-canvas p-4 text-center text-[14px] text-lp-ink-muted">
        Setting up HR for your company?{" "}
        <Link to="/company/get-started" className="lp-link">
          Create a company account
        </Link>
      </div>
    </AuthShell>
  );
};

export default Login;
