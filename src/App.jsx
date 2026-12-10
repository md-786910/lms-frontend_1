import { Suspense, lazy, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ToastContainer } from "react-toastify";

import Login from "./pages/Login";

const AdminLayout = lazy(() => import("./components/layout/AdminLayout"));
const EmployeeLayout = lazy(() => import("./components/layout/EmployeeLayout"));
import CompanyLayout from "./components/layout/CompanyLayout";

const AdminDashboard = lazy(() => import("./pages/admin/Dashboard"));
const AdminEmployees = lazy(() => import("./pages/admin/Employees"));
const AdminSalary = lazy(() => import("./pages/admin/Salary"));
const AdminLeave = lazy(() => import("./pages/admin/Leave"));
const AdminTiming = lazy(() => import("./pages/admin/Timing"));
const AdminSettings = lazy(() => import("./pages/admin/Settings"));

const EmployeeDashboard = lazy(() => import("./pages/employee/Dashboard"));
const EmployeeLeave = lazy(() => import("./pages/employee/Leave"));
const EmployeeTimeLogs = lazy(() => import("./pages/employee/TimeLogs"));
const EmployeeSalary = lazy(() => import("./pages/employee/Salary"));

import CompanyGetStarted from "./pages/company-listing/GetStarted";
import {
  CompanyAbout,
  CompanyContact,
  CompanyCookiePolicy,
  CompanyFAQ,
  CompanyFeatures,
  CompanyPricing,
  CompanyPrivacyPolicy,
  CompanySecurity,
  CompanyTermsConditions,
} from "./pages/company-listing/MarketingPages";

import ProtectedRoute from "./components/ProtectedRoute";

const Company = lazy(() => import("./components/settings/Company"));
const SettingLayout = lazy(() => import("./components/layout/SettingLayout"));
const Prefix = lazy(() => import("./components/settings/Prefix"));
const Currency = lazy(() => import("./components/settings/Currency"));
const Departments = lazy(() => import("./components/settings/Departments"));
const Designations = lazy(() => import("./components/settings/Designations"));
const Leave = lazy(() => import("./components/settings/Leave"));
const Templates = lazy(() => import("./components/settings/Templates"));
const Documents = lazy(() => import("./components/settings/Documents"));

import ForgotPassword from "./pages/ForgotPassword";
import ResetPasswordPage from "./pages/ResetPassword";
import SetNewPassword from "./pages/SetNewPassword";
const EmployeeHistory = lazy(() => import("./pages/admin/EmployeeHistory"));
const EmployeProfileLayout = lazy(() => import("./components/layout/EmployeProfileLayout"));
const BasicInfo = lazy(() => import("./pages/employee/profile/BasicInfo"));
const Address = lazy(() => import("./pages/employee/profile/Address"));
const Document = lazy(() => import("./pages/employee/profile/Document"));
const PersonanInfo = lazy(() => import("./pages/employee/profile/PersonanInfo"));
const Salary = lazy(() => import("./pages/employee/Salary"));
const SalaryInfo = lazy(() => import("./pages/employee/profile/SalaryInfo"));
const User = lazy(() => import("./pages/admin/User"));
import { SocketProvider } from "./contexts/SocketContext";
import ScrollToTop from "./components/navigation/ScrollToTop";
const EmployeeResetPassword = lazy(() => import("./pages/employee/ResetPassword"));
import LandingPage from "./components/landing/LandingPage";

// Admin / employee screens are code-split so public pages (landing, login,
// signup) load fast; they're fetched on first visit to a protected route.
const RouteFallback = () => (
  <div className="flex min-h-screen items-center justify-center bg-lp-canvas" role="status" aria-label="Loading">
    <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-lp-primary border-t-transparent" />
  </div>
);

const App = () => {
  useEffect(() => {
    let scrollTimeout;

    const handleScroll = () => {
      document.body.classList.add("page-scrolling");
      if (scrollTimeout) {
        window.clearTimeout(scrollTimeout);
      }
      scrollTimeout = window.setTimeout(() => {
        document.body.classList.remove("page-scrolling");
      }, 700);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (scrollTimeout) {
        window.clearTimeout(scrollTimeout);
      }
      document.body.classList.remove("page-scrolling");
    };
  }, []);

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner position="top-right" />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick={false}
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        icon={false}
      />
      <AuthProvider>
        <SocketProvider>
          <BrowserRouter>
            <ScrollToTop />
            <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Company signup — full-screen auth layout (outside the marketing header/footer) */}
              <Route path="/company/get-started" element={<CompanyGetStarted />} />
              <Route path="/signup" element={<Navigate to="/company/get-started" replace />} />

              {/* Company Website Routes */}
              <Route path="/company" element={<CompanyLayout />}>
                <Route index element={<LandingPage />} />
                <Route path="services" element={<Navigate to="/company/features" replace />} />
                <Route path="pricing" element={<CompanyPricing />} />
                <Route path="features" element={<CompanyFeatures />} />
                <Route path="security" element={<CompanySecurity />} />
                <Route path="about" element={<CompanyAbout />} />
                <Route path="contact" element={<CompanyContact />} />
                <Route path="faq" element={<CompanyFAQ />} />
                <Route path="privacy-policy" element={<CompanyPrivacyPolicy />} />
                <Route path="terms-conditions" element={<CompanyTermsConditions />} />
                <Route path="cookie-policy" element={<CompanyCookiePolicy />} />
                <Route path="why-us" element={<Navigate to="/company/security" replace />} />
              </Route>

              {/* Auth Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Navigate to="/company" replace />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
              <Route path="/employee/verify-email" element={<SetNewPassword />} />

              {/* Admin Routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={["admin", "light_admin"]} />
                }
              >
                <Route element={<AdminLayout />}>
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="employees" element={<AdminEmployees />} />
                  <Route path="salary" element={<AdminSalary />} />
                  <Route path="leave" element={<AdminLeave />} />
                  <Route path="timing" element={<AdminTiming />} />
                  <Route path="user" element={<User />} />

                  <Route
                    path="employees/:employeeId/history"
                    element={<EmployeeHistory />}
                  />
                  <Route path="settings" element={<AdminSettings />} />

                  {/* keep as children setting */}
                  {/* <Route path="company" element={<AdminSettings />} /> */}
                  <Route path="settings" element={<SettingLayout />}>
                    <Route index element={<Navigate to="company" replace />} />
                    <Route
                      path="company"
                      element={<Company value="comp" />}
                      index
                    />
                    <Route path="prefix" element={<Prefix value="comp" />} />
                    <Route path="currency" element={<Currency value="comp" />} />
                    <Route
                      path="departments"
                      element={<Departments value="comp" />}
                    />
                    <Route
                      path="designations"
                      element={<Designations value="comp" />}
                    />
                    <Route path="leave" element={<Leave value="comp" />} />
                    <Route
                      path="document-category"
                      element={<Documents value="comp" />}
                    />
                    <Route
                      path="templates"
                      element={<Templates value="comp" />}
                    />
                    <Route path="reset-password" element={<div />} />
                  </Route>
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
              </Route>

              {/* Employee Routes */}
              <Route
                path="/employee"
                element={<ProtectedRoute allowedRoles={["employee"]} />}
              >
                <Route element={<EmployeeLayout />}>
                  <Route path="dashboard" element={<EmployeeDashboard />} />
                  <Route path="profile" element={<EmployeProfileLayout />}>
                    <Route index element={<Navigate to="basic" replace />} />
                    <Route path="basic" element={<BasicInfo />} index />
                    <Route path="address" element={<Address />} />
                    <Route path="documents" element={<Document />} />
                    <Route path="personal" element={<PersonanInfo />} />
                    <Route path="salary" element={<SalaryInfo />} />
                  </Route>
                  <Route path="leave" element={<EmployeeLeave />} />
                  <Route path="time-logs" element={<EmployeeTimeLogs />} />
                  <Route path="salary" element={<EmployeeSalary />} />
                  <Route
                    path="settings/reset-password"
                    element={<EmployeeResetPassword />}
                  />
                  <Route index element={<Navigate to="dashboard" replace />} />
                </Route>
              </Route>
            </Routes>
            </Suspense>
          </BrowserRouter>
        </SocketProvider>
      </AuthProvider>
    </TooltipProvider>
  );
};

export default App;
