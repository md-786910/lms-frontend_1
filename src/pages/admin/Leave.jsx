import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Filter,
  Eye,
  Plus,
  ArrowRight,
  Hash,
  FileText,
  CalendarDays,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Plane,
  Info,
  Inbox,
  PartyPopper,
} from "lucide-react";
import { leaveApi } from "../../api/leave/leave";
import { leaveAPI } from "../../api/settingsApi/leaveApi";
import NoDataFound from "../../common/NoDataFound";
import ConfirmFn from "../../utility/confirmFn";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import dayjs from "dayjs";
import AdminLeaveModal from "../../components/AdminLeaveModal";
import { useSocketContext } from "../../contexts/SocketContext";
import { useToast } from "@/hooks/use-toast";
import { PageHero, StatTile, SectionHeader, IconTile, Hint, FriendlyEmpty, HowItWorks } from "@/components/kit";
import { TableSkeleton } from "../../components/LoadingSpinner";

// Floating leave (restricted holidays) allowed per year; matches FLOATING_LEAVE_LIMIT in the backend.
const FLOATING_LEAVE_DAYS_PER_YEAR = 2;

const LEAVE_STATUS = {
  approved: "Approved",
  pending: "Pending",
  rejected: "Rejected",
};

const tone = {
  amber: "bg-lp-warning-soft text-lp-warning border-transparent",
  emerald: "bg-lp-success-soft text-lp-success border-transparent",
  blue: "bg-lp-primary-soft text-lp-primary-ink border-transparent",
  indigo: "bg-lp-info-soft text-lp-info border-transparent",
};

const getStatusStyles = (status) => {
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

const getAvatarColor = (name) => {
  const colors = [
    "bg-lp-primary-soft text-lp-primary-ink",
    "bg-lp-success-soft text-lp-success",
    "bg-lp-info-soft text-lp-info",
    "bg-lp-accent-soft text-lp-accent-ink",
    "bg-lp-warning-soft text-lp-warning",
    "bg-lp-danger-soft text-lp-danger",
    "bg-lp-sunken text-lp-ink-muted",
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const Leave = () => {
  const { toast } = useToast();
  const { updateDashboard } = useSocketContext();
  const [statusFilter, setStatusFilter] = useState({
    status: "all",
    leave_type_id: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [showLeavePolicyModal, setShowLeavePolicyModal] = useState(false);
  const [showCreateLeaveModal, setShowCreateLeaveModal] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Sidebar "Apply Leave" quick action opens the create-leave modal
  useEffect(() => {
    if (location.state?.openCreateLeave) {
      setShowCreateLeaveModal(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state]);
  const [leaveDash, setLeaveDash] = useState(null);
  const [leaveRequest, setLeaveRequest] = useState([]);
  const [leavePolicy, setLeavePolicy] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  const fetchLeaveData = async (query = "", overrides) => {
    const activeFilter = overrides ?? statusFilter;
    setLoading(true);
    try {
      const [dashboardResult, requestsResult, policyResult] =
        await Promise.allSettled([
          leaveApi.getDashboard(),
          leaveApi.getLeaveRequest(query, { ...activeFilter }),
          leaveAPI.getleave(),
        ]);

      if (
        dashboardResult.status === "fulfilled" &&
        dashboardResult.value.status
      ) {
        setLeaveDash(dashboardResult.value.data?.data);
      }
      if (requestsResult.status === "fulfilled" && requestsResult.value.status) {
        setLeaveRequest(requestsResult.value.data?.data);
      }

      if (policyResult.status === "fulfilled" && policyResult.value.status) {
        setLeavePolicy(policyResult.value?.data);
      }
    } catch (error) {
      console.log({ error });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveData("", statusFilter);
  }, [statusFilter, updateDashboard]);

  const filteredLeaveRequest = useMemo(() => {
    let result = leaveRequest;
    if (searchTerm) {
      const normalized = searchTerm.toLowerCase();
      result = result.filter((request) => {
        const employeeName = `${request.employee?.first_name || ""} ${request.employee?.last_name || ""
          }`.toLowerCase();
        const leaveType = request.leave_type?.leave_type?.toLowerCase() || "";
        const employeeNo = request.employee?.employee_no?.toLowerCase() || "";
        return (
          employeeName.includes(normalized) ||
          leaveType.includes(normalized) ||
          employeeNo.includes(normalized)
        );
      });
    }
    return result;
  }, [leaveRequest, searchTerm]);

  const totalPages = Math.ceil(filteredLeaveRequest.length / itemsPerPage);

  const paginatedRequests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredLeaveRequest.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredLeaveRequest, currentPage, itemsPerPage]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const filteredRequestCount = filteredLeaveRequest?.length ?? 0;

  const confirmApprove = (request) =>
    ConfirmFn({
      onDelete: async () => {
        try {
          const resp = await leaveApi.leaveApproved(request.id, request.employee_id);
          if (resp?.status === 200) fetchLeaveData();
        } catch (error) { console.log(error); }
      },
      text_no: "Cancel",
      text_yes: "Approve",
      title: "Approve Leave",
      message: "Approve this leave request? Balances will update immediately.",
    });

  const confirmReject = (request) =>
    ConfirmFn({
      onDelete: async () => {
        try {
          const resp = await leaveApi.leaveRejected(request.id, request.employee_id);
          if (resp?.status === 200) fetchLeaveData();
        } catch (error) { console.log(error); }
      },
      text_yes: "Reject",
      text_no: "Cancel",
      title: "Reject Leave",
      message: "Reject this leave request? The employee will be notified.",
    });

  const today = dayjs();
  const onLeaveToday = (leaveRequest || []).filter(
    (r) =>
      r?.status === "approved" &&
      !today.isBefore(dayjs(r.start_date), "day") &&
      !today.isAfter(dayjs(r.end_date), "day")
  );

  const headlineStats = [
    {
      label: "Pending requests",
      value: leaveDash?.pending_requests ?? 0,
      note: "Waiting for your approval",
      icon: Clock,
      tone: "orange",
    },
    {
      label: "Approved requests",
      value: leaveDash?.approved_requests ?? 0,
      note: "All time",
      icon: CheckCircle,
      tone: "green",
    },
    {
      label: "Leave days taken",
      value: leaveDash?.total_leave_days ?? 0,
      note: "Across approved requests",
      icon: CalendarDays,
      tone: "blue",
    },
    {
      label: "This month",
      value: leaveDash?.this_month ?? 0,
      note: `Leave days in ${today.format("MMMM")}`,
      icon: Calendar,
      tone: "violet",
    },
  ];

  const statusPill = (status) =>
    `inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${getStatusStyles(LEAVE_STATUS[status])}`;

  return (
    <div className="space-y-4 pb-4">
      {/* Hero */}
      <PageHero
        tone="green"
        icon={Plane}
        title="Leave management"
        subtitle="See who's on leave, approve requests and check balances — all in one place."
        actions={
          <>
            <Button className="h-10" onClick={() => setShowCreateLeaveModal(true)}>
              <Plus className="h-4 w-4" />
              Create leave
            </Button>
            <Button
              variant="outline"
              className="h-10 bg-lp-surface"
              onClick={() => setShowLeavePolicyModal(true)}
            >
              <FileText className="h-4 w-4" />
              Leave policy
            </Button>
          </>
        }
      />

      {/* Headline stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {headlineStats.map((stat) => (
          <StatTile
            key={stat.label}
            tone={stat.tone}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            note={stat.note}
          />
        ))}
      </div>

      {/* Requests table + rail */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="min-w-0 overflow-hidden">
          {/* Header + filters */}
          <SectionHeader
            tone="green"
            icon={Inbox}
            title="Leave requests"
            subtitle="Review, approve or reject team requests."
            actions={
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lp-ink-subtle" />
                <Input
                  className="h-9 pl-9 text-[13px]"
                  placeholder="Employee, ID or leave type"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select
                value={statusFilter.status}
                onValueChange={(val) => setStatusFilter((prev) => ({ ...prev, status: val }))}
              >
                <SelectTrigger className="h-9 w-[140px] text-[13px]">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={statusFilter.leave_type_id}
                onValueChange={(val) => setStatusFilter((prev) => ({ ...prev, leave_type_id: val }))}
              >
                <SelectTrigger className="h-9 w-[160px] text-[13px]">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={0}>All Types</SelectItem>
                  {leavePolicy?.map((policy) => (
                    <SelectItem key={policy.id} value={policy.id}>
                      {policy.type}
                    </SelectItem>
                  ))}
                  <SelectItem value="floating">Floating Leave</SelectItem>
                </SelectContent>
              </Select>
            </div>
            }
          />
          <div className="px-4 pb-4">
            <Hint tone="green" icon={Info}>
              Approving a request updates the employee's leave balance right away.
            </Hint>
          </div>

          {/* Table */}
          <div className="overflow-x-auto border-t border-lp-border">
            <table className="w-full min-w-[980px] border-collapse text-[13px]">
              <thead>
                <tr>
                  {["Employee", "Leave type", "Dates", "Applied on", "Reason", "Status"].map((h) => (
                    <th
                      key={h}
                      className="lp-friendly-th first:pl-4"
                    >
                      {h}
                    </th>
                  ))}
                  <th className="lp-friendly-th w-[1%] pr-4 text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="p-0">
                      <TableSkeleton rows={5} columns={6} />
                    </td>
                  </tr>
                ) : (
                  paginatedRequests?.map((request) => (
                  <tr
                    key={request.id}
                    className="border-b border-lp-border transition-colors last:border-0 hover:bg-lp-canvas"
                  >
                    {/* Employee */}
                    <td className="py-2.5 pl-4 pr-4 align-middle">
                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold uppercase ${getAvatarColor(request.employee?.first_name || "A")}`}
                        >
                          {request.employee?.first_name?.[0]}
                          {request.employee?.last_name?.[0]}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold capitalize text-lp-ink">
                            {request.employee?.first_name} {request.employee?.last_name}
                          </p>
                          <p className="truncate text-xs text-lp-ink-subtle">
                            {request.employee?.employee_no}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Leave type */}
                    <td className="px-4 py-2.5 align-middle text-lp-ink">
                      {request.leave_type?.leave_type || "—"}
                    </td>

                    {/* Dates */}
                    <td className="whitespace-nowrap px-4 py-2.5 align-middle">
                      <p className="tabular-nums text-lp-ink">
                        {dayjs(request?.start_date).format("D MMM")} – {dayjs(request?.end_date).format("D MMM YYYY")}
                      </p>
                      <p className="text-xs text-lp-ink-subtle">
                        {request?.total_days} {Number(request?.total_days) === 1 ? "day" : "days"}
                      </p>
                    </td>

                    {/* Applied on */}
                    <td className="whitespace-nowrap px-4 py-2.5 align-middle tabular-nums text-lp-ink">
                      {dayjs(request?.createdAt).format("D MMM YYYY")}
                    </td>

                    {/* Reason */}
                    <td className="px-4 py-2.5 align-middle">
                      <p className="max-w-[260px] truncate text-lp-ink-muted" title={request?.reason}>
                        {request?.reason || "—"}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="whitespace-nowrap px-4 py-2.5 align-middle">
                      <span className={statusPill(request?.status)}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {request?.status?.charAt(0).toUpperCase() + request?.status?.slice(1)}
                      </span>
                      {request?.status !== "pending" && request?.updatedAt && (
                        <p className="mt-1 text-[11px] text-lp-ink-subtle">
                          {dayjs(request.updatedAt).format("D MMM YYYY, hh:mm A")}
                        </p>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="whitespace-nowrap py-2.5 pl-4 pr-4 align-middle">
                      {request?.status === "pending" ? (
                        <div className="flex items-center justify-end gap-2">
                          <Button size="sm" variant="outline" className="lp-actbtn lp-actbtn--approve" onClick={() => confirmApprove(request)}>
                            <CheckCircle className="h-3.5 w-3.5" />
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="lp-actbtn lp-actbtn--reject"
                            onClick={() => confirmReject(request)}
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            Reject
                          </Button>
                        </div>
                      ) : (
                        <p className="text-right text-xs text-lp-ink-subtle">—</p>
                      )}
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
            {filteredLeaveRequest?.length === 0 && (
              <FriendlyEmpty
                tone="green"
                icon={Inbox}
                title="No leave requests yet"
                description="When your team applies for leave, their requests will show up here."
              />
            )}
          </div>

          {/* Pagination Controls (card footer) */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-lp-border bg-lp-surface px-4 py-3">
              <p className="text-[13px] text-lp-ink-muted">
                Showing <span className="font-semibold text-lp-ink">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
                <span className="font-semibold text-lp-ink">{Math.min(currentPage * itemsPerPage, filteredRequestCount)}</span> of{" "}
                <span className="font-semibold text-lp-ink">{filteredRequestCount}</span> results
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0 rounded-sm"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="flex flex-wrap items-center gap-1">
                  {[...Array(totalPages)].map((_, i) => (
                    <Button
                      key={i + 1}
                      variant={currentPage === i + 1 ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(i + 1)}
                      className={`h-8 w-8 p-0 rounded-sm text-[13px] font-medium tabular-nums ${currentPage === i + 1
                        ? "border-transparent bg-lp-primary-soft text-lp-primary-ink shadow-none hover:bg-lp-primary-soft"
                        : "border-transparent bg-transparent shadow-none text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink"
                        }`}
                    >
                      {i + 1}
                    </Button>
                  ))}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0 rounded-sm"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>

        {/* Rail */}
        <div className="flex min-w-0 flex-col gap-4">
          {/* On leave today */}
          <Card className="min-w-0 overflow-hidden">
            <SectionHeader
              tone="green"
              icon={CalendarDays}
              title="On leave today"
              subtitle={today.format("dddd, D MMMM")}
            />
            <CardContent className="space-y-2 px-4 pb-3 pt-0">
              {onLeaveToday.length ? (
                onLeaveToday.slice(0, 6).map((r) => (
                  <div
                    key={r.id}
                    className="lp-tone--green flex items-center gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold uppercase ${getAvatarColor(r.employee?.first_name || "A")}`}
                    >
                      {r.employee?.first_name?.[0]}
                      {r.employee?.last_name?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold capitalize text-lp-ink">
                        {r.employee?.first_name} {r.employee?.last_name}
                      </p>
                      <p className="truncate text-xs text-lp-ink-subtle">
                        {r.leave_type?.leave_type} · until {dayjs(r.end_date).format("D MMM")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl bg-lp-canvas px-4 py-3 text-[13px] text-lp-ink-muted">
                  Everyone's in today — no one is on leave.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Leave policy */}
          <Card className="min-w-0 overflow-hidden">
            <SectionHeader
              tone="teal"
              icon={FileText}
              title="Leave policy"
              subtitle="Yearly days allowed per leave type"
            />
            <CardContent className="space-y-2 px-4 pb-3 pt-0">
              {leavePolicy?.length ? (
                leavePolicy.map((policy) => (
                  <div
                    key={policy.id}
                    className="lp-tone--teal flex items-center gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5"
                  >
                    <IconTile tone="teal" icon={CalendarDays} size="sm" className="bg-lp-surface" />
                    <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-lp-ink">
                      {policy.type}
                    </p>
                    <p className="shrink-0 text-[15px] font-semibold tabular-nums text-[var(--t-ink)]">
                      {policy.annual_days} days
                    </p>
                  </div>
                ))
              ) : (
                <p className="rounded-xl bg-lp-canvas px-4 py-3 text-[13px] text-lp-ink-muted">No leave types set up yet — add them in Settings.</p>
              )}
              {/* Floating leave: fixed yearly limit (FLOATING_LEAVE_LIMIT in the backend), not a Settings leave type */}
              <div className="lp-tone--violet flex items-center gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5">
                <IconTile tone="violet" icon={PartyPopper} size="sm" className="bg-lp-surface" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-lp-ink">Floating Leave</p>
                  <p className="truncate text-[11px] text-lp-ink-subtle">Restricted holidays · not from leave balance</p>
                </div>
                <p className="shrink-0 text-[15px] font-semibold tabular-nums text-[var(--t-ink)]">
                  {FLOATING_LEAVE_DAYS_PER_YEAR} days
                </p>
              </div>

              <HowItWorks
                className="mt-2"
                title="How balances are worked out"
                steps={[
                  <>
                    Each employee earns <strong>1/12 of the yearly days</strong> above every month, from their joining
                    month onward.
                  </>,
                  <>
                    The year has two cycles, <strong>Jan–Jun</strong> and <strong>Jul–Dec</strong>. Unused days carry
                    forward month to month and lapse at the end of each cycle.
                  </>,
                  <>
                    Only <strong>approved</strong> leave counts. If you approve more days than an employee has earned,
                    the extra days become <strong>unpaid (deducted)</strong> and appear in the monthly leave report.
                  </>,
                  <>
                    Weekends, fixed public holidays and floating leave never use the balance. Extra-work leave is a
                    separate balance.
                  </>,
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Create Leave Modal */}
      <Dialog
        open={showCreateLeaveModal}
        onOpenChange={setShowCreateLeaveModal}
      >
        <DialogContent className="p-0 max-w-4xl max-h-[95vh] overflow-y-auto rounded-xl border border-lp-border shadow-lg">
          <AdminLeaveModal
            onClose={() => setShowCreateLeaveModal(false)}
            onSuccess={() => {
              fetchLeaveData();
              setShowCreateLeaveModal(false);
            }}
          />
        </DialogContent>
      </Dialog>

      {/* Leave Policy Modal */}
      <Dialog
        open={showLeavePolicyModal}
        onOpenChange={(open) => setShowLeavePolicyModal(open)}
      >
        <DialogContent className="max-w-[720px] max-h-[90vh] overflow-y-auto rounded-xl border border-lp-border shadow-lg p-0 gap-0">
          <div className="border-b border-lp-border bg-lp-surface px-5 py-4">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-[15px] font-semibold text-lp-ink">
                <IconTile tone="teal" icon={FileText} />
                <div>
                  <span className="block">Company Leave Policy</span>
                  <span className="block text-[13px] font-normal text-lp-ink-muted">
                    Current annual leave allocations for all types
                  </span>
                </div>
              </DialogTitle>
            </DialogHeader>
          </div>
          <div className="bg-lp-canvas/50 px-5 py-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {leavePolicy &&
                leavePolicy?.length > 0 &&
                leavePolicy?.map((section, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-lp-border bg-lp-surface p-4 shadow-xs"
                  >
                    <p className="text-[14px] font-semibold text-lp-ink">
                      {section?.type}
                    </p>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[.06em] text-lp-ink-subtle">
                      Annual Allowance
                    </p>
                    <p className="mt-1 text-xl font-semibold tabular-nums text-lp-ink">
                      {section?.annual_days}{" "}
                      <span className="text-sm font-medium text-lp-ink-muted">Days</span>
                    </p>
                  </div>
                ))}
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-lp-border bg-lp-surface px-5 py-3.5">
            <Button variant="outline" size="sm" className="h-9 px-4" onClick={() => setShowLeavePolicyModal(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Leave;
