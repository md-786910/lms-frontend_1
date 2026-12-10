import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";

const ClosingCta = ({
  title = "Ready to simplify your HR operations?",
  description = "Set up your company in three quick steps. Departments, leave types, currencies, and document categories are ready on day one.",
  id,
}) => (
  <section id={id} className="mk-section mk-section--surface" aria-labelledby="closing-cta-title">
    <div className="mk-container">
      <div className="relative overflow-hidden rounded-3xl border border-blue-200/80 bg-gradient-to-br from-blue-600 via-blue-600 to-sky-600 px-6 py-12 text-center text-white shadow-xl sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-sky-300/20 blur-2xl"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-[660px]">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-[12px] font-semibold uppercase tracking-wider text-white/95 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Get started in minutes
          </span>
          <h2 id="closing-cta-title" className="mt-4 font-[var(--mk-font-display)] text-3xl font-bold tracking-tight text-white sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-[560px] text-[16px] leading-relaxed text-blue-50 sm:text-[17px]">
            {description}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/company/get-started"
              className="mk-btn mk-btn--lg w-full bg-white text-[color:var(--mk-primary)] shadow-md hover:bg-blue-50 sm:w-auto"
            >
              Create your workspace
              <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/company/contact"
              className="mk-btn mk-btn--lg w-full border border-white/35 bg-white/10 text-white hover:bg-white/20 sm:w-auto"
            >
              Talk to us
            </Link>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default ClosingCta;
