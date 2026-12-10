import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check, Mail } from "lucide-react";
import {
  ClosingCta,
  FaqList,
  PageHero,
  PricingPaths,
  ScreenshotFrame,
  SectionHeading,
  usePageMeta,
} from "@/components/marketing";

const SUPPORT_EMAIL = "support@leanporthr.com";

/* Shared list of facts written as a hairline definition grid. */
const FactGrid = ({ items, columns = "sm:grid-cols-2" }) => (
  <dl className={`grid gap-6 ${columns}`}>
    {items.map(([term, text]) => (
      <div key={term} className="border-t border-[color:var(--mk-line)] pt-4">
        <dt className="mk-h4 !text-[16px]">{term}</dt>
        <dd className="mk-small mt-1">{text}</dd>
      </div>
    ))}
  </dl>
);

const CheckList = ({ items, className = "" }) => (
  <ul className={`mk-checklist ${className}`}>
    {items.map((item) => (
      <li key={item}>
        <Check aria-hidden="true" />
        {item}
      </li>
    ))}
  </ul>
);

/* ================================ Product ================================= */

const featureGroups = [
  {
    id: "leave",
    label: "Time off",
    title: "Leave management",
    description:
      "Company leave types, employee balances, requests and cancellation, approval or rejection with a reason, and leave added by admins.",
    items: ["Overlapping approved leave is blocked", "Balances update after approval", "Email and in-app notifications"],
    mockup: "leave",
  },
  {
    id: "directory",
    label: "People",
    title: "Employee administration",
    description:
      "Add employees, send and resend invites, generate employee numbers, keep profile sections up to date, and suspend or reactivate access.",
    items: [
      "Basic, address, personal, document, salary and leave sections",
      "Departments and designations",
      "Filter active and suspended employees",
    ],
    mockup: "employees",
  },
  {
    id: "payroll",
    label: "Pay records",
    title: "Salary records and slips",
    description:
      "Maintain salary profiles, add the current month to salary history, review paid and pending totals, and generate PDF salary slips.",
    items: ["Admin salary dashboard", "Salary history for each employee", "Employees download slips for paid records"],
    mockup: "payroll",
  },
  {
    id: "documents",
    label: "Files",
    title: "Employee documents",
    description: "Upload, list, open and delete employee documents, organised by the document categories your company sets.",
    items: ["Uploads up to 10 MB", "Category-based organisation", "Documents attached to the right employee"],
  },
  {
    id: "analytics",
    label: "Reports",
    title: "Dashboards and reports",
    description: "Admin and employee dashboards show leave, salary, activity and notification figures for day-to-day work.",
    items: ["Monthly leave report by email", "CSV report download", "Yearly leave summary filters"],
  },
  {
    id: "notifications",
    label: "Notifications",
    title: "Notifications",
    description: "People hear about the decisions that affect them, in the app as it happens and by email.",
    items: ["Real-time in-app notifications", "Stored notification history", "Email for invites, leave decisions and resets"],
  },
  {
    id: "settings",
    label: "Settings",
    title: "Company settings",
    description: "Configure your company profile, employee ID prefixes, currencies, departments, designations, leave types and document categories.",
    items: ["Defaults created when you sign up", "Settings in use are protected from deletion", "Everything scoped to your company"],
  },
];

const roles = [
  ["Admin", "Company profile, employees, leave review, salary records and slips, settings, reports and notifications."],
  ["Light admin", "The admin workspace for day-to-day HR work; managing admin users stays with full admins."],
  ["Employee", "Leave balances and requests, salary history and slips, documents, profile details, notifications and password settings."],
];

export const CompanyFeatures = () => {
  usePageMeta({
    title: "Features",
    description:
      "Leave, employee records, salary slips, documents, dashboards, notifications and company settings in one HR workspace.",
  });
  const [primary, ...rest] = featureGroups.filter((f) => f.mockup);
  const smaller = featureGroups.filter((f) => !f.mockup);

  return (
    <>
      <PageHero
        eyebrow="Product"
        title="Everything your HR team runs every week."
        description="Leanport HR covers company setup, employee records, leave, salary records, documents, dashboards, notifications and settings, with a self-service portal for employees."
      >
        <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
          {featureGroups.map((f) => (
            <a key={f.id} href={`#${f.id}`} className="mk-link text-[14px]">
              {f.label}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="mk-section mk-section--surface" aria-labelledby="core-title">
        <div className="mk-container">
          <SectionHeading id="core-title" eyebrow="Core modules" title="The three jobs most teams start with." />
          <div className="mt-12 flex flex-col gap-14 lg:gap-20">
            {[primary, ...rest].map((f, i) => (
              <article
                key={f.id}
                id={f.id}
                className="mk-anchor grid items-center gap-8 lg:grid-cols-[5fr_7fr] lg:gap-14"
                aria-labelledby={`${f.id}-title`}
              >
                <div className={i % 2 === 1 ? "lg:order-2" : ""}>
                  <p className="mk-overline">{f.label}</p>
                  <h3 id={`${f.id}-title`} className="mk-h3 mt-3">
                    {f.title}
                  </h3>
                  <p className="mk-body mt-3">{f.description}</p>
                  <CheckList items={f.items} className="mt-5" />
                </div>
                <ScreenshotFrame view={f.mockup} className={i % 2 === 1 ? "lg:order-1" : ""} />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section" aria-labelledby="more-title">
        <div className="mk-container">
          <SectionHeading id="more-title" eyebrow="Also included" title="The pieces that keep it running." />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {smaller.map((f) => (
              <article key={f.id} id={f.id} className="mk-anchor mk-card" aria-labelledby={`${f.id}-title`}>
                <h3 id={`${f.id}-title`} className="mk-h4">
                  {f.title}
                </h3>
                <p className="mk-small">{f.description}</p>
                <CheckList items={f.items} className="mt-2" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mk-section mk-section--surface" aria-labelledby="roles-title">
        <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <SectionHeading
            id="roles-title"
            eyebrow="Roles"
            title="Everyone sees what their role needs."
            description="Each person signs in to the workspace that matches their role."
            compact
          />
          <FactGrid items={roles} columns="sm:grid-cols-3" />
        </div>
      </section>

      <section className="mk-section" aria-labelledby="notyet-title">
        <div className="mk-container">
          <div className="mk-callout mk-narrow !mx-0">
            <h2 id="notyet-title" className="mk-h4">
              Not included yet
            </h2>
            <p className="mk-small mt-2">
              The Time logs screen doesn't save entries yet, so attendance isn't recorded. Payroll tax filing, hiring and
              performance reviews aren't part of Leanport HR today.
            </p>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
};

/* ================================ Pricing ================================= */

const includedEverywhere = [
  "Company setup with defaults",
  "Admin, light admin and employee roles",
  "Leave requests, approvals and balances",
  "Employee profiles and documents",
  "Salary records and PDF slips",
  "Real-time and email notifications",
  "Dashboards, CSV and monthly leave reports",
  "Company settings",
];

const pricingFaqs = [
  [
    "Why isn't there a price on this page?",
    "Pricing depends on your company and how you want to roll out. Talk to us and we'll share current pricing.",
  ],
  [
    "Are any modules held back?",
    "No. Both ways to start include the same modules: leave, employees, documents, salary records, notifications, reports and settings.",
  ],
  [
    "Can we set up before talking to anyone?",
    "Yes. Company signup is self-serve and takes three steps.",
  ],
];

export const CompanyPricing = () => {
  usePageMeta({
    title: "Pricing",
    description: "Two ways to start with Leanport HR: set up yourself, or talk to us first. Pricing is shared on request.",
  });
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Start on your own, or with us."
        description="Every workspace includes the same modules. Pricing is shared on request while we finalise our public plans."
        actions={false}
      />
      <section className="mk-section mk-section--surface" aria-label="Ways to start">
        <div className="mk-container">
          <PricingPaths headingLevel="h2" />
        </div>
      </section>

      <section className="mk-section" aria-labelledby="included-title">
        <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <SectionHeading id="included-title" eyebrow="Included" title="In every workspace." compact />
          <CheckList items={includedEverywhere} className="sm:grid sm:grid-cols-2 sm:gap-x-8" />
        </div>
      </section>

      <section className="mk-section mk-section--surface" aria-labelledby="pricing-faq-title">
        <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <SectionHeading id="pricing-faq-title" eyebrow="FAQ" title="Pricing questions" compact />
          <FaqList items={pricingFaqs} idPrefix="pricing-faq" />
        </div>
      </section>

      <ClosingCta />
    </>
  );
};

/* ================================ Security ================================ */

const securityGroups = [
  {
    id: "data",
    title: "Your data stays in your workspace",
    facts: [
      ["Separate per company", "Users, employees, leave, salary, documents, settings and notifications are all scoped to your company."],
      ["Files stay with their owner", "Uploaded documents and salary slips are attached to the right employee in your company."],
    ],
  },
  {
    id: "access",
    title: "Access follows roles",
    facts: [
      ["Role-based workspaces", "Admins, light admins and employees each sign in to a separate, protected area."],
      ["Checked on every request", "Requests to Leanport HR are checked for a signed-in user and their role, not only hidden in the interface."],
      ["Suspend access instantly", "When an admin suspends an employee, that employee can no longer sign in."],
    ],
  },
  {
    id: "accounts",
    title: "Accounts and passwords",
    facts: [
      ["Hashed passwords", "Passwords are hashed before they are saved; they are never stored in plain text."],
      ["Employees set their own password", "Invites ask employees to verify their email and create their own password."],
      ["Password reset by email", "Forgotten passwords are reset through a link sent by email."],
      ["Sessions end on sign-out", "Signing out ends the session on the server as well as in the browser."],
    ],
  },
  {
    id: "records",
    title: "A record of what happened",
    facts: [
      ["Activity history", "Leave and employee events are kept as activity records."],
      ["Notifications people can find later", "Notifications are stored, so decisions can be found after the moment has passed."],
    ],
  },
];

export const CompanySecurity = () => {
  usePageMeta({
    title: "Security",
    description:
      "How Leanport HR keeps company data separate, limits access by role, protects passwords and lets admins suspend access.",
  });
  return (
    <>
      <PageHero
        eyebrow="Security"
        title="Your people data stays yours."
        description="What Leanport HR does today to keep each company's records separate and access limited to the right people."
        actions={false}
      >
        <nav aria-label="On this page" className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
          {securityGroups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="mk-link text-[14px]">
              {g.title}
            </a>
          ))}
        </nav>
      </PageHero>

      {securityGroups.map((g, i) => (
        <section
          key={g.id}
          id={g.id}
          className={`mk-section mk-anchor ${i % 2 === 0 ? "mk-section--surface" : ""}`}
          aria-labelledby={`${g.id}-title`}
        >
          <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
            <SectionHeading id={`${g.id}-title`} title={g.title} compact />
            <FactGrid items={g.facts} />
          </div>
        </section>
      ))}

      <section className="mk-section" aria-labelledby="security-questions-title">
        <div className="mk-container">
          <div className="mk-callout mk-narrow !mx-0">
            <h2 id="security-questions-title" className="mk-h4">
              Security questions
            </h2>
            <p className="mk-small mt-2">
              If your team needs more detail before signing up, email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="mk-link">
                {SUPPORT_EMAIL}
              </a>
              . You can also read our{" "}
              <Link to="/company/privacy-policy" className="mk-link">
                privacy policy
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <ClosingCta />
    </>
  );
};

/* ================================= About ================================== */

const principles = [
  ["Accurate by default", "Leave, balances, salary records, profiles and documents are treated as connected records, not separate files."],
  ["Clear roles", "Admins, light admins and employees work in areas that match their responsibility."],
  ["Honest scope", "We say what Leanport HR does today and what it doesn't, so you can decide with the facts."],
];

export const CompanyAbout = () => {
  usePageMeta({
    title: "About",
    description: "Leanport HR is an HR workspace for leave, salary records, documents and employee self-service.",
  });
  return (
    <>
      <PageHero
        eyebrow="About"
        title="A focused HR workspace for growing teams."
        description="Leanport HR brings leave, salary records, employee documents and self-service into one place, so HR teams can stop running people operations from spreadsheets and email."
        actions={false}
      />

      <section className="mk-section mk-section--surface" aria-labelledby="why-title">
        <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <SectionHeading
            id="why-title"
            eyebrow="Why it exists"
            title="Built to replace scattered HR tracking."
            compact
          />
          <div className="mk-measure flex flex-col gap-4">
            <p className="mk-body">
              Leave in one sheet, salary in another, documents in a shared folder and approvals in email: each piece works
              until someone needs the full picture.
            </p>
            <p className="mk-body">
              Leanport HR keeps those records together for each company, with a workspace for HR and a self-service portal
              where employees apply for leave, check balances, see salary history and download their slips.
            </p>
          </div>
        </div>
      </section>

      <section className="mk-section" aria-labelledby="principles-title">
        <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <SectionHeading id="principles-title" eyebrow="How we build" title="Three principles." compact />
          <FactGrid items={principles} columns="sm:grid-cols-3" />
        </div>
      </section>

      <ClosingCta />
    </>
  );
};

/* ================================ Contact ================================= */

const topics = [
  "Company onboarding",
  "Leave management",
  "Employee records and documents",
  "Salary records and salary slips",
  "Pricing and rollout scope",
];

const emptyContact = { name: "", email: "", company: "", topic: "", message: "" };

/* Builds a mailto link from the visible fields; nothing is sent to a server. */
const buildMailto = ({ name, email, company, topic, message }) => {
  const subject = `Leanport HR: ${topic || "setup discussion"}`;
  const details = [
    name ? `Name: ${name}` : null,
    email ? `Email: ${email}` : null,
    company ? `Company: ${company}` : null,
  ].filter(Boolean);
  const lines = details.length ? [message, "", ...details] : [message];
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n").trim())}`;
};

export const CompanyContact = () => {
  usePageMeta({
    title: "Contact",
    description: "Email the Leanport HR team about setup, pricing or support.",
  });
  const [form, setForm] = useState(emptyContact);
  const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to us."
        description="Questions about setup, pricing or your account? Email the team and we'll reply there."
        actions={false}
      />

      <section className="mk-section mk-section--surface" aria-label="Contact options">
        <div className="mk-container grid gap-10 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="mk-h4">Email</h2>
              <a href={`mailto:${SUPPORT_EMAIL}`} className="mk-link mt-2 inline-flex items-center gap-2 text-[16px]">
                <Mail className="h-4 w-4" aria-hidden="true" />
                {SUPPORT_EMAIL}
              </a>
              <p className="mk-small mt-2">For setup questions, account access, leave, salary slips and the employee portal.</p>
            </div>
            <div className="border-t border-[color:var(--mk-line)] pt-6">
              <h2 className="mk-h4">Already a customer?</h2>
              <p className="mk-small mt-2">
                <Link to="/login" className="mk-link">
                  Sign in
                </Link>{" "}
                or{" "}
                <Link to="/forgot-password" className="mk-link">
                  reset your password
                </Link>
                .
              </p>
            </div>
          </div>

          <form
            className="mk-card mk-card--plan"
            aria-labelledby="contact-form-title"
            onSubmit={(e) => {
              e.preventDefault();
              window.location.href = buildMailto(form);
            }}
          >
            <h2 id="contact-form-title" className="mk-h3">
              Write your message
            </h2>
            <p className="mk-help">This opens your email app with the message filled in, ready to send to {SUPPORT_EMAIL}.</p>
            <div className="mt-2 grid gap-5 sm:grid-cols-2">
              <div className="mk-formfield">
                <label htmlFor="contact-name" className="mk-label">
                  Your name
                </label>
                <input id="contact-name" className="mk-input" autoComplete="name" value={form.name} onChange={update("name")} />
              </div>
              <div className="mk-formfield">
                <label htmlFor="contact-email" className="mk-label">
                  Work email
                </label>
                <input
                  id="contact-email"
                  type="email"
                  className="mk-input"
                  autoComplete="email"
                  value={form.email}
                  onChange={update("email")}
                />
              </div>
              <div className="mk-formfield">
                <label htmlFor="contact-company" className="mk-label">
                  Company <span className="mk-optional">(optional)</span>
                </label>
                <input
                  id="contact-company"
                  className="mk-input"
                  autoComplete="organization"
                  value={form.company}
                  onChange={update("company")}
                />
              </div>
              <div className="mk-formfield">
                <label htmlFor="contact-topic" className="mk-label">
                  Topic <span className="mk-optional">(optional)</span>
                </label>
                <select id="contact-topic" className="mk-input" value={form.topic} onChange={update("topic")}>
                  <option value="">Choose a topic</option>
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
              <div className="mk-formfield sm:col-span-2">
                <label htmlFor="contact-message" className="mk-label">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  className="mk-input"
                  placeholder="Tell us what your HR team needs to manage."
                  value={form.message}
                  onChange={update("message")}
                />
              </div>
            </div>
            <button type="submit" className="mk-btn mk-btn--primary mt-4 self-start">
              Open in email app
              <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

/* ================================== FAQ =================================== */

const faqGroups = [
  {
    id: "product",
    category: "Product",
    items: [
      [
        "What does Leanport HR manage?",
        "Company setup, employees, leave, salary records and salary slips, documents, notifications, dashboards, reports and company settings.",
      ],
      [
        "Does it track attendance or time?",
        "Not yet. There is a Time logs screen in the employee portal, but it doesn't save entries, so attendance isn't recorded today.",
      ],
      [
        "Is there a mobile app?",
        "There's no separate app. Leanport HR is a web app that works in the browser on phones, tablets and computers.",
      ],
    ],
  },
  {
    id: "access",
    category: "Access and roles",
    items: [
      [
        "Which roles are supported?",
        "Admin, light admin and employee. Admins and light admins use the admin workspace; employees use their own portal.",
      ],
      [
        "How do employees get access?",
        "An admin adds the employee, Leanport HR emails an invite, and the employee verifies their email and creates a password.",
      ],
      ["Can suspended employees sign in?", "No. A suspended employee can't sign in until an admin reactivates them."],
    ],
  },
  {
    id: "leave-salary",
    category: "Leave and salary",
    items: [
      [
        "How are leave balances updated?",
        "Balances start from your company's leave types and update when a request is approved. Admins can also adjust balances.",
      ],
      [
        "Can we generate salary slips?",
        "Yes. Admins generate PDF salary slips from salary history, and employees can download slips for records marked paid.",
      ],
      [
        "Are reports available?",
        "Yes. Admin dashboards include leave figures, a monthly leave report by email, CSV download and a yearly leave summary.",
      ],
    ],
  },
];

export const CompanyFAQ = () => {
  usePageMeta({
    title: "FAQ",
    description: "Answers about what Leanport HR supports today: roles, employee access, leave, salary slips and reports.",
  });
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        title="Questions, answered plainly."
        description="What Leanport HR supports today, and what it doesn't."
        actions={false}
      >
        <nav aria-label="Question groups" className="mt-8 flex flex-wrap gap-x-5 gap-y-2">
          {faqGroups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className="mk-link text-[14px]">
              {g.category}
            </a>
          ))}
        </nav>
      </PageHero>

      <section className="mk-section mk-section--surface" aria-label="Questions">
        <div className="mk-container flex flex-col gap-14">
          {faqGroups.map((g) => (
            <div key={g.id} id={g.id} className="mk-anchor grid gap-6 lg:grid-cols-[4fr_8fr] lg:gap-14">
              <h2 className="mk-h3">{g.category}</h2>
              <FaqList items={g.items} idPrefix={g.id} />
            </div>
          ))}
        </div>
      </section>

      <section className="mk-section" aria-labelledby="more-questions-title">
        <div className="mk-container">
          <div className="mk-callout mk-narrow !mx-0">
            <h2 id="more-questions-title" className="mk-h4">
              Still have a question?
            </h2>
            <p className="mk-small mt-2">
              <Link to="/company/contact" className="mk-link">
                Talk to us
              </Link>{" "}
              or email{" "}
              <a href={`mailto:${SUPPORT_EMAIL}`} className="mk-link">
                {SUPPORT_EMAIL}
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </>
  );
};

/* ================================= Legal ================================== */
/* Plain-language website copy. Pending legal review before formal publication. */

const legalSections = {
  privacy: {
    eyebrow: "Privacy policy",
    title: "How Leanport HR handles your data",
    description:
      "The kinds of data Leanport HR processes to run company workspaces, employee records, leave, salary records, documents, notifications and reports.",
    sections: [
      [
        "Data we process",
        "Company information, admin account details, employee profile data, addresses, personal information, documents, salary records, leave requests and balances, notifications, activity records, sign-in sessions and uploaded file details may be processed as part of the service.",
      ],
      [
        "Why we use it",
        "To create company workspaces, sign people in, manage employees, run leave workflows, keep salary history, generate salary slips, store documents, send notifications and emails, and produce dashboards and reports.",
      ],
      [
        "Who can see it",
        "Access is separated into admin, light admin and employee roles, and each company's data is kept within that company's workspace.",
      ],
      [
        "Where it is stored",
        "Application records are kept in our database. Uploaded documents and generated salary slips are stored with a third-party file storage provider.",
      ],
      [
        "How we protect it",
        "Passwords are hashed, every request is checked for a signed-in user and role, input is validated, and signing out ends the session.",
      ],
      ["Contact", `For privacy questions, email ${SUPPORT_EMAIL}.`],
    ],
  },
  terms: {
    eyebrow: "Terms & conditions",
    title: "Terms for using Leanport HR",
    description: "The expected use of the Leanport HR website and service.",
    sections: [
      [
        "Use of the service",
        "Leanport HR is intended for company onboarding, employee administration, leave management, salary records, document management, notifications, dashboards, reports and settings.",
      ],
      [
        "Account responsibility",
        "Company admins are responsible for creating authorised users, keeping employee records accurate, managing access and protecting sign-in details.",
      ],
      [
        "Employee and salary records",
        "Salary and employee data entered into the service should be accurate and authorised by the company. Salary slips and reports are generated from the data stored in the service.",
      ],
      [
        "Acceptable use",
        "Users must not upload unlawful content, attempt unauthorised access, bypass role boundaries, disrupt the service or misuse employee data.",
      ],
      [
        "Scope of the service",
        "Features are provided as described on this website. For example, the Time logs screen does not currently save attendance records.",
      ],
      ["Contact", `For questions about these terms, email ${SUPPORT_EMAIL}.`],
    ],
  },
  cookies: {
    eyebrow: "Cookie policy",
    title: "Cookies and browser storage",
    description: "How Leanport HR uses essential browser storage to keep you signed in and remember your choices.",
    sections: [
      [
        "Essential storage",
        "When you sign in, your browser stores your account details and a sign-in token so you stay signed in and each request can be checked.",
      ],
      [
        "Your consent choice",
        "On the public website you can accept or reject optional storage, or manage your choices. Your choice is saved in your browser (as leanport_cookie_consent) so the banner doesn't appear on every page.",
      ],
      [
        "Sessions",
        "Signing out ends your session on our server. If a session is no longer valid, you'll be asked to sign in again.",
      ],
      [
        "Why storage is needed",
        "It keeps you signed in, protects pages by role, and lets admins, light admins and employees use their own workspaces.",
      ],
      [
        "Third-party services",
        "We use a file storage provider and an email service. They may keep their own operational logs under their own policies.",
      ],
      [
        "Managing storage",
        "You can clear your browser storage at any time, but this will sign you out. You can change your cookie choices from Cookie settings in the footer.",
      ],
      ["Contact", `For questions about cookies or browser storage, email ${SUPPORT_EMAIL}.`],
    ],
  },
};

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const LegalPage = ({ type }) => {
  const page = legalSections[type];
  usePageMeta({ title: page.eyebrow, description: page.description });

  return (
    <>
      <PageHero eyebrow={page.eyebrow} title={page.title} description={page.description} actions={false} />
      <section className="mk-section mk-section--surface" aria-label={page.eyebrow}>
        <div className="mk-container">
          <div className="mk-narrow !mx-0">
            <nav aria-label="Contents" className="mk-callout">
              <h2 className="mk-overline">Contents</h2>
              <ol className="mt-3 flex list-decimal flex-col gap-1.5 pl-5">
                {page.sections.map(([heading]) => (
                  <li key={heading} className="mk-small">
                    <a href={`#${slug(heading)}`} className="mk-link">
                      {heading}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
            <div className="mt-10 flex flex-col gap-8">
              {page.sections.map(([heading, text]) => (
                <section key={heading} id={slug(heading)} className="mk-anchor" aria-labelledby={`${slug(heading)}-title`}>
                  <h2 id={`${slug(heading)}-title`} className="mk-h3">
                    {heading}
                  </h2>
                  <p className="mk-body mt-3">{text}</p>
                </section>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export const CompanyPrivacyPolicy = () => <LegalPage type="privacy" />;
export const CompanyTermsConditions = () => <LegalPage type="terms" />;
export const CompanyCookiePolicy = () => <LegalPage type="cookies" />;
