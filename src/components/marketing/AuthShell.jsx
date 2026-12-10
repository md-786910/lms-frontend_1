import { Link } from "react-router-dom";
import { Check } from "lucide-react";
import { BrandMark } from ".";
import ScreenshotFrame from "./ScreenshotFrame";

/*
 * Split-screen shell for sign-in, signup and password pages.
 * Left (desktop only): quiet sunken panel with the brand, a serif title, a few
 * plain points and an optional product preview. Right: top bar, form, footer.
 * No stats or claims live here; pages pass in only what is true.
 */
const AuthShell = ({
  title,
  subtitle,
  points = [],
  preview,
  topAction,
  wide = false,
  panelFooter,
  children,
}) => {
  const year = new Date().getFullYear();

  return (
    <div className="mk-auth">
      <aside className="mk-auth__panel" aria-label="About Leanport HR">
        <BrandMark />

        <div className="max-w-[480px]">
          <p className="mk-auth__title">{title}</p>
          {subtitle && <p className="mk-lead mt-4">{subtitle}</p>}

          {points.length > 0 && (
            <ul className="mk-checklist mt-8">
              {points.map((p) => (
                <li key={p}>
                  <Check aria-hidden="true" />
                  {p}
                </li>
              ))}
            </ul>
          )}

          {preview && (
            <div className="mt-10" aria-hidden="true">
              <ScreenshotFrame view={preview} />
            </div>
          )}
        </div>

        {panelFooter ? <p className="mk-caption">{panelFooter}</p> : <span />}
      </aside>

      <main className="mk-auth__main" id="main-content">
        <div className="flex min-h-11 items-center justify-between gap-4">
          <BrandMark className="lg:invisible" />
          {topAction && <div className="text-right text-[14px] text-[color:var(--mk-muted)]">{topAction}</div>}
        </div>

        <div className="mk-auth__body">
          <div className={`mk-auth__card ${wide ? "mk-auth__card--wide" : ""}`}>{children}</div>
        </div>

        <footer className="flex flex-col items-center justify-between gap-2 text-[13px] text-[color:var(--mk-subtle)] sm:flex-row">
          <span>© {year} Leanport HR</span>
          <nav aria-label="Legal" className="flex gap-1">
            <Link to="/company/privacy-policy" className="mk-footer__link px-2">
              Privacy
            </Link>
            <Link to="/company/terms-conditions" className="mk-footer__link px-2">
              Terms
            </Link>
            <Link to="/company/contact" className="mk-footer__link px-2">
              Help
            </Link>
          </nav>
        </footer>
      </main>
    </div>
  );
};

export default AuthShell;
