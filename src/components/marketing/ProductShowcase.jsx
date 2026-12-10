import { useState } from "react";
import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  Download,
  FileText,
  FolderLock,
  LayoutDashboard,
  Settings2,
  ShieldCheck,
  Users,
  XCircle,
} from "lucide-react";

const TABS = [
  { id: "dashboard", label: "Overview", icon: LayoutDashboard },
  { id: "leave", label: "Leave approvals", icon: CalendarCheck },
  { id: "payroll", label: "Payroll & slips", icon: CircleDollarSign },
  { id: "employees", label: "People & docs", icon: Users },
  { id: "settings", label: "Company setup", icon: Settings2 },
];

const INITIAL_REQUESTS = [
  { id: 1, name: "Ananya Verma", dept: "Engineering", type: "Earned Leave", dates: "14–16 Dec · 3 days", status: "pending" },
  { id: 2, name: "Rohan Mehta", dept: "Design", type: "Casual Leave", dates: "18 Dec · 1 day", status: "pending" },
  { id: 3, name: "Priya Nair", dept: "HR", type: "Sick Leave", dates: "10–11 Dec · 2 days", status: "approved" },
];

const EMPLOYEES = [
  { id: "LP-104", name: "Ananya Verma", role: "Senior Engineer", dept: "Engineering", docs: 4, status: "Active" },
  { id: "LP-105", name: "Rohan Mehta", role: "Product Designer", dept: "Design", docs: 3, status: "Active" },
  { id: "LP-106", name: "Kabir Singh", role: "Account Executive", dept: "Sales", docs: 5, status: "Active" },
  { id: "LP-107", name: "Meera Joshi", role: "Marketing Lead", dept: "Marketing", docs: 2, status: "Suspended" },
];

const PAYROLL_ROWS = [
  { name: "Ananya Verma", dept: "Engineering", month: "November", net: "$6,400", status: "Paid" },
  { name: "Rohan Mehta", dept: "Design", month: "November", net: "$5,150", status: "Paid" },
  { name: "Kabir Singh", dept: "Sales", month: "November", net: "$4,800", status: "Pending" },
];

const StatusPill = ({ tone, children }) => {
  const styles = {
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    warning: "bg-amber-50 text-amber-700 border-amber-200",
    danger: "bg-rose-50 text-rose-700 border-rose-200",
    neutral: "bg-slate-100 text-slate-600 border-slate-200",
    blue: "bg-blue-50 text-blue-700 border-blue-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles[tone]}`}>
      {children}
    </span>
  );
};

/**
 * Interactive SaaS product explorer for the landing page.
 * Lets visitors switch modules and try lightweight interactions (e.g., approve/reject
 * sample leave, toggle Admin vs Employee view, inspect defaults) so the product
 * feels tangible before signup.
 */
const ProductShowcase = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [portalRole, setPortalRole] = useState("admin");
  const [requests, setRequests] = useState(INITIAL_REQUESTS);
  const [selectedSlip, setSelectedSlip] = useState(false);

  const handleLeaveAction = (id, status) => {
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const resetRequests = () => setRequests(INITIAL_REQUESTS);

  const pendingCount = requests.filter((r) => r.status === "pending").length;

  return (
    <div className="rounded-2xl border border-[color:var(--mk-line-strong)] bg-white shadow-[var(--mk-shadow-frame)] overflow-hidden">
      {/* Top browser + interactive module bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[color:var(--mk-line)] bg-[color:var(--mk-paper)] px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
          </div>
          <span className="ml-2 hidden rounded-md border border-[color:var(--mk-line)] bg-white px-2.5 py-0.5 text-[11px] font-medium text-[color:var(--mk-subtle)] sm:inline-block">
            app.leanporthr.com/{portalRole === "admin" ? "admin" : "employee"}/{activeTab}
          </span>
        </div>

        {/* Role toggle */}
        <div className="inline-flex items-center rounded-lg border border-[color:var(--mk-line)] bg-white p-0.5 text-[12px]">
          <button
            type="button"
            onClick={() => setPortalRole("admin")}
            className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
              portalRole === "admin" ? "bg-[color:var(--mk-primary)] text-white" : "text-[color:var(--mk-muted)] hover:text-[color:var(--mk-ink)]"
            }`}
          >
            Admin portal
          </button>
          <button
            type="button"
            onClick={() => setPortalRole("employee")}
            className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
              portalRole === "employee" ? "bg-[color:var(--mk-primary)] text-white" : "text-[color:var(--mk-muted)] hover:text-[color:var(--mk-ink)]"
            }`}
          >
            Employee portal
          </button>
        </div>
      </div>

      {/* Interactive module selector */}
      <div className="flex items-center gap-1.5 overflow-x-auto border-b border-[color:var(--mk-line)] bg-white px-4 py-2.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex flex-none items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12.5px] font-semibold transition-all ${
                active
                  ? "bg-[color:var(--mk-primary-soft)] text-[color:var(--mk-primary)] ring-1 ring-blue-200"
                  : "text-[color:var(--mk-muted)] hover:bg-[color:var(--mk-paper)] hover:text-[color:var(--mk-ink)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {tab.label}
              {tab.id === "leave" && pendingCount > 0 && (
                <span className="ml-0.5 rounded-full bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800">
                  {pendingCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Preview body */}
      <div className="bg-[color:var(--mk-paper)] p-4 sm:p-6">
        {activeTab === "dashboard" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[color:var(--mk-subtle)]">
                  {portalRole === "admin" ? "Active employees" : "Earned leave left"}
                </p>
                <p className="mt-1 text-xl font-bold text-[color:var(--mk-ink)] tabular-nums">
                  {portalRole === "admin" ? "48" : "12 days"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-600">
                  {portalRole === "admin" ? "4 departments" : "Out of 15 annual"}
                </p>
              </div>
              <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[color:var(--mk-subtle)]">
                  {portalRole === "admin" ? "Pending requests" : "Sick leave left"}
                </p>
                <p className="mt-1 text-xl font-bold text-[color:var(--mk-ink)] tabular-nums">
                  {portalRole === "admin" ? pendingCount : "6 days"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-amber-600">
                  {portalRole === "admin" ? "Needs review" : "2 days used"}
                </p>
              </div>
              <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[color:var(--mk-subtle)]">
                  {portalRole === "admin" ? "On leave today" : "Latest salary"}
                </p>
                <p className="mt-1 text-xl font-bold text-[color:var(--mk-ink)] tabular-nums">
                  {portalRole === "admin" ? "3" : "$6,400"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-[color:var(--mk-primary)]">
                  {portalRole === "admin" ? "All approved" : "Nov slip ready"}
                </p>
              </div>
              <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-3.5">
                <p className="text-[11px] font-medium text-[color:var(--mk-subtle)]">
                  {portalRole === "admin" ? "November payroll" : "Notifications"}
                </p>
                <p className="mt-1 text-xl font-bold text-[color:var(--mk-ink)] tabular-nums">
                  {portalRole === "admin" ? "46 / 48" : "2 unread"}
                </p>
                <p className="mt-0.5 text-[11px] font-medium text-emerald-600">
                  {portalRole === "admin" ? "Marked paid" : "Real-time Socket.IO"}
                </p>
              </div>
            </div>

            <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-4">
                <div className="flex items-center justify-between">
                  <p className="text-[13px] font-bold text-[color:var(--mk-ink)]">
                    {portalRole === "admin" ? "Recent leave activity" : "Your leave & pay summary"}
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab("leave")}
                    className="text-[12px] font-semibold text-[color:var(--mk-primary)] hover:underline"
                  >
                    Open leave queue →
                  </button>
                </div>
                <div className="mt-3 divide-y divide-slate-100">
                  {requests.map((req) => (
                    <div key={req.id} className="flex items-center justify-between gap-2 py-2.5 text-[12.5px]">
                      <div>
                        <p className="font-semibold text-[color:var(--mk-ink)]">{req.name}</p>
                        <p className="text-[11.5px] text-[color:var(--mk-subtle)]">
                          {req.type} · {req.dates}
                        </p>
                      </div>
                      <StatusPill
                        tone={req.status === "approved" ? "success" : req.status === "rejected" ? "danger" : "warning"}
                      >
                        {req.status}
                      </StatusPill>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-4">
                <div className="flex items-center gap-2 text-[13px] font-bold text-[color:var(--mk-ink)]">
                  <Bell className="h-4 w-4 text-[color:var(--mk-primary)]" aria-hidden="true" />
                  Live activity & alerts
                </div>
                <ul className="mt-3 space-y-2.5 text-[12px] text-[color:var(--mk-muted)]">
                  <li className="flex items-start gap-2 rounded-lg bg-slate-50 p-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-blue-600" />
                    <span>November PDF salary slips generated for 46 employees</span>
                  </li>
                  <li className="flex items-start gap-2 rounded-lg bg-slate-50 p-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-emerald-600" />
                    <span>Priya Nair&apos;s Sick Leave approved; balance updated automatically</span>
                  </li>
                  <li className="flex items-start gap-2 rounded-lg bg-slate-50 p-2">
                    <span className="mt-1 h-1.5 w-1.5 flex-none rounded-full bg-amber-500" />
                    <span>Monthly leave CSV report ready for export</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === "leave" && (
          <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <p className="text-[14px] font-bold text-[color:var(--mk-ink)]">
                  Interactive leave approval queue
                </p>
                <p className="text-[12px] text-[color:var(--mk-subtle)]">
                  Try approving or rejecting a sample request — balances &amp; notifications update automatically.
                </p>
              </div>
              <button
                type="button"
                onClick={resetRequests}
                className="rounded-lg border border-[color:var(--mk-line)] px-2.5 py-1 text-[11.5px] font-semibold text-[color:var(--mk-muted)] hover:bg-slate-50"
              >
                Reset demo
              </button>
            </div>
            <div className="mt-3 divide-y divide-slate-100">
              {requests.map((req) => (
                <div key={req.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-[color:var(--mk-ink)]">{req.name}</span>
                      <span className="text-[11px] text-[color:var(--mk-subtle)]">{req.dept}</span>
                    </div>
                    <p className="text-[12px] text-[color:var(--mk-muted)]">
                      {req.type} · {req.dates}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {req.status === "pending" ? (
                      <>
                        <button
                          type="button"
                          onClick={() => handleLeaveAction(req.id, "approved")}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11.5px] font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLeaveAction(req.id, "rejected")}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11.5px] font-semibold text-rose-700 hover:bg-rose-100"
                        >
                          <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Reject
                        </button>
                      </>
                    ) : (
                      <StatusPill tone={req.status === "approved" ? "success" : "danger"}>
                        {req.status === "approved" ? "Approved · Balance updated" : "Rejected · Reason sent"}
                      </StatusPill>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "payroll" && (
          <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
            <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <p className="text-[14px] font-bold text-[color:var(--mk-ink)]">Monthly salary register</p>
                <StatusPill tone="blue">46 Paid · 2 Pending</StatusPill>
              </div>
              <div className="mt-2 divide-y divide-slate-100">
                {PAYROLL_ROWS.map((row) => (
                  <div key={row.name} className="flex items-center justify-between py-2.5 text-[12.5px]">
                    <div>
                      <p className="font-semibold text-[color:var(--mk-ink)]">{row.name}</p>
                      <p className="text-[11px] text-[color:var(--mk-subtle)]">
                        {row.dept} · {row.month}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold tabular-nums text-[color:var(--mk-ink)]">{row.net}</span>
                      <StatusPill tone={row.status === "Paid" ? "success" : "warning"}>{row.status}</StatusPill>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[color:var(--mk-ink)]">
                  <FileText className="h-4 w-4 text-[color:var(--mk-primary)]" aria-hidden="true" />
                  PDF Salary Slip
                </span>
                <StatusPill tone="success">Paid</StatusPill>
              </div>
              <div className="mt-3 space-y-2 rounded-lg bg-slate-50 p-3 text-[12px]">
                <div className="flex justify-between">
                  <span className="text-[color:var(--mk-muted)]">Employee</span>
                  <span className="font-semibold text-[color:var(--mk-ink)]">Ananya Verma (LP-104)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[color:var(--mk-muted)]">Pay period</span>
                  <span className="font-semibold text-[color:var(--mk-ink)]">November</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-2">
                  <span className="font-semibold text-[color:var(--mk-ink)]">Net payable</span>
                  <span className="font-bold text-[color:var(--mk-primary)]">$6,400.00</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSlip((v) => !v)}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[color:var(--mk-primary)] px-3 py-2 text-[12.5px] font-semibold text-white hover:bg-[color:var(--mk-primary-hover)]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {selectedSlip ? "Slip preview ready (PDF)" : "Preview PDF slip download"}
              </button>
            </div>
          </div>
        )}

        {activeTab === "employees" && (
          <div className="rounded-xl border border-[color:var(--mk-line)] bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <p className="text-[14px] font-bold text-[color:var(--mk-ink)]">Employee directory &amp; document vault</p>
              <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[color:var(--mk-subtle)]">
                <FolderLock className="h-3.5 w-3.5 text-[color:var(--mk-primary)]" aria-hidden="true" />
                Cloudinary-backed · up to 10 MB/file
              </span>
            </div>
            <div className="mt-2 divide-y divide-slate-100">
              {EMPLOYEES.map((emp) => (
                <div key={emp.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-[12.5px]">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-[11px] font-bold text-blue-700">
                      {emp.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </span>
                    <div>
                      <p className="font-semibold text-[color:var(--mk-ink)]">
                        {emp.name} <span className="font-mono text-[11px] text-[color:var(--mk-subtle)]">{emp.id}</span>
                      </p>
                      <p className="text-[11px] text-[color:var(--mk-muted)]">
                        {emp.role} · {emp.dept}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {emp.docs} docs
                    </span>
                    <StatusPill tone={emp.status === "Active" ? "success" : "neutral"}>{emp.status}</StatusPill>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "settings" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { title: "Departments", items: "Engineering, Design, Sales, Marketing, HR" },
              { title: "Leave types", items: "Sick Leave, Earned Leave, Casual Leave" },
              { title: "Currencies", items: "INR, USD, EUR + custom company currencies" },
              { title: "ID prefixes", items: "Auto-generated employee numbers per dept" },
              { title: "Document categories", items: "Passport, ID cards, degrees & custom types" },
              { title: "Role permissions", items: "Admin, Light admin & Employee portals", icon: ShieldCheck },
            ].map((card) => (
              <div key={card.title} className="rounded-xl border border-[color:var(--mk-line)] bg-white p-3.5">
                <p className="text-[13px] font-bold text-[color:var(--mk-ink)]">{card.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-[color:var(--mk-muted)]">{card.items}</p>
                <p className="mt-2 text-[11px] font-semibold text-[color:var(--mk-primary)]">Ready on day one ✓</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductShowcase;
