import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  CalendarCheck,
  ChevronDown,
  CircleDollarSign,
  FolderLock,
  Menu,
  Settings2,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { BrandMark } from "../marketing";

const productMenu = [
  {
    name: "Leave management",
    description: "Requests, approvals with reasons, and automatic balances.",
    href: "/company/features#leave",
    icon: CalendarCheck,
  },
  {
    name: "Salary & PDF slips",
    description: "Monthly payroll register, paid tracking, and slip downloads.",
    href: "/company/features#payroll",
    icon: CircleDollarSign,
  },
  {
    name: "People & profiles",
    description: "Directory, email invites, IDs, and suspend/reactivate.",
    href: "/company/features#directory",
    icon: Users,
  },
  {
    name: "Document vault",
    description: "Categorized employee file uploads up to 10 MB.",
    href: "/company/features#documents",
    icon: FolderLock,
  },
  {
    name: "Dashboards & reports",
    description: "Live metrics, yearly leave filters, and CSV exports.",
    href: "/company/features#analytics",
    icon: BarChart3,
  },
  {
    name: "Company settings",
    description: "Departments, leave types, currencies, and ID prefixes.",
    href: "/company/features#settings",
    icon: Settings2,
  },
];

const navigation = [
  { name: "Features", submenu: productMenu, href: "/company/features" },
  { name: "Pricing", href: "/company/pricing" },
  { name: "Security", href: "/company/security" },
  { name: "FAQ", href: "/company/faq" },
  { name: "About", href: "/company/about" },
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

  useEffect(() => {
    setMenuOpen(false);
    setProductOpen(false);
    setMobileProductOpen(false);
  }, [location.pathname, location.hash]);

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
        <nav className="mk-container mk-header__bar flex items-center justify-between gap-6" aria-label="Main">
          <BrandMark />

          {/* Desktop navigation */}
          <ul className="hidden flex-1 items-center gap-1 lg:flex">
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
                    onClick={(e) => (e.detail === 0 ? setProductOpen((o) => !o) : openProduct())}
                  >
                    {item.name}
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${productOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>

                  <div
                    id="product-menu"
                    className={`absolute left-0 top-full w-[620px] pt-2 transition-opacity duration-150 ${
                      productOpen ? "visible opacity-100" : "invisible opacity-0"
                    }`}
                  >
                    <div className="mk-menu">
                      <ul className="grid grid-cols-2 gap-1.5 p-2.5">
                        {item.submenu.map((sub) => {
                          const Icon = sub.icon;
                          return (
                            <li key={sub.name}>
                              <Link to={sub.href} tabIndex={productOpen ? 0 : -1} className="mk-menu__item mk-focus">
                                <span className="inline-flex h-9 w-9 flex-none items-center justify-center rounded-lg bg-[color:var(--mk-primary-soft)] text-[color:var(--mk-primary)]">
                                  <Icon className="h-4 w-4" aria-hidden="true" />
                                </span>
                                <span>
                                  <span className="mk-menu__title">{sub.name}</span>
                                  <span className="mk-menu__desc">{sub.description}</span>
                                </span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                      <div className="mk-menu__foot">
                        <span className="mk-caption">Ready in 3 steps with pre-built HR defaults.</span>
                        <Link
                          to="/company/features"
                          tabIndex={productOpen ? 0 : -1}
                          className="mk-link inline-flex items-center gap-1 text-[13px]"
                        >
                          Explore all features <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
          <div className="hidden items-center gap-2.5 lg:flex">
            {dashboardPath ? (
              <Link to={dashboardPath} className="mk-btn mk-btn--primary mk-btn--sm">
                Go to dashboard
                <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="mk-navlink">
                  Sign in
                </Link>
                <Link to="/company/get-started" className="mk-btn mk-btn--primary mk-btn--sm">
                  Get started
                  <ArrowRight className="mk-arrow h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            )}
          </div>

          {/* Mobile: sign in + menu toggle */}
          <div className="flex items-center gap-1 lg:hidden">
            {!dashboardPath && (
              <Link to="/login" className="mk-navlink">
                Sign in
              </Link>
            )}
            <button
              type="button"
              className="mk-iconbtn"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
            >
              {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </nav>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          className={`fixed inset-x-0 top-16 z-50 flex h-[calc(100vh-4rem)] h-[calc(100dvh-4rem)] flex-col bg-[color:var(--mk-surface)] lg:hidden ${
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
                      className="mk-mobilenav__link"
                    >
                      {item.name}
                      <ChevronDown
                        className={`h-5 w-5 transition-transform ${mobileProductOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </button>
                    {mobileProductOpen && (
                      <ul className="mb-2 ml-3 mt-1 flex flex-col gap-1 border-l border-[color:var(--mk-line)] pl-2">
                        {item.submenu.map((sub) => (
                          <li key={sub.name}>
                            <Link to={sub.href} className="mk-mobilenav__link text-[15px]">
                              {sub.name}
                            </Link>
                          </li>
                        ))}
                        <li>
                          <Link to="/company/features" className="mk-mobilenav__link text-[15px] text-[color:var(--mk-primary)]">
                            Explore all features
                          </Link>
                        </li>
                      </ul>
                    )}
                  </li>
                ) : (
                  <li key={item.name}>
                    <Link
                      to={item.href}
                      aria-current={isActive(item.href) ? "page" : undefined}
                      className="mk-mobilenav__link"
                    >
                      {item.name}
                    </Link>
                  </li>
                )
              )}
              <li>
                <Link
                  to="/company/contact"
                  aria-current={isActive("/company/contact") ? "page" : undefined}
                  className="mk-mobilenav__link"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
          <div className="border-t border-[color:var(--mk-line)] bg-[color:var(--mk-surface)]">
            <div className="mk-container grid gap-2 py-4 sm:grid-cols-2">
              {dashboardPath ? (
                <Link to={dashboardPath} className="mk-btn mk-btn--primary sm:col-span-2">
                  Go to dashboard
                </Link>
              ) : (
                <>
                  <Link to="/company/get-started" className="mk-btn mk-btn--primary">
                    Create your workspace
                  </Link>
                  <Link to="/login" className="mk-btn mk-btn--secondary">
                    Sign in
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
