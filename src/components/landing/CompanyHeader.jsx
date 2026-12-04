import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Bell,
  CalendarCheck,
  ChevronDown,
  CircleDollarSign,
  Clock,
  FolderCheck,
  Menu,
  Settings2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { BrandMark } from "../marketing";

const productMenu = [
  { name: "Leave management", description: "Requests, approvals and automatic balances.", href: "/company/features#leave", icon: CalendarCheck },
  { name: "Employee records", description: "Profiles, history, suspend and reactivate.", href: "/company/features#directory", icon: Users },
  { name: "Salary & payroll", description: "Monthly salaries and PDF salary slips.", href: "/company/features#payroll", icon: CircleDollarSign },
  { name: "Documents", description: "Categorised uploads for every employee.", href: "/company/features#documents", icon: FolderCheck },
  { name: "Notifications", description: "Real-time and stored alerts for every role.", href: "/company/features", icon: Bell },
  { name: "Time logs", description: "Clock in, clock out and monthly summaries.", href: "/company/features", icon: Clock },
  { name: "Reports & dashboards", description: "Metrics, CSV downloads and email reports.", href: "/company/features#analytics", icon: BarChart3 },
  { name: "Company settings", description: "Departments, designations, leave types and more.", href: "/company/features#settings", icon: Settings2 },
];

const navigation = [
  { name: "Product", submenu: productMenu, href: "/company/features" },
  { name: "Services", href: "/company/services" },
  { name: "Pricing", href: "/company/pricing" },
  { name: "Why us", href: "/company/why-us" },
  { name: "About", href: "/company/about" },
  { name: "Contact", href: "/company/contact" },
];

const CompanyHeader = () => {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [mobileProductOpen, setMobileProductOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();
  const productRef = useRef(null);
  const closeTimer = useRef(null);

  const dashboardPath = user
    ? user.role === "employee"
      ? "/employee/dashboard"
      : "/admin/dashboard"
    : null;

  const isActive = (href) => location.pathname === href;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setMenuOpen(false);
    setProductOpen(false);
    setMobileProductOpen(false);
  }, [location.pathname, location.hash]);

  // Escape / outside click closes the product dropdown
  useEffect(() => {
    if (!productOpen) return undefined;
    const onKey = (e) => e.key === "Escape" && setProductOpen(false);
    const onClick = (e) => {
      if (productRef.current && !productRef.current.contains(e.target)) setProductOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [productOpen]);

  // Lock page scroll while the mobile menu is open; Escape closes it
  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const openProduct = () => {
    window.clearTimeout(closeTimer.current);
    setProductOpen(true);
  };
  const closeProductSoon = () => {
    closeTimer.current = window.setTimeout(() => setProductOpen(false), 120);
  };

  return (
    <>
      <a href="#main-content" className="mk-skip">
        Skip to content
      </a>
      <header className={`mk-header ${scrolled || menuOpen ? "is-scrolled" : ""}`}>
        <nav className="mk-container flex h-16 items-center justify-between gap-4" aria-label="Main">
          <BrandMark />

          {/* Desktop navigation */}
          <ul className="hidden items-center gap-1 lg:flex">
            {navigation.map((item) =>
              item.submenu ? (
                <li
                  key={item.name}
                  ref={productRef}
                  className="relative"
                  onMouseEnter={openProduct}
                  onMouseLeave={closeProductSoon}
                >
                  <button
                    type="button"
                    className={`mk-navlink ${location.pathname === item.href ? "is-active" : ""}`}
                    aria-expanded={productOpen}
                    aria-controls="product-menu"
                    onClick={(e) =>
                      // Keyboard (detail 0) toggles; a mouse click after hover keeps it open.
                      e.detail === 0 ? setProductOpen((o) => !o) : openProduct()
                    }
                  >
                    {item.name}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${productOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id="product-menu"
                    className={`absolute left-1/2 top-full w-[640px] -translate-x-1/2 pt-3 transition-all duration-150 ${
                      productOpen ? "visible translate-y-0 opacity-100" : "invisible -translate-y-1 opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-lg">
                      <ul className="grid grid-cols-2 gap-1 p-3">
                        {item.submenu.map((sub) => (
                          <li key={sub.name}>
                            <Link
                              to={sub.href}
                              tabIndex={productOpen ? 0 : -1}
                              className="mk-focus group flex items-start gap-3 rounded-lg p-3 transition-colors hover:bg-lp-hover"
                            >
                              <span className="mk-icon !h-9 !w-9 group-hover:bg-lp-primary group-hover:text-white">
                                <sub.icon className="!h-4 !w-4" aria-hidden="true" />
                              </span>
                              <span>
                                <span className="block text-[14px] font-semibold text-lp-ink">{sub.name}</span>
                                <span className="mt-0.5 block text-[13px] leading-[18px] text-lp-ink-muted">
                                  {sub.description}
                                </span>
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <div className="flex items-center justify-between border-t border-lp-border bg-lp-canvas px-6 py-3">
                        <span className="text-[13px] text-lp-ink-muted">New to Leanport HR? Set up in three steps.</span>
                        <Link
                          to="/company/features"
                          tabIndex={productOpen ? 0 : -1}
                          className="mk-focus inline-flex items-center gap-1 rounded text-[13px] font-semibold text-lp-primary-ink hover:underline"
                        >
                          All features <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.name}>
                  <Link
                    to={item.href}
                    className={`mk-navlink ${isActive(item.href) ? "is-active" : ""}`}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {item.name}
                  </Link>
                </li>
              )
            )}
          </ul>

          {/* Desktop actions */}
          <div className="hidden items-center gap-2 lg:flex">
            {dashboardPath ? (
              <Link to={dashboardPath} className="mk-btn mk-btn--primary mk-btn--sm">
                Go to dashboard
                <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="mk-btn mk-btn--ghost mk-btn--sm">
                  Sign in
                </Link>
                <Link to="/company/get-started" className="mk-btn mk-btn--primary mk-btn--sm">
                  Get started
                  <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            type="button"
            className="mk-focus inline-flex h-10 w-10 items-center justify-center rounded-md border border-lp-border bg-lp-surface text-lp-ink shadow-xs transition-colors hover:bg-lp-hover lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          className={`fixed inset-x-0 top-16 z-50 flex h-[calc(100vh-4rem)] h-[calc(100dvh-4rem)] flex-col bg-lp-surface lg:hidden ${
            menuOpen ? "" : "hidden"
          }`}
        >
          <div className="mk-container flex-1 overflow-y-auto py-4">
            <ul className="flex flex-col gap-1">
              {navigation.map((item) =>
                item.submenu ? (
                  <li key={item.name}>
                    <button
                      type="button"
                      onClick={() => setMobileProductOpen((o) => !o)}
                      aria-expanded={mobileProductOpen}
                      className="mk-focus flex w-full items-center justify-between rounded-md px-3 py-3 text-[16px] font-medium text-lp-ink hover:bg-lp-hover"
                    >
                      {item.name}
                      <ChevronDown
                        className={`h-5 w-5 text-lp-ink-subtle transition-transform ${mobileProductOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    {mobileProductOpen && (
                      <ul className="mb-2 mt-1 grid gap-1 sm:grid-cols-2">
                        {item.submenu.map((sub) => (
                          <li key={sub.name}>
                            <Link
                              to={sub.href}
                              className="mk-focus flex items-center gap-3 rounded-md px-3 py-2.5 hover:bg-lp-hover"
                            >
                              <span className="mk-icon !h-8 !w-8">
                                <sub.icon className="!h-4 !w-4" aria-hidden="true" />
                              </span>
                              <span className="text-[14px] font-medium text-lp-ink">{sub.name}</span>
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ) : (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className={`mk-focus block rounded-md px-3 py-3 text-[16px] font-medium hover:bg-lp-hover ${
                        isActive(item.href) ? "text-lp-primary-ink" : "text-lp-ink"
                      }`}
                    >
                      {item.name}
                    </Link>
                  </li>
                )
              )}
              <li>
                <Link to="/company/faq" className="mk-focus block rounded-md px-3 py-3 text-[16px] font-medium text-lp-ink hover:bg-lp-hover">
                  FAQ
                </Link>
              </li>
            </ul>
          </div>
          <div className="border-t border-lp-border bg-lp-surface">
            <div className="mk-container grid gap-2 py-4 sm:grid-cols-2">
              {dashboardPath ? (
                <Link to={dashboardPath} className="mk-btn mk-btn--primary sm:col-span-2">
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link to="/login" className="mk-btn mk-btn--secondary">
                    Sign in
                  </Link>
                  <Link to="/company/get-started" className="mk-btn mk-btn--primary">
                    Get started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default CompanyHeader;
