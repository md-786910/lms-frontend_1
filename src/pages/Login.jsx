import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useFormValidation } from "../hooks/useFormValidation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Building2, 
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  ShieldCheck, 
  Zap, 
  CheckCircle2,
  Clock,
  ArrowRight
} from "lucide-react";
import { useState } from "react";
import { IconTile } from "@/components/kit";
import { authAPI } from "../api/authapi/authAPI";

const Login = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  // Redirect if already authenticated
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

  return (
    <div className="lp-auth">
      {/* Left Side: Visual/Branding Section — LeanPort .lp-auth__art */}
      <aside
        className="lp-auth__art lp-tone--blue border-r border-[color:var(--t-border)] text-lp-ink"
        style={{ background: "linear-gradient(150deg, var(--t-soft) 0%, var(--lp-surface) 72%)" }}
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
          <span className="lp-tone--violet mb-4 inline-flex items-center gap-2 rounded-full border border-[color:var(--t-border)] bg-lp-surface px-3 py-1 text-xs font-semibold text-[color:var(--t-ink)]">
            <ShieldCheck className="h-3.5 w-3.5 text-[color:var(--t-strong)]" />
            Enterprise Grade Security
          </span>
          <h1 className="lp-auth__headline text-lp-ink">
            Welcome back.{" "}
            <span className="text-[color:var(--t-strong)]">Sign in to continue.</span>
          </h1>
          <p className="lp-auth__sub text-[15px] leading-6 text-lp-ink-muted">
            Sign in to apply for leave, check your attendance and see what your team is up to — all in one place.
          </p>

          <ul className="relative mt-6 flex flex-col gap-3">
            {[
              { icon: Zap, text: "Automated leave approval workflows", color: "text-lp-primary", tone: "green" },
              { icon: Clock, text: "Real-time attendance & shift tracking", color: "text-lp-primary", tone: "sky" },
              { icon: CheckCircle2, text: "Industry-standard data encryption", color: "text-lp-primary", tone: "violet" }
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl border border-lp-border bg-lp-surface px-3 py-2.5 text-sm font-medium text-lp-ink shadow-xs">
                <IconTile tone={feature.tone} icon={feature.icon} size="sm" />
                {feature.text}
              </li>
            ))}
          </ul>
        </div>
      </aside>

      {/* Right Side: Login Form Section — .lp-auth__main */}
      <main className="lp-auth__main relative bg-lp-surface">
        {/* Mobile Header */}
        <div className="mb-4 flex w-full max-w-[400px] items-center gap-3 min-[901px]:hidden">
          <span className="lp-sidebar__logo">
            <Building2 className="h-4 w-4" />
          </span>
          <span className="text-[15px] font-semibold text-lp-ink">
            Leanport <span className="text-lp-ink-subtle">HR</span>
          </span>
        </div>

        <div className="lp-auth__card">
          <div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/company")}
              className="group -ml-3 mb-3 text-lp-ink-muted hover:text-lp-ink"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Back to site
            </Button>
            <h2 className="m-0 text-xl font-semibold leading-7 tracking-[-0.02em] text-lp-ink">Sign in to your account</h2>
            <p className="mt-1.5 text-sm text-lp-ink-muted">Please enter your details to sign in</p>
          </div>

          {apiError && (
            <Alert variant="destructive" className="rounded-md border-lp-danger bg-lp-danger-soft py-3">
              <AlertDescription className="flex items-center text-[13px] font-medium text-lp-danger">
                <span className="mr-2 font-semibold">!</span>
                {apiError}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email" className="text-[13px] font-medium text-lp-ink">Email address</Label>
              <div className="relative group">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-lp-ink-subtle">
                  <Mail className="h-4 w-4" />
                </div>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="you@company.com"
                  className={`h-10 pl-9 ${errors.email ? 'border-lp-danger focus:border-lp-danger focus:shadow-[0_0_0_3px_var(--lp-danger-soft)]' : ''}`}
                />
              </div>
              {errors.email && <p className="text-xs leading-[18px] text-lp-danger">{errors.email}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-[13px] font-medium text-lp-ink">Password</Label>
                <button
                  type="button"
                  onClick={() => navigate("/forgot-password")}
                  className="lp-link text-[13px] hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative group">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-lp-ink-subtle">
                  <Lock className="h-4 w-4" />
                </div>
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={values.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="••••••••"
                  className={`h-10 pl-9 pr-10 ${errors.password ? 'border-lp-danger focus:border-lp-danger focus:shadow-[0_0_0_3px_var(--lp-danger-soft)]' : ''}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-lp-ink-subtle transition-colors hover:text-lp-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs leading-[18px] text-lp-danger">{errors.password}</p>}
            </div>

            <div className="flex items-start gap-2">
              <Checkbox
                id="remember"
                checked={rememberMe}
                onCheckedChange={setRememberMe}
                className="mt-px"
              />
              <Label htmlFor="remember" className="cursor-pointer select-none text-[13px] font-normal leading-5 text-lp-ink-muted">
                I agree to the <a href="#" className="lp-link">Terms of Service</a> and <a href="#" className="lp-link">Privacy Policy</a>.
              </Label>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="group relative h-10 w-full overflow-hidden rounded-lg text-[15px] font-semibold shadow-sm"
            >
              <span className={`flex items-center justify-center gap-2 transition-opacity ${isSubmitting ? 'opacity-0' : 'opacity-100'}`}>
                Sign in to your account
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
              {isSubmitting && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="h-5 w-5 rounded-full border-2 border-lp-primary-soft border-t-lp-surface animate-spin" />
                </div>
              )}
            </Button>
          </form>

          {/* <div className="text-center pt-4">
            <p className="text-slate-500 text-sm font-medium">
              Don't have an account?
              <button
                onClick={() => navigate("/company/get-started")}
                className="ml-2 font-semibold text-lp-sidebar hover:underline"
              >
                Create an account
              </button>
            </p>
          </div> */}
        </div>

        {/* Footer info for desktop — .lp-auth__foot */}
        <div className="lp-auth__foot hidden min-[901px]:block">
          © {new Date().getFullYear()} Leanport HR • Built for excellence
        </div>
      </main>
    </div>
  );
};

export default Login;
