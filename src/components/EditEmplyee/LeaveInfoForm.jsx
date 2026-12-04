import React, { forwardRef, useImperativeHandle } from "react";
import { cn } from "@/lib/utils";
import { CalendarCheck, Sun, Timer, Ban, Baby, Repeat, HeartHandshake, Stethoscope, PartyPopper } from "lucide-react";
import { SectionHeader, FriendlyEmpty } from "@/components/kit";
import { formatLeaveDays } from "../../utility/utility";

const leaveTypes = [
  {
    key: "casual",
    label: "Casual Leave",
    icon: <Sun className="h-5 w-5" />,
    bg: "bg-lp-primary-soft",
    iconColor: "text-lp-primary-ink",
  },
  {
    key: "earned",
    label: "Earned Leave",
    icon: <Timer className="h-5 w-5" />,
    bg: "bg-lp-success-soft",
    iconColor: "text-lp-success",
  },
  {
    key: "lop",
    label: "Leave Without Pay",
    icon: <Ban className="h-5 w-5" />,
    bg: "bg-lp-danger-soft",
    iconColor: "text-lp-danger",
  },
  {
    key: "paternity",
    label: "Paternity Leave",
    icon: <Baby className="h-5 w-5" />,
    bg: "bg-lp-warning-soft",
    iconColor: "text-lp-warning",
  },
  {
    key: "sabbatical",
    label: "Sabbatical Leave",
    icon: <Repeat className="h-5 w-5" />,
    bg: "bg-lp-accent-soft",
    iconColor: "text-lp-accent-ink",
  },
  {
    key: "maternity",
    label: "Maternity Leave",
    icon: <HeartHandshake className="h-5 w-5" />,
    bg: "bg-lp-sunken",
    iconColor: "text-lp-ink-muted",
  },
  {
    key: "sick",
    label: "Sick Leave",
    icon: <Stethoscope className="h-5 w-5" />,
    bg: "bg-lp-info-soft",
    iconColor: "text-lp-info",
  },
];

const LeaveInfoForm = forwardRef(({ leaveInfo, floatingSummary }, ref) => {
  useImperativeHandle(ref, () => ({
    validate: () => true,
  }));

  return (
    <div className="space-y-3 font-graphik">
      <SectionHeader
        tone="green"
        icon={CalendarCheck}
        title="Leave balance"
        subtitle="Total leave allowed for each leave type"
        className="!px-0 !pt-0 !pb-1"
      />
      {leaveInfo?.map((leave, index) => {
        const { leave_type, id } = leave;
        const totalLeave = Number(leave?.leave_count) || 0;
        const normalizedLeaveType = String(leave_type || "").toLowerCase();
        const config =
          leaveTypes.find(
            (t) =>
              t.key === normalizedLeaveType ||
              t.label.toLowerCase().includes(normalizedLeaveType)
          ) || leaveTypes[index % leaveTypes.length];
        const { icon } = config;

        return (
          <div
            key={id || index}
            className="flex flex-col gap-4 px-4 py-2.5 sm:px-4 bg-lp-surface rounded-xl border border-lp-border hover:bg-lp-canvas transition-colors group sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className={cn("h-10 w-10 shrink-0 rounded-lg border border-lp-border flex items-center justify-center bg-lp-sunken text-lp-ink-muted")}>
                {icon}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-sm font-semibold text-lp-ink">
                  {leave_type}
                </div>
                <div className="text-xs text-lp-ink-subtle flex items-center gap-2">
                  Leave activity breakdown
                </div>
              </div>
            </div>

            <div className="flex items-center">
              <div className="min-w-28 rounded-xl bg-lp-success-soft px-4 py-2 text-center">
                <div className="text-xs font-semibold text-lp-success">
                  Total leave
                </div>
                <div className="mt-0.5 text-[15px] font-semibold tabular-nums text-lp-ink">
                  {formatLeaveDays(totalLeave)}
                </div>
              </div>
            </div>
          </div>
        );
      })}

      {floatingSummary && (
        <div className="flex flex-col gap-4 px-4 py-2.5 sm:px-4 bg-lp-surface rounded-xl border border-lp-border hover:bg-lp-canvas transition-colors group sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 shrink-0 rounded-lg border border-lp-border flex items-center justify-center bg-lp-sunken text-lp-ink-muted">
              <PartyPopper className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="text-sm font-semibold text-lp-ink">
                {floatingSummary.leave_type || "Floating Leave"}
              </div>
              <div className="text-xs text-lp-ink-subtle">
                Restricted holidays in {floatingSummary.year} · Used {formatLeaveDays(floatingSummary.used)}
                {floatingSummary.pending ? ` · Pending ${formatLeaveDays(floatingSummary.pending)}` : ""}
                {" "}· Left {formatLeaveDays(floatingSummary.remaining)}
              </div>
            </div>
          </div>

          <div className="flex items-center">
            <div className="min-w-28 rounded-xl bg-lp-success-soft px-4 py-2 text-center">
              <div className="text-xs font-semibold text-lp-success">
                Total leave
              </div>
              <div className="mt-0.5 text-[15px] font-semibold tabular-nums text-lp-ink">
                {formatLeaveDays(floatingSummary.total)}
              </div>
            </div>
          </div>
        </div>
      )}

      {leaveInfo?.length === 0 && (
        <FriendlyEmpty
          tone="green"
          icon={CalendarCheck}
          title="No leave types yet"
          description="Once leave types are set up in Settings, this employee's balances will show here."
        />
      )}
    </div>
  );
});

export default LeaveInfoForm;
