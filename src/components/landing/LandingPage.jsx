import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  Building2,
  CalendarCheck,
  Check,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  FileSpreadsheet,
  FolderCheck,
  KeyRound,
  LockKeyhole,
  Mail,
  Settings2,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import ProductMockup from "../marketing/ProductMockup";
import { Reveal, SectionHeading, usePageMeta } from "../marketing";

/* ---------------------------------- data ---------------------------------- */

const capabilities = [
  { icon: ShieldCheck, label: "Role-based access" },
  { icon: Bell, label: "Real-time notifications" },
  { icon: LockKeyhole, label: "Encrypted passwords & JWT sessions" },
  { icon: Building2, label: "Company-scoped data" },
  { icon: FileSpreadsheet, label: "PDF slips & CSV reports" },
];

const features = [
  {
    icon: CalendarCheck,
    title: "Leave management",
    description:
      "Employees request leave in seconds. Admins approve or reject with a reason, and balances update automatically.",
    points: ["Sick, casual & earned leave types", "Approval queue with reasons", "Automatic balance updates"],
    wide: true,
  },
  {
    icon: CircleDollarSign,
    title: "Salary & payroll",
    description:
      "Keep salary profiles, import monthly salaries, mark records paid and issue downloadable PDF salary slips.",
    points: ["Monthly salary history", "Paid / pending tracking", "PDF salary slips"],
    wide: true,
  },
  {
    icon: Users,
    title: "Employee records",
    description:
      "Profiles, addresses, personal details, salary info and leave balances — with suspend and reactivate.",
  },
  {
    icon: FolderCheck,
    title: "Documents",
    description:
      "Upload ID proofs and certificates into document categories and find them again in one click.",
  },
  {
    icon: Bell,
    title: "Notifications",
    description:
      "Live and stored alerts keep admins and employees in sync on requests, approvals and rejections.",
  },
  {
    icon: Clock,
    title: "Time logs",
    description:
      "Employees clock in and out and see monthly summaries of the hours they've worked.",
  },
  {
    icon: Settings2,
    title: "Company settings",
    description:
      "Departments, designations, leave types, document categories, currencies and employee ID prefixes.",
  },
];

const tour = [
  {
    id: "dashboard",
    icon: Sparkles,
    title: "See your whole company at a glance",
    text: "Headcount, who's on leave, pending approvals and payroll totals on one admin dashboard.",
  },
  {
    id: "leave",
    icon: CalendarCheck,
    title: "Approve leave without the email chains",
    text: "One queue for every request. Balances per leave type stay accurate after each decision.",
  },
  {
    id: "payroll",
    icon: CircleDollarSign,
    title: "Close payroll with a clear paid / pending view",
    text: "Track each month's salaries, mark them paid and let employees download their slips.",
  },
  {
    id: "employees",
    icon: Users,
    title: "Keep every employee record in one place",
    text: "A searchable directory with departments, designations, documents and history.",
  },
];

const steps = [
  {
    icon: Building2,
    title: "Create your company",
    text: "A 3-step signup sets up your company and first admin, with departments, designations, leave types, currencies and document categories ready to use.",
  },
  {
    icon: UserPlus,
    title: "Invite your team",
    text: "Add employees, generate employee numbers automatically and send invites so each person sets their own password.",
  },
  {
    icon: Zap,
    title: "Run HR every day",
    text: "Handle leave, salary, documents, reports and notifications from one portal, while employees serve themselves.",
  },
];

const roles = [
  {
    icon: ShieldCheck,
    title: "Admin",
    text: "Full control of the company workspace.",
    items: [
      "Dashboard metrics and activity feed",
      "Employee management and leave review",
      "Salary history and slip generation",
      "Company policies and structure",
    ],
  },
  {
    icon: KeyRound,
    title: "Light admin",
    text: "Day-to-day operations, without user management.",
    items: [
      "Same admin workspace and tools",
      "Scoped to your company's data",
      "Added and removed by full admins",
      "Same secure sign-in",
    ],
  },
  {
    icon: Users,
    title: "Employee",
    text: "Self-service that cuts HR tickets.",
    items: [
      "Leave balances and request history",
      "Profile, documents and salary details",
      "Download salary slips",
      "Real-time notifications",
    ],
  },
];

const comparison = [
  ["Leave requests", "Email threads and manual sheet updates", "Tracked requests, reasons and automatic balances"],
  ["Payroll records", "Separate formulas and exported files", "Salary history, paid status and PDF slips"],
  ["Employee files", "Scattered folders, unclear names", "Documents attached to each employee by category"],
  ["Access", "Shared logins with no ownership", "Separate admin, light admin and employee access"],
  ["Reporting", "Manual monthly summaries", "Dashboards, CSV downloads and email reports"],
];

const faqs = [
  {
    q: "How long does it take to get started?",
    a: "Company signup takes three short steps. Default departments, designations, leave types, currencies and document categories are created for you, so you can start inviting employees straight away.",
  },
  {
    q: "How do employees get access?",
    a: "An admin adds the employee and Leanport HR emails them an invite. They verify their email, create a password and sign in to their own self-service portal.",
  },
  {
    q: "Can I customise leave types and policies?",
    a: "Yes. Admins can manage leave types, departments, designations, document categories, currencies and employee ID prefixes from Settings.",
  },
  {
    q: "Is our company's data kept separate?",
    a: "Yes. Every record — users, employees, leave, salary, documents and notifications — is scoped to your company, and each role only sees what it's allowed to.",
  },
];

/* -------------------------------- sections -------------------------------- */

const Hero = () => (
  <section className="mk-hero-bg" aria-labelledby="hero-title">
    <div className="mk-container pb-16 pt-12 sm:pt-16 lg:pb-24 lg:pt-20">
      <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-10 xl:gap-16">
        <div className="max-w-[600px]">
          <Reveal>
            <Link to="/company/features" className="mk-pill mk-focus hover:border-lp-border-strong">
              <span className="mk-pill__tag">New</span>
              Real-time leave notifications
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </Reveal>
          <Reveal delay={60}>
            <h1 id="hero-title" className="mk-display mt-6">
              HR operations, <span className="mk-gradient-text">minus the spreadsheets.</span>
            </h1>
          </Reveal>
          <Reveal delay={120}>
            <p className="mk-lead mt-5">
              Leanport HR brings leave approvals, salary records, employee documents and
              self-service into one simple workspace — so your HR team spends less time
              chasing and more time helping people.
            </p>
          </Reveal>
          <Reveal delay={180} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/company/get-started" className="mk-btn mk-btn--primary mk-btn--lg">
              Create your company account
              <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/login" className="mk-btn mk-btn--secondary mk-btn--lg">
              Sign in
            </Link>
          </Reveal>
          <Reveal delay={240}>
            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-lp-ink-muted">
              {["3-step setup", "Defaults ready on day one", "Admin & employee portals"].map((t) => (
                <li key={t} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-lp-success" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Reveal delay={120} className="relative">
          <ProductMockup view="dashboard" />
          <div
            className="mk-float absolute -bottom-6 left-4 hidden w-[250px] rounded-lg border border-lp-border bg-lp-surface p-3 shadow-lg sm:block lg:-left-8"
            aria-hidden="true"
          >
            <div className="flex items-start gap-2.5">
              <span className="inline-flex h-8 w-8 flex-none items-center justify-center rounded-full bg-lp-success-soft text-lp-success">
                <Check className="h-4 w-4" />
              </span>
              <div>
                <div className="text-[13px] font-semibold text-lp-ink">Leave approved</div>
                <div className="text-[12px] leading-4 text-lp-ink-muted">
                  Meera Rao · Sick leave · 09/12/2026
                </div>
              </div>
            </div>
          </div>
          <div
            className="mk-float absolute -right-3 -top-5 hidden rounded-lg border border-lp-border bg-lp-surface px-3 py-2 shadow-md md:block"
            style={{ animationDelay: "1.5s" }}
            aria-hidden="true"
          >
            <div className="flex items-center gap-2 text-[12px] font-medium text-lp-ink">
              <Mail className="h-3.5 w-3.5 text-lp-primary" />
              Salary slips sent · Nov
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

const CapabilityStrip = () => (
  <section aria-label="Platform highlights" className="border-y border-lp-border bg-lp-surface">
    <div className="mk-container py-6">
      <ul className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[13px] font-medium text-lp-ink-muted">
        {capabilities.map(({ icon: Icon, label }) => (
          <li key={label} className="inline-flex items-center gap-2">
            <Icon className="h-4 w-4 text-lp-ink-subtle" aria-hidden="true" />
            {label}
          </li>
        ))}
      </ul>
    </div>
  </section>
);

const Features = () => (
  <section id="features" className="mk-section scroll-mt-20 bg-lp-surface" aria-labelledby="features-title">
    <div className="mk-container">
      <Reveal>
        <SectionHeading
          eyebrow="Everything in one place"
          title={<span id="features-title">The HR toolkit your team actually uses</span>}
          description="Seven focused modules that cover the everyday work of running people operations — without the clutter of an enterprise suite."
        />
      </Reveal>

      <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        {features.map((f, i) => (
          <Reveal
            key={f.title}
            delay={(i % 3) * 60}
            className={
              f.wide || i >= 5
                ? `lg:col-span-3 ${i === features.length - 1 ? "md:col-span-2" : ""}`
                : "lg:col-span-2"
            }
          >
            <article className="mk-card mk-card--hover flex h-full flex-col p-6">
              <span className="mk-icon">
                <f.icon aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[17px] font-semibold text-lp-ink">{f.title}</h3>
              <p className="mt-2 text-[14px] leading-6 text-lp-ink-muted">{f.description}</p>
              {f.points && (
                <ul className="mt-4 grid gap-2 border-t border-lp-border pt-4 sm:grid-cols-3">
                  {f.points.map((p) => (
                    <li key={p} className="flex items-start gap-1.5 text-[13px] leading-5 text-lp-ink">
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-none text-lp-primary" aria-hidden="true" />
                      {p}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const ProductTour = () => {
  const [active, setActive] = useState(tour[0].id);

  const onKeyDown = (e, index) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowDown" ? 1 : -1) + tour.length) % tour.length;
    setActive(tour[next].id);
    document.getElementById(`tour-tab-${tour[next].id}`)?.focus();
  };

  return (
    <section id="tour" className="mk-section scroll-mt-20 bg-lp-canvas" aria-labelledby="tour-title">
      <div className="mk-container">
        <Reveal>
          <SectionHeading
            eyebrow="Product tour"
            title={<span id="tour-title">Built for the way HR teams work</span>}
            description="Pick a workflow to see how it looks inside Leanport HR."
          />
        </Reveal>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[0.9fr_1.4fr] lg:gap-12">
          <div role="tablist" aria-label="Product workflows" aria-orientation="vertical" className="flex flex-col gap-2">
            {tour.map((t, i) => {
              const selected = active === t.id;
              return (
                <button
                  key={t.id}
                  id={`tour-tab-${t.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="tour-panel"
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(t.id)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  className="mk-tab"
                >
                  <span className={`mk-icon ${selected ? "!bg-lp-primary !text-white" : ""}`}>
                    <t.icon aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[15px] font-semibold text-lp-ink">{t.title}</span>
                    <span className="mt-1 block text-[14px] leading-6 text-lp-ink-muted">{t.text}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="tour-panel"
            role="tabpanel"
            aria-labelledby={`tour-tab-${active}`}
            className="lg:sticky lg:top-24"
          >
            <ProductMockup key={active} view={active} className="animate-in fade-in duration-300" />
          </div>
        </div>
      </div>
    </section>
  );
};

const HowItWorks = () => (
  <section id="how-it-works" className="mk-section scroll-mt-20 bg-lp-surface" aria-labelledby="how-title">
    <div className="mk-container">
      <Reveal>
        <SectionHeading
          eyebrow="How it works"
          title={<span id="how-title">Live in an afternoon, not a quarter</span>}
          description="No implementation project. Sign up, invite your people and start approving leave the same day."
        />
      </Reveal>

      <div className="relative mt-12">
      <div
        className="pointer-events-none absolute left-[16%] right-[16%] top-6 hidden h-px bg-gradient-to-r from-transparent via-lp-border-strong to-transparent md:block"
        aria-hidden="true"
      />
      <ol className="relative grid gap-8 md:grid-cols-3 md:gap-6">
        {steps.map((s, i) => (
          <Reveal as="li" key={s.title} delay={i * 80} className="relative text-center">
            <span className="relative mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full border border-lp-border bg-lp-surface text-lp-primary shadow-sm">
              <s.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-4 text-[12px] font-semibold uppercase tracking-[.06em] text-lp-ink-subtle">Step {i + 1}</p>
            <h3 className="mt-1 text-[17px] font-semibold text-lp-ink">{s.title}</h3>
            <p className="mx-auto mt-2 max-w-[340px] text-[14px] leading-6 text-lp-ink-muted">{s.text}</p>
          </Reveal>
        ))}
      </ol>
      </div>
    </div>
  </section>
);

const Roles = () => (
  <section id="roles" className="mk-section scroll-mt-20 bg-lp-canvas" aria-labelledby="roles-title">
    <div className="mk-container">
      <Reveal>
        <SectionHeading
          eyebrow="Role-based access"
          title={<span id="roles-title">The right workspace for every person</span>}
          description="Admins, light admins and employees each sign in to a portal designed for what they need to do."
        />
      </Reveal>
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {roles.map((r, i) => (
          <Reveal key={r.title} delay={i * 60}>
            <article className={`mk-card h-full p-6 ${i === 0 ? "ring-1 ring-lp-primary/20" : ""}`}>
              <div className="flex items-center gap-3">
                <span className="mk-icon">
                  <r.icon aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold text-lp-ink">{r.title}</h3>
                  <p className="text-[13px] text-lp-ink-muted">{r.text}</p>
                </div>
              </div>
              <ul className="mt-5 space-y-3 border-t border-lp-border pt-5">
                {r.items.map((item) => (
                  <li key={item} className="flex gap-2.5 text-[14px] leading-6 text-lp-ink">
                    <CheckCircle2 className="mt-1 h-4 w-4 flex-none text-lp-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
);

const Comparison = () => (
  <section id="why" className="mk-section scroll-mt-20 bg-lp-surface" aria-labelledby="why-title">
    <div className="mk-container">
      <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-24">
          <SectionHeading
            align="left"
            eyebrow="Why Leanport HR"
            title={<span id="why-title">Swap scattered tools for one system you can trust</span>}
            description="Spreadsheets hold data. Leanport HR adds access control, workflows, history and visibility on top of it."
          />
          <Link to="/company/why-us" className="mk-btn mk-btn--secondary mt-8">
            Why teams switch
            <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
          </Link>
        </Reveal>

        <Reveal delay={80}>
          <div className="mk-card overflow-hidden">
            <div className="hidden grid-cols-[0.7fr_1fr_1fr] gap-4 border-b border-lp-border bg-lp-canvas px-5 py-3 text-[11px] font-semibold uppercase tracking-[.06em] text-lp-ink-subtle sm:grid">
              <span>Area</span>
              <span>Without</span>
              <span className="text-lp-primary-ink">With Leanport HR</span>
            </div>
            {comparison.map(([area, before, after], i) => (
              <div
                key={area}
                className={`grid gap-2 px-5 py-4 sm:grid-cols-[0.7fr_1fr_1fr] sm:gap-4 ${i ? "border-t border-lp-border" : ""}`}
              >
                <div className="text-[14px] font-semibold text-lp-ink">{area}</div>
                <div className="flex gap-2 text-[14px] leading-6 text-lp-ink-subtle">
                  <X className="mt-1 h-4 w-4 flex-none text-lp-ink-subtle" aria-hidden="true" />
                  <span>
                    <span className="sr-only">Without: </span>
                    {before}
                  </span>
                </div>
                <div className="flex gap-2 text-[14px] font-medium leading-6 text-lp-ink">
                  <Check className="mt-1 h-4 w-4 flex-none text-lp-primary" aria-hidden="true" />
                  <span>
                    <span className="sr-only">With Leanport HR: </span>
                    {after}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  </section>
);

const Faq = () => (
  <section id="faq" className="mk-section scroll-mt-20 bg-lp-canvas" aria-labelledby="faq-title">
    <div className="mk-container">
      <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <Reveal>
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title={<span id="faq-title">Questions, answered</span>}
            description="Can't find what you're looking for? Our team is happy to help."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/company/faq" className="mk-btn mk-btn--secondary">
              All FAQs
            </Link>
            <Link to="/company/contact" className="mk-btn mk-btn--ghost">
              Contact us
              <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
        <Reveal delay={80}>
          <Accordion type="single" collapsible defaultValue="item-0" className="mk-card px-5">
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`} className={i === faqs.length - 1 ? "border-b-0" : "border-lp-border"}>
                <AccordionTrigger className="py-5 text-left text-[15px] font-semibold text-lp-ink hover:no-underline">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-[14px] leading-6 text-lp-ink-muted">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </div>
  </section>
);

const FinalCta = () => (
  <section className="bg-lp-surface pb-16 pt-4 md:pb-24" aria-labelledby="cta-title">
    <div className="mk-container">
      <Reveal>
        <div className="mk-cta px-6 py-12 sm:px-12 md:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 id="cta-title" className="m-0 text-[28px] font-semibold leading-9 tracking-[-0.02em] md:text-[36px] md:leading-[44px]">
                Ready to run HR from one place?
              </h2>
              <p className="mt-3 max-w-[560px] text-[16px] leading-7 text-white/80">
                Create your company account in minutes. Your workspace comes pre-configured,
                so you can start inviting employees today.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
              <Link to="/company/get-started" className="mk-btn mk-btn--white mk-btn--lg">
                Get started
                <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
              </Link>
              <Link to="/company/contact" className="mk-btn mk-btn--onblue mk-btn--lg">
                Talk to us
              </Link>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  </section>
);

/* ---------------------------------- page ---------------------------------- */

const LandingPage = () => {
  usePageMeta({
    title: "Leave, payroll & HR software for growing teams",
    description:
      "Leanport HR brings leave approvals, salary records, employee documents and self-service into one simple workspace. Set up your company in three steps.",
  });

  return (
    <div className="bg-lp-surface text-lp-ink">
      <Hero />
      <CapabilityStrip />
      <Features />
      <ProductTour />
      <HowItWorks />
      <Roles />
      <Comparison />
      <Faq />
      <FinalCta />
    </div>
  );
};

export default LandingPage;
