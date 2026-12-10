import { useEffect, useState, useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Calendar,
  Plus,
  CalendarDays,
  Clock,
  CheckCircle,
  XCircle,
  FileText,
  ChevronLeft,
  ChevronRight,
  Hash,
  Eye,
  MoreVertical,
  Filter,
  Plane,
  Inbox,
  PartyPopper,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import dayjs from "dayjs";
import LeaveRequestModal from "@/components/LeaveRequestModal";
import { employeeLeaveApi } from "../../api/employee/leaveApi";
import ConfirmFn from "../../utility/confirmFn";
import NoDataFound from "../../common/NoDataFound";
import { formatLeaveDays, formatDeductionMonths } from "../../utility/utility";
import { useSocketContext } from "../../contexts/SocketContext";
import { PageHero, StatTile, SectionHeader, IconTile, FriendlyEmpty, HowItWorks } from "@/components/kit";

const LEAVE_STATUS = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
};

const EmployeeLeave = () => {
  const { updateDashboard } = useSocketContext();
  const [showRequestModal, setShowRequestModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Sidebar "Request Leave" quick action opens the request modal
  useEffect(() => {
    if (location.state?.openRequestLeave) {
      setShowRequestModal(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state]);
  const [leaveDash, setLeaveDash] = useState(null);
  const [leaveRequest, setLeaveRequest] = useState([]);
  const [readOnly, setReadOnly] = useState(false);
  const [leaveRequestViewMode, setLeaveRequestViewMode] = useState({});
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");
  const itemsPerPage = 5;
  
  const totalRemaining = leaveDash?.cycle_remaining ?? leaveDash?.total_remaining ?? 0;
  const totalRemainingLabel = formatLeaveDays(totalRemaining);
  const extraWorkBalanceLabel = formatLeaveDays(
    leaveDash?.extra_work_leave_balance?.balance ?? 0
  );
  const totalRemainingBadgeClass =
    totalRemaining < 0
      ? "bg-lp-danger-soft text-lp-danger"
      : "bg-lp-success-soft text-lp-success";
  const totalRemainingValueClass =
    totalRemaining < 0 ? "text-lp-danger" : "text-lp-ink";

  const getStatusColor = (status) => {
    switch (status) {
      case "Approved":
        return "bg-lp-success-soft text-lp-success hover:bg-lp-success-soft";
      case "Pending":
        return "bg-lp-warning-soft text-lp-warning hover:bg-lp-warning-soft";
      case "Rejected":
        return "bg-lp-danger-soft text-lp-danger hover:bg-lp-danger-soft";
      default:
        return "bg-lp-sunken text-lp-ink-muted hover:bg-lp-sunken";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Approved":
        return <CheckCircle className="h-4 w-4 text-lp-success" />;
      case "Pending":
        return <Clock className="h-4 w-4 text-lp-warning" />;
      case "Rejected":
        return <XCircle className="h-4 w-4 text-lp-danger" />;
      default:
        return <Clock className="h-4 w-4 text-lp-ink-muted" />;
    }
  };

  const handleRequestSuccess = () => {
    console.log("Leave request submitted successfully");
  };

  // handle api
  const fetchLeave = async () => {
    const resp = await employeeLeaveApi.getLeave();
    if (resp.status === 200) {
      setLeaveDash(resp.data?.data);
    }
  };
  const getLeaveRequest = async () => {
    const resp = await employeeLeaveApi.getLeaveRequest();
    if (resp.status === 200) {
      setLeaveRequest(resp.data?.data);
      setCurrentPage(1);
    }
  };

  // Sort and filter leave requests
  const filteredLeaveRequests = useMemo(() => {
    let result = [...(leaveRequest || [])];
    
    // Apply status filter
    if (statusFilter !== "all") {
      result = result.filter(req => req.status === statusFilter);
    }
    
    // Apply month filter
    if (monthFilter !== "all") {
      result = result.filter(req => {
        const startMonth = dayjs(req.start_date).format("YYYY-MM");
        const endMonth = dayjs(req.end_date).format("YYYY-MM");
        return startMonth === monthFilter || endMonth === monthFilter || 
               (dayjs(req.start_date).isBefore(monthFilter) && dayjs(req.end_date).isAfter(monthFilter));
      });
    }
    
    // Sort by most recent first
    return result.sort((a, b) => 
      new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [leaveRequest, statusFilter, monthFilter]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredLeaveRequests.length / itemsPerPage);
  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredLeaveRequests.slice(startIndex, endIndex);
  }, [filteredLeaveRequests, currentPage, itemsPerPage]);

  useEffect(() => {
    fetchLeave();
    getLeaveRequest();
  }, [updateDashboard]);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, monthFilter]);
  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <PageHero
        tone="green"
        icon={Plane}
        title="Your leave"
        subtitle="Request time off, check your balance and follow each approval as it happens."
        actions={
          <Button
            className="h-10 w-full sm:w-auto"
            onClick={() => {
              setReadOnly(false);
              setLeaveRequestViewMode({});
              setShowRequestModal(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Request leave
          </Button>
        }
      />

      {/* Headline stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {/* Quick Stats */}
          <StatTile
            tone="green"
            icon={CheckCircle}
            label="Days taken"
            value={
              <>
                {leaveDash?.cycle_used ?? leaveDash?.cycle_availed ?? leaveDash?.total_approved ?? 0}
                <span className="text-[13px] font-medium tracking-normal text-lp-ink-subtle"> days</span>
              </>
            }
            note={leaveDash?.cycle_name || "Current cycle"}
          />

          <StatTile
            tone="orange"
            icon={Clock}
            label="Waiting for approval"
            value={
              <>
                {leaveDash?.total_pending || 0}
                <span className="text-[13px] font-medium tracking-normal text-lp-ink-subtle"> days</span>
              </>
            }
            note="Not counted until approved"
          />

          <StatTile
            tone="blue"
            icon={CalendarDays}
            label="Days left now"
            value={<span className={totalRemainingValueClass}>{totalRemainingLabel}</span>}
            note={
              <>
                Earned so far, not yet taken
                <span className="block text-lp-ink-subtle">
                  {leaveDash?.cycle_label || ""}
                </span>
              </>
            }
          />

          <StatTile
            tone="violet"
            icon={Hash}
            label="Extra-work leave"
            value={extraWorkBalanceLabel}
            note="Separate balance, earned by extra work"
          />
      </div>

      {/* This leave cycle */}
      <Card className="min-w-0 overflow-hidden">
        <SectionHeader
          tone="green"
          icon={CalendarDays}
          title="This leave cycle"
          subtitle={
            <>
              {leaveDash?.cycle_name || "Current Cycle"}:{" "}
              {leaveDash?.cycle_label || "-"}
            </>
          }
        />
        <CardContent className="grid grid-cols-1 gap-3 px-4 pb-4 pt-0 md:grid-cols-[168px_minmax(0,1fr)] xl:grid-cols-[168px_minmax(0,1fr)_minmax(0,1fr)]">
          {(() => {
            const cycleTotal = Number(leaveDash?.cycle_total ?? 0);
            const cycleLeft = Number(leaveDash?.cycle_remaining ?? 0);
            const leftPct = cycleTotal > 0 ? Math.max(0, Math.min(100, (cycleLeft / cycleTotal) * 100)) : 0;
            const C = 2 * Math.PI * 40;
            return (
              <div className="lp-tone--green flex flex-col items-center justify-center gap-1 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-5 py-3">
                <div className="relative h-[96px] w-[96px]">
                  <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90" role="img" aria-label="Days left this cycle">
                    <circle cx="48" cy="48" r="40" fill="none" stroke="var(--lp-surface)" strokeWidth="9" />
                    <circle cx="48" cy="48" r="40" fill="none" stroke="var(--t-strong)" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - leftPct / 100)} className="transition-all duration-500" />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-semibold leading-7 tabular-nums text-lp-ink">{cycleLeft}</span>
                    <span className="text-[11px] font-medium text-lp-ink-subtle">days left</span>
                  </div>
                </div>
                <p className="text-xs font-medium text-[var(--t-ink)]">of {formatLeaveDays(leaveDash?.cycle_total ?? 0)} allowed this cycle</p>
              </div>
            );
          })()}

          {/* Cycle numbers */}
          <div className="grid grid-cols-1 content-start gap-2 sm:grid-cols-3 md:grid-cols-1">
            {[
              { label: "Days allowed", value: formatLeaveDays(leaveDash?.cycle_total ?? 0), tone: "blue", icon: CalendarDays },
              { label: "Days taken", value: formatLeaveDays(leaveDash?.cycle_used ?? leaveDash?.cycle_availed ?? 0), tone: "orange", icon: CheckCircle },
              { label: "Days deducted (unpaid)", value: formatLeaveDays(leaveDash?.cycle_deduction ?? 0), tone: "red", icon: XCircle },
            ].map((item) => (
              <div key={item.label} className={`lp-tone--${item.tone} flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2`}>
                <div className="flex min-w-0 items-center gap-2">
                  <IconTile tone={item.tone} icon={item.icon} size="sm" />
                  <span className="truncate text-[13px] font-medium text-lp-ink-muted">{item.label}</span>
                </div>
                <span className="shrink-0 text-[15px] font-semibold tabular-nums text-lp-ink">{item.value}</span>
              </div>
            ))}
            {(() => {
              const currentCycle =
                leaveDash?.cycle === "first"
                  ? leaveDash?.first_cycle_leave_summary
                  : leaveDash?.second_cycle_leave_summary;
              const note = formatDeductionMonths(currentCycle?.deduction_months, currentCycle?.year);
              return note ? (
                <p className="px-1 text-[11px] leading-4 text-lp-danger sm:col-span-3 md:col-span-1">Deducted: {note}</p>
              ) : null;
            })()}
          </div>

          {/* Taken by leave type */}
          <div className="min-w-0 rounded-xl border border-lp-border md:col-span-2 xl:col-span-1">
            <p className="border-b border-lp-border px-3 py-2 text-xs font-semibold text-lp-ink-muted">Taken by leave type</p>
            <div className="divide-y divide-lp-border">
              {leaveDash?.leaves?.map((leave, index) => {
                const cycleAvailed =
                  leave.cycle_leave_availed ?? leave.cycle_leave_used ?? leave.leave_used ?? 0;
                const formattedAvailed = formatLeaveDays(cycleAvailed);
                return (
                  <div key={index} className="flex items-center justify-between gap-3 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <IconTile tone="green" icon={FileText} size="sm" />
                      <span className="truncate text-[13px] font-medium text-lp-ink">{leave.leave_type}</span>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold tabular-nums text-lp-ink">{formattedAvailed}</span>
                  </div>
                );
              })}
              {leaveDash?.floating_leave_summary && (() => {
                const floating = leaveDash.floating_leave_summary;
                return (
                  <div className="flex items-center justify-between gap-3 px-3 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <IconTile tone="violet" icon={PartyPopper} size="sm" />
                      <div className="min-w-0">
                        <span className="block truncate text-[13px] font-medium text-lp-ink">{floating.leave_type}</span>
                        <span className="block truncate text-[11px] text-lp-ink-subtle">
                          {formatLeaveDays(floating.remaining)} of {formatLeaveDays(floating.total)} left this year
                          {floating.pending ? ` · ${formatLeaveDays(floating.pending)} pending` : ""}
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 text-[13px] font-semibold tabular-nums text-lp-ink">
                      {formatLeaveDays(floating.used)}
                      <span className="font-normal text-lp-ink-subtle"> / {formatLeaveDays(floating.total)}</span>
                    </span>
                  </div>
                );
              })()}
            </div>
            {leaveDash?.floating_leave_summary && (
              <p className="border-t border-lp-border px-3 py-2 text-[11px] leading-4 text-lp-ink-subtle">
                Floating leave is for restricted holidays and is not deducted from your leave balance.
              </p>
            )}
          </div>
        </CardContent>
        <div className="px-4 pb-4">
          <HowItWorks
            title="How are my days left worked out?"
            steps={[
              <>
                You are allowed <strong>{formatLeaveDays(leaveDash?.cycle_total ?? 0)}</strong> in this cycle
                {leaveDash?.cycle_label ? <> ({leaveDash.cycle_label})</> : null}. You earn them a little each
                month, not all on day one. If you joined this year, you start earning from your joining month.
              </>,
              <>
                Days you don't use carry forward to the next month, until the cycle ends on 30 June or
                31 December. Then unused days lapse and the next cycle starts again.
              </>,
              <>
                <strong>Days left now</strong> = days earned up to this month − days you have taken. That is why it
                can be smaller than "days allowed − days taken": the rest of the cycle's days haven't been earned yet.
              </>,
              <>
                You can take more than you have earned, but the extra days count as unpaid leave and show under{" "}
                <strong>Days deducted</strong>.
              </>,
              <>
                Only approved leave counts. Weekends, public holidays and floating leave (restricted holidays)
                never use your balance. Extra-work leave is kept separately.
              </>,
            ]}
          />
        </div>
      </Card>

      <div className="min-w-0">
        {/* Main Content Area */}
        <div className="flex min-w-0 flex-col">
          {/* Leave Requests Card */}
          <Card className="min-w-0 overflow-hidden">
            <CardContent className="p-0">
          {/* Filter Toolbar */}
          <div className="flex flex-col gap-4 border-b border-lp-border px-4 py-4 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeader
              tone="green"
              icon={Inbox}
              title="Your leave requests"
              subtitle="Filter and track every request you've made."
              className="p-0 sm:pb-1"
            />
            <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:min-w-[400px] sm:grid-cols-2">
              {/* Status Filter */}
              <div className="flex min-w-0 flex-col gap-1.5">
                <label className="text-[13px] font-medium text-lp-ink">
                  Status
                </label>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-9 w-full text-[13px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="approved">Approved</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Month Filter */}
              <div className="flex min-w-0 flex-col gap-1.5">
                <label className="text-[13px] font-medium text-lp-ink">
                  Month
                </label>
                <Select value={monthFilter} onValueChange={setMonthFilter}>
                  <SelectTrigger className="h-9 w-full text-[13px]">
                    <SelectValue placeholder="Filter by month" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Months</SelectItem>
                    {[...Array(12)].map((_, i) => {
                      const date = dayjs().month(i);
                      const monthValue = date.format("YYYY-MM");
                      const monthLabel = date.format("MMMM YYYY");
                      return (
                        <SelectItem key={i} value={monthValue}>
                          {monthLabel}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

              {/* Requests List */}
              <div className="min-w-0">
                <div>
                  {paginatedRequests?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[880px] border-collapse text-[13px]">
                        <thead>
                          <tr>
                            {["Leave type", "Dates", "Applied on", "Reason", "Status"].map((h) => (
                              <th key={h} className="lp-friendly-th first:pl-4">{h}</th>
                            ))}
                            <th className="lp-friendly-th w-[1%] pr-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody>
                    {paginatedRequests.map((request) => (
                      <tr key={request.id} className="border-t border-lp-border transition-colors hover:bg-lp-canvas">
                        <td className="py-2.5 pl-4 pr-3 align-middle">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <IconTile tone="green" icon={CalendarDays} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-lp-ink">{request.leave_type?.leave_type || request.type}</p>
                              <p className="text-xs tabular-nums text-lp-ink-subtle">#{request.id}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <p className="whitespace-nowrap tabular-nums text-lp-ink">
                            {dayjs(request?.start_date).format("D MMM")} – {dayjs(request?.end_date).format("D MMM YYYY")}
                          </p>
                          <p className="text-xs tabular-nums text-lp-ink-subtle">
                            {request?.total_days} {request?.total_days === 1 ? "Day" : "Days"}
                          </p>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2.5 align-middle tabular-nums text-lp-ink">
                          {dayjs(request?.createdAt).format("D MMM YYYY")}
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <p className="max-w-[280px] truncate text-lp-ink-muted" title={request?.reason}>{request?.reason}</p>
                        </td>
                        <td className="px-3 py-2.5 align-middle">
                          <Badge
                            className={`inline-flex h-6 min-h-0 shrink-0 items-center gap-1.5 py-0 px-2.5 rounded-full border-0 text-xs font-semibold ${getStatusColor(
                              LEAVE_STATUS[request?.status]
                            )}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            {request?.status?.charAt(0).toUpperCase() + request?.status?.slice(1)}
                          </Badge>
                          {request?.status === "approved" && (
                            <p className="mt-1 whitespace-nowrap text-[11px] text-lp-ink-subtle">Approved on {dayjs(request?.updatedAt).format("D MMM YYYY")}</p>
                          )}
                          {request?.status === "pending" && (
                            <p className="mt-1 whitespace-nowrap text-[11px] text-lp-ink-subtle">Waiting for approval</p>
                          )}
                          {request?.status === "rejected" && (
                            <p className="mt-1 whitespace-nowrap text-[11px] text-lp-ink-subtle">Rejected on {dayjs(request?.updatedAt).format("D MMM YYYY")}</p>
                          )}
                        </td>
                        <td className="whitespace-nowrap py-2.5 pl-3 pr-4 align-middle">
                          <div className="flex items-center justify-end gap-2">
                              {request.status === "pending" && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="h-8 gap-1.5 px-3 text-xs text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
                                  onClick={async () => {
                                    ConfirmFn({
                                      onDelete: async () => {
                                        try {
                                          const resp =
                                            await employeeLeaveApi.cancelLeaveRequest(
                                              request.id
                                            );
                                          if (resp?.status === 200) {
                                            fetchLeave();
                                            getLeaveRequest();
                                          }
                                        } catch (error) {
                                          console.log(error);
                                        }
                                      },
                                      text_no: "No",
                                      text_yes: "Yes cancel",
                                      title: "Cancel leave request",
                                      message:
                                        "Are you sure you want to cancel this leave request?",
                                    });
                                  }}
                                >
                                  <XCircle className="h-3.5 w-3.5" />
                                  Cancel
                                </Button>
                              )}
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 gap-1.5 px-3 text-xs"
                                onClick={() => {
                                  setReadOnly(true);
                                  setLeaveRequestViewMode(request || {});
                                  setShowRequestModal(true);
                                }}
                              >
                                <Eye className="h-3.5 w-3.5" />
                                View details
                              </Button>
                            </div>
                        </td>
                      </tr>
                    ))}
                        </tbody>
                      </table>
                    </div>
                ) : (
                  <FriendlyEmpty
                    tone="green"
                    icon={Plane}
                    title="No leave requests yet"
                    description="When you request leave, you can follow its approval right here."
                  />
                )}
                </div>
              </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-lp-border bg-lp-surface px-4 py-3">
              <div className="w-full sm:w-auto text-center sm:text-left">
                <p className="text-[13px] text-lp-ink-muted">
                  Showing <span className="font-semibold text-lp-ink tabular-nums">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                  <span className="font-semibold text-lp-ink tabular-nums">{Math.min(currentPage * itemsPerPage, filteredLeaveRequests.length)}</span> of{' '}
                  <span className="font-semibold text-lp-ink tabular-nums">{filteredLeaveRequests.length}</span> results
                </p>
              </div>

              <div className="w-full sm:w-auto flex items-center justify-center sm:justify-end gap-2">
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="h-8 w-8 p-0 rounded-md"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                </div>

                <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <Button
                      key={i + 1}
                      variant={currentPage === i + 1 ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(i + 1)}
                      className={`min-w-8 h-8 px-2 rounded-md text-[13px] font-medium tabular-nums ${
                        currentPage === i + 1
                          ? "border-transparent bg-lp-primary-soft text-lp-primary-ink shadow-none hover:bg-lp-primary-soft"
                          : "border-transparent bg-transparent shadow-none text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink"
                      }`}
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="h-8 w-8 p-0 rounded-md"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          )}
            </CardContent>
          </Card>
        </div>
      </div>
      {/* Leave Request Modal */}
      <Dialog open={showRequestModal} onOpenChange={setShowRequestModal}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto scroll-slim rounded-xl p-0 gap-0">
          <LeaveRequestModal
            onClose={() => {
              setShowRequestModal(false);
              getLeaveRequest();
              fetchLeave();
            }}
            onSuccess={() => handleRequestSuccess()}
            leaves={leaveDash?.leaves}
            extraWorkLeaveBalance={leaveDash?.extra_work_leave_balance}
            floatingSummary={leaveDash?.floating_leave_summary}
            readOnly={readOnly || false}
            leaveRequestViewMode={leaveRequestViewMode}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EmployeeLeave;
