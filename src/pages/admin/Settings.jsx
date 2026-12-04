import { ShieldCheck, Sparkles, SlidersHorizontal } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import settingTabs from "../../data/settingTab";
import { Card, CardContent } from "@/components/ui/card";
import { PageHero, IconTile } from "@/components/kit";

// Presentational only: a soft color per settings area for the sub-nav icons.
const navTones = {
  company: "blue",
  departments: "violet",
  designations: "pink",
  "document-category": "orange",
  leave: "green",
  prefix: "sky",
  currency: "amber",
  templates: "teal",
  "reset-password": "slate",
};

const Settings = ({ children }) => {
  const location = useLocation();
  const activePath = location.pathname.toLowerCase();

  return (
    <div className="space-y-4 pb-4">
      {/* Hero / Page header */}
      <PageHero
        tone="slate"
        icon={SlidersHorizontal}
        title="Company settings"
        subtitle="Set up your company, departments, leave types and templates."
      />

      {/* Two-column settings: section menu + routed form panel */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[240px_minmax(0,1fr)]">
        <nav
          aria-label="Configuration areas"
          className="lp-subnav lg:sticky lg:top-[calc(var(--lp-header-height)+24px)]"
        >
          <p className="hidden px-3 pb-1 pt-2 text-xs font-semibold text-lp-ink-muted lg:block">
            What would you like to set up?
          </p>
          {settingTabs?.map((tab) => {
            const isActive =
              activePath === tab.link.toLowerCase() ||
              activePath.startsWith(`${tab.link.toLowerCase()}/`);
            const Icon = tab.icon;

            return (
              <NavLink
                to={tab.link}
                key={tab.id}
                className={`lp-subnav__item h-11 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lp-focus ${
                  isActive ? "is-active" : ""
                }`}
              >
                <IconTile
                  tone={navTones[tab.id] || "slate"}
                  icon={Icon}
                  size="sm"
                  className="[&>svg]:!text-[var(--t-strong)]"
                />
                <span className={isActive ? "font-semibold" : undefined}>{tab.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Routed content */}
        {children && <div className="min-w-0 space-y-4">{children}</div>}
      </div>
    </div>
  );
};

export default Settings;
