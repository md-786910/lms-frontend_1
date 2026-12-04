import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Building,
  Check,
  Eye,
  EyeOff,
  Globe,
  Users,
} from "lucide-react";
import { useFormValidation } from "@/hooks/useFormValidation";
import { industries } from "../../data/industries";
import { companySizes } from "../../data/companySize";
import axiosInstance from "../../api/axiosInstance";
import { companyPayload } from "../../utility/companyPayload";
import { useAuth } from "../../contexts/AuthContext";
import AuthShell from "@/components/marketing/AuthShell";
import { usePageMeta } from "@/components/marketing";

/* Visual-only password strength hint; validation rules are unchanged. */
const passwordStrength = (pw = "") => {
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  return score;
};
const strengthMeta = [
  { label: "Too short", color: "var(--lp-border)" },
  { label: "Weak", color: "var(--lp-danger)" },
  { label: "Fair", color: "var(--lp-warning)" },
  { label: "Good", color: "var(--lp-primary)" },
  { label: "Strong", color: "var(--lp-success)" },
];

const FieldError = ({ id, children }) =>
  children ? (
    <p id={id} className="mt-1.5 text-[13px] leading-5 text-lp-danger">
      {children}
    </p>
  ) : null;

const FieldLabel = ({ htmlFor, children, optional }) => (
  <Label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-1 text-[14px] font-medium text-lp-ink">
    {children}
    {optional ? (
      <span className="font-normal text-lp-ink-subtle">(optional)</span>
    ) : (
      <span className="text-lp-danger" aria-hidden="true">*</span>
    )}
  </Label>
);

const GetStarted = () => {
  const { login, user: userData } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [init, setInit] = useState(false);
  const [user, setUser] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  usePageMeta({
    title: "Create your company account",
    description:
      "Set up Leanport HR for your company in three steps: company details, admin details and account setup.",
  });

  // Define the validation schema for each field
  const validationSchema = {
    companyName: [{ type: "required", message: "Company Name is required" }],
    industry: [{ type: "required", message: "Industry is required" }],
    companySize: [{ type: "required", message: "Company Size is required" }],
    country: [{ type: "required", message: "Country is required" }],
    firstName: [{ type: "required", message: "First Name is required" }],
    lastName: [{ type: "optional", message: "Last Name is required" }],
    email: [
      { type: "required", message: "Email is required" },
      { type: "email", message: "Please enter a valid email" },
    ],
    phone: [
      { type: "required", message: "Phone Number is required" },
      { type: "phone", message: "Please enter a valid phone number" },
    ],
    jobTitle: [{ type: "required", message: "Job Title is required" }],
    password: [{ type: "required", message: "Password is required" }],
    confirmPassword: [
      { type: "required", message: "Confirm Password is required" },
      { type: "match", message: "Passwords must match", value: "password" },
    ],
    agreeToTerms: [
      { type: "required", message: "You must agree to the Terms of Service" },
    ],
  };

  const stepFields = {
    1: ["companyName", "industry", "companySize", "country"],
    2: ["firstName", "lastName", "email", "phone", "jobTitle"],
    3: ["password", "confirmPassword", "agreeToTerms"],
  };

  // Initialize the form validation hook
  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    validateForm,
  } = useFormValidation(
    {
      companyName: "",
      industry: "",
      companySize: "",
      country: "india",
      website: "",
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      jobTitle: "",
      password: "",
      confirmPassword: "",
      agreeToTerms: false,
      subscribeNewsletter: false,
    },
    validationSchema
  );

  const steps = [
    { number: 1, title: "Company Information", short: "Company", icon: Building },
    { number: 2, title: "Admin Details", short: "Admin", icon: Users },
    { number: 3, title: "Account Setup", short: "Account", icon: Globe },
  ];

  // Handle Next Button Click
  const handleNext = async () => {
    const currentStepFields = stepFields[currentStep];

    // Validate only the fields for the current step
    const isValid = await validateForm(currentStepFields);
    if (isValid) {
      if (currentStep < 3) {
        setCurrentStep(currentStep + 1); // Proceed to the next step if the form is valid
      } else {
        handleSubmitForm(); // Submit the form if on the last step
      }
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  // Handle form submission after validation
  const handleSubmitForm = async () => {
    const isValid = await validateForm();
    if (!isValid) return;

    setInit(true);
    const payload = companyPayload(values);

    try {
      const response = await axiosInstance.post("/company/register", payload);
      if (response.status === 201) {
        const { token, user } = response.data?.data;
        setUser(user);
        setTimeout(() => {
          login(user, token);
          navigate(
            user?.role === "admin" ? "/admin/dashboard" : "/employee/dashboard"
          );
          window.location.reload();
        }, 800);
      }
    } catch (error) {
      console.error(
        "Form submission error:",
        error.response?.data || error.message
      );

      toast({
        title: "Submission Failed",
        description:
          error.response?.data?.message ||
          "Something went wrong. Please try again.",
        variant: "destructive",
      });

      setInit(false); // ✅ restore here only on error
    }
  };

  useEffect(() => {
    if (user) {
      const timeout = setTimeout(() => {
        setInit(false);
        navigate(
          user.role === "admin" ? "/admin/dashboard" : "/employee/dashboard"
        );
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [user, navigate, setInit]);

  const inputClass = (hasError) =>
    `h-11 text-[15px] ${hasError ? "border-lp-danger focus-visible:ring-lp-danger" : ""}`;
  const errProps = (name) => ({
    "aria-invalid": !!errors[name],
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });
  const strength = passwordStrength(values.password);

  return (
    <>
      {init && (
        <div
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-lp-surface/90 text-center backdrop-blur-sm"
          role="status"
          aria-live="polite"
        >
          <div className="h-10 w-10 animate-spin rounded-full border-[3px] border-lp-primary border-t-transparent" />
          <h2 className="mt-5 text-[17px] font-semibold text-lp-ink">Setting up your company…</h2>
          <p className="mt-1 text-[14px] text-lp-ink-muted">
            Creating departments, leave types and defaults. This only takes a moment.
          </p>
        </div>
      )}

      <AuthShell
        wide
        title="Set up HR for your whole company in minutes."
        subtitle="Create your company and first admin account. We'll configure sensible defaults so you can start inviting your team today."
        points={[
          "Departments, designations & leave types created for you",
          "Invite employees with automatic employee numbers",
          "Leave, salary, documents and notifications in one place",
        ]}
        panelFooter="Three steps · about two minutes"
        topAction={
          <>
            <span className="hidden sm:inline">Already have an account? </span>
            <Link to="/login" className="lp-link">
              Sign in
            </Link>
          </>
        }
      >
        <div>
          <p className="text-[13px] font-medium text-lp-primary-ink">
            Step {currentStep} of {steps.length}
          </p>
          <h1 className="mt-1 text-[26px] font-semibold leading-8 tracking-[-0.02em] text-lp-ink">
            {currentStep === 1 && "Tell us about your company"}
            {currentStep === 2 && "Who will manage HR?"}
            {currentStep === 3 && "Secure your admin account"}
          </h1>
          <p className="mt-2 text-[15px] text-lp-ink-muted">
            {currentStep === 1 && "We'll use this to set up your company workspace."}
            {currentStep === 2 && "This person becomes the first admin of your workspace."}
            {currentStep === 3 && "Choose a password you'll use to sign in."}
          </p>
        </div>

        {/* Progress */}
        <ol className="mk-steps mt-6" aria-label="Signup progress">
          {steps.map((step, index) => {
            const done = currentStep > step.number;
            const current = currentStep === step.number;
            return (
              <li
                key={step.number}
                className={`mk-steps__item ${index < steps.length - 1 ? "flex-1" : ""} ${done ? "is-done" : ""} ${current ? "is-current" : ""}`}
                aria-current={current ? "step" : undefined}
              >
                <span className="mk-steps__dot">
                  {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.number}
                </span>
                <span className="mk-steps__label">
                  <span className="sm:hidden">{step.short}</span>
                  <span className="hidden sm:inline">{step.title}</span>
                  {done && <span className="sr-only"> (completed)</span>}
                </span>
                {index < steps.length - 1 && (
                  <span className={`mk-steps__line ${done ? "is-done" : ""}`} aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>

        <form
          className="mt-8"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            if (currentStep < 3) {
              handleNext();
            } else if (!errors.agreeToTerms) {
              handleSubmitForm();
            }
          }}
        >
          {/* Step 1: Company Information */}
          {currentStep === 1 && (
            <div className="space-y-5">
              <div>
                <FieldLabel htmlFor="companyName">Company name</FieldLabel>
                <Input
                  id="companyName"
                  type="text"
                  value={values.companyName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  name="companyName"
                  autoComplete="organization"
                  autoFocus
                  placeholder="e.g. Acme Technologies"
                  className={inputClass(errors.companyName)}
                  {...errProps("companyName")}
                />
                <FieldError id="companyName-error">{errors.companyName}</FieldError>
              </div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="industry">Industry</FieldLabel>
                  <Select
                    value={values.industry}
                    onValueChange={(value) =>
                      handleChange({ target: { name: "industry", value } })
                    }
                  >
                    <SelectTrigger id="industry" className={inputClass(errors.industry)} {...errProps("industry")}>
                      <SelectValue placeholder="Select industry" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(industries).map(([id, industry]) => (
                        <SelectItem key={id} value={id}>
                          {industry}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError id="industry-error">{errors.industry}</FieldError>
                </div>
                <div>
                  <FieldLabel htmlFor="companySize">Company size</FieldLabel>
                  <Select
                    value={values.companySize}
                    onValueChange={(value) =>
                      handleChange({
                        target: { name: "companySize", value },
                      })
                    }
                  >
                    <SelectTrigger id="companySize" className={inputClass(errors.companySize)} {...errProps("companySize")}>
                      <SelectValue placeholder="Select company size" />
                    </SelectTrigger>
                    <SelectContent>
                      {companySizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldError id="companySize-error">{errors.companySize}</FieldError>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="country">Country</FieldLabel>
                  <Input
                    id="country"
                    type="text"
                    value={values.country}
                    name="country"
                    disabled
                    className={`${inputClass(errors.country)} capitalize`}
                  />
                  <FieldError id="country-error">{errors.country}</FieldError>
                </div>
                <div>
                  <FieldLabel htmlFor="website" optional>Website</FieldLabel>
                  <Input
                    id="website"
                    type="url"
                    value={values.website}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    name="website"
                    autoComplete="url"
                    placeholder="https://yourcompany.com"
                    className={inputClass(false)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Admin Details */}
          {currentStep === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="firstName">First name</FieldLabel>
                  <Input
                    id="firstName"
                    type="text"
                    value={values.firstName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    name="firstName"
                    autoComplete="given-name"
                    autoFocus
                    placeholder="Priya"
                    className={inputClass(errors.firstName)}
                    {...errProps("firstName")}
                  />
                  <FieldError id="firstName-error">{errors.firstName}</FieldError>
                </div>
                <div>
                  <FieldLabel htmlFor="lastName" optional>Last name</FieldLabel>
                  <Input
                    id="lastName"
                    type="text"
                    value={values.lastName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    name="lastName"
                    autoComplete="family-name"
                    placeholder="Sharma"
                    className={inputClass(errors.lastName)}
                    {...errProps("lastName")}
                  />
                  <FieldError id="lastName-error">{errors.lastName}</FieldError>
                </div>
              </div>
              <div>
                <FieldLabel htmlFor="email">Work email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  name="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  className={inputClass(errors.email)}
                  {...errProps("email")}
                />
                <FieldError id="email-error">{errors.email}</FieldError>
              </div>
              <div className="grid grid-cols-1 gap-x-4 gap-y-5 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="phone">Phone number</FieldLabel>
                  <div className="relative">
                    <span className="mk-prefix" aria-hidden="true">+91</span>
                    <Input
                      id="phone"
                      type="tel"
                      inputMode="numeric"
                      value={values.phone}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      name="phone"
                      autoComplete="tel-national"
                      placeholder="98765 43210"
                      className={`${inputClass(errors.phone)} pl-14`}
                      {...errProps("phone")}
                    />
                  </div>
                  <FieldError id="phone-error">{errors.phone}</FieldError>
                </div>
                <div>
                  <FieldLabel htmlFor="jobTitle">Job title</FieldLabel>
                  <Input
                    id="jobTitle"
                    type="text"
                    value={values.jobTitle}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    name="jobTitle"
                    autoComplete="organization-title"
                    placeholder="e.g. HR Manager"
                    className={inputClass(errors.jobTitle)}
                    {...errProps("jobTitle")}
                  />
                  <FieldError id="jobTitle-error">{errors.jobTitle}</FieldError>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Account Setup */}
          {currentStep === 3 && (
            <div className="space-y-5">
              <div>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <div className="mk-field">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={values.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    name="password"
                    autoComplete="new-password"
                    autoFocus
                    placeholder="Create a strong password"
                    className={`${inputClass(errors.password)} pr-11`}
                    aria-invalid={!!errors.password}
                    aria-describedby={`password-strength${errors.password ? " password-error" : ""}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="mk-field__action"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                <FieldError id="password-error">{errors.password}</FieldError>
                <div className="mt-2.5 flex items-center gap-3" id="password-strength">
                  <div className="mk-meter flex-1" aria-hidden="true">
                    {[1, 2, 3, 4].map((n) => (
                      <i key={n} style={strength >= n ? { background: strengthMeta[strength].color } : undefined} />
                    ))}
                  </div>
                  <span className="w-16 text-right text-[12px] text-lp-ink-subtle">
                    {values.password ? strengthMeta[strength].label : ""}
                  </span>
                </div>
                <p className="mt-1 text-[12px] text-lp-ink-subtle">
                  Use 8+ characters with a mix of letters, numbers and symbols.
                </p>
              </div>
              <div>
                <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
                <Input
                  id="confirmPassword"
                  type={showPassword ? "text" : "password"}
                  value={values.confirmPassword}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  className={inputClass(errors.confirmPassword)}
                  {...errProps("confirmPassword")}
                />
                <FieldError id="confirmPassword-error">{errors.confirmPassword}</FieldError>
              </div>
              <div className="space-y-3 rounded-lg border border-lp-border bg-lp-canvas p-4">
                <div>
                  <div className="flex items-start gap-2.5">
                    <Checkbox
                      id="agreeToTerms"
                      checked={values.agreeToTerms}
                      onCheckedChange={(checked) =>
                        handleChange({
                          target: { name: "agreeToTerms", value: checked },
                        })
                      }
                      className="mt-0.5"
                      aria-describedby={errors.agreeToTerms ? "agreeToTerms-error" : undefined}
                    />
                    <Label htmlFor="agreeToTerms" className="text-[14px] font-normal leading-5 text-lp-ink">
                      I agree to the{" "}
                      <Link to="/company/terms-conditions" target="_blank" className="lp-link">
                        Terms of Service
                      </Link>{" "}
                      and{" "}
                      <Link to="/company/privacy-policy" target="_blank" className="lp-link">
                        Privacy Policy
                      </Link>
                    </Label>
                  </div>
                  <FieldError id="agreeToTerms-error">{errors.agreeToTerms}</FieldError>
                </div>
                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="subscribeNewsletter"
                    checked={values.subscribeNewsletter}
                    onCheckedChange={(checked) =>
                      handleChange({
                        target: {
                          name: "subscribeNewsletter",
                          value: checked,
                        },
                      })
                    }
                    className="mt-0.5"
                  />
                  <Label htmlFor="subscribeNewsletter" className="text-[14px] font-normal leading-5 text-lp-ink-muted">
                    Send me product updates and HR tips
                  </Label>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-lp-border pt-6">
            {currentStep > 1 ? (
              <Button
                type="button"
                variant="outline"
                className="h-11 font-medium"
                onClick={handlePrevious}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back
              </Button>
            ) : (
              <Link to="/company" className="text-[14px] font-medium text-lp-ink-muted hover:text-lp-ink">
                Cancel
              </Link>
            )}
            {currentStep < 3 ? (
              <Button type="submit" className="group h-11 whitespace-nowrap px-5 font-semibold">
                Continue
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={errors.agreeToTerms || init}
                className="h-11 whitespace-nowrap px-5 font-semibold"
              >
                Create company account
              </Button>
            )}
          </div>
        </form>

        <p className="mt-6 text-center text-[14px] text-lp-ink-muted lg:hidden">
          Already have an account?{" "}
          <Link to="/login" className="lp-link">
            Sign in
          </Link>
        </p>
      </AuthShell>
    </>
  );
};

export default GetStarted;
