import { Mail, MapPin, Phone, ArrowRight } from "lucide-react";
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";
import { BrandMark } from "../marketing";

const footerLinks = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/company/features" },
      { name: "Services", href: "/company/services" },
      { name: "Pricing", href: "/company/pricing" },
      { name: "Get started", href: "/company/get-started" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About us", href: "/company/about" },
      { name: "Why Leanport", href: "/company/why-us" },
      { name: "Contact us", href: "/company/contact" },
      { name: "FAQ", href: "/company/faq" },
    ],
  },
  {
    title: "Resources",
    links: [
      { name: "Sign in", href: "/login" },
      { name: "Forgot password", href: "/forgot-password" },
      { name: "Product FAQ", href: "/company/faq" },
      { name: "Support", href: "/company/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy policy", href: "/company/privacy-policy" },
      { name: "Terms & conditions", href: "/company/terms-conditions" },
      { name: "Cookie policy", href: "/company/cookie-policy" },
      { name: "Security", href: "/company/why-us" },
    ],
  },
];

const socialLinks = [
  { icon: FaFacebook, href: "#", label: "Facebook" },
  { icon: FaTwitter, href: "#", label: "Twitter" },
  { icon: FaLinkedin, href: "#", label: "LinkedIn" },
  { icon: FaInstagram, href: "#", label: "Instagram" },
];

const CompanyFooter = () => {
  const currentYear = new Date().getFullYear();

  const openCookieSettings = () => {
    window.dispatchEvent(new Event("leanport-open-cookie-settings"));
  };

  return (
    <footer className="bg-lp-sidebar text-lp-sidebar-muted" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mk-container pb-8 pt-14 md:pt-16">
        {/* Newsletter-style CTA row */}
        <div className="flex flex-col gap-6 border-b border-white/10 pb-10 md:flex-row md:items-center md:justify-between">
          <div>
            <BrandMark inverted />
            <p className="mt-3 max-w-[420px] text-[14px] leading-6">
              Company setup, employees, leave, salary records, documents and notifications in one
              focused HR workspace.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link to="/company/get-started" className="mk-btn mk-btn--primary">
              Create your company account
              <ArrowRight className="mk-arrow h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/login"
              className="mk-btn border-white/20 bg-transparent text-lp-sidebar-ink hover:bg-white/10"
            >
              Sign in
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 py-10 md:grid-cols-4 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <ul className="space-y-3 text-[14px]">
              <li className="flex items-center gap-2.5 break-all">
                <Mail className="h-4 w-4 shrink-0 text-lp-sidebar-accent" aria-hidden="true" />
                <a href="mailto:support@leanporthr.com" className="hover:text-lp-sidebar-ink">
                  support@leanporthr.com
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-lp-sidebar-accent" aria-hidden="true" />
                <span>+1 (555) 000-0000</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-lp-sidebar-accent" aria-hidden="true" />
                <span>123 Business Ave, Tech City, TC 45678</span>
              </li>
            </ul>
            <div className="mt-5 flex gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="mk-focus inline-flex h-9 w-9 items-center justify-center rounded-md bg-white/5 text-lp-sidebar-ink ring-1 ring-white/10 transition-colors hover:bg-lp-primary"
                  aria-label={social.label}
                >
                  <social.icon className="h-4 w-4" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          {footerLinks.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h3 className="text-[13px] font-semibold uppercase tracking-[.06em] text-lp-sidebar-ink">
                {section.title}
              </h3>
              <ul className="mt-4 space-y-3 text-[14px]">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link to={link.href} className="transition-colors hover:text-lp-sidebar-ink">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-center text-[13px] md:flex-row md:text-left">
          <p>&copy; {currentYear} Leanport HR. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/company/privacy-policy" className="hover:text-lp-sidebar-ink">Privacy</Link>
            <Link to="/company/terms-conditions" className="hover:text-lp-sidebar-ink">Terms</Link>
            <Link to="/company/cookie-policy" className="hover:text-lp-sidebar-ink">Cookies</Link>
            <button type="button" onClick={openCookieSettings} className="hover:text-lp-sidebar-ink">
              Cookie settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default CompanyFooter;
