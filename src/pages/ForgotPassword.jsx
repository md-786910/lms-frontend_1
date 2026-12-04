import { useState } from "react";
import { useFormValidation } from "../hooks/useFormValidation";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../api/authapi/authAPI";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Mail, 
  ArrowLeft, 
  ShieldCheck, 
  Zap, 
  CheckCircle2, 
  Clock, 
  Building2,
  ArrowRight,
  Send
} from "lucide-react";
import { IconTile } from "@/components/kit";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const [apiMessage, setApiMessage] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);

  const validationSchema = {
    email: [
      { type: "required", message: "Email is required." },
      { type: "email", message: "Enter a valid email address." },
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
    },
    validationSchema
  );

  const onSubmit = async (formValues) => {
    setApiMessage("");
    setIsSuccess(false);
    try {
      const res = await authAPI.forgotPassword(formValues);
      if (res.status) {
        setIsSuccess(true);
        setApiMessage(res.message || "Reset link sent. Please check your email.");
      } else {
        setApiMessage(res.message || "Failed to send reset link.");
      }
    } catch (error) {
      setApiMessage(
        error?.response?.data?.message || "An error occurred. Please try again."
      );
    }
  };

  return (
    <div className="lp-auth">
      {/* Left Side: Visual/Branding Section (Consistent with Login) — LeanPort .lp-auth__art */}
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
            Premium HR Suite
          </span>
          <h1 className="lp-auth__headline text-lp-ink">
            Locked out? <span className="text-[color:var(--t-strong)]">No problem 🔑</span>
          </h1>
          <p className="lp-auth__sub text-[15px] leading-6 text-lp-ink-muted">
            Don't worry, it happens to the best of us. We'll help you get back into your account safely and quickly.
          </p>

          <ul className="relative mt-6 flex flex-col gap-3">
            {[
              { icon: Send, text: "Instant reset instructions via email", color: "text-lp-primary", tone: "blue" },
              { icon: ShieldCheck, text: "Time-sensitive secure reset links", color: "text-lp-primary", tone: "violet" },
              { icon: CheckCircle2, text: "Simple 3-step recovery process", color: "text-lp-primary", tone: "green" }
            ].map((feature, i) => (
              <li key={i} className="flex items-center gap-3 rounded-xl border border-lp-border bg-lp-surface px-3 py-2.5 text-sm font-medium text-lp-ink shadow-xs">
                <IconTile tone={feature.tone} icon={feature.icon} size="sm" />
                {feature.text}
              </li>
            ))}
          </ul>

          {/* Footer info for desktop visual side */}
          <p className="relative mt-4 border-t border-[color:var(--t-border)] pt-4 text-[13px] text-lp-ink-subtle">
            Leanport HR • Advanced Workforce Solutions
          </p>
        </div>
      </aside>

      {/* Right Side: Forgot Password Form Section — .lp-auth__main */}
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
              onClick={() => navigate("/login")}
              className="group -ml-3 mb-3 text-lp-ink-muted hover:text-lp-ink"
            >
              <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
              Back to login
            </Button>
            <h2 className="m-0 text-xl font-semibold leading-7 tracking-[-0.02em] text-lp-ink">Forgot password? 🤔</h2>
            <p className="mt-1 text-sm text-lp-ink-muted">Enter your email and we'll send you a link to reset your password.</p>
          </div>

          {apiMessage && (
            <Alert className={`${isSuccess ? 'border-lp-success bg-lp-success-soft' : 'border-lp-danger bg-lp-danger-soft'} rounded-md py-3`}>
              <AlertDescription className={`flex items-center text-[13px] font-medium ${isSuccess ? 'text-lp-success' : 'text-lp-danger'}`}>
                {isSuccess ? (
                  <CheckCircle2 className="mr-2 h-4 w-4 text-lp-success" />
                ) : (
                  <span className="mr-2 font-semibold">!</span>
                )}
                {apiMessage}
              </AlertDescription>
            </Alert>
          )}

          {!isSuccess ? (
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

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting}
                className="group relative h-10 w-full overflow-hidden rounded-lg text-[15px] font-semibold shadow-sm"
              >
                <span className={`flex items-center justify-center gap-2 transition-opacity ${isSubmitting ? 'opacity-0' : 'opacity-100'}`}>
                  Send reset link
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
                {isSubmitting && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="h-5 w-5 rounded-full border-2 border-lp-primary-soft border-t-lp-surface animate-spin" />
                  </div>
                )}
              </Button>
            </form>
          ) : (
            <div className="flex flex-col gap-4">
              <Button
                onClick={() => navigate("/login")}
                size="lg"
                className="h-10 w-full rounded-lg border border-lp-border bg-lp-surface text-[15px] font-semibold text-lp-ink shadow-xs hover:border-lp-border-strong hover:bg-lp-hover"
              >
                Return to login
              </Button>
              <p className="text-center text-sm text-lp-ink-muted">
                Didn't receive the email? Check your spam folder or
                <button
                  onClick={() => {
                    setIsSuccess(false);
                    setApiMessage("");
                  }}
                  className="lp-link ml-1 hover:underline"
                >
                  try again
                </button>
              </p>
            </div>
          )}

          <p className="text-center text-sm text-lp-ink-muted">
            Remembered your password?
            <button
              onClick={() => navigate("/login")}
              className="lp-link ml-2 hover:underline"
            >
              Sign in
            </button>
          </p>
        </div>

        {/* Footer info for desktop — .lp-auth__foot */}
        <div className="lp-auth__foot hidden min-[901px]:block">
          © {new Date().getFullYear()} Leanport HR • Recovery Portal
        </div>
      </main>
    </div>
  );
};

export default ForgotPassword;
