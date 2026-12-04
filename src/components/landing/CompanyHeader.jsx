import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  Building, 
  CircleQuestionMark, 
  LogIn, 
  Globe, 
  Menu, 
  X, 
  ChevronDown,
  Calendar,
  Users,
  Clock,
  ShieldCheck,
  BarChart3,
  Zap,
  ArrowRight
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";

const CompanyHeader = () => {
  const [isSticky, setIsSticky] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const location = useLocation();
  const { user } = useAuth();

  const navigation = [
    { 
      name: "Features", 
      href: "/company/features",
      submenu: [
        { 
          name: "Leave Management", 
          description: "Automate leave requests and approvals with ease.",
          href: "/company/features#leave",
          icon: Calendar,
          color: "text-lp-primary-ink",
          bg: "bg-lp-primary-soft"
        },
        { 
          name: "Employee Directory", 
          description: "Centralized database for all your workforce info.",
          href: "/company/features#directory",
          icon: Users,
          color: "text-lp-info",
          bg: "bg-lp-info-soft"
        },
        { 
          name: "Attendance Tracking", 
          description: "Employee time-log UI for clock-in, clock-out, and monthly summaries.",
          href: "/company/features#analytics",
          icon: Clock,
          color: "text-lp-success",
          bg: "bg-lp-success-soft"
        },
        { 
          name: "Performance Analytics", 
          description: "Detailed insights into workforce productivity.",
          href: "/company/features#analytics",
          icon: BarChart3,
          color: "text-lp-warning",
          bg: "bg-lp-warning-soft"
        },
        { 
          name: "Policy Compliance", 
          description: "Ensure your company stays within legal bounds.",
          href: "/company/why-us",
          icon: ShieldCheck,
          color: "text-lp-danger",
          bg: "bg-lp-danger-soft"
        },
        { 
          name: "Smart Automation", 
          description: "Automated setup, leave balances, notifications, and monthly reports.",
          href: "/company/services",
          icon: Zap,
          color: "text-lp-accent-ink",
          bg: "bg-lp-accent-soft"
        },
      ]
    },
    { name: "About", href: "/company/about" },
    { name: "Services", href: "/company/services" },
    { name: "Pricing", href: "/company/pricing" },
    { name: "FAQ", href: "/company/faq" },
    { name: "Contact", href: "/company/contact" },
  ];

  const isActive = (href) => {
    return location.pathname === href;
  };

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 20);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMenuOpen(false);
    setFeaturesOpen(false);
  }, [location.pathname]);

  return (
    <header className="w-full relative z-[100]">
      {/* Top Header Row */}
      <div className="bg-lp-sidebar text-lp-sidebar-muted py-2.5 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="max-w-8xl mx-auto xl:mx-60 flex justify-between items-center text-[13px] font-medium">
          <div className="hidden lg:block">
            <p className="text-lp-sidebar-muted font-graphik">
              <span className="text-lp-sidebar-accent font-semibold mr-2">New:</span> 
              Empowering your workforce with smart leave management solutions.
            </p>
          </div>
          <div className="flex items-center space-x-6 w-full lg:w-auto justify-between lg:justify-end">
            <div className="flex items-center space-x-4 sm:space-x-6">
                <button className="flex items-center space-x-1.5 hover:text-white transition-colors">
                    <Globe className="h-4 w-4" />
                    <span className="xs:inline">English</span>
                    <ChevronDown className="h-3 w-3" />
                </button>
                <Link to="/company/contact" className="flex items-center space-x-1.5 hover:text-white transition-colors">
                    <CircleQuestionMark className="h-4 w-4" />
                    <span className="xs:inline">Support</span>
                </Link>
            </div>
            {!user && (
                <Link to="/login" className="flex items-center space-x-1.5 text-lp-sidebar-ink hover:text-lp-sidebar-accent transition-colors">
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <nav
        className={`w-full transition-all duration-300 border-b border-transparent
        ${
          isSticky
            ? "fixed top-0 left-0 bg-lp-surface/90 backdrop-blur-xl shadow-xs border-lp-border py-3"
            : "bg-lp-surface py-5"
        }`}
      >
        <div className="max-w-8xl mx-auto xl:mx-60 px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo */}
          <Link to="/company" className="flex items-center space-x-2 group shrink-0">
            <div className="p-2 bg-lp-primary rounded-md transition-colors group-hover:bg-lp-primary-hover">
                <Building className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
            </div>
            <span className="text-xl sm:text-2xl font-semibold text-lp-ink tracking-[-0.02em] font-graphik">
                Leanport <span className="text-lp-primary">HR</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-4 lg:space-x-8">
            <div className="flex items-center">
              {navigation.map((item) => (
                <div key={item.name} className="relative group/nav">
                  {item.submenu ? (
                    <div className="relative">
                        <button
                        className={`flex items-center space-x-1 px-3 lg:px-4 h-10 rounded-md text-[15px] font-medium transition-colors font-graphik
                            ${isActive(item.href) ? "text-lp-primary-ink bg-lp-primary-soft" : "text-lp-ink-muted hover:text-lp-ink hover:bg-lp-hover"}`}
                        >
                            <span>{item.name}</span>
                            <ChevronDown className="h-4 w-4 transition-transform group-hover/nav:rotate-180" />
                        </button>
                        
                        {/* Mega Dropdown */}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 pt-4 invisible group-hover/nav:visible opacity-0 group-hover/nav:opacity-100 transition-all duration-300 transform scale-95 group-hover/nav:scale-100 z-50">
                            <div className="w-[940px] bg-lp-surface rounded-lg shadow-md border border-lp-border overflow-hidden">
                                <div className="p-6 grid grid-cols-3 gap-x-6 gap-y-4">
                                    {item.submenu.map((sub) => (
                                    <Link
                                        key={sub.name}
                                        to={sub.href}
                                        className="flex items-start space-x-4 p-4 rounded-md hover:bg-lp-hover transition-colors group/item"
                                    >
                                        <div className={`p-2.5 rounded-full ${sub.bg} ${sub.color} shrink-0`}>
                                            <sub.icon className="h-5 w-5" />
                                        </div>
                                        <div className="flex-1">
                                            <div className="text-sm font-semibold text-lp-ink mb-1 flex items-center justify-between">
                                                <span className="font-graphik">{sub.name}</span>
                                                <ArrowRight className="h-3 w-3 text-lp-primary-ink opacity-0 group-hover/item:opacity-100 -translate-x-2 group-hover/item:translate-x-0 transition-transform" />
                                            </div>
                                            <p className="text-[13px] leading-[18px] text-lp-ink-muted font-graphik">{sub.description}</p>
                                        </div>
                                    </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                  ) : (
                    <Link
                      to={item.href}
                      className={`inline-flex items-center px-3 lg:px-4 h-10 rounded-md text-[15px] font-medium transition-colors font-graphik
                        ${isActive(item.href)
                            ? "text-lp-primary-ink bg-lp-primary-soft"
                            : "text-lp-ink-muted hover:text-lp-ink hover:bg-lp-hover"
                        }`}
                    >
                      {item.name}
                    </Link>
                  )}
                </div>
              ))}
            </div>

            {/* CTA Button */}
            <Link
              to={user ? (user.role === "employee" ? "/employee/dashboard" : "/admin/dashboard") : "/company/get-started"}
              className="inline-flex h-10 items-center px-5 bg-lp-primary text-white rounded-full font-medium text-sm shadow-[0_1px_2px_rgba(37,99,235,.25)] hover:bg-lp-primary-hover transition-colors whitespace-nowrap font-graphik"
            >
              {user ? "Dashboard" : "Get Started"}
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-md border border-lp-border bg-lp-surface text-lp-ink shadow-xs transition-colors hover:bg-lp-hover"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        <div
          className={`md:hidden absolute top-full left-0 w-full bg-lp-surface border-b border-lp-border shadow-md transition-all duration-300 ease-in-out overflow-hidden z-50
          ${menuOpen ? "max-h-[90vh] opacity-100" : "max-h-0 opacity-0"}`}
        >
          <div className="px-6 py-8 flex flex-col space-y-2 overflow-y-auto">
            {navigation.map((item) => (
              <div key={item.name} className="flex flex-col">
                {item.submenu ? (
                  <>
                    <button
                      onClick={() => setFeaturesOpen(!featuresOpen)}
                      className={`flex items-center justify-between text-base font-medium p-3 rounded-md transition-colors ${
                        featuresOpen ? "bg-lp-primary-soft text-lp-primary-ink" : "text-lp-ink-muted hover:bg-lp-hover"
                      }`}
                    >
                      <span className="font-graphik">{item.name}</span>
                      <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${featuresOpen ? "rotate-180" : ""}`} />
                    </button>
                    <div className={`overflow-hidden transition-all duration-500 ease-in-out ${featuresOpen ? "max-h-[600px] opacity-100" : "max-h-0 opacity-0"}`}>
                      <div className="grid grid-cols-1 gap-2 pl-4 pr-2 py-2 mt-2">
                        {item.submenu.map((sub) => (
                          <Link
                            key={sub.name}
                            to={sub.href}
                            className="flex items-center space-x-4 p-3 rounded-md hover:bg-lp-hover active:bg-lp-sunken transition-colors"
                          >
                            <div className={`p-2.5 rounded-full ${sub.bg} ${sub.color} shrink-0`}>
                              <sub.icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                                <div className="text-sm font-semibold text-lp-ink font-graphik">{sub.name}</div>
                                <div className="text-xs text-lp-ink-subtle font-graphik line-clamp-1">{sub.description}</div>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <Link
                    to={item.href}
                    className={`text-base font-medium p-3 rounded-md transition-colors ${
                      isActive(item.href) ? "bg-lp-primary-soft text-lp-primary-ink" : "text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink"
                    } font-graphik`}
                  >
                    {item.name}
                  </Link>
                )}
              </div>
            ))}
            <div className="pt-6 border-t border-lp-border mt-6 pb-2">
                <Link
                to={user ? (user.role === "employee" ? "/employee/dashboard" : "/admin/dashboard") : "/company/get-started"}
                className="w-full inline-flex justify-center items-center h-12 px-6 bg-lp-primary text-white rounded-full font-medium text-[15px] shadow-[0_1px_2px_rgba(37,99,235,.25)] hover:bg-lp-primary-hover transition-colors font-graphik"
                >
                {user ? "Go to Dashboard" : "Get Started Now"}
                </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Sticky Spacer */}
      {isSticky && <div className="h-[80px]" />}
    </header>
  );
};

export default CompanyHeader;
