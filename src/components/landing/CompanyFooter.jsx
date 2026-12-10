import { Link } from "react-router-dom";
import { BrandMark } from "../marketing";

const footerLinks = [
  {
    title: "Product",
    links: [
      { name: "Leave management", href: "/company/features#leave" },
      { name: "Salary & PDF slips", href: "/company/features#payroll" },
      { name: "People & documents", href: "/company/features#directory" },
      { name: "Dashboards & reports", href: "/company/features#analytics" },
      { name: "Company settings", href: "/company/features#settings" },
    ],
  },
  {
    title: "Platform",
    links: [
      { name: "All features", href: "/company/features" },
      { name: "Pricing", href: "/company/pricing" },
      { name: "Security", href: "/company/security" },
      { name: "Create workspace", href: "/company/get-started" },
    ],
  },
  {
    title: "Company & Help",
    links: [
      { name: "About", href: "/company/about" },
      { name: "Contact us", href: "/company/contact" },
      { name: "FAQ", href: "/company/faq" },
      { name: "Sign in", href: "/login" },
      { name: "Forgot password", href: "/forgot-password" },
    ],
  },
  {
    title: "Legal",
    links: [
      { name: "Privacy policy", href: "/company/privacy-policy" },
      { name: "Terms & conditions", href: "/company/terms-conditions" },
      { name: "Cookie policy", href: "/company/cookie-policy" },
    ],
  },
];

const CompanyFooter = () => {
  const currentYear = new Date().getFullYear();

  const openCookieSettings = () => {
    window.dispatchEvent(new Event("leanport-open-cookie-settings"));
  };

  return (
    <footer className="mk-footer" aria-labelledby="footer-heading">
      <h2 id="footer-heading" className="sr-only">
        Footer
      </h2>
      <div className="mk-container pb-10 pt-14 lg:pt-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <BrandMark />
            <p className="mk-small mt-4 max-w-[300px]">
              One modern HR workspace for leave approvals, payroll records, employee documents, and self-service.
            </p>
            <a href="mailto:support@leanporthr.com" className="mk-footer__link mt-3 font-medium text-[color:var(--mk-primary)]">
              support@leanporthr.com
            </a>
          </div>

          {footerLinks.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h3 className="mk-footer__heading">{section.title}</h3>
              <ul className="flex flex-col gap-0.5">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link to={link.href} className="mk-footer__link">
                      {link.name}
                    </Link>
                  </li>
                ))}
                {section.title === "Legal" && (
                  <li>
                    <button type="button" onClick={openCookieSettings} className="mk-footer__link text-left">
                      Cookie settings
                    </button>
                  </li>
                )}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[color:var(--mk-line)] pt-6 sm:flex-row sm:items-center">
          <p className="mk-caption">&copy; {currentYear} Leanport HR. All rights reserved.</p>
          <p className="mk-caption">Built for HR teams &amp; employee self-service.</p>
        </div>
      </div>
    </footer>
  );
};

export default CompanyFooter;
