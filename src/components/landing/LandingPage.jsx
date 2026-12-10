import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarCheck,
  Check,
  CircleDollarSign,
  FolderLock,
  Lock,
  Minus,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import {
  ClosingCta,
  FaqList,
  PricingPaths,
  ProductShowcase,
  ScreenshotFrame,
  SectionHeading,
  usePageMeta,
} from "../marketing";

/* ---------------------------------- data ---------------------------------- */

const featureGrid = [
  {
    icon: CalendarCheck,
    title: "Leave workflows & balances",
    description:
      "Employees apply in seconds with automatic overlap checks. Admins approve or reject with a reason and balances update instantly.",
    href: "/company/features#leave",
  },
  {
    icon: CircleDollarSign,
    title: "Salary records & PDF slips",
    description:
      "Maintain salary profiles, import monthly payroll, track paid vs. pending status, and let staff download their own PDF salary slips.",
    href: "/company/features#payroll",
  },
  {
    icon: Users,
    title: "Employee directory & profiles",
    description:
      "Invite staff via email, auto-generate employee IDs with custom prefixes, manage 6 profile sections, and suspend or reactivate access.",
    href: "/company/features#directory",
  },
  {
    icon: FolderLock,
    title: "Categorized document vault",
    description:
      "Upload and organize employee IDs, certificates, and contracts up to 10 MB per file under your company's document categories.",
    href: "/company/features#documents",
  },
  {
    icon: BarChart3,
    title: "Dashboards & CSV reports",
    description:
      "Monitor pending leave, who is off today, monthly totals, and yearly summaries — plus email or download CSV leave reports.",
    href: "/company/features#analytics",
  },
  {
    icon: Bell,
    title: "Real-time & email alerts",
    description:
      "Instant Socket.IO in-app notifications paired with stored history and automated emails for invites, leave decisions, and resets.",
    href: "/company/features#notifications",
  },
  {
    icon: ShieldCheck,
    title: "Role-based access control",
    description:
      "Separate portals for full Admins, Light Admins, and Employees so every team member sees only what their role permits.",
    href: "/company/security",
  },
  {
    icon: Settings2,
    title: "Instant company defaults",
    description:
      "Configure currencies (INR, USD, EUR), departments, designations, leave types, and ID prefixes — pre-loaded when you sign up.",
    href: "/company/features#settings",
  },
];

const portalViews = [
  {
    id: "admin",
    label: "Admin & Light Admin",
    badge: "HR Operations Portal",
    title: "Full visibility across people, leave, and payroll.",
    mockup: "employees",
    points: [
      "Review pending leave requests and approve or reject with a reason",
      "Create leave entries on behalf of employees when needed",
      "Manage salary profiles, mark months paid, and generate PDF slips",
      "Invite employees by email and suspend or reactivate accounts anytime",
      "Export monthly leave CSV reports and filter yearly leave summaries",
    ],
  },
  {
    id: "employee",
    label: "Employee Self-Service",
    badge: "Personal Workspace",
    title: "Everything employees need, without asking HR.",
    mockup: "leave",
    points: [
      "Verify email and set a personal password from the invite link",
      "Check remaining, used, and pending balances per leave type",
      "Apply for leave or cancel pending requests with real-time updates",
      "View monthly salary history and download PDF slips for paid months",
      "Access personal profile details, uploaded documents, and activity logs",
    ],
  },
];

const onboardingSteps = [
  {
    title: "Create your company",
    text: "Complete a 3-step signup. Leanport HR automatically initializes departments, designations, leave types, currencies, and document categories.",
  },
  {
    title: "Invite your team",
    text: "Add employees with auto-generated IDs. Each person receives an email invite to verify their address and set their own password.",
  },
  {
    title: "Run HR day to day",
    text: "Approve leave, track monthly salary records, share PDF slips, and export reports while employees serve themselves.",
  },
];

const included = [
  "Leave requests, approvals, and auto-balances",
  "Salary records and PDF salary slips",
  "Employee profiles and document vault",
  "Real-time Socket.IO & email notifications",
  "Dashboards, yearly filters, and CSV reports",
  "Admin, Light Admin, and Employee roles",
];

const notYet = [
  "Saved attendance entries (Time logs UI is preview-only)",
  "Automated payroll tax filing",
  "Recruiting and performance reviews",
];

const securityFacts = [
  {
    icon: Lock,
    title: "Company-scoped isolation",
    text: "Every user, employee, leave, salary, and document record is strictly scoped to your company workspace.",
  },
  {
    icon: UserCheck,
    title: "Role-based permissions",
    text: "Admins, Light Admins, and Employees each have dedicated routes and backend authorization guards.",
  },
  {
    icon: ShieldCheck,
    title: "Hashed passwords & JWT sessions",
    text: "Passwords are hashed with bcrypt and authenticated sessions are tracked securely in the database.",
  },
  {
    icon: Users,
    title: "Instant access suspension",
    text: "Suspend an employee in one click to immediately block sign-in while preserving historical records.",
  },
];

const faqs = [
  [
    "How long does it take to get started?",
    "Company signup takes three short steps. Departments, designations, leave types, currencies, and document categories are created for you automatically, so you can invite employees right away.",
  ],
  [
    "How do employees get access?",
    "An admin adds the employee and Leanport HR emails them an invite. They verify their email, create a password, and sign in to their own self-service portal.",
  ],
  [
    "Can we customize leave types, departments, and currencies?",
    "Yes. Admins can manage leave types, departments, designations, document categories, currencies, and employee ID prefixes from Settings.",
  ],
  [
    "Is our company's data kept separate?",
    "Yes. Every record — users, employees, leave, salary, documents, and notifications — is scoped to your company, and each role only sees what it is allowed to.",
  ],
  [
    "What does it cost?",
    "Pricing depends on your team size and rollout needs. Contact us and we will share current pricing.",
  ],
];

/* -------------------------------- sections -------------------------------- */

const Hero = () => (
  <section id="hero" className="mk-section mk-section--flush mk-hero-bg pt-12 pb-16 lg:pt-16 lg:pb-24" aria-labelledby="hero-title">
    <div className="mk-container">
      <div className="mx-auto max-w-3xl text-center">
        <span className="mk-pill-badge">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          Modern HR &amp; Leave Management Platform
        </span>
        <h1 id="hero-title" className="mk-display mt-5">
          Leave, payroll records, and people files —{" "}
          <span className="mk-gradient-text">all in one clear workspace</span>.
        </h1>
        <p className="mk-lead mx-auto mt-5 max-w-2xl">
          Leanport HR replaces scattered spreadsheets and approval email threads with an intuitive admin portal and a
          self-service hub your entire team can use from day one.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link to="/company/get-started" className="mk-btn mk-btn--primary mk-btn--lg w-full sm:w-auto">
            Create your workspace
            <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/company/features" className="mk-btn mk-btn--secondary mk-btn--lg w-full sm:w-auto">
            Explore all features
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[13px] font-medium text-[color:var(--mk-subtle)]">
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-[color:var(--mk-success)]" aria-hidden="true" />
            3-step company setup
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-[color:var(--mk-success)]" aria-hidden="true" />
            Defaults ready on day one
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-[color:var(--mk-success)]" aria-hidden="true" />
            Admin &amp; employee portals
          </span>
        </div>
      </div>

      {/* Interactive Product Explorer */}
      <div className="mt-12 lg:mt-14">
        <ProductShowcase />
      </div>
    </div>
  </section>
);

const FeaturesBento = () => (
  <section className="mk-section mk-section--surface" aria-labelledby="bento-title">
    <div className="mk-container">
      <SectionHeading
        id="bento-title"
        eyebrow="Product capabilities"
        title="Everything your HR team needs, organized simply."
        description="Explore every core workflow built into Leanport HR. Click any module to see how it works in detail."
        align="center"
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {featureGrid.map((feat) => {
          const Icon = feat.icon;
          return (
            <Link key={feat.title} to={feat.href} className="mk-card mk-card--link group">
              <span className="mk-iconbox">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mk-h4 mt-1 group-hover:text-[color:var(--mk-primary)] transition-colors">{feat.title}</h3>
              <p className="mk-small flex-1">{feat.description}</p>
              <span className="mt-2 inline-flex items-center gap-1 text-[13px] font-semibold text-[color:var(--mk-primary)]">
                Learn more
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  </section>
);

const PortalSwitcher = () => (
  <section className="mk-section mk-section--tinted" aria-labelledby="switcher-title">
    <div className="mk-container">
      <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
        <SectionHeading
          id="switcher-title"
          eyebrow="Two tailored experiences"
          title="Built for HR admins. Effortless for employees."
          description="Switch between portals to see how Leanport HR keeps administration fast and self-service crystal clear."
        />
      </div>

      <TabsPrimitive.Root defaultValue="admin" className="mt-10">
        <TabsPrimitive.List className="mk-tabs mk-tabs--block" aria-label="Choose a portal view">
          {portalViews.map((v) => (
            <TabsPrimitive.Trigger key={v.id} value={v.id} className="mk-tab">
              {v.label}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>

        {portalViews.map((v) => (
          <TabsPrimitive.Content key={v.id} value={v.id} className="mt-8 focus-visible:outline-none">
            <div className="grid items-center gap-8 rounded-2xl border border-[color:var(--mk-line)] bg-white p-6 shadow-[var(--mk-shadow-sm)] sm:p-8 lg:grid-cols-[5fr_7fr] lg:gap-12">
              <div>
                <span className="mk-badge">{v.badge}</span>
                <h3 className="mk-h3 mt-3">{v.title}</h3>
                <ul className="mk-checklist mt-6">
                  {v.points.map((p) => (
                    <li key={p}>
                      <Check aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
                <Link to="/company/features" className="mk-link mt-6 inline-flex items-center gap-1 text-[14px]">
                  See full feature breakdown
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
              <ScreenshotFrame view={v.mockup} />
            </div>
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>
    </div>
  </section>
);

const HowItWorks = () => (
  <section className="mk-section mk-section--surface" aria-labelledby="how-title">
    <div className="mk-container">
      <SectionHeading
        id="how-title"
        eyebrow="How it works"
        title="From signup to daily HR in three steps."
        description="No long implementation cycles. Your workspace is pre-populated with sensible defaults as soon as you sign up."
        align="center"
      />
      <ol className="mk-steplist mt-12">
        {onboardingSteps.map((s, i) => (
          <li key={s.title}>
            <span className="mk-stepnum" aria-hidden="true">
              {i + 1}
            </span>
            <h3 className="mk-h4 mt-4">
              <span className="sr-only">Step {i + 1}: </span>
              {s.title}
            </h3>
            <p className="mk-small mt-2">{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

const SecurityAndScope = () => (
  <section className="mk-section mk-section--tinted" aria-label="Security and product scope">
    <div className="mk-container grid gap-12 lg:grid-cols-2 lg:gap-14">
      <div>
        <SectionHeading
          eyebrow="Security & isolation"
          title="Your company data stays yours."
          description="Built with strict multi-company boundaries and role-based access control."
          compact
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {securityFacts.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="mk-card">
                <span className="mk-iconbox !h-9 !w-9">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <h3 className="mk-h4 !text-[15px]">{item.title}</h3>
                <p className="mk-small !text-[13.5px]">{item.text}</p>
              </div>
            );
          })}
        </div>
        <Link to="/company/security" className="mk-link mt-6 inline-flex items-center gap-1 text-[14px]">
          Read full security architecture
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div>
        <SectionHeading
          eyebrow="Honest scope"
          title="Built for core HR. Clear about what's next."
          description="Everything you need for leave, pay records, and employee files — without bloated extras."
          compact
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="mk-card border-emerald-200/80">
            <h3 className="mk-h4">Included today</h3>
            <ul className="mk-checklist mt-2">
              {included.map((item) => (
                <li key={item} className="!text-[13.5px] !leading-[21px]">
                  <Check aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="mk-callout">
            <h3 className="mk-h4">Not included yet</h3>
            <ul className="mt-3 flex flex-col gap-2.5">
              {notYet.map((item) => (
                <li key={item} className="flex gap-2.5 text-[13.5px] leading-[21px] text-[color:var(--mk-muted)]">
                  <Minus className="mt-[3px] h-4 w-4 flex-none text-[color:var(--mk-subtle)]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const Pricing = () => (
  <section className="mk-section mk-section--surface" aria-labelledby="pricing-title">
    <div className="mk-container">
      <SectionHeading
        id="pricing-title"
        eyebrow="Pricing"
        title="Start on your own, or with a guided rollout."
        description="Every workspace includes all core modules. Choose self-serve or talk to our team."
      />
      <div className="mt-10">
        <PricingPaths />
      </div>
      <Link to="/company/pricing" className="mk-link mt-8 inline-flex items-center gap-1 text-[14px]">
        View pricing details
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  </section>
);

const Faq = () => (
  <section className="mk-section mk-section--tinted" aria-labelledby="faq-title">
    <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
      <div>
        <SectionHeading id="faq-title" eyebrow="FAQ" title="Common questions" />
        <p className="mk-small mt-3">Quick answers on onboarding, employee invites, settings, and data isolation.</p>
        <Link to="/company/faq" className="mk-link mt-6 inline-flex items-center gap-1 text-[14px]">
          Browse all questions
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <div className="rounded-2xl border border-[color:var(--mk-line)] bg-white px-6 py-2 shadow-[var(--mk-shadow-xs)]">
        <FaqList items={faqs} idPrefix="home-faq" />
      </div>
    </div>
  </section>
);

const StickyCta = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("hero");
    const closing = document.getElementById("closing-cta");
    if (!hero || !closing || typeof IntersectionObserver === "undefined") return undefined;
    const state = { hero: true, closing: false };
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === hero) state.hero = entry.isIntersecting;
        if (entry.target === closing) state.closing = entry.isIntersecting;
      });
      setVisible(!state.hero && !state.closing);
    });
    observer.observe(hero);
    observer.observe(closing);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={`mk-sticky-cta ${visible ? "is-visible" : ""}`} aria-hidden={!visible}>
      <Link
        to="/company/get-started"
        className="mk-btn mk-btn--primary mk-btn--block"
        tabIndex={visible ? 0 : -1}
      >
        Create your workspace
      </Link>
    </div>
  );
};

/* ---------------------------------- page ---------------------------------- */

const LandingPage = () => {
  usePageMeta({
    title: "Leave, payroll & HR software for growing teams",
    description:
      "Leanport HR brings leave approvals, salary records, employee documents and self-service into one modern workspace. Set up your company in three steps.",
  });

  return (
    <>
      <Hero />
      <FeaturesBento />
      <PortalSwitcher />
      <HowItWorks />
      <SecurityAndScope />
      <Pricing />
      <Faq />
      <ClosingCta id="closing-cta" />
      <StickyCta />
    </>
  );
};

export default LandingPage;
