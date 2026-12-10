/**
 * LeanPort HR — friendly UI kit (presentational only; styles in src/styles/friendly.css).
 *
 * Tones: "blue" | "green" | "orange" | "red" | "violet" | "teal" | "sky" | "pink" | "amber" | "slate"
 * Section tones used across the app:
 *   Dashboard = blue · Employees/People = violet · Leave = green · Salary = amber
 *   Time & attendance = sky · Profile = teal · Settings = slate · Users = pink
 */

import { ChevronDown } from "lucide-react";

const cx = (...parts) => parts.filter(Boolean).join(" ");

/** Friendly page header: colored icon, eyebrow, big title, helpful subtitle, actions, optional right-side content. */
export const PageHero = ({ tone = "blue", icon: Icon, eyebrow, title, subtitle, actions, aside, className }) => (
  <section className={cx("lp-pagehero", `lp-tone--${tone}`, className)}>
    <div className="lp-pagehero__main">
      {Icon && (
        <span className="lp-pagehero__icon" aria-hidden="true">
          <Icon />
        </span>
      )}
      <div className="min-w-0">
        {eyebrow && <p className="lp-pagehero__eyebrow">{eyebrow}</p>}
        <h1 className="lp-pagehero__title">{title}</h1>
        {subtitle && <p className="lp-pagehero__sub">{subtitle}</p>}
        {actions && aside && <div className="lp-pagehero__actions mt-3">{actions}</div>}
      </div>
    </div>
    {actions && !aside && <div className="lp-pagehero__actions lp-pagehero__actions--end">{actions}</div>}
    {aside && <div className="lp-pagehero__aside">{aside}</div>}
  </section>
);

/** Colorful stat card. Pass onClick to make the whole tile a button. */
export const StatTile = ({ tone = "blue", icon: Icon, label, value, note, onClick, className }) => {
  const Comp = onClick ? "button" : "div";
  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={cx("lp-stattile", `lp-tone--${tone}`, onClick && "is-clickable", className)}
    >
      <div className="lp-stattile__top">
        <p className="lp-stattile__label">{label}</p>
        {Icon && (
          <span className="lp-stattile__icon" aria-hidden="true">
            <Icon />
          </span>
        )}
      </div>
      <p className="lp-stattile__value">{value}</p>
      {note && <p className="lp-stattile__note">{note}</p>}
    </Comp>
  );
};

/** Small colored icon square. */
export const IconTile = ({ tone = "blue", icon: Icon, size, className }) => (
  <span className={cx("lp-icontile", size === "sm" && "lp-icontile--sm", `lp-tone--${tone}`, className)} aria-hidden="true">
    {Icon && <Icon />}
  </span>
);

/** Card section header: colored icon + title + subtitle + right-side actions. */
export const SectionHeader = ({ tone = "blue", icon, title, subtitle, actions, className }) => (
  <div className={cx("lp-sectionhead", className)}>
    <div className="lp-sectionhead__main">
      {icon && <IconTile tone={tone} icon={icon} />}
      <div className="min-w-0">
        <h2 className="lp-sectionhead__title">{title}</h2>
        {subtitle && <p className="lp-sectionhead__sub">{subtitle}</p>}
      </div>
    </div>
    {actions && <div className="lp-sectionhead__actions">{actions}</div>}
  </div>
);

/** Friendly tip / guidance strip. */
export const Hint = ({ tone = "blue", icon: Icon, children, className }) => (
  <div className={cx("lp-hint", `lp-tone--${tone}`, className)}>
    {Icon && <Icon aria-hidden="true" />}
    <div className="min-w-0">{children}</div>
  </div>
);

/** Friendly empty state. */
export const FriendlyEmpty = ({ tone = "blue", icon: Icon, title, description, action, className }) => (
  <div className={cx("lp-friendlyempty", `lp-tone--${tone}`, className)}>
    {Icon && (
      <span className="lp-friendlyempty__icon" aria-hidden="true">
        <Icon />
      </span>
    )}
    {title && <p className="lp-friendlyempty__title">{title}</p>}
    {description && <p className="lp-friendlyempty__desc">{description}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

/**
 * Plain-language "how this is worked out" panel. Collapsed by default, opens on click
 * (native <details>, so it works with keyboard and screen readers without state).
 * steps: array of strings / nodes, shown as a numbered list.
 */
export const HowItWorks = ({ title = "How this is worked out", steps = [], footnote, defaultOpen = false, className }) => (
  <details className={cx("lp-how", className)} open={defaultOpen || undefined}>
    <summary className="lp-how__summary">
      <span className="lp-how__q" aria-hidden="true">?</span>
      <span className="min-w-0 flex-1">{title}</span>
      <ChevronDown className="lp-how__chev" aria-hidden="true" />
    </summary>
    <ol className="lp-how__steps">
      {steps.filter(Boolean).map((step, index) => (
        <li key={index}>
          <b aria-hidden="true">{index + 1}</b>
          <div className="min-w-0">{step}</div>
        </li>
      ))}
    </ol>
    {footnote && <p className="lp-how__foot">{footnote}</p>}
  </details>
);
