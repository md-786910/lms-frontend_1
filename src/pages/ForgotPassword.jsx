import { useState } from "react";
import { useFormValidation } from "../hooks/useFormValidation";
import { useNavigate } from "react-router-dom";
import { authAPI } from "../api/authapi/authAPI";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, ArrowLeft, CheckCircle2, ArrowRight } from "lucide-react";
import AuthShell from "@/components/marketing/AuthShell";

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
    <AuthShell
      title="Locked out? It happens."
      subtitle="Enter the email you sign in with and we'll send you a link to choose a new password."
      points={["Reset link sent by email", "Choose a new password", "Sign back in"]}
    >
        <div className="flex flex-col gap-6">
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
            <h1 className="mk-auth__heading">Forgot password?</h1>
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

    </AuthShell>
  );
};

export default ForgotPassword;
