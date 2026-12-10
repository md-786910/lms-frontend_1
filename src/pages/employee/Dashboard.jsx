import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "../../contexts/AuthContext";
import { useEffect, useState } from "react";
import { format, isSameDay } from "date-fns";
import { useNavigate } from "react-router-dom";
import holidayJsonData from "../../data/holiday.json";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import LeaveRequestModal from "@/components/LeaveRequestModal";
import ProofOfWorkModal from "@/components/ProofOfWorkModal";
import {
  Calendar as CalendarIcon,
  Clock,
  RotateCcw,
  IndianRupee,
  TrendingUp,
  Check,
  Award,
  X,
  AlertCircle,
  BellRing,
  Bell,
  CalendarPlus,
  Ribbon,
  CalendarX,
  CheckCircle,
  FileCheck2,
  Sun,
  User,
  Users,
  Activity,
  CalendarDays,
  CalendarRange,
  History,
  PiggyBank,
  Hourglass,
  Inbox,
  PartyPopper,
} from "lucide-react";
import { PageHero, StatTile, SectionHeader, IconTile, FriendlyEmpty, HowItWorks } from "@/components/kit";
import { EmpDashboardApi } from "../../api/employee/dashboard";
import { useSocketContext } from "../../contexts/SocketContext";
import { authAPI } from "../../api/authapi/authAPI";
import dayjs from "dayjs";
import NoDataFound from "../../common/NoDataFound";
import { employeeLeaveApi } from "../../api/employee/leaveApi";
import { proofOfWorkApi } from "../../api/proofOfWorkApi";
import { formatLeaveDays, formatDeductionMonths } from "../../utility/utility";

const EmployeeDashboard = () => {
  const { updateDashboard } = useSocketContext();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [clockedIn, setClockedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [quickStat, setQuickStat] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [holidayList, setHolidayList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [basicProfile, setBasicProfile] = useState({});
  const [notifications, setNotifications] = useState([]);
  const [readOnly, setReadOnly] = useState(false);
  const [leaveDash, setLeaveDash] = useState(null);
  const [leaveRequest, setLeaveRequest] = useState([]);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showProofOfWorkModal, setShowProofOfWorkModal] = useState(false);
  const [proofOfWorkRecords, setProofOfWorkRecords] = useState([]);
  const [proofOfWorkLoading, setProofOfWorkLoading] = useState(false);
  const [leaveRequestViewMode, setLeaveRequestViewMode] = useState({});
  const [greeting, setGreeting] = useState("");
  const statToneMap = {
    amber: {
      accent: "bg-transparent",
      chip: "bg-lp-warning-soft text-lp-warning",
      dot: "bg-lp-warning",
      iconBg: "bg-lp-warning-soft text-lp-warning",
    },
    blue: {
      accent: "bg-transparent",
      chip: "bg-lp-primary-soft text-lp-primary-ink",
      dot: "bg-lp-primary",
      iconBg: "bg-lp-primary-soft text-lp-primary-ink",
    },
    violet: {
      accent: "bg-transparent",
      chip: "bg-lp-info-soft text-lp-info",
      dot: "bg-lp-info",
      iconBg: "bg-lp-info-soft text-lp-info",
    },
    emerald: {
      accent: "bg-transparent",
      chip: "bg-lp-success-soft text-lp-success",
      dot: "bg-lp-success",
      iconBg: "bg-lp-success-soft text-lp-success",
    },
    default: {
      accent: "bg-transparent",
      chip: "bg-lp-sunken text-lp-ink-muted",
      dot: "bg-lp-ink-subtle",
      iconBg: "bg-lp-sunken text-lp-ink-muted",
    },
    rose: {
      accent: "bg-transparent",
      chip: "bg-lp-danger-soft text-lp-danger",
      dot: "bg-lp-danger",
      iconBg: "bg-lp-danger-soft text-lp-danger",
    },
  };
  const myLeaveData = [
    {
      id: 1,
      date: new Date(2024, 1, 20),
      type: "Vacation",
      status: "Approved",
      reason: "Family vacation",
    },
    {
      id: 2,
      date: new Date(2024, 1, 21),
      type: "Vacation",
      status: "Approved",
      reason: "Family vacation",
    },
    {
      id: 3,
      date: new Date(2024, 2, 15),
      type: "Sick Leave",
      status: "Pending",
      reason: "Medical appointment",
    },
  ];

  const getLeaveForDate = (date) => {
    return myLeaveData.filter((leave) => isSameDay(leave.date, date));
  };

  const selectedDateLeaves = selectedDate ? getLeaveForDate(selectedDate) : [];

  const handleClockIn = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setClockedIn(true);
      setIsLoading(false);
    }, 1000);
  };

  const handleClockOut = async () => {
    setIsLoading(true);
    setTimeout(() => {
      setClockedIn(false);
      setIsLoading(false);
    }, 1000);
  };

  const fetchNotification = async () => {
    try {
      const response = await authAPI.getNotification();
      if (response.status) {
        setNotifications(response?.data || []);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    }
  };
  useEffect(() => {
    const year = new Date().getFullYear();
    const holidayData = holidayJsonData.holiday_data?.find(
      (item) => item.year === year
    );
    if (holidayData) {
      setHolidayList(holidayData);
    }

    const fetchDashboard = async () => {
      try {
        const [dashboardRes, profileRes, leaveRes] = await Promise.all([
          EmpDashboardApi.getDashboard(),
          EmpDashboardApi.getProfileBasicInfo(),
          employeeLeaveApi.getLeave(),
        ]);

        const allSuccessful =
          dashboardRes?.status === 200 &&
          profileRes?.status === 200 &&
          leaveRes?.status === 200;

        if (!allSuccessful) {
          console.warn("Some API responses were not 200.");
          return;
        }

        const dashboard = dashboardRes.data?.data || {};
        const profile = profileRes.data?.data || {};
        const leaves = leaveRes.data?.data || {};
        const leavePolicyValue = leaves.yearly_total ?? 0;
        // Deducted days are paid for (salary deduction), so they are not counted as leave used.
        const approvedLeaveValue = leaves.yearly_used ?? leaves.yearly_availed ?? 0;
        const leaveDeductionValue = leaves.yearly_deduction ?? 0;
        const leaveBalanceValue = leaves.yearly_remaining ?? dashboard.leave_balance ?? 0;
        const leaveBalanceText = formatLeaveDays(leaveBalanceValue);
        const leaveBalanceTone = leaveBalanceValue < 0 ? "rose" : "blue";
        const extraWorkLeaveBalanceText = formatLeaveDays(
          leaves.extra_work_leave_balance?.balance ?? 0
        );
        const currentYear = new Date().getFullYear();

        const quickStats = [
          {
            title: "Total Approved leave",
            value: formatLeaveDays(approvedLeaveValue),
            subtitle: `approved`,
            icon: TrendingUp,
            tone: "amber",
          },
          {
            title: "Total Leave Policy",
            value: formatLeaveDays(leavePolicyValue),
            subtitle: `policy`,
            icon: Ribbon,
            tone: "emerald",
          },
          {
            title: "Total Leave Deduction",
            value: formatLeaveDays(leaveDeductionValue),
            subtitle: `deduction`,
            icon: CalendarX,
            tone: "rose",
          },
          {
            title: "Total Leave Balance",
            value: leaveBalanceText,
            subtitle: `Available`,
            icon: CalendarIcon,
            tone: leaveBalanceTone,
          },
          {
            title: "Extra Work Leave",
            value: extraWorkLeaveBalanceText,
            subtitle: "earned balance",
            icon: Award,
            tone: "default",
          },
          {
            title: "Total Current Salary",
            value: `\u20B9${dashboard.net_salary || 0}`,
            subtitle: "Annual gross",
            icon: IndianRupee,
            tone: "violet",
          },
        ];

        setQuickStat(quickStats);
        setDashboardData(dashboard);
        setLeaveDash(leaves);
        setBasicProfile(profile);
      } catch (err) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchNotification();
    fetchDashboard();
  }, [updateDashboard]);
  const handleRequestSuccess = () => {
    console.log("Leave request submitted successfully");
  };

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
    }
  };

  const fetchProofOfWork = async () => {
    setProofOfWorkLoading(true);
    try {
      const resp = await proofOfWorkApi.getMySubmissions();
      if (resp.status === 200) {
        setProofOfWorkRecords(resp.data?.data || []);
      }
    } catch (error) {
      console.error("Proof of Work fetch error:", error);
    } finally {
      setProofOfWorkLoading(false);
    }
  };

  useEffect(() => {
    fetchLeave();
    getLeaveRequest();
    fetchProofOfWork();
  }, [updateDashboard]);

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();

      if (hour >= 5 && hour < 12) setGreeting("Good Morning");
      else if (hour >= 12 && hour < 17) setGreeting("Good Afternoon");
      else if (hour >= 17 && hour < 22) setGreeting("Good Evening");
      else setGreeting("Good Night");
    };

    updateGreeting();
    const interval = setInterval(updateGreeting, 60000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="text-center py-8 text-sm text-lp-ink-muted">
        Loading dashboard...
      </div>
    );
  }
  const leaveData = (dashboardData?.employeesOnLeaveToday || []).map(
    (leave, index) => ({
      id: index,
      emp_id: leave.employee.id,
      employeeName: `${leave.employee.first_name} ${leave.employee.last_name}`,
      employeeId: leave.employee.employee_no,
      date: new Date(),
      type: leave.leave_type?.leave_type,
      status: leave.status,
      leaveOn: JSON.parse(leave?.leave_on)?.find(
        (f) => f.date === format(new Date(), "yyyy-MM-dd")
      ),
    })
  );

  const recentActivities = (dashboardData?.activities || []).map((activity) => {
    const activityType = (
      activity?.type ||
      activity?.status ||
      "info"
    )
      ?.toString()
      .toLowerCase();

    return {
      type: activityType,
      message: activity.title,
      time: new Date(activity.createdAt).toLocaleString(),
      status: "completed",
      createdAt: activity.createdAt,
      title: activity.title,
    };
  });
  const dashboardLeaveBalance = dashboardData?.leave_balance ?? 0;
  const formattedDashboardBalance = formatLeaveDays(dashboardLeaveBalance);
  const dashboardBalanceClass =
    dashboardLeaveBalance < 0 ? "text-lp-danger" : "text-lp-success";
  const firstCycleLeaveSummary = leaveDash?.first_cycle_leave_summary ?? {
    cycle_name: leaveDash?.first_cycle_name || "First Cycle",
    cycle_label: leaveDash?.first_cycle_label || "Jan-Jun",
    total: leaveDash?.first_cycle_total ?? 0,
    availed: leaveDash?.first_cycle_availed ?? leaveDash?.first_cycle_used ?? 0,
    used: leaveDash?.first_cycle_used ?? leaveDash?.first_cycle_availed ?? 0,
    remaining: leaveDash?.first_cycle_remaining ?? 0,
    deduction: leaveDash?.first_cycle_deduction ?? 0,
    extra_work: 0,
  };
  const secondCycleLeaveSummary = leaveDash?.second_cycle_leave_summary ?? {
    cycle_name: leaveDash?.second_cycle_name || "Second Cycle",
    cycle_label: leaveDash?.second_cycle_label || "Jul-Dec",
    total: leaveDash?.second_cycle_total ?? 0,
    availed: leaveDash?.second_cycle_availed ?? leaveDash?.second_cycle_used ?? 0,
    used: leaveDash?.second_cycle_used ?? leaveDash?.second_cycle_availed ?? 0,
    remaining: leaveDash?.second_cycle_remaining ?? 0,
    deduction: leaveDash?.second_cycle_deduction ?? 0,
    extra_work: 0,
  };
  const cycleSummaries = [
    {
      cycle: "first",
      cycle_name: firstCycleLeaveSummary?.cycle_name || "First Cycle",
      cycle_label: firstCycleLeaveSummary?.cycle_label,
      summary: firstCycleLeaveSummary,
      tone: "blue",
    },
    {
      cycle: "second",
      cycle_name: secondCycleLeaveSummary?.cycle_name || "Second Cycle",
      cycle_label: secondCycleLeaveSummary?.cycle_label,
      summary: secondCycleLeaveSummary,
      tone: "emerald",
    },
  ];
  const proofStatusStyles = {
    pending: "bg-lp-warning-soft text-lp-warning hover:bg-lp-warning-soft",
    approved: "bg-lp-success-soft text-lp-success hover:bg-lp-success-soft",
    rejected: "bg-lp-danger-soft text-lp-danger hover:bg-lp-danger-soft",
  };
  const proofTypeLabels = {
    remote: "Remote Work",
    overtime: "Overtime",
    special_assignment: "Special Assignment",
    task_completion: "Task Completion",
  };
  const workingHoursLabels = {
    half_day: "Half Day",
    full_day: "Full Day",
  };
  const recentProofOfWork = proofOfWorkRecords.slice(0, 5);
  return (
    <>
      <div className="space-y-4">
        <PageHero
          tone="blue"
          icon={Sun}
          title={<>{greeting}, {basicProfile?.first_name + " " + basicProfile?.last_name}</>}
          subtitle="See how much leave you have left, who's away today and your latest updates — all in one place."
          actions={
            <>
                  <Button
                    size="lg"
                    className="h-10 rounded-md bg-lp-primary px-4 text-[13px] font-semibold text-white shadow-xs hover:bg-lp-primary-hover"
                    onClick={() => {
                      setReadOnly(false);
                      setLeaveRequestViewMode({});
                      setShowRequestModal(true);
                    }}
                  >
                    Apply for leave
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-10 rounded-md px-4 text-[13px] font-medium"
                    onClick={() => setShowProofOfWorkModal(true)}
                  >
                    Apply for proof of work
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-10 rounded-md border border-lp-border bg-lp-surface px-4 text-[13px] font-medium text-lp-ink shadow-xs hover:border-lp-border-strong hover:bg-lp-hover"
                    onClick={() => setShowHolidayModal(true)}
                  >
                    View leave policy
                  </Button>
            </>
          }
        />

        {notifications?.filter((a) => !a.read)?.length > 0 && (
          <div className="grid gap-2">
            {notifications
              ?.filter((a) => !a.read)
              ?.map((notification) => {
                const isLeaveRequest =
                  notification.title?.toLowerCase().includes("leave");
                const isApproved =
                  notification.message?.toLowerCase().includes("approved");
                const isRejected =
                  notification.message?.toLowerCase().includes("rejected");

                const tone = (() => {
                  if (isApproved) return "emerald";
                  if (isRejected) return "rose";
                  if (isLeaveRequest) return "indigo";
                  return "blue";
                })();

                const tonePalette = {
                  emerald: {
                    indicator: "bg-lp-success",
                    icon: "bg-lp-success-soft text-lp-success",
                    badge: "bg-lp-success-soft text-lp-success",
                  },
                  rose: {
                    indicator: "bg-lp-danger",
                    icon: "bg-lp-danger-soft text-lp-danger",
                    badge: "bg-lp-danger-soft text-lp-danger",
                  },
                  indigo: {
                    indicator: "bg-lp-info",
                    icon: "bg-lp-info-soft text-lp-info",
                    badge: "bg-lp-info-soft text-lp-info",
                  },
                  blue: {
                    indicator: "bg-lp-primary",
                    icon: "bg-lp-primary-soft text-lp-primary-ink",
                    badge: "bg-lp-primary-soft text-lp-primary-ink",
                  },
                };

                const palette = tonePalette[tone];

                const getIcon = () => {
                  if (isApproved)
                    return <CheckCircle className="h-5 w-5" />;
                  if (isRejected) return <X className="h-5 w-5" />;
                  if (isLeaveRequest)
                    return <CalendarIcon className="h-5 w-5" />;
                  return <Bell className="h-5 w-5" />;
                };

                const getTitle = () => {
                  if (isApproved) return "Leave Approved";
                  if (isRejected) return "Leave Rejected";
                  if (isLeaveRequest) return "Leave Update";
                  return notification.title || "Notification";
                };

                return (
                  <div
                    key={notification.id}
                    className="group relative overflow-hidden rounded-lg border border-lp-border bg-lp-surface shadow-xs transition-colors hover:bg-lp-hover cursor-pointer"
                    onClick={async () => {
                      const resp = await authAPI.readNotification(
                        notification.id
                      );
                      if (resp.status) {
                        fetchNotification();
                      }
                    }}
                  >
                    <div className={`absolute inset-y-0 left-0 w-[3px] ${palette.indicator}`} />
                    <div className="flex items-start gap-3 px-4 py-4">
                      <div
                        className={`flex-shrink-0 w-10 h-10 rounded-full ${palette.icon} flex items-center justify-center [&_svg]:h-[18px] [&_svg]:w-[18px]`}
                      >
                        {getIcon()}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-lp-ink text-sm">
                            {getTitle()}
                          </p>
                          <Badge
                            variant="secondary"
                            className={`h-6 min-h-0 rounded-full border-0 px-2.5 py-0 ${palette.badge} text-xs font-medium`}
                          >
                            New
                          </Badge>
                        </div>
                        <p className="text-[13px] leading-[18px] text-lp-ink-muted mt-0.5">
                          {notification.message}
                        </p>
                        <p className="text-xs text-lp-ink-subtle mt-1 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {dayjs(notification.createdAt).fromNow()}
                        </p>
                      </div>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-md text-lp-ink-subtle hover:text-lp-ink hover:bg-lp-hover"
                        onClick={async (e) => {
                          e.stopPropagation();
                          const resp = await authAPI.readNotification(
                            notification.id
                          );
                          if (resp.status) {
                            fetchNotification();
                          }
                        }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
          </div>
        )}

        {/* Leave cycle KPIs */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {cycleSummaries.map(({ cycle, cycle_name, summary }) => {
            const stats = [
              {
                label: "Days left now",
                value: formatLeaveDays(summary?.remaining ?? 0),
                tone: "green",
                icon: PiggyBank,
                note: "Earned so far, not yet taken",
              },
              {
                label: "Days allowed",
                value: formatLeaveDays(summary?.total ?? 0),
                tone: "blue",
                icon: Ribbon,
                note: "For the whole cycle, earned monthly",
              },
              {
                label: "Days taken",
                value: formatLeaveDays(summary?.used ?? summary?.availed ?? 0),
                tone: "orange",
                icon: Hourglass,
                note: "Approved leave in this cycle",
              },
              {
                label: "Days deducted (unpaid)",
                value: formatLeaveDays(summary?.deduction ?? 0),
                tone: "red",
                icon: CalendarX,
                note: formatDeductionMonths(summary?.deduction_months, summary?.year) || "Taken beyond what you had earned",
                detail: formatDeductionMonths(summary?.deduction_months, summary?.year),
              },
              {
                label: "Extra-work leave",
                value: formatLeaveDays(summary?.extra_work ?? 0),
                tone: "violet",
                icon: Award,
                note: "Separate balance, earned by extra work",
              },
            ];

            const totalDays = Number(summary?.total ?? 0);
            const leftDays = Number(summary?.remaining ?? 0);
            const leftPct = totalDays > 0 ? Math.max(0, Math.min(100, (leftDays / totalDays) * 100)) : 0;
            const isCurrent = (new Date().getMonth() < 6) === (cycle === "first");
            const [balance, ...details] = stats;

            return (
              <Card
                key={cycle}
                className="overflow-hidden"
              >
                {/* Header */}
                <SectionHeader
                  tone="green"
                  icon={CalendarRange}
                  title={
                    cycle === "first"
                      ? `First cycle – Jan–Jun ${new Date().getFullYear()}`
                      : `Second cycle – Jul–Dec ${new Date().getFullYear()}`
                  }
                  subtitle="Your leave for this half of the year"
                  actions={
                    isCurrent && (
                      <span className="inline-flex h-6 w-fit items-center gap-1.5 rounded-full bg-lp-success-soft px-2.5 text-xs font-semibold whitespace-nowrap text-lp-success">
                        <span className="h-1.5 w-1.5 rounded-full bg-lp-success" />
                        Current cycle
                      </span>
                    )
                  }
                />

                <div className="flex flex-col gap-3 px-4 pb-4 sm:flex-row sm:items-stretch">
                  {/* Ring: days left out of the cycle total */}
                  <div className="lp-tone--green flex shrink-0 flex-col items-center justify-center gap-1 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-5 py-3 sm:w-[168px]">
                    <div className="relative h-[96px] w-[96px]">
                      <svg viewBox="0 0 96 96" className="h-full w-full -rotate-90" role="img" aria-label={`${balance.value} left of ${formatLeaveDays(totalDays)}`}>
                        <circle cx="48" cy="48" r="40" fill="none" stroke="var(--lp-surface)" strokeWidth="9" />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          fill="none"
                          stroke="var(--t-strong)"
                          strokeWidth="9"
                          strokeLinecap="round"
                          strokeDasharray={2 * Math.PI * 40}
                          strokeDashoffset={2 * Math.PI * 40 * (1 - leftPct / 100)}
                          className="transition-all duration-500"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-semibold leading-7 tabular-nums text-lp-ink">{leftDays}</span>
                        <span className="text-[11px] font-medium text-lp-ink-subtle">days left</span>
                      </div>
                    </div>
                    <p className="text-xs font-medium text-[var(--t-ink)]">of {formatLeaveDays(totalDays)} allowed this cycle</p>
                  </div>

                  {/* Numbers */}
                  <div className="grid w-full min-w-0 flex-1 grid-cols-2 gap-2">
                    {details.map((item) => (
                      <div
                        key={item.label}
                        className={`lp-tone--${item.tone} flex min-w-0 items-center gap-2.5 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5`}
                        title={item.note}
                      >
                        <IconTile tone={item.tone} icon={item.icon} size="sm" className="bg-lp-surface" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-lp-ink-muted">{item.label}</p>
                          <p className="truncate text-[15px] font-semibold leading-5 tabular-nums text-lp-ink">{item.value}</p>
                          {item.detail && (
                            <p className="text-[11px] font-medium leading-4 text-lp-danger">{item.detail}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        <HowItWorks
          title="What do these leave numbers mean?"
          steps={[
            <>
              The year has two leave cycles: <strong>January–June</strong> and <strong>July–December</strong>. Each
              cycle has its own <strong>days allowed</strong>, which you earn a little each month.
            </>,
            <>
              <strong>Days left now</strong> = days earned up to this month − days taken. Unused days carry forward
              month to month and lapse when the cycle ends.
            </>,
            <>
              Leave taken beyond what you have earned is <strong>unpaid</strong> and shows as days deducted.
              Weekends, public holidays and floating leave don't count.
            </>,
          ]}
        />

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="min-w-0 space-y-4">
          {/* Calendar */}
          <Card className="overflow-hidden">
            <SectionHeader
              className="border-b border-lp-border"
              tone="sky"
              icon={CalendarDays}
              title="Schedule & team leave"
              subtitle="Your calendar and who's out today"
            />
            <CardContent className="p-0">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
                <div className="border-b border-lp-border p-4 md:border-b-0 md:border-r">
                  <div className="rounded-lg border border-lp-border bg-lp-surface">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      required
                      className="w-full m-0 p-2"
                      classNames={{
                        months: "space-y-4",
                        month: "space-y-4",
                        table: "w-full border-collapse",
                        head_row:
                          "grid grid-cols-7 text-xs text-lp-ink-subtle font-medium",
                        head_cell: "text-center py-1",
                        row: "grid grid-cols-7 text-center mt-1",
                        cell: "text-sm relative p-0",
                        day: "h-9 w-full max-w-[36px] mx-auto flex items-center justify-center rounded-md text-sm font-normal tabular-nums text-lp-ink transition-colors hover:bg-lp-hover",
                        day_selected:
                          "bg-lp-primary-soft text-lp-primary-ink font-semibold hover:bg-lp-primary-soft",
                        day_today:
                          "!bg-lp-primary !text-white font-semibold hover:!bg-lp-primary-hover",
                      }}
                      modifiers={{
                        hasLeave: leaveData.map((leave) => leave.date),
                      }}
                      modifiersStyles={{
                        hasLeave: {
                          border: "1.5px solid var(--lp-primary)",
                          backgroundColor: "var(--lp-primary-soft)",
                        },
                      }}
                    />
                  </div>
                </div>
                <div className="space-y-4 p-4 sm:p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-[15px] font-semibold text-lp-ink">
                        {selectedDate
                          ? format(selectedDate, "EEEE, dd MMMM")
                          : "Select a date"}
                      </h4>
                    </div>
                    <Badge
                      variant="outline"
                      className="h-6 shrink-0 rounded-full border-transparent bg-lp-info-soft px-2.5 py-0 text-xs font-semibold text-lp-info"
                    >
                      Calendar
                    </Badge>
                  </div>

                  <div className="rounded-lg border border-lp-border bg-lp-surface overflow-hidden">
                    <div className="flex items-center gap-2 border-b border-lp-border bg-lp-canvas px-4 py-3">
                      <IconTile tone="green" icon={Users} size="sm" />
                      <p className="text-sm font-semibold text-lp-ink">
                        Team on leave today
                      </p>
                    </div>
                    <div className="divide-y divide-lp-border">
                      {leaveData?.length > 0 ? (
                        leaveData.map((leave) => (
                          <div
                            key={leave.id}
                            className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-lp-canvas"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                            <IconTile tone="green" icon={User} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-lp-ink">
                                {leave.employeeName}
                              </p>
                              <p className="text-xs text-lp-ink-subtle">
                                ID: {leave.employeeId}
                              </p>
                            </div>
                            </div>
                            <Badge
                              className="h-6 shrink-0 gap-1.5 rounded-full border-transparent bg-lp-success-soft px-2.5 py-0 text-xs font-semibold text-lp-success"
                              variant="outline"
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {leave.type}
                            </Badge>
                          </div>
                        ))
                      ) : (
                        <FriendlyEmpty
                          tone="sky"
                          icon={CalendarX}
                          title="Clear schedule"
                          description="No one is on leave today."
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

        {/* Monthly Leave Tables */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <Card className="overflow-hidden">
            <div className="hidden" />
            <SectionHeader
              tone="green"
              icon={CalendarRange}
              title={<>My leave – {format(new Date(), "MMMM yyyy")}</>}
              subtitle="Your leave this month"
            />
            <CardContent className="p-0">
              <div className="overflow-x-auto border-t border-lp-border">
                <table className="w-full min-w-[420px] border-collapse text-[13px]">
                  <thead className="bg-lp-canvas text-left">
                    <tr>
                      <th className="lp-friendly-th pl-4 border-b border-lp-border text-left">
                        Name
                      </th>
                      <th className="lp-friendly-th border-b border-lp-border text-right">
                        Total deduction
                      </th>
                      <th className="lp-friendly-th pr-4 border-b border-lp-border text-right">
                        Total leave (days)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dashboardData?.current_month_leaves || []).length > 0 ? (
                      dashboardData.current_month_leaves.map(
                        (
                          {
                            employee: emp,
                            total_leave,
                            leave_availed,
                            leave_deduction,
                          },
                          index
                        ) => (
                          <tr
                            key={index}
                            className="border-b border-lp-border last:border-0 transition-colors hover:bg-lp-canvas"
                          >
                            <td className="px-4 py-2.5 pl-4 text-sm font-semibold text-lp-ink align-middle">
                              {emp.employee_name ||
                                `${emp.first_name || ""} ${emp.last_name || ""
                                  }`.trim() ||
                                "N/A"}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-lp-danger align-middle">
                              {leave_deduction ?? 0}
                            </td>
                            <td className="px-4 py-2.5 pr-4 text-right font-semibold tabular-nums text-lp-success align-middle">
                              {leave_availed ?? total_leave ?? 0}
                            </td>
                          </tr>
                        )
                      )
                    ) : (
                      <tr>
                        <td colSpan="3">
                          <FriendlyEmpty
                            tone="green"
                            icon={PartyPopper}
                            title="No leave this month"
                            description="No leave data available for this month."
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          <Card className="overflow-hidden">
            <div className="hidden" />
            <SectionHeader
              tone="teal"
              icon={History}
              title={
                <>
                    My leave –{" "}
                    {format(
                      new Date(new Date().setMonth(new Date().getMonth() - 1)),
                      "MMMM yyyy"
                    )}
                </>
              }
              subtitle="A look back at last month"
            />
            <CardContent className="p-0">
              <div className="overflow-x-auto border-t border-lp-border">
                <table className="w-full min-w-[420px] border-collapse text-[13px]">
                  <thead className="bg-lp-canvas text-left">
                    <tr>
                      <th className="lp-friendly-th pl-4 border-b border-lp-border text-left">
                        Name
                      </th>
                      <th className="lp-friendly-th border-b border-lp-border text-right">
                        Total deduction
                      </th>
                      <th className="lp-friendly-th pr-4 border-b border-lp-border text-right">
                        Total leave (days)
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dashboardData?.previous_month_leaves || []).length > 0 ? (
                      dashboardData.previous_month_leaves.map(
                        (
                          {
                            employee: emp,
                            total_leave,
                            leave_availed,
                            leave_deduction,
                          },
                          index
                        ) => (
                          <tr
                            key={index}
                            className="border-b border-lp-border last:border-0 transition-colors hover:bg-lp-canvas"
                          >
                            <td className="px-4 py-2.5 pl-4 text-sm font-semibold text-lp-ink align-middle">
                              {emp.employee_name ||
                                `${emp.first_name || ""} ${emp.last_name || ""
                                  }`.trim() ||
                                "N/A"}
                            </td>
                            <td className="px-4 py-2.5 text-right font-semibold tabular-nums text-lp-danger align-middle">
                              {leave_deduction ?? 0}
                            </td>
                            <td className="px-4 py-2.5 pr-4 text-right font-semibold tabular-nums text-lp-success align-middle">
                              {leave_availed ?? total_leave ?? 0}
                            </td>
                          </tr>
                        )
                      )
                    ) : (
                      <tr>
                        <td colSpan="3">
                          <FriendlyEmpty
                            tone="teal"
                            icon={History}
                            title="Nothing recorded"
                            description="No leave data available for previous month."
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
          </div>

          <aside className="min-w-0 space-y-4">
          {/* Extra Work Sidebar Category */}
          <Card className="overflow-hidden">
            <SectionHeader
              className="border-b border-lp-border"
              tone="orange"
              icon={FileCheck2}
              title="Extra work"
              subtitle="Your proof of work submissions"
            />
            <CardContent className="space-y-2 p-4">
              {proofOfWorkRecords.length > 0 ? (
                proofOfWorkRecords.map((submission) => (
                  <div
                    key={submission.id}
                    className="rounded-lg border border-lp-border bg-lp-surface px-4 py-2.5 transition-colors hover:bg-lp-canvas"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                      <IconTile tone="orange" icon={FileCheck2} size="sm" />
                      <p className="min-w-0 truncate text-sm font-semibold text-lp-ink">
                        {submission.title}
                      </p>
                      </div>
                      <Badge
                        className={`capitalize h-6 shrink-0 min-h-0 gap-1.5 rounded-full border-0 px-2.5 py-0 text-xs font-semibold ${proofStatusStyles[submission.status] || proofStatusStyles.pending}`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {submission.status}
                      </Badge>
                    </div>
                    <p className="text-[13px] leading-[18px] text-lp-ink-muted mt-2 pl-11">
                      {proofTypeLabels[submission.work_type] || submission.work_type} • {workingHoursLabels[submission.working_hours] || submission.working_hours || "Full Day"}
                    </p>
                    <p className="text-xs text-lp-ink-subtle mt-0.5 pl-11">
                      {dayjs(submission.work_date).format("D MMM YYYY")}
                    </p>
                  </div>
                ))
              ) : (
                <FriendlyEmpty
                  tone="orange"
                  icon={Inbox}
                  title="No submissions yet"
                  description="When you apply for proof of work, it will show up here."
                />
              )}
            </CardContent>
          </Card>

          {/* Recent Activities */}
          <Card className="overflow-hidden">
            <SectionHeader
              className="border-b border-lp-border"
              tone="violet"
              icon={Activity}
              title="Recent activity"
              subtitle="Latest updates on your account"
            />
            <CardContent className="space-y-0 px-3 py-2">
              {recentActivities.length > 0 ? (
                recentActivities.map((activity, index) => (
                  <div key={index} className="flex gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-lp-canvas">
                    <div className="relative shrink-0">
                      <IconTile tone="violet" icon={BellRing} size="sm" />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-[13px] leading-5 text-lp-ink">
                        {activity.message}
                      </p>
                      <p className="text-xs text-lp-ink-subtle">
                        {dayjs(activity.createdAt).fromNow()}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <FriendlyEmpty
                  tone="violet"
                  icon={Activity}
                  title="No recent activity"
                  description="Your leave updates and notifications will appear here."
                />
              )}
            </CardContent>
          </Card>
          </aside>
        </div>
      </div>
      {showHolidayModal && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-[var(--lp-overlay)] transition-opacity duration-300"
            onClick={() => setShowHolidayModal(false)}
          />
          <div className="relative w-full max-w-md h-full bg-lp-surface border-l border-lp-border shadow-lg transform translate-x-0 transition-transform duration-300 ease-in-out flex flex-col">
            <div className="flex justify-between items-center px-5 py-4 border-b border-lp-border bg-lp-surface">
              <div className="flex items-center gap-2.5">
                <IconTile tone="blue" icon={CalendarIcon} size="sm" />
                <div>
                  <h2 className="text-[15px] font-semibold text-lp-ink">Holiday List</h2>
                  <p className="text-xs text-lp-ink-muted">Company fixed & restricted holidays</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowHolidayModal(false)}
                className="h-8 w-8 text-lp-ink-muted hover:text-lp-ink"
                aria-label="Close holiday list"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex-1 space-y-5 overflow-y-auto bg-lp-canvas/40 px-5 py-4">
              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Fixed Holidays</h4>
                {holidayList?.fixed_holidays?.map((holiday, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg border border-lp-border bg-lp-surface px-4 py-3 transition-colors hover:bg-lp-hover"
                  >
                    <h3 className="text-sm font-medium text-lp-ink">
                      {index + 1}. {holiday.name}
                    </h3>
                    <span className="shrink-0 rounded-md bg-lp-sunken px-2.5 py-1 text-xs font-medium text-lp-ink-muted tabular-nums">
                      {new Date(holiday.date).toLocaleDateString("en-GB", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <h4 className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Restricted Holidays</h4>
                {holidayList?.restricted_holidays?.map((holiday, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between gap-3 rounded-lg border border-lp-border bg-lp-surface px-4 py-3 transition-colors hover:bg-lp-hover"
                  >
                    <h3 className="text-sm font-medium text-lp-ink">
                      {index + 1}. {holiday.name}
                    </h3>
                    <span className="shrink-0 rounded-md bg-lp-sunken px-2.5 py-1 text-xs font-medium text-lp-ink-muted tabular-nums">
                      {new Date(holiday.date).toLocaleDateString("en-GB", {
                        weekday: "short",
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
      <Dialog open={showRequestModal} onOpenChange={setShowRequestModal}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto scroll-slim p-0 gap-0">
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
      <Dialog open={showProofOfWorkModal} onOpenChange={setShowProofOfWorkModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto scroll-slim p-0 gap-0">
          <ProofOfWorkModal
            onClose={() => setShowProofOfWorkModal(false)}
            onSuccess={fetchProofOfWork}
          />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EmployeeDashboard;
