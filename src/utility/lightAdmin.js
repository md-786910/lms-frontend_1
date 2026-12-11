// Light admins only manage employees and leave (must match the backend policy
// in lms_backend/src/helpers/lightAdminPolicy.js).
export const isLightAdmin = (user) => user?.role === "light_admin";

const LIGHT_ADMIN_PAGES = [
  "/admin/dashboard",
  "/admin/employees", // includes /admin/employees/:id/history
  "/admin/leave",
  "/admin/settings/reset-password",
];

export const isPageAllowedForLightAdmin = (pathname = "") => {
  const p = pathname.toLowerCase().replace(/\/+$/, "");
  return LIGHT_ADMIN_PAGES.some((page) => p === page || p.startsWith(`${page}/`));
};

// tabs hidden for light admins
export const LIGHT_ADMIN_HIDDEN_EMPLOYEE_TABS = ["salary"];
export const LIGHT_ADMIN_SETTING_TABS = ["reset-password"];
