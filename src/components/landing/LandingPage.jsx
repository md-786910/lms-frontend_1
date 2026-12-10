import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { ArrowRight, Check, Minus } from "lucide-react";
import {
  ClosingCta,
  FaqList,
  PricingPaths,
  ScreenshotFrame,
  SectionHeading,
  usePageMeta,
} from "../marketing";

/* ---------------------------------- data ---------------------------------- */

const views = [
  {
    id: "admin",
    label: "HR admin view",
    mockup: "employees",
    points: [
      "Approve or reject leave with a reason; balances update automatically",
      "Keep salary history, mark months paid and generate PDF slips",
      "Invite employees by email; they set their own password",
    ],
  },
  {
    id: "employee",
    label: "Employee view",
    mockup: "leave",
    points: [
      "Apply for leave and see balances for each leave type",
      "View salary history and download slips for paid months",
      "Keep profile details up to date and get notified of decisions",
    ],
  },
];

const modules = [
  {
    id: "leave",
    label: "Time off",
    title: "Leave requests that land in the right balance.",
    body: "Employees apply in seconds. Admins approve or reject with a reason, and balances update automatically for each leave type.",
    instead: "email threads and a shared leave sheet",
    link: { to: "/company/features#leave", label: "How leave works" },
    mockup: "leave",
    notes: [{ label: "Balance per leave type", x: "36%", y: "30%" }, { label: "Every request and its status", x: "82%", y: "70%" }],
  },
  {
    id: "payroll",
    label: "Pay records",
    title: "A clear paid / pending view every month.",
    body: "Keep salary profiles and monthly salary history, mark records paid, and let employees download their own PDF salary slips.",
    instead: "formulas, exported files and slips sent one by one",
    link: { to: "/company/features#payroll", label: "How pay records work" },
    mockup: "payroll",
    notes: [{ label: "Paid and pending at a glance", x: "40%", y: "30%" }, { label: "Slips ready for paid records", x: "95%", y: "62%" }],
  },
  {
    id: "people",
    label: "People & files",
    title: "Every employee record and document in one place.",
    body: "Profiles, departments and designations, categorised document uploads, and suspend or reactivate when people leave or return.",
    instead: "scattered folders and unclear file names",
    link: { to: "/company/features#directory", label: "How records work" },
    mockup: "employees",
  },
];

const steps = [
  {
    title: "Create your company",
    text: "A 3-step signup creates your workspace with departments, designations, leave types and document categories ready to use.",
  },
  {
    title: "Invite your team",
    text: "Add employees; employee numbers are generated and each person gets an email to set their own password.",
  },
  {
    title: "Run HR day to day",
    text: "Approve leave, record pay and keep documents in order, while employees serve themselves.",
  },
];

const included = [
  "Leave requests, approvals and balances",
  "Salary records and PDF salary slips",
  "Employee profiles and documents",
  "Real-time and email notifications",
  "Dashboards, CSV and monthly leave reports",
  "Admin, light admin and employee roles",
];

const notYet = [
  "Saved time and attendance records (the Time logs screen doesn't save entries yet)",
  "Payroll tax filing",
  "Hiring and performance reviews",
];

const securityFacts = [
  ["Separate per company", "Every record is scoped to your company's workspace."],
  ["Role-based access", "Admins, light admins and employees each see only what their role allows."],
  ["Passwords never stored in plain text", "Passwords are hashed before they are saved."],
  ["Suspend access instantly", "Suspended employees can't sign in."],
];

const faqs = [
  [
    "How long does it take to get started?",
    "Company signup takes three short steps. Departments, designations, leave types, currencies and document categories are created for you, so you can start inviting employees straight away.",
  ],
  [
    "How do employees get access?",
    "An admin adds the employee and Leanport HR emails them an invite. They verify their email, create a password and sign in to their own self-service portal.",
  ],
  [
    "Can I set our own leave types and policies?",
    "Yes. Admins manage leave types, departments, designations, document categories, currencies and employee ID prefixes from Settings.",
  ],
  [
    "Is our company's data kept separate?",
    "Yes. Every record — users, employees, leave, salary, documents and notifications — is scoped to your company, and each role only sees what it's allowed to.",
  ],
  [
    "What does it cost?",
    "Pricing depends on what your company needs. Talk to us and we'll share current pricing.",
  ],
];

/* -------------------------------- sections -------------------------------- */

const Hero = () => (
  <section id="hero" className="mk-section mk-section--flush" aria-labelledby="hero-title">
    <div className="mk-container">
      <div className="grid items-center gap-10 lg:grid-cols-[5fr_7fr] lg:gap-14">
        <div>
          <p className="mk-overline">HR workspace for growing teams</p>
          <h1 id="hero-title" className="mk-display mt-4">
            Leave, pay records and employee files, in one <span className="mk-mark">calm place</span>.
          </h1>
          <p className="mk-lead mt-5">
            Leanport HR replaces spreadsheets and email chains with one workspace for your HR team and a
            self-service portal for every employee.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link to="/company/get-started" className="mk-btn mk-btn--primary mk-btn--lg">
              Create your workspace
              <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
            </Link>
            <Link to="/company/contact" className="mk-btn mk-btn--secondary mk-btn--lg hidden sm:inline-flex">
              Talk to us
            </Link>
            <Link to="/company/contact" className="mk-link self-center px-3 py-3 sm:hidden">
              Talk to us
            </Link>
          </div>
          <p className="mk-caption mt-5">3-step setup · Defaults ready on day one · Separate admin and employee portals</p>
        </div>
        <ScreenshotFrame
          view="dashboard"
          notes={[
            { label: "Headcount, leave and payroll totals at a glance", x: "34%", y: "26%" },
            { label: "Pending leave requests in one queue", x: "72%", y: "62%" },
          ]}
        />
      </div>
    </div>
  </section>
);

const Switcher = () => (
  <section className="mk-section mk-section--surface" aria-labelledby="switcher-title">
    <div className="mk-container">
      <SectionHeading
        id="switcher-title"
        eyebrow="See it from both sides"
        title="One workspace for HR. A simple portal for everyone else."
      />
      <TabsPrimitive.Root defaultValue="admin" className="mt-10">
        <TabsPrimitive.List className="mk-tabs mk-tabs--block" aria-label="Choose a view">
          {views.map((v) => (
            <TabsPrimitive.Trigger key={v.id} value={v.id} className="mk-tab">
              {v.label}
            </TabsPrimitive.Trigger>
          ))}
        </TabsPrimitive.List>
        {views.map((v) => (
          <TabsPrimitive.Content key={v.id} value={v.id} className="mt-6 focus-visible:outline-none">
            <div className="grid items-center gap-8 lg:grid-cols-[4fr_8fr] lg:gap-14">
              <ScreenshotFrame view={v.mockup} className="lg:order-2" />
              <ul className="mk-checklist lg:order-1">
                {v.points.map((p) => (
                  <li key={p}>
                    <Check aria-hidden="true" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>
    </div>
  </section>
);

const Modules = () => (
  <section className="mk-section" aria-labelledby="modules-title">
    <div className="mk-container">
      <SectionHeading id="modules-title" eyebrow="What it does" title="Three jobs, done properly." />
      <div className="mt-12 flex flex-col gap-14 lg:gap-20">
        {modules.map((m, i) => (
          <article key={m.id} className="grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14">
            <div className={i % 2 === 1 ? "lg:order-2" : ""}>
              <p className="mk-overline">
                0{i + 1} · {m.label}
              </p>
              <h3 className="mk-h3 mt-3">{m.title}</h3>
              <p className="mk-body mt-3">{m.body}</p>
              <p className="mk-small mt-4 border-t border-[color:var(--mk-line)] pt-4">Instead of {m.instead}.</p>
              <Link to={m.link.to} className="mk-link mt-4 inline-flex items-center gap-1">
                {m.link.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <ScreenshotFrame view={m.mockup} notes={m.notes} className={i % 2 === 1 ? "lg:order-1" : ""} />
          </article>
        ))}
      </div>
      <p className="mk-small mt-14 border-t border-[color:var(--mk-line)] pt-6">
        Also included: real-time and email notifications, dashboards with CSV and monthly leave reports, and company
        settings for departments, leave types, currencies and ID prefixes.{" "}
        <Link to="/company/features" className="mk-link">
          See all features
        </Link>
      </p>
    </div>
  </section>
);

const HowItWorks = () => (
  <section className="mk-section mk-section--surface" aria-labelledby="how-title">
    <div className="mk-container">
      <div className="grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
        <SectionHeading id="how-title" eyebrow="How it works" title="Set up in three steps." />
        <ol className="mk-steplist">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="mk-stepnum" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mk-h4 mt-2">
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p className="mk-small mt-2">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

const ScopeAndSecurity = () => (
  <section className="mk-section" aria-label="What's included and security">
    <div className="mk-container grid gap-14 lg:grid-cols-2">
      <div>
        <SectionHeading eyebrow="What's included" title="Built for the basics. Clear about the rest." compact />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="mk-card">
            <h3 className="mk-h4">Included today</h3>
            <ul className="mk-checklist mt-2">
              {included.map((item) => (
                <li key={item} className="!text-[14px] !leading-[22px]">
                  <Check aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="mk-callout">
            <h3 className="mk-h4">Not included yet</h3>
            <ul className="mt-4 flex flex-col gap-2.5">
              {notYet.map((item) => (
                <li key={item} className="flex gap-2.5 text-[14px] leading-[22px] text-[color:var(--mk-ink-2)]">
                  <Minus className="mt-[3px] h-4 w-4 flex-none text-[color:var(--mk-muted)]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div>
        <SectionHeading eyebrow="Security" title="Your people data stays yours." compact />
        <dl className="mt-8 grid gap-6 sm:grid-cols-2">
          {securityFacts.map(([term, text]) => (
            <div key={term} className="border-t border-[color:var(--mk-line)] pt-4">
              <dt className="mk-h4 !text-[16px]">{term}</dt>
              <dd className="mk-small mt-1">{text}</dd>
            </div>
          ))}
        </dl>
        <Link to="/company/security" className="mk-link mt-8 inline-flex items-center gap-1">
          Read the security page
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  </section>
);

const Pricing = () => (
  <section className="mk-section mk-section--surface" aria-labelledby="pricing-title">
    <div className="mk-container">
      <SectionHeading id="pricing-title" eyebrow="Pricing" title="Start on your own, or with us." />
      <div className="mt-10">
        <PricingPaths />
      </div>
      <Link to="/company/pricing" className="mk-link mt-8 inline-flex items-center gap-1">
        Pricing details
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
  </section>
);

const Faq = () => (
  <section className="mk-section" aria-labelledby="faq-title">
    <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
      <div>
        <SectionHeading id="faq-title" eyebrow="FAQ" title="Questions before you start" />
        <Link to="/company/faq" className="mk-link mt-6 inline-flex items-center gap-1">
          All questions
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <FaqList items={faqs} idPrefix="home-faq" />
    </div>
  </section>
);

/* Phones only: a sticky primary action once the hero has scrolled away; it hides
   again when the closing call to action is on screen. */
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
      "Leanport HR brings leave approvals, salary records, employee documents and self-service into one simple workspace. Set up your company in three steps.",
  });

  return (
    <>
      <Hero />
      <Switcher />
      <Modules />
      <HowItWorks />
      <ScopeAndSecurity />
      <Pricing />
      <Faq />
      <ClosingCta id="closing-cta" />
      <StickyCta />
    </>
  );
};

export default LandingPage;
