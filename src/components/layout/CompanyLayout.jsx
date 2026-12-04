import { Outlet } from "react-router-dom";
import CompanyHeader from "../landing/CompanyHeader";
import CompanyFooter from "../landing/CompanyFooter";
import CookieConsent from "../landing/CookieConsent";

const CompanyLayout = () => {
  return (
    <div className="min-h-screen bg-lp-canvas text-lp-ink flex flex-col">
      <CompanyHeader />
      <main id="main-content" tabIndex={-1} className="flex-grow focus:outline-none">
        <Outlet />
      </main>
      <CompanyFooter />
      <CookieConsent />
    </div>
  );
};

export default CompanyLayout;
