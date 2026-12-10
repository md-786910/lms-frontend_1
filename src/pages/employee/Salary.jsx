import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Download,
  IndianRupee,
  Minus,
  Plus,
  TrendingUp,
  Wallet,
  CalendarRange,
  Briefcase,
  HandCoins,
  Sparkles,
  Landmark,
  PiggyBank,
  Receipt,
  History,
} from "lucide-react";
import { salaryAPI } from "../../api/employee/salary";
import dayjs from "dayjs";
import { useSocketContext } from "../../contexts/SocketContext";
import { toast } from "sonner";
import axiosInstance from "../../api/axiosInstance";
import { PageHero, StatTile, SectionHeader, IconTile, FriendlyEmpty, HowItWorks } from "@/components/kit";

const getStatusColor = (status) => {
  switch (status) {
    case "paid":
      return "border-transparent bg-lp-success-soft text-lp-success hover:bg-lp-success-soft capitalize";
    case "pending":
      return "border-transparent bg-lp-warning-soft text-lp-warning hover:bg-lp-warning-soft capitalize";
    case "processing":
      return "border-transparent bg-lp-info-soft text-lp-info hover:bg-lp-info-soft capitalize";
    default:
      return "border-transparent bg-lp-sunken text-lp-ink-muted hover:bg-lp-sunken capitalize";
  }
};

const Salary = () => {
  const { updateDashboard } = useSocketContext();
  const month_in_digit = dayjs().month() + 1;
  const [salaryInfo, setSalaryInfo] = useState(null);
  const [salaryHistory, setSalaryHistory] = useState([]);

  const allowancesTotal = useMemo(() => {
    return (
      (salaryInfo?.hra || 0) +
      (salaryInfo?.bonus || 0) +
      (salaryInfo?.cca || 0)
    );
  }, [salaryInfo]);

  const mandatoryDeductions = useMemo(() => {
    return (salaryInfo?.epf_admin || 0) + (salaryInfo?.epf_pension || 0);
  }, [salaryInfo]);

  const netRetention = useMemo(() => {
    const gross = salaryInfo?.salary_with_allowance || 0;
    if (!gross) return 0;
    const net = gross - mandatoryDeductions;
    return Math.max(0, Math.min(100, (net / gross) * 100));
  }, [salaryInfo, mandatoryDeductions]);

    const ytdSummary = useMemo(() => {
      const total_deducation =
        (parseFloat(salaryInfo?.epf_admin) || 0) +
        (parseFloat(salaryInfo?.epf_pension) || 0);

      const ytdBasic = {
        grossPay: month_in_digit * (salaryInfo?.salary_with_allowance ?? 0),
        totalDeductions: month_in_digit * (total_deducation ?? 0),
        netPay: month_in_digit * (salaryInfo?.payable_salary ?? 0),
        taxPaid: 0,
      };
      return ytdBasic;
    }, [salaryInfo]);

  const getSalary = async () => {
    const resp = await salaryAPI.getSalary();
    if (resp.status === 200) {
      setSalaryInfo(resp.data?.data || {});
    }
  };

  const getSalaryHistory = async () => {
    const resp = await salaryAPI.getSalaryHistory();
    if (resp.status === 200) {
      setSalaryHistory(resp.data?.data || {});
    }
  };

  // handle download salary
  const handleDownloadSalary = async (month_in_digit) => {
    try {
      const resp = await axiosInstance.get(
        `/employee/employeFile/download/${month_in_digit}`,
        { responseType: "blob" }
      );
      const url = window.URL.createObjectURL(new Blob([resp.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "salary_slip.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "An error occurred. Please try again."
      );
    }
  };

  // api
  useEffect(() => {
    getSalary();

    getSalaryHistory();
  }, [updateDashboard]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <PageHero
        tone="amber"
        icon={Wallet}
        title="Your salary"
        subtitle="See what you're paid each month, what's deducted, and download your payslips anytime."
        actions={
          <>
          <Button
            variant="outline"
            className="h-10 bg-lp-surface shadow-xs"
            onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" })}
          >
            View history
          </Button>
          <Button
            className="h-10"
            onClick={async () => {
              const currentMonth = salaryHistory?.find(
                (item) => item?.month_in_digit === month_in_digit
              );
              if (!currentMonth?.["salary_slip"]) {
                toast.error("No payslip found for the current month.");
                return;
              }
              handleDownloadSalary(month_in_digit);
            }}
          >
            <Download className="h-4 w-4" />
            Download payslip
          </Button>
          </>
        }
      />

      {/* Current Salary Overview */}
      <Card className="relative overflow-hidden text-lp-ink">
        <SectionHeader
          tone="green"
          icon={Wallet}
          title="Take-home pay"
          subtitle="What reaches your bank this month"
        />
        <CardContent className="relative space-y-3 px-4 pb-4 pt-0">
          <div className="grid grid-cols-1 items-stretch gap-2 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1.2fr)]">
            <div className="lp-tone--blue flex items-center gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-4 py-3">
              <IconTile tone="blue" icon={TrendingUp} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-lp-ink-muted">Gross salary</p>
                <p className="text-xl font-semibold tabular-nums text-lp-ink">
                  ₹{salaryInfo?.salary_with_allowance?.toLocaleString() ?? 0}
                </p>
              </div>
            </div>
            <span className="hidden items-center justify-center text-lg font-semibold text-lp-ink-subtle sm:flex" aria-hidden="true">−</span>
            <div className="lp-tone--red flex items-center gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-4 py-3">
              <IconTile tone="red" icon={Minus} size="sm" />
              <div className="min-w-0">
                <p className="text-xs font-medium text-lp-ink-muted">Deductions</p>
                <p className="text-xl font-semibold tabular-nums text-lp-danger">₹{mandatoryDeductions?.toLocaleString()}</p>
              </div>
            </div>
            <span className="hidden items-center justify-center text-lg font-semibold text-lp-ink-subtle sm:flex" aria-hidden="true">=</span>
            <div className="lp-tone--green flex items-center justify-between gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-4 py-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-lp-ink-muted">Take-home pay</p>
                <h2 className="text-2xl font-semibold tracking-[-0.02em] tabular-nums text-lp-success">
                  ₹{salaryInfo?.payable_salary?.toLocaleString() ?? 0}
                </h2>
              </div>
              <Badge className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full border-0 bg-lp-surface px-2.5 text-xs font-semibold text-lp-success shadow-none hover:bg-lp-surface">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                Net after deductions
              </Badge>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <p className="shrink-0 text-xs text-lp-ink-muted">
              Updated for {dayjs().format("MMMM YYYY")}
            </p>
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-lp-sunken">
              <div
                className="h-full rounded-full bg-lp-success"
                style={{ width: `${netRetention}%` }}
              />
            </div>
            <p className="shrink-0 text-xs text-lp-ink-muted">
              You keep <span className="font-semibold tabular-nums text-lp-ink">{netRetention.toFixed(0)}%</span> of your gross pay
            </p>
          </div>

          <HowItWorks
            title="How is my pay worked out?"
            steps={[
              <>
                <strong>Gross salary</strong> is your basic salary plus allowances (HRA, CCA and bonus).
              </>,
              <>
                <strong>Deductions</strong> here are your provident fund (PF) contributions: EPF admin + EPF pension.
                No income tax is deducted through this system.
              </>,
              <>
                <strong>Take-home pay</strong> is the monthly amount set in your salary record by HR. If it doesn't
                match gross − deductions, ask HR about the difference.
              </>,
              <>
                Unpaid leave (days deducted on your Leave page) is not subtracted on this page. Each month's payslip,
                in Salary history below, is the final record of what you were paid.
              </>,
            ]}
          />
        </CardContent>
      </Card>

      {/* Salary Breakdown */}
      <div className="grid min-w-0 grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3">
        <Card>
          <SectionHeader
            tone="green"
            icon={Plus}
            title="Earnings"
            subtitle="Everything you earn this month"
          />
          <CardContent className="flex flex-col px-4 pb-4 pt-0">
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="flex items-center gap-3 text-lp-ink-muted">
                <IconTile tone="blue" icon={Briefcase} size="sm" />
                Basic salary
              </span>
              <span className="font-semibold text-lp-ink tabular-nums">
                ₹{salaryInfo?.base_salary?.toLocaleString() ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="flex items-center gap-3 text-lp-ink-muted">
                <IconTile tone="teal" icon={HandCoins} size="sm" />
                Allowances
                <span className="text-xs text-lp-ink-subtle">HRA, CCA, bonus</span>
              </span>
              <span className="font-semibold text-lp-ink tabular-nums">
                ₹{allowancesTotal?.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="flex items-center gap-3 text-lp-ink-muted">
                <IconTile tone="amber" icon={Sparkles} size="sm" />
                Bonus
                <span className="text-xs text-lp-ink-subtle">already in allowances</span>
              </span>
              <span className="font-semibold text-lp-ink tabular-nums">
                ₹{salaryInfo?.bonus?.toLocaleString() ?? 0}
              </span>
            </div>
            <div className="mt-2 rounded-xl bg-lp-success-soft px-4 py-3 flex items-center justify-between gap-4 text-sm font-semibold">
              <span className="text-lp-ink">Total earnings</span>
              <span className="text-[15px] text-lp-success tabular-nums">
                ₹{salaryInfo?.salary_with_allowance?.toLocaleString() ?? 0}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <SectionHeader
            tone="red"
            icon={Minus}
            title="Deductions"
            subtitle="What's taken out before you're paid"
          />
          <CardContent className="flex flex-col px-4 pb-4 pt-0">
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="flex items-center gap-3 text-lp-ink-muted">
                <IconTile tone="violet" icon={Landmark} size="sm" />
                Income tax
              </span>
              <span className="font-semibold text-lp-ink tabular-nums">₹0</span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="flex items-center gap-3 text-lp-ink-muted">
                <IconTile tone="orange" icon={PiggyBank} size="sm" />
                PF deduction
                <span className="text-xs text-lp-ink-subtle">EPF admin + pension</span>
              </span>
              <span className="font-semibold text-lp-ink tabular-nums">
                ₹{mandatoryDeductions?.toLocaleString()}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4 py-2.5 text-sm">
              <span className="flex items-center gap-3 text-lp-ink-muted">
                <IconTile tone="slate" icon={Receipt} size="sm" />
                Other deductions
              </span>
              <span className="font-semibold text-lp-ink tabular-nums">₹0</span>
            </div>
            <div className="mt-2 rounded-xl bg-lp-danger-soft px-4 py-3 flex items-center justify-between gap-4 text-sm font-semibold">
              <span className="text-lp-ink">Total deductions</span>
              <span className="text-[15px] text-lp-danger tabular-nums">₹{mandatoryDeductions?.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>

        {/* YTD Summary */}
        <Card>
          <SectionHeader
            tone="amber"
            icon={CalendarRange}
            title={<>Year-to-date estimate ({dayjs().year()})</>}
            subtitle={<>This month's pay × {month_in_digit} {month_in_digit === 1 ? "month" : "months"}. Your payslips show the exact amounts.</>}
          />
          <CardContent className="flex flex-col px-4 pb-4 pt-0">
            {[
              { label: "Gross pay", value: ytdSummary?.grossPay?.toLocaleString() ?? 0, tone: "blue", icon: IndianRupee },
              { label: "Total deductions", value: ytdSummary?.totalDeductions?.toLocaleString() ?? 0, tone: "red", icon: Minus },
              { label: "Tax paid", value: ytdSummary?.taxPaid?.toLocaleString(), tone: "violet", icon: Calendar },
            ].map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                <span className="flex items-center gap-3 text-lp-ink-muted">
                  <IconTile tone={row.tone} icon={row.icon} size="sm" />
                  {row.label}
                </span>
                <span className="font-semibold text-lp-ink tabular-nums">₹{row.value}</span>
              </div>
            ))}
            <div className="mt-2 rounded-xl bg-lp-primary-soft px-4 py-3 flex items-center justify-between gap-4 text-sm font-semibold">
              <span className="text-lp-ink">Net pay</span>
              <span className="text-[15px] text-lp-primary-ink tabular-nums">₹{ytdSummary?.netPay?.toLocaleString()}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Salary History */}
      <Card className="min-w-0 overflow-hidden" id="salary-history">

  {/* Header */}
  <SectionHeader
    tone="amber"
    icon={History}
    title="Salary history"
    subtitle="Download past payslips and review payout status."
  />

  <CardContent className="p-0">

    {/* ================= DESKTOP TABLE ================= */}
    <div className="hidden lg:block overflow-x-auto border-t border-lp-border">
      <table className="w-full min-w-[860px] border-collapse text-[13px]">
        <thead>
          <tr>
            <th className="lp-friendly-th text-left first:pl-4 last:pr-4">Month</th>
            <th className="lp-friendly-th !text-right first:pl-4 last:pr-4">Basic</th>
            <th className="lp-friendly-th !text-right first:pl-4 last:pr-4">Allowances</th>
            <th className="lp-friendly-th !text-right first:pl-4 last:pr-4">Bonus</th>
            <th className="lp-friendly-th !text-right first:pl-4 last:pr-4">Deductions</th>
            <th className="lp-friendly-th !text-right first:pl-4 last:pr-4">Net pay</th>
            <th className="lp-friendly-th !text-center first:pl-4 last:pr-4">Status</th>
            <th className="lp-friendly-th !text-center first:pl-4 last:pr-4">Action</th>
          </tr>
        </thead>

        <tbody>
          {salaryHistory?.map((record, index) => (
            <tr key={index} className="border-b border-lp-border last:border-0 hover:bg-lp-canvas transition-colors">
              <td className="px-4 py-2.5 pl-4 text-sm text-lp-ink align-middle whitespace-nowrap tabular-nums font-semibold">
                {new Date(`${record?.year}-${record?.month}-01`).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                })}
              </td>

              <td className="text-right px-4 py-2.5 text-lp-ink align-middle whitespace-nowrap tabular-nums">₹{record?.base_salary?.toLocaleString()}</td>
              <td className="text-right px-4 py-2.5 text-lp-ink align-middle whitespace-nowrap tabular-nums">₹{allowancesTotal?.toLocaleString()}</td>
              <td className="text-right px-4 py-2.5 text-lp-ink align-middle whitespace-nowrap tabular-nums">₹{record?.bonus?.toLocaleString()}</td>
              <td className="text-right px-4 py-2.5 text-lp-ink align-middle whitespace-nowrap tabular-nums !text-lp-danger">₹{mandatoryDeductions?.toLocaleString()}</td>
              <td className="text-right px-4 py-2.5 align-middle whitespace-nowrap tabular-nums font-semibold text-lp-success">₹{record?.net_salary?.toLocaleString()}</td>

              <td className="text-center px-4 py-2.5 align-middle">
                <Badge className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold shadow-none ${getStatusColor(record?.status)}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {record?.status}
                </Badge>
              </td>

              <td className="text-center px-4 py-2.5 pr-4 align-middle">
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={!record?.salary_slip}
                  onClick={() => handleDownloadSalary(record?.month_in_digit)}
                  title={record?.salary_slip ? "Download payslip" : "Payslip not available"}
                  aria-label="Download payslip"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {salaryHistory?.length === 0 && (
        <FriendlyEmpty
          tone="amber"
          icon={Wallet}
          title="No payslips yet"
          description="Once your first salary is processed, your payslips will show up here."
        />
      )}
    </div>

    {/* ================= MOBILE / TABLET CARDS ================= */}
    <div className="lg:hidden space-y-3 border-t border-lp-border px-4 py-4 sm:px-4">

      {salaryHistory?.length > 0 ? (
        salaryHistory.map((record, index) => (
          <div
            key={index}
            className="border border-lp-border rounded-xl p-4 bg-lp-surface space-y-3"
          >

            {/* Top Row */}
            <div className="flex justify-between items-start gap-3">
              <div className="flex items-center gap-3">
                <IconTile tone="amber" icon={Calendar} size="sm" />
                <div>
                <p className="text-sm font-semibold text-lp-ink">
                  {new Date(`${record?.year}-${record?.month}-01`).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                  })}
                </p>
                <p className="text-xs text-lp-ink-subtle">Salary month</p>
                </div>
              </div>

              <Badge className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold shadow-none ${getStatusColor(record?.status)}`}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {record?.status}
              </Badge>
            </div>

            {/* Salary Details */}
            <div className="grid grid-cols-2 gap-3 text-[13px] border-t border-lp-border pt-3">

              <div>
                <p className="text-xs text-lp-ink-subtle">Basic</p>
                <p className="font-medium text-lp-ink tabular-nums">₹{record?.base_salary?.toLocaleString()}</p>
              </div>

              <div>
                <p className="text-xs text-lp-ink-subtle">Allowances</p>
                <p className="font-medium text-lp-ink tabular-nums">₹{allowancesTotal?.toLocaleString()}</p>
              </div>

              <div>
                <p className="text-xs text-lp-ink-subtle">Bonus</p>
                <p className="font-medium text-lp-ink tabular-nums">₹{record?.bonus?.toLocaleString()}</p>
              </div>

              <div>
                <p className="text-xs text-lp-ink-subtle">Deductions</p>
                <p className="font-medium text-lp-danger tabular-nums">
                  ₹{mandatoryDeductions?.toLocaleString()}
                </p>
              </div>

              <div className="col-span-2 rounded-lg bg-lp-success-soft px-3 py-2">
                <p className="text-xs text-lp-ink-subtle">Net salary</p>
                <p className="font-semibold text-xl text-lp-success tabular-nums">
                  ₹{record?.net_salary?.toLocaleString()}
                </p>
              </div>

            </div>

            {/* Action */}
            <div className="flex justify-end">
              <Button
                size="sm"
                className="w-full sm:w-auto"
                onClick={async () => {
                  if (!record["salary_slip"]) {
                    toast.error("Salary slip is still generated. Please try");
                    return;
                  }
                  handleDownloadSalary(record?.month_in_digit);
                }}
              >
                <Download className="h-4 w-4" />
                Download slip
              </Button>
            </div>

          </div>
        ))
      ) : (
        <FriendlyEmpty
          tone="amber"
          icon={Wallet}
          title="No payslips yet"
          description="Once your first salary is processed, your payslips will show up here."
        />
      )}

    </div>

  </CardContent>
</Card>
    </div>
  );
};

export default Salary;
