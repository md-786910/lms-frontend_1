import { Building, Mail, Phone, MapPin } from "lucide-react";
import { FaFacebook, FaTwitter, FaLinkedin, FaInstagram } from "react-icons/fa";
import { Link } from "react-router-dom";

const CompanyFooter = () => {
  const currentYear = new Date().getFullYear();

  const openCookieSettings = () => {
    window.dispatchEvent(new Event("leanport-open-cookie-settings"));
  };

  const footerLinks = [
    {
      title: "Company",
      links: [
        { name: "About Us", href: "/company/about" },
        { name: "Why Leanport", href: "/company/why-us" },
        { name: "Contact Us", href: "/company/contact" },
        { name: "FAQ", href: "/company/faq" },
      ],
    },
    {
      title: "Products",
      links: [
        { name: "Features", href: "/company/features" },
        { name: "Services", href: "/company/services" },
        { name: "Pricing", href: "/company/pricing" },
        { name: "Get Started", href: "/company/get-started" },
      ],
    },
    {
      title: "Legal",
      links: [
        { name: "Privacy Policy", href: "/company/privacy-policy" },
        { name: "Terms & Conditions", href: "/company/terms-conditions" },
        { name: "Cookie Policy", href: "/company/cookie-policy" },
        { name: "Security", href: "/company/why-us" },
      ],
    },
    {
      title: "Resources",
      links: [
        { name: "Admin Login", href: "/login" },
        { name: "Feature Guide", href: "/company/features" },
        { name: "Product FAQ", href: "/company/faq" },
        { name: "Support", href: "/company/contact" },
      ],
    },
  ];

  const socialLinks = [
    { icon: FaFacebook, href: "#", label: "Facebook" },
    { icon: FaTwitter, href: "#", label: "Twitter" },
    { icon: FaLinkedin, href: "#", label: "LinkedIn" },
    { icon: FaInstagram, href: "#", label: "Instagram" },
  ];

  return (
    <footer className="bg-lp-sidebar text-lp-sidebar-muted pt-16 md:pt-20 lg:pt-24 pb-8">
      <div className="max-w-8xl mx-auto xl:mx-60 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8 md:gap-12 mb-16">
          <div className="col-span-2 space-y-6">
            <Link to="/company" className="flex items-center space-x-2 text-lp-sidebar-ink">
              <Building className="h-8 w-8 text-lp-sidebar-accent" />
              <span className="text-2xl font-semibold tracking-[-0.02em]">Leanport HR</span>
            </Link>
            <p className="text-lp-sidebar-muted text-sm md:text-base leading-relaxed max-w-sm">
              Streamline company setup, employees, leave, salary records, documents,
              notifications, and reports in one focused HR workspace.
            </p>
            <div className="flex space-x-4 sm:space-x-5">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="p-2 rounded-full bg-lp-sidebar-hover text-lp-sidebar-ink hover:bg-lp-primary transition-colors group"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5 group-hover:text-white transition-colors" />
                </a>
              ))}
            </div>
          </div>

          {footerLinks.map((section) => (
            <div key={section.title} className="space-y-6">
              <h3 className="text-lp-sidebar-ink font-semibold text-[15px]">{section.title}</h3>
              <ul className="space-y-3 text-sm">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <Link to={link.href} className="hover:text-lp-sidebar-ink transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-y border-white/10 py-8 mb-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="flex items-center space-x-3 break-all">
            <Mail className="h-5 w-5 text-lp-sidebar-accent shrink-0" />
            <span>support@leanporthr.com</span>
          </div>
          <div className="flex items-center space-x-3">
            <Phone className="h-5 w-5 text-lp-sidebar-accent shrink-0" />
            <span>+1 (555) 000-0000</span>
          </div>
          <div className="flex items-center space-x-3">
            <MapPin className="h-5 w-5 text-lp-sidebar-accent shrink-0" />
            <span>123 Business Ave, Tech City, TC 45678</span>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-between items-center text-[13px] text-lp-sidebar-muted space-y-4 md:space-y-0 text-center md:text-left">
          <p>&copy; {currentYear} Leanport HR. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            <Link to="/company/privacy-policy" className="hover:text-lp-sidebar-ink transition-colors">Privacy</Link>
            <Link to="/company/terms-conditions" className="hover:text-lp-sidebar-ink transition-colors">Terms</Link>
            <Link to="/company/cookie-policy" className="hover:text-lp-sidebar-ink transition-colors">Cookies</Link>
            <button type="button" onClick={openCookieSettings} className="hover:text-lp-sidebar-ink transition-colors">
              Cookie settings
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default CompanyFooter;
