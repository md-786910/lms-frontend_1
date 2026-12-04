import {
  Bell,
  CalendarCheck,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  Download,
  FileText,
  LayoutDashboard,
  Search,
  Settings2,
  Users,
} from "lucide-react";

/*
 * Illustrative, static product previews for marketing pages. They mirror the
 * real admin shell (white sidebar, soft-blue active item, white stat cards)
 * and are aria-hidden: they carry no information that isn't in the copy.
 */

const Avatar = ({ initials, className = "" }) => (
  <span
    className={`inline-flex h-7 w-7 flex-none items-center justify-center rounded-full bg-lp-primary-soft text-[11px] font-semibold text-lp-primary-ink ${className}`}
  >
    {initials}
  </span>
);

const Status = ({ tone, children }) => {
  const tones = {
    success: "bg-lp-success-soft text-lp-success",
    warning: "bg-lp-warning-soft text-lp-warning",
    danger: "bg-lp-danger-soft text-lp-danger",
    neutral: "bg-lp-sunken text-lp-ink-muted",
  };
  return (
    <span className={`inline-flex h-5 items-center rounded-full px-2 text-[11px] font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
};

const Stat = ({ label, value, icon: Icon, hint }) => (
  <div className="rounded-lg border border-lp-border bg-lp-surface p-3">
    <div className="flex items-center justify-between text-[11px] font-medium text-lp-ink-subtle">
      {label}
      <Icon className="h-3.5 w-3.5 text-lp-primary" />
    </div>
    <div className="mt-1.5 text-lg font-semibold tabular-nums tracking-[-0.01em] text-lp-ink">{value}</div>
    {hint && <div className="mt-0.5 text-[11px] text-lp-success">{hint}</div>}
  </div>
);

const Sidebar = ({ active }) => {
  const items = [
    ["Dashboard", LayoutDashboard],
    ["Employees", Users],
    ["Leave", CalendarCheck],
    ["Salary", CircleDollarSign],
    ["Time logs", Clock],
    ["Settings", Settings2],
  ];
  return (
    <div className="hidden w-[148px] flex-none flex-col gap-1 border-r border-lp-border bg-lp-surface p-2.5 sm:flex">
      <div className="mb-2 flex items-center gap-2 px-1.5 py-1">
        <span className="h-5 w-5 rounded bg-lp-primary" />
        <span className="text-[12px] font-semibold text-lp-ink">Leanport HR</span>
      </div>
      {items.map(([label, Icon]) => (
        <div
          key={label}
          className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[11px] font-medium ${
            label === active ? "bg-lp-primary-soft text-lp-primary-ink" : "text-lp-ink-muted"
          }`}
        >
          <Icon className="h-3.5 w-3.5" />
          {label}
        </div>
      ))}
    </div>
  );
};

const Topbar = ({ crumb }) => (
  <div className="flex items-center justify-between border-b border-lp-border bg-lp-surface px-3 py-2">
    <div className="text-[11px] text-lp-ink-subtle">
      {crumb[0]} <span className="mx-1">›</span>
      <span className="font-medium text-lp-ink">{crumb[1]}</span>
    </div>
    <div className="flex items-center gap-2">
      <span className="hidden items-center gap-1.5 rounded-md border border-lp-border px-2 py-1 text-[11px] text-lp-ink-subtle md:inline-flex">
        <Search className="h-3 w-3" /> Search
      </span>
      <span className="relative">
        <Bell className="h-3.5 w-3.5 text-lp-ink-muted" />
        <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-lp-danger" />
      </span>
      <Avatar initials="PS" className="h-6 w-6 text-[10px]" />
    </div>
  </div>
);

const bars = [42, 58, 36, 70, 52, 84, 64, 76, 48, 90, 68, 80];

const DashboardBody = () => (
  <div className="space-y-3 p-3">
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Stat label="Employees" value="148" icon={Users} hint="+6 this month" />
      <Stat label="On leave today" value="9" icon={CalendarCheck} />
      <Stat label="Pending requests" value="12" icon={Clock} />
      <Stat label="Payroll (Nov)" value="₹48.6L" icon={CircleDollarSign} />
    </div>
    <div className="grid gap-2 lg:grid-cols-[1.25fr_1fr]">
      <div className="rounded-lg border border-lp-border bg-lp-surface p-3">
        <div className="flex items-center justify-between">
          <div className="text-[12px] font-semibold text-lp-ink">Leave taken</div>
          <div className="text-[10px] text-lp-ink-subtle">Last 12 months</div>
        </div>
        <div className="mt-3 flex h-[84px] items-end gap-1.5">
          {bars.map((h, i) => (
            <div
              key={i}
              className={`flex-1 rounded-t-sm ${i === bars.length - 3 ? "bg-lp-primary" : "bg-lp-primary/25"}`}
              style={{ height: `${h}%` }}
            />
          ))}
        </div>
      </div>
      <div className="rounded-lg border border-lp-border bg-lp-surface p-3">
        <div className="text-[12px] font-semibold text-lp-ink">Approval queue</div>
        <div className="mt-2 space-y-1.5">
          {[
            ["AK", "Aarav Kumar", "Casual · 2 days", "warning", "Pending"],
            ["MR", "Meera Rao", "Sick · 1 day", "success", "Approved"],
            ["JD", "Jacob D'Souza", "Earned · 5 days", "warning", "Pending"],
          ].map(([i, name, meta, tone, status]) => (
            <div key={name} className="flex items-center gap-2 rounded-md bg-lp-canvas px-2 py-1.5">
              <Avatar initials={i} className="h-6 w-6 text-[10px]" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[11px] font-medium text-lp-ink">{name}</div>
                <div className="truncate text-[10px] text-lp-ink-subtle">{meta}</div>
              </div>
              <Status tone={tone}>{status}</Status>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const LeaveBody = () => (
  <div className="space-y-3 p-3">
    <div className="grid grid-cols-3 gap-2">
      {[
        ["Casual", 8, 12],
        ["Sick", 5, 7],
        ["Earned", 14, 18],
      ].map(([type, left, total]) => (
        <div key={type} className="rounded-lg border border-lp-border bg-lp-surface p-3">
          <div className="text-[11px] font-medium text-lp-ink-subtle">{type} leave</div>
          <div className="mt-1 text-lg font-semibold tabular-nums text-lp-ink">
            {left}
            <span className="text-[11px] font-medium text-lp-ink-subtle"> / {total}</span>
          </div>
          <div className="mt-2 h-1.5 rounded-full bg-lp-sunken">
            <div className="h-1.5 rounded-full bg-lp-primary" style={{ width: `${(left / total) * 100}%` }} />
          </div>
        </div>
      ))}
    </div>
    <div className="overflow-hidden rounded-lg border border-lp-border bg-lp-surface">
      <div className="grid grid-cols-[1.4fr_1fr_0.8fr] bg-lp-primary-soft px-3 py-2 text-[10px] font-semibold uppercase tracking-[.06em] text-lp-ink-muted">
        <span>Employee</span>
        <span>Dates</span>
        <span className="text-right">Status</span>
      </div>
      {[
        ["Aarav Kumar", "12/12 – 13/12", "warning", "Pending"],
        ["Meera Rao", "09/12", "success", "Approved"],
        ["Sana Iqbal", "02/12 – 06/12", "success", "Approved"],
        ["Rohan Mehta", "28/11", "danger", "Rejected"],
      ].map(([name, dates, tone, status]) => (
        <div key={name} className="grid grid-cols-[1.4fr_1fr_0.8fr] items-center border-t border-lp-border px-3 py-2 text-[11px]">
          <span className="truncate font-medium text-lp-ink">{name}</span>
          <span className="tabular-nums text-lp-ink-muted">{dates}</span>
          <span className="text-right">
            <Status tone={tone}>{status}</Status>
          </span>
        </div>
      ))}
    </div>
  </div>
);

const PayrollBody = () => (
  <div className="space-y-3 p-3">
    <div className="grid grid-cols-3 gap-2">
      <Stat label="Gross (Nov)" value="₹48.6L" icon={CircleDollarSign} />
      <Stat label="Paid" value="131" icon={CheckCircle2} />
      <Stat label="Pending" value="17" icon={Clock} />
    </div>
    <div className="overflow-hidden rounded-lg border border-lp-border bg-lp-surface">
      {[
        ["Priya Sharma", "₹86,500", "success", "Paid"],
        ["Kabir Singh", "₹64,200", "success", "Paid"],
        ["Ananya Iyer", "₹72,800", "warning", "Pending"],
        ["Dev Patel", "₹58,900", "warning", "Pending"],
      ].map(([name, amount, tone, status], idx) => (
        <div key={name} className={`flex items-center gap-2 px-3 py-2 text-[11px] ${idx ? "border-t border-lp-border" : ""}`}>
          <Avatar initials={name.split(" ").map((p) => p[0]).join("")} className="h-6 w-6 text-[10px]" />
          <span className="flex-1 truncate font-medium text-lp-ink">{name}</span>
          <span className="tabular-nums text-lp-ink-muted">{amount}</span>
          <Status tone={tone}>{status}</Status>
          <FileText className={`h-3.5 w-3.5 ${status === "Paid" ? "text-lp-primary" : "text-lp-border-strong"}`} />
        </div>
      ))}
    </div>
  </div>
);

const EmployeesBody = () => (
  <div className="space-y-3 p-3">
    <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
      {[
        ["Priya Sharma", "HR Manager", "Human Resources", "PS"],
        ["Kabir Singh", "Senior Engineer", "Engineering", "KS"],
        ["Ananya Iyer", "Product Designer", "Design", "AI"],
        ["Dev Patel", "Account Executive", "Sales", "DP"],
        ["Sana Iqbal", "Marketing Lead", "Marketing", "SI"],
        ["Rohan Mehta", "QA Engineer", "Engineering", "RM"],
      ].map(([name, role, dept, i]) => (
        <div key={name} className="rounded-lg border border-lp-border bg-lp-surface p-3">
          <div className="flex items-center gap-2">
            <Avatar initials={i} />
            <div className="min-w-0">
              <div className="truncate text-[11px] font-semibold text-lp-ink">{name}</div>
              <div className="truncate text-[10px] text-lp-ink-subtle">{role}</div>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="inline-flex h-5 items-center rounded-full bg-lp-sunken px-2 text-[10px] text-lp-ink-muted">{dept}</span>
            <Download className="h-3 w-3 text-lp-ink-subtle" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const VIEWS = {
  dashboard: { crumb: ["Overview", "Dashboard"], active: "Dashboard", Body: DashboardBody },
  leave: { crumb: ["People", "Leave"], active: "Leave", Body: LeaveBody },
  payroll: { crumb: ["Payroll", "Salary"], active: "Salary", Body: PayrollBody },
  employees: { crumb: ["People", "Employees"], active: "Employees", Body: EmployeesBody },
};

const ProductMockup = ({ view = "dashboard", className = "" }) => {
  const { crumb, active, Body } = VIEWS[view] || VIEWS.dashboard;
  return (
    <div className={`mk-window select-none ${className}`} aria-hidden="true">
      <div className="mk-window__bar">
        <i />
        <i />
        <i />
        <span className="ml-3 hidden h-5 flex-1 items-center rounded bg-lp-surface px-2 text-[10px] text-lp-ink-subtle ring-1 ring-lp-border sm:inline-flex sm:max-w-[240px]">
          app.leanporthr.com/admin/{active.toLowerCase().replace(" ", "-")}
        </span>
      </div>
      <div className="flex bg-lp-canvas">
        <Sidebar active={active} />
        <div className="min-w-0 flex-1">
          <Topbar crumb={crumb} />
          <Body />
        </div>
      </div>
    </div>
  );
};

export default ProductMockup;
