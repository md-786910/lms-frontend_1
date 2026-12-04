import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { empProfileApi } from "../../../api/employee/profile";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { SectionHeader, FriendlyEmpty } from "@/components/kit";
import { LockKeyhole, Wallet } from "lucide-react";

function SalaryInfo() {
  const [salaryInfo, setSalaryInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSalaryInfo = async () => {
      try {
        const resp = await empProfileApi.getSalary();
        if (resp?.status === 200) {
          setSalaryInfo(resp.data?.data || {});
        }
      } catch (error) {
        console.error("Error fetching salary info:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSalaryInfo();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!salaryInfo) {
    return <FriendlyEmpty tone="amber" icon={Wallet} title="No salary details yet" description="Your pay breakdown will appear here once HR sets it up." />;
  }

  return (
    <>
    <section className="space-y-4">
      <SectionHeader
        tone="amber"
        icon={Wallet}
        title="Salary information"
        subtitle="Compensation breakdown and payout account."
        className="!px-0 !pt-0 !pb-4 border-b border-lp-border"
      />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Basic salary</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          ₹{salaryInfo.base_salary || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Allowances</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          ₹{salaryInfo.hra + salaryInfo.cca || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Annual bonus</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          ₹{salaryInfo.bonus || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Deductions</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          ₹
            {(salaryInfo?.epf_pension ?? 0) + (salaryInfo?.epf_admin ?? 0) ||
              "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      {salaryInfo.upi_number ? (
        // Show UPI details
        <>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
            <label className="block text-xs font-medium text-lp-ink-subtle">Net salary</label>
            <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
              ₹{salaryInfo.payable_salary || "N/A"}
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
            <label className="block text-xs font-medium text-lp-ink-subtle">UPI number</label>
            <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
              {salaryInfo.upi_number}
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </div>
        </>
      ) : (
        // Show Bank details
        <>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
            <label className="block text-xs font-medium text-lp-ink-subtle">Net salary</label>
            <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
              ₹{salaryInfo.payable_salary || "N/A"}
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
            <label className="block text-xs font-medium text-lp-ink-subtle">IFSC code</label>
            <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
              {salaryInfo.ifsc_code || "N/A"}
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
            <label className="block text-xs font-medium text-lp-ink-subtle">Bank account</label>
            <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
              {salaryInfo.bank_account_number || "N/A"}
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
            <label className="block text-xs font-medium text-lp-ink-subtle">Bank name</label>
            <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
              {salaryInfo.bank_name || "N/A"}
              <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
          </div>
        </>
      )}
    </div>
    </section>
    </>
  );
}

export default SalaryInfo;
