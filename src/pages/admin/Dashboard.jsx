import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, isSameDay } from "date-fns";
import {
  Users,
  UserX,
  UserCheck,
  Clock,
  Calendar as CalendarIcon,
  TimerReset,
  Award,
  AlertCircle,
  X,
  Bell,
  CheckCircle,
  Mail,
  Loader2,
  Download,
  BellRing,
  CalendarX,
  ClipboardCheck,
  ArrowRight,
  User,
  TrendingDown,
  ChevronDown,
  Sun,
  TrendingUp,
  Hourglass,
  Activity,
  PartyPopper,
  Inbox,
  CalendarDays,
  CalendarRange,
  History,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { leaveApi } from "../../api/leave/leave";

import { toast } from "sonner";

import holidayJsonData from "../../data/holiday.json";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { PageHero, StatTile, SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import { companyAPI } from "../../api/companyApi";
import LoadingSpinner from "../../components/LoadingSpinner";
import { useSocketContext } from "../../contexts/SocketContext";
import EmployeeLeaveTable from "../../components/EmployeeLeaveTable";
import dayjs from "dayjs";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";

import "swiper/css";
const AdminDashboard = () => {
  const { updateDashboard, setUpdateDashboard } = useSocketContext();
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showHolidayModal, setShowHolidayModal] = useState(false);
  const [holidayList, setHolidayList] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [showDownloadConfirm, setShowDownloadConfirm] = useState(false);
  const [showEmailConfirm, setShowEmailConfirm] = useState(false);
  const [trendYear, setTrendYear] = useState(new Date().getFullYear());
  const [trendSummary, setTrendSummary] = useState([]);
  const [pendingTab, setPendingTab] = useState("leave");

  useEffect(() => {
    const fetchTrend = async () => {
      try {
        const response = await leaveApi.getYearlySummary({ year: trendYear });
        if (response.data?.status) {
          setTrendSummary(response.data?.data?.summary || []);
        }
      } catch (error) {
        console.error("Error fetching leave trend:", error);
      }
    };
    fetchTrend();
  }, [trendYear, updateDashboard]);

  const unreadNotifications = notifications?.filter((a) => !a.read) || [];

  const fetchNotification = async () => {
    try {
      const response = await companyAPI.getNotification();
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
    const fetchDashboardData = async () => {
      try {
        const response = await companyAPI.dashboard();
        if (response.data) {
          setDashboardData(response.data);
        }
      } catch (error) {
        console.error("Error fetching dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
    fetchNotification();
  }, [updateDashboard]);

  if (loading) {
    return <LoadingSpinner />;
  }

  const totalEmployees = dashboardData?.total_employee ?? 0;
  const pctOfTotal = (n) =>
    totalEmployees ? `${((n / totalEmployees) * 100).toFixed(1)}% of total` : "0% of total";
  const monthDeductions = (dashboardData?.current_month_leaves || []).reduce(
    (sum, row) => sum + (Number(row?.leave_deduction) || 0),
    0
  );

  const stats = [
    {
      title: "Total employees",
      value: totalEmployees,
      icon: Users,
      tone: "violet",
      sub: "Everyone registered in your company",
    },
    {
      title: "Active employees",
      value: dashboardData?.active_employee ?? 0,
      icon: UserCheck,
      tone: "green",
      sub: pctOfTotal(dashboardData?.active_employee ?? 0),
    },
    {
      title: "On leave today",
      value: dashboardData?.on_leave_today_count ?? 0,
      icon: UserX,
      tone: "sky",
      sub: pctOfTotal(dashboardData?.on_leave_today_count ?? 0),
    },
    {
      title: "Pending requests",
      value: (dashboardData?.pending_leave_requests || []).length,
      icon: Clock,
      tone: "amber",
      sub: "Waiting for your approval",
    },
    {
      title: "Leave deductions",
      value: monthDeductions,
      icon: TrendingDown,
      tone: "red",
      sub: "Leave days deducted this month",
    },
  ];

  const MONTH_KEYS = ["january","february","march","april","may","june","july","august","september","october","november","december"];
  const trendData = MONTH_KEYS.map((month) => ({
    month: month.slice(0, 3).toUpperCase(),
    taken: trendSummary.reduce((sum, emp) => sum + (Number(emp?.[month]) || 0), 0),
    deductions: trendSummary.reduce(
      (sum, emp) => sum + (Number(emp?.[`${month}_deduction`]) || 0),
      0
    ),
  }));
  const thisYear = new Date().getFullYear();
  const trendYears = [thisYear, thisYear - 1, thisYear - 2];
  const holidayDates = [
    ...(holidayList?.fixed_holidays || []),
    ...(holidayList?.restricted_holidays || []),
  ].map((h) => new Date(h.date));
  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const leaveData = (dashboardData?.on_leave_today || []).map(
    (leave, index) => ({
      id: index,
      employeeName: `${leave.employee.first_name} ${leave.employee.last_name}`,
      employeeId: leave.employee?.employee_no ?? leave?.employee?.id,
      date: new Date(),
      type: leave.leave_type?.leave_type,
      status: leave.status,
      leaveOn: JSON.parse(leave?.leave_on)?.find(
        (f) => f.date === format(new Date(), "yyyy-MM-dd")
      ),
    })
  );
  const recentActivities = (dashboardData?.activities || []).map(
    (activity) => ({
      type: "employee",
      message: activity.title,
      time: new Date(activity.createdAt).toLocaleString(),
      status: "completed",
      createdAt: activity?.createdAt,
    })
  );
  const pendingLeaveRequests = dashboardData?.pending_leave_requests || [];

  const topPerformers = [
    // { name: "Md Ashif", department: "Engineering", score: 98 },
    // { name: "Md Amir", department: "Engineering", score: 95 },
    // { name: "Sohail", department: "Engineering", score: 92 },
    // { name: "Saddam", department: "Marketing", score: 90 },
  ];

  const toneStyles = {
    indigo: {
      accent: "bg-lp-primary",
      icon: "bg-lp-primary-soft text-lp-primary-ink",
      chip: "bg-lp-primary-soft text-lp-primary-ink",
      dot: "bg-lp-primary",
    },
    amber: {
      accent: "bg-lp-accent",
      icon: "bg-lp-accent-soft text-lp-accent-ink",
      chip: "bg-lp-accent-soft text-lp-accent-ink",
      dot: "bg-lp-accent",
    },
    emerald: {
      accent: "bg-lp-success",
      icon: "bg-lp-success-soft text-lp-success",
      chip: "bg-lp-success-soft text-lp-success",
      dot: "bg-lp-success",
    },
    slate: {
      accent: "bg-lp-ink-muted",
      icon: "bg-lp-sunken text-lp-ink-muted",
      chip: "bg-lp-sunken text-lp-ink-muted",
      dot: "bg-lp-ink-muted",
    },
    blue: {
      accent: "bg-lp-primary",
      icon: "bg-lp-info-soft text-lp-info",
      chip: "bg-lp-info-soft text-lp-info",
      dot: "bg-lp-info",
    },
    rose: {
      accent: "bg-lp-danger",
      icon: "bg-lp-danger-soft text-lp-danger",
      chip: "bg-lp-danger-soft text-lp-danger",
      dot: "bg-lp-danger",
    },
  };

  const getEmployeesOnLeave = (date) =>
    leaveData?.filter((leave) => isSameDay(leave.date, date));

  const handleSendMail = async () => {
    try {
      setSendingEmail(true);
      const response = await companyAPI.sendLeaveReport();
      if (response.status) {
        toast.success(response.message || "Email sent successfully");
      } else {
        toast.error(response.message || "Failed to send email");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      toast.error(error.response?.data?.message || "Internal server error");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const response = await companyAPI.downloadLeaveReport();

      // Create a blob from the response data
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "employee_leave_records.csv");
      document.body.appendChild(link);
      link.click();

      // Cleanup
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("Download started");
    } catch (error) {
      console.error("Error downloading file:", error);
      toast.error("Failed to download leave records");
    } finally {
      setDownloading(false);
    }
  };

  const selectedDateLeaves = selectedDate
    ? getEmployeesOnLeave(selectedDate)
    : [];

  return (
    <>
      <div className="space-y-4">
        {/* Header */}
        <PageHero
          tone="blue"
          icon={Sun}
          title={<>{greeting}, Admin 👋</>}
          subtitle="Here's what's happening in your organization today — who's away, what needs your approval and the latest activity."
          actions={
            <>
              <Button
                size="sm"
                variant="outline"
                className="h-10 gap-1.5 bg-lp-surface px-4 text-[13px]"
                onClick={() => setShowHolidayModal(true)}
              >
                <CalendarIcon className="h-4 w-4" />
                View holidays
              </Button>
              <Button
                size="sm"
                variant="outline"
                className="h-10 gap-1.5 bg-lp-surface px-4 text-[13px]"
                onClick={() => setShowDownloadConfirm(true)}
                disabled={downloading}
              >
                {downloading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download CSV
              </Button>
            </>
          }
        />

        {unreadNotifications.length > 0 && (
          <Swiper
            modules={[Autoplay]}
            slidesPerView={1}
            spaceBetween={20}
            loop={true}
            autoplay={{
              delay: 1000,
              disableOnInteraction: false,
              pauseOnMouseEnter: true,
            }}
            className="w-full"
          >
            {unreadNotifications.map((notification) => {
              const isLeaveRequest =
                notification.title?.toLowerCase().includes("leave");

              const isApproved = notification.message
                ?.toLowerCase()
                .includes("approved");

              const isRejected = notification.message
                ?.toLowerCase()
                .includes("rejected");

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
                if (isApproved) return <CheckCircle className="h-5 w-5" />;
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
                <SwiperSlide key={notification.id}>
                  <div
                    className="group relative overflow-hidden rounded-lg border border-lp-border bg-lp-surface shadow-xs transition-colors hover:bg-lp-hover cursor-pointer"
                    onClick={async () => {
                      const resp = await companyAPI.readNotification(
                        notification.id
                      );

                      if (resp.status) {
                        fetchNotification();
                      }
                    }}
                  >
                    <div
                      className={`hidden ${palette.indicator}`}
                    />

                    <div className="flex items-start gap-4 p-4">
                      <div
                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${palette.icon} shadow-none`}
                      >
                        {getIcon()}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-lp-ink">
                            {getTitle()}
                          </p>

                          <span
                            className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-medium whitespace-nowrap ${palette.badge}`}
                          >
                            New
                          </span>
                        </div>

                        <p className="text-[13px] leading-[18px] text-lp-ink-muted">
                          {notification.message}
                        </p>

                        <p className="flex items-center gap-1 text-xs text-lp-ink-subtle">
                          <Clock className="h-3 w-3" />
                          {dayjs(notification.createdAt).fromNow()}
                        </p>
                      </div>

                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 rounded-sm"
                        onClick={async (e) => {
                          e.stopPropagation();

                          const resp = await companyAPI.readNotification(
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
                </SwiperSlide>
              );
            })}
          </Swiper>
        )}

        {/* KPI row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {stats.map((stat, index) => (
            <StatTile
              key={index}
              tone={stat.tone}
              icon={stat.icon}
              label={stat.title}
              value={stat.value}
              note={stat.sub}
            />
          ))}
        </div>

        {/* Row: leave trend · pending requests · recent activities */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          {/* Leave Trend */}
          <Card className="flex min-w-0 flex-col overflow-hidden">
            <SectionHeader
              tone="green"
              icon={TrendingUp}
              title={<>Leave trend ({trendYear})</>}
              subtitle="Leave taken vs. deductions, month by month"
              actions={
              <div className="relative">
                <select
                  value={trendYear}
                  onChange={(e) => setTrendYear(Number(e.target.value))}
                  className="h-9 appearance-none rounded-md border border-lp-border bg-lp-surface pl-3 pr-8 text-[13px] text-lp-ink outline-none focus:border-lp-primary"
                >
                  {trendYears.map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-lp-ink-subtle" />
              </div>
              }
            />
            <CardContent className="flex-1 px-3 pb-3 pt-0">
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="var(--lp-border)" />
                    <XAxis
                      dataKey="month"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "var(--lp-ink-subtle)" }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11, fill: "var(--lp-ink-subtle)" }}
                    />
                    <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                    <Legend
                      verticalAlign="top"
                      align="left"
                      iconType="plainline"
                      iconSize={10}
                      wrapperStyle={{ fontSize: 12, paddingLeft: 24, paddingBottom: 8 }}
                    />
                    <Line
                      type="linear"
                      dataKey="taken"
                      name="Leaves Taken"
                      stroke="var(--lp-primary)"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      type="linear"
                      dataKey="deductions"
                      name="Leave Deductions"
                      stroke="var(--lp-danger)"
                      strokeWidth={2}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Pending requests (leave / proof of work) */}
          <Card className="flex min-w-0 flex-col overflow-hidden">
            <SectionHeader
              className="border-b border-lp-border"
              tone="amber"
              icon={Hourglass}
              title={pendingTab === "leave" ? "Pending leave requests" : "Pending proof of work"}
              subtitle="Waiting for your review"
              actions={
              <div className="flex items-center rounded-full border border-lp-border bg-lp-canvas p-0.5 text-xs">
                <button
                  onClick={() => setPendingTab("leave")}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                    pendingTab === "leave" ? "bg-lp-surface text-lp-primary-ink shadow-xs" : "text-lp-ink-muted hover:text-lp-ink"
                  }`}
                >
                  Leave
                </button>
                <button
                  onClick={() => setPendingTab("proof")}
                  className={`rounded-full px-3 py-1 font-semibold transition-colors ${
                    pendingTab === "proof" ? "bg-lp-surface text-lp-primary-ink shadow-xs" : "text-lp-ink-muted hover:text-lp-ink"
                  }`}
                >
                  Proof of work ({dashboardData?.pending_proof_of_work_count ?? 0})
                </button>
              </div>
              }
            />
            <CardContent className="flex flex-1 flex-col px-4 pb-4 pt-3">
              {pendingTab === "leave" ? (
                pendingLeaveRequests.length === 0 ? (
                  <FriendlyEmpty
                    className="flex-1"
                    tone="green"
                    icon={PartyPopper}
                    title="All caught up!"
                    description="No pending leave requests at the moment — new requests will show up here."
                  />
                ) : (
                  <div className="flex max-h-[230px] flex-col gap-2 overflow-y-auto">
                    {pendingLeaveRequests.map((request) => (
                      <div
                        key={request.id}
                        onClick={() => navigate("/admin/leave")}
                        title={request.reason || undefined}
                        className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-lp-border bg-lp-surface px-3 py-3 transition-colors hover:bg-lp-canvas"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <IconTile tone="green" icon={User} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold leading-5 text-lp-ink">
                              {request.employee?.first_name} {request.employee?.last_name}
                              <span className="ml-1.5 text-xs font-normal text-lp-ink-subtle">
                                {request.employee?.employee_no}
                              </span>
                            </p>
                            <p className="truncate text-xs leading-4 text-lp-ink-subtle">
                              {request.leave_type?.leave_type || "Leave"} •{" "}
                              {dayjs(request.start_date).format("D MMM YYYY")} -{" "}
                              {dayjs(request.end_date).format("D MMM YYYY")} • Applied{" "}
                              {dayjs(request.createdAt).fromNow()}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-lp-warning-soft px-2.5 text-xs font-semibold text-lp-warning">
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            Pending
                          </span>
                          <span className="inline-flex h-6 items-center rounded-full bg-lp-sunken px-2.5 text-xs font-semibold tabular-nums text-lp-ink-muted">
                            {request.total_days || 0} days
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )
              ) : dashboardData?.pending_proof_of_work_submissions?.length > 0 ? (
                <div className="flex max-h-[230px] flex-col gap-2 overflow-y-auto">
                  {dashboardData.pending_proof_of_work_submissions.map((submission) => (
                    <div
                      key={submission.id}
                      onClick={() =>
                        submission.employee?.id &&
                        navigate(
                          `/admin/employees/${submission.employee.id}/history?tab=proof_of_work`
                        )
                      }
                      className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-lp-border bg-lp-surface px-3 py-3 transition-colors hover:bg-lp-canvas"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <IconTile tone="orange" icon={ClipboardCheck} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold leading-5 text-lp-ink">
                            {submission.title}
                          </p>
                          <p className="truncate text-xs leading-4 text-lp-ink-subtle">
                            {submission.employee?.first_name} {submission.employee?.last_name} • {submission.employee?.employee_no} •{" "}
                            {dayjs(submission.work_date).format("D MMM YYYY")}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex h-6 shrink-0 items-center gap-1.5 rounded-full bg-lp-warning-soft px-2.5 text-xs font-semibold text-lp-warning">
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        Pending
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <FriendlyEmpty
                  className="flex-1"
                  tone="orange"
                  icon={Inbox}
                  title="Nothing to review"
                  description="No pending proof of work submissions — new ones will show up here."
                />
              )}
              <div className="mt-auto flex justify-center pt-3">
                <button
                  onClick={() => navigate("/admin/leave")}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-lp-primary-ink hover:underline"
                >
                  View all requests
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activities */}
          <Card className="flex min-w-0 flex-col overflow-hidden lg:col-span-2 xl:col-span-1">
            <SectionHeader
              className="border-b border-lp-border"
              tone="violet"
              icon={Activity}
              title="Recent activity"
              subtitle="Latest updates across your organization"
            />
            <CardContent className="flex max-h-[290px] flex-col overflow-y-auto px-3 py-2">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-start gap-3 rounded-lg px-3 py-3 transition-colors hover:bg-lp-canvas">
                  <IconTile tone="violet" icon={BellRing} size="sm" />
                  <p className="min-w-0 flex-1 pt-1 text-[13px] leading-5 text-lp-ink">
                    {activity.message}
                  </p>
                  <p className="shrink-0 pt-1 text-xs leading-5 text-lp-ink-subtle">
                    {dayjs(activity.createdAt).fromNow()}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Row: calendar · selected day · current month · previous month */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {/* Calendar */}
          <Card className="flex min-w-0 flex-col overflow-hidden">
            <SectionHeader
              tone="sky"
              icon={CalendarDays}
              title="Leave calendar"
              subtitle="Pick a day to see who's out"
            />
            <CardContent className="flex flex-1 flex-col px-4 pb-3 pt-0">
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                required
                className="w-full m-0 p-0"
                classNames={{
                  months: "w-full",
                  month: "w-full space-y-3",
                  caption: "relative flex items-center justify-center pt-1",
                  caption_label: "text-[13px] font-medium text-lp-ink",
                  table: "w-full border-collapse",
                  head_row:
                    "grid grid-cols-7 text-[11px] uppercase text-lp-ink-subtle font-medium",
                  head_cell: "text-center py-1",
                  row: "grid grid-cols-7 text-center mt-1",
                  cell: "text-[13px] relative",
                  day: "h-8 w-full max-w-[44px] mx-auto flex items-center justify-center rounded-full font-normal tabular-nums text-lp-ink transition-colors hover:bg-lp-hover",
                  day_selected:
                    "bg-lp-primary text-white font-semibold hover:bg-lp-primary-hover hover:text-white",
                  day_today: "text-lp-primary-ink font-semibold",
                  day_outside: "text-lp-ink-subtle opacity-50",
                }}
                modifiers={{
                  hasLeave: leaveData.map((leave) => leave.date),
                  holiday: holidayDates,
                }}
                modifiersStyles={{
                  hasLeave: {
                    border: "1.5px solid var(--lp-primary)",
                    backgroundColor: "var(--lp-primary-soft)",
                  },
                  holiday: { color: "var(--lp-warning)", fontWeight: 600 },
                }}
              />
              <div className="mt-auto flex items-center gap-4 border-t border-lp-border pt-3 text-xs text-lp-ink-muted">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-lp-primary" />
                  On leave
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-lp-warning" />
                  Holiday
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Selected day */}
          <Card className="flex min-w-0 flex-col overflow-hidden">
            <SectionHeader
              tone="sky"
              icon={UserX}
              title={selectedDate ? format(selectedDate, "EEEE, d MMMM") : "Select a date"}
              subtitle="Employees on leave this day"
            />
            <CardContent className="flex flex-1 flex-col px-4 pb-3 pt-0">
              {selectedDateLeaves.length > 0 ? (
                <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto">
                  {selectedDateLeaves.map((leave) => (
                    <div
                      key={leave.id}
                      className="flex items-center gap-3 rounded-lg border border-lp-border px-3 py-3 transition-colors hover:bg-lp-canvas"
                    >
                      <IconTile tone="sky" icon={User} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold leading-5 text-lp-ink">
                          {leave.employeeName}
                        </p>
                        <p className="truncate text-xs leading-4 text-lp-ink-subtle">
                          {leave.type} • ID: {leave.employeeId}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <FriendlyEmpty
                  className="flex-1"
                  tone="sky"
                  icon={CalendarX}
                  title="Clear schedule"
                  description="No one is on leave today."
                />
              )}
            </CardContent>
          </Card>

          {/* Current month */}
          <Card className="flex min-w-0 flex-col overflow-hidden">
            <SectionHeader
              tone="green"
              icon={CalendarRange}
              title={<>Leaves – {format(new Date(), "MMMM yyyy")}</>}
              subtitle="Who took leave this month"
            />
            <CardContent className="p-0">
              <div className="overflow-x-auto border-t border-lp-border">
                <table className="w-full text-[13px]">
                  <thead className="sticky top-0 bg-lp-canvas text-left">
                    <tr>
                      <th className="lp-friendly-th pl-4 border-b border-lp-border">
                        Employee
                      </th>
                      <th className="lp-friendly-th px-3 text-center border-b border-lp-border">
                        Leave taken
                      </th>
                      <th className="lp-friendly-th pr-4 text-center border-b border-lp-border">
                        Deduction
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dashboardData?.current_month_leaves || []).length > 0 ? (
                      dashboardData.current_month_leaves.map(
                        (
                          {
                            first_name,
                            last_name,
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
                            <td className="px-4 py-2.5 pl-4 align-middle text-sm font-semibold text-lp-ink">
                              {`${first_name || ""} ${last_name || ""}`.trim() ||
                                "N/A"}
                            </td>
                            <td className="px-3 py-2.5 text-center align-middle font-semibold tabular-nums text-lp-success">
                              {leave_availed ?? total_leave ?? 0}
                            </td>
                            <td className="px-4 py-2.5 pr-4 text-center align-middle font-semibold tabular-nums text-lp-danger">
                              {leave_deduction ?? 0}
                            </td>
                          </tr>
                        )
                      )
                    ) : (
                      <tr>
                        <td colSpan="3">
                          <FriendlyEmpty
                            tone="green"
                            icon={CalendarRange}
                            title="No leave this month"
                            description="No leave data available for this month yet."
                          />
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Previous month */}
          <Card className="flex min-w-0 flex-col overflow-hidden">
            <SectionHeader
              tone="teal"
              icon={History}
              title={
                <>
                Leaves –{" "}
                {format(
                  new Date(new Date().setMonth(new Date().getMonth() - 1)),
                  "MMMM yyyy"
                )}
                </>
              }
              subtitle="Last month's leave and deductions"
              actions={
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-md"
                  onClick={() => setShowEmailConfirm(true)}
                  disabled={sendingEmail}
                  title="Send report via email"
                >
                  {sendingEmail ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-lp-ink-muted" />
                  ) : (
                    <Mail className="h-3.5 w-3.5 text-lp-primary-ink" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 rounded-md"
                  onClick={() => setShowDownloadConfirm(true)}
                  disabled={downloading}
                  title="Download report"
                >
                  {downloading ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-lp-ink-muted" />
                  ) : (
                    <Download className="h-3.5 w-3.5 text-lp-primary-ink" />
                  )}
                </Button>
              </div>
              }
            />
            <CardContent className="p-0">
              <div className="overflow-x-auto border-t border-lp-border">
                <table className="w-full text-[13px]">
                  <thead className="sticky top-0 bg-lp-canvas text-left">
                    <tr>
                      <th className="lp-friendly-th pl-4 border-b border-lp-border">
                        Employee
                      </th>
                      <th className="lp-friendly-th px-3 text-center border-b border-lp-border">
                        Leave taken
                      </th>
                      <th className="lp-friendly-th pr-4 text-center border-b border-lp-border">
                        Deduction
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {(dashboardData?.previous_month_leaves || []).length > 0 ? (
                      dashboardData.previous_month_leaves.map(
                        (
                          {
                            first_name,
                            last_name,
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
                            <td className="px-4 py-2.5 pl-4 align-middle text-sm font-semibold text-lp-ink">
                              {`${first_name || ""} ${last_name || ""}`.trim() ||
                                "N/A"}
                            </td>
                            <td className="px-3 py-2.5 text-center align-middle font-semibold tabular-nums text-lp-success">
                              {leave_availed ?? total_leave ?? 0}
                            </td>
                            <td className="px-4 py-2.5 pr-4 text-center align-middle font-semibold tabular-nums text-lp-danger">
                              {leave_deduction ?? 0}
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

        <EmployeeLeaveTable />
      </div>
      {showHolidayModal && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-[var(--lp-overlay)] transition-opacity duration-300"
            onClick={() => setShowHolidayModal(false)}
          />
          {/* Slide-in panel */}
          <div className="relative w-full max-w-md h-full bg-lp-surface border-l border-lp-border shadow-lg transform translate-x-0 transition-transform duration-300 ease-in-out flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center px-4 py-4 border-b border-lp-border">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold text-lp-ink">
                <CalendarIcon className="h-[18px] w-[18px] text-lp-primary-ink" />
                Holiday List
              </h2>
              <button
                onClick={() => setShowHolidayModal(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-xl leading-none text-lp-ink-muted transition-colors hover:bg-lp-hover hover:text-lp-ink"
              >
                &times;
              </button>
            </div>
            <div className="flex-1 space-y-2 overflow-y-auto px-4 py-3">
              <h4 className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Fixed Holidays</h4>
              {holidayList?.fixed_holidays?.map((holiday, index) => (
                <div
                  key={index}
                  className="px-4 py-3 bg-lp-surface hover:bg-lp-hover border border-lp-border rounded-md transition-colors"
                >
                  <h3 className="text-sm font-medium text-lp-ink">
                    {index + 1}. {holiday.name}
                  </h3>
                  <p className="text-[13px] text-lp-ink-muted">
                    {new Date(holiday.date).toLocaleDateString("en-GB", {
                      weekday: "short",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ))}

              <br />
              <h4 className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Floating Holidays</h4>
              {holidayList?.restricted_holidays?.map((holiday, index) => (
                <div
                  key={index}
                  className="px-4 py-3 bg-lp-surface hover:bg-lp-hover border border-lp-border rounded-md transition-colors"
                >
                  <h3 className="text-sm font-medium text-lp-ink">
                    {index + 1}. {holiday.name}
                  </h3>
                  <p className="text-[13px] text-lp-ink-muted">
                    {new Date(holiday.date).toLocaleDateString("en-GB", {
                      weekday: "short",
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {showDownloadConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-3">
          <div
            className="absolute inset-0 bg-[var(--lp-overlay)] transition-opacity duration-200"
            onClick={() => setShowDownloadConfirm(false)}
          />
          <div className="relative w-full max-w-[420px] overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-lg">
            <div className="flex items-center gap-3 border-b border-lp-border px-4 pt-4 pb-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lp-warning-soft text-lp-warning">
                <AlertCircle className="h-[18px] w-[18px]" />
              </span>
              <h3 className="text-[15px] font-semibold text-lp-ink">
                Confirm download
              </h3>
            </div>
            <p className="px-4 py-3 text-sm leading-relaxed text-lp-ink-muted">
              Are you sure you want to download the leave report for{" "}
              {dayjs().subtract(1, "month").format("MMMM YYYY")}? This will
              generate a fresh CSV of all leave records from the last completed
              month.
            </p>
            <div className="flex justify-end gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4">
              <Button
                variant="outline"
                onClick={() => setShowDownloadConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowDownloadConfirm(false);
                  handleDownload();
                }}
                disabled={downloading}
              >
                {downloading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Downloading...
                  </>
                ) : (
                  "Confirm download"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
      {showEmailConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-3">
          <div
            className="absolute inset-0 bg-[var(--lp-overlay)] transition-opacity duration-200"
            onClick={() => setShowEmailConfirm(false)}
          />
          <div className="relative w-full max-w-[420px] overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-lg">
            <div className="flex items-center gap-3 border-b border-lp-border px-4 pt-4 pb-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-lp-primary-soft text-lp-primary-ink">
                <Mail className="h-[18px] w-[18px]" />
              </span>
              <h3 className="text-[15px] font-semibold text-lp-ink">
                Confirm email
              </h3>
            </div>
            <p className="px-4 py-3 text-sm leading-relaxed text-lp-ink-muted">
              Are you sure you want to send the latest leave report via email?
              This will trigger the notification workflow immediately.
            </p>
            <div className="flex justify-end gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4">
              <Button
                variant="outline"
                onClick={() => setShowEmailConfirm(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setShowEmailConfirm(false);
                  handleSendMail();
                }}
                disabled={sendingEmail}
              >
                {sendingEmail ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  "Confirm send"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminDashboard;
