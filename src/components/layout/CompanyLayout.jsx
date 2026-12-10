import { Outlet } from "react-router-dom";
import CompanyHeader from "../landing/CompanyHeader";
import CompanyFooter from "../landing/CompanyFooter";
import CookieConsent from "../landing/CookieConsent";

const CompanyLayout = () => {
  return (
    <div className="mk-site min-h-screen flex flex-col">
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
