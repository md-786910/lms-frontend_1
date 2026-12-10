import { Link } from "react-router-dom";
import { BrandMark } from "../marketing";

const footerLinks = [
  {
    title: "Product",
    links: [
      { name: "Features", href: "/company/features" },
      { name: "Pricing", href: "/company/pricing" },
      { name: "Security", href: "/company/security" },
      { name: "Get started", href: "/company/get-started" },
    ],
  },
  {
    title: "Company",
    links: [
      { name: "About", href: "/company/about" },
      { name: "Contact", href: "/company/contact" },
    ],
  },
  {
    title: "Help",
    links: [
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
      <div className="mk-container pb-8 pt-12 lg:pt-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4 lg:grid-cols-[1.6fr_repeat(4,1fr)]">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <BrandMark />
            <p className="mk-small mt-3 max-w-[320px]">
              Leave, salary records, employee documents and self-service in one HR workspace.
            </p>
            <a href="mailto:support@leanporthr.com" className="mk-footer__link mt-3">
              support@leanporthr.com
            </a>
          </div>

          {footerLinks.map((section) => (
            <nav key={section.title} aria-label={section.title}>
              <h3 className="mk-footer__heading">{section.title}</h3>
              <ul className="flex flex-col">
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

        <div className="mt-10 border-t border-[color:var(--mk-line)] pt-6">
          <p className="mk-caption">&copy; {currentYear} Leanport HR. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default CompanyFooter;
