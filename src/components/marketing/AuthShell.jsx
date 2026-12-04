import { Link } from "react-router-dom";
import { CalendarCheck, Check, CircleDollarSign, Users } from "lucide-react";
import { BrandMark } from ".";

/*
 * Split-screen shell for Login and Signup.
 * Left: brand panel (desktop only). Right: top bar, form, footer.
 */
const AuthShell = ({
  title,
  subtitle,
  points = [],
  topAction,
  wide = false,
  panelFooter,
  children,
}) => {
  const year = new Date().getFullYear();

  return (
    <div className="mk-auth">
      <aside className="mk-auth__panel" aria-label="About Leanport HR">
        <BrandMark inverted />

        <div className="max-w-[460px]">
          <p className="m-0 text-[32px] font-semibold leading-[40px] tracking-[-0.02em] text-white xl:text-[36px] xl:leading-[44px]">
            {title}
          </p>
          {subtitle && <p className="mt-4 text-[16px] leading-7 text-white/75">{subtitle}</p>}

          {points.length > 0 && (
            <ul className="mt-8 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex items-start gap-3 text-[15px] leading-6 text-white/90">
                  <span className="mt-0.5 inline-flex h-5 w-5 flex-none items-center justify-center rounded-full bg-white/15">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          )}

          {/* Illustrative snapshot */}
          <div className="mk-glass mt-10 p-4" aria-hidden="true">
            <div className="flex items-center justify-between text-[12px] text-white/60">
              <span>This month at a glance</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Live
              </span>
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {[
                [Users, "148", "Employees"],
                [CalendarCheck, "12", "Leave requests"],
                [CircleDollarSign, "131", "Slips issued"],
              ].map(([Icon, value, label]) => (
                <div key={label} className="rounded-md bg-white/5 p-3 ring-1 ring-white/10">
                  <Icon className="h-4 w-4 text-sky-300" />
                  <div className="mt-2 text-[20px] font-semibold tabular-nums text-white">{value}</div>
                  <div className="text-[11px] text-white/60">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="text-[13px] text-white/60">{panelFooter || "Trusted HR workflows, built for growing teams."}</div>
      </aside>

      <main className="mk-auth__main" id="main-content">
        <div className="flex items-center justify-between gap-4">
          <BrandMark className="lg:invisible" />
          {topAction && <div className="text-right text-[14px] text-lp-ink-muted">{topAction}</div>}
        </div>

        <div className="mk-auth__body">
          <div className={`mk-auth__card ${wide ? "mk-auth__card--wide" : ""}`}>{children}</div>
        </div>

        <footer className="flex flex-col items-center justify-between gap-2 text-[13px] text-lp-ink-subtle sm:flex-row">
          <span>© {year} Leanport HR</span>
          <nav aria-label="Legal" className="flex gap-4">
            <Link to="/company/privacy-policy" className="hover:text-lp-ink">Privacy</Link>
            <Link to="/company/terms-conditions" className="hover:text-lp-ink">Terms</Link>
            <Link to="/company/contact" className="hover:text-lp-ink">Help</Link>
          </nav>
        </footer>
      </main>
    </div>
  );
};

export default AuthShell;
