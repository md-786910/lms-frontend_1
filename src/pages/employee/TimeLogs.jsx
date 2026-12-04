import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  format,
  differenceInHours,
  differenceInMinutes,
  parseISO,
  startOfMonth,
  endOfMonth,
  isSameDay,
} from "date-fns";
import {
  Clock,
  Calendar as CalendarIcon,
  Download,
  Filter,
  Play,
  Square,
  Coffee,
  MoreHorizontal,
  TrendingUp,
  Timer,
  CheckCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { PageHero, StatTile, SectionHeader, IconTile } from "@/components/kit";

const TimeLogs = () => {
  const [currentDate] = useState(new Date());
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [clockedIn, setClockedIn] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);

  // Mock time log data (similar to Zoho People)
  const timeLogs = [
    {
      id: 1,
      date: "2024-01-15",
      clockIn: "09:00:00",
      clockOut: "18:30:00",
      breakTime: "01:00:00",
      totalHours: "8:30",
      workingHours: "8:30",
      status: "completed",
      location: "Office",
      notes: "Regular working day",
    },
    {
      id: 2,
      date: "2024-01-14",
      clockIn: "09:15:00",
      clockOut: "17:45:00",
      breakTime: "00:45:00",
      totalHours: "8:30",
      workingHours: "7:45",
      status: "completed",
      location: "Remote",
      notes: "Work from home",
    },
    {
      id: 3,
      date: "2024-01-13",
      clockIn: "08:45:00",
      clockOut: "17:30:00",
      breakTime: "01:15:00",
      totalHours: "8:45",
      workingHours: "7:30",
      status: "completed",
      location: "Office",
      notes: "Early start",
    },
    {
      id: 4,
      date: "2024-01-12",
      clockIn: "09:00:00",
      clockOut: null,
      breakTime: "00:00:00",
      totalHours: null,
      workingHours: null,
      status: "ongoing",
      location: "Office",
      notes: "Current session",
    },
  ];

  // Calculate monthly stats
  const monthlyStats = {
    totalWorkingDays: 22,
    actualWorkedDays: 18,
    totalRequiredHours: 176,
    totalActualHours: 144,
    averageHoursPerDay: 8,
    overtime: 0,
    lateCheckins: 2,
    earlyCheckouts: 1,
  };

  const handleClockIn = async () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      const newSession = {
        id: Date.now(),
        date: format(new Date(), "yyyy-MM-dd"),
        clockIn: format(new Date(), "HH:mm:ss"),
        clockOut: null,
        location: "Office",
        status: "ongoing",
      };
      setCurrentSession(newSession);
      setClockedIn(true);
      setIsLoading(false);
    }, 1000);
  };

  const handleClockOut = async () => {
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      if (currentSession) {
        const updatedSession = {
          ...currentSession,
          clockOut: format(new Date(), "HH:mm:ss"),
          status: "completed",
        };
        setCurrentSession(updatedSession);
      }
      setClockedIn(false);
      setIsLoading(false);
    }, 1000);
  };

  const getCurrentTime = () => {
    return format(new Date(), "HH:mm:ss");
  };

  const formatDuration = (start, end) => {
    if (!end) return "Ongoing";
    const startTime = parseISO(`2024-01-01T${start}`);
    const endTime = parseISO(`2024-01-01T${end}`);
    const hours = differenceInHours(endTime, startTime);
    const minutes = differenceInMinutes(endTime, startTime) % 60;
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="space-y-4">
      {/* Header with Current Status */}
      <PageHero
        tone="sky"
        icon={Clock}
        eyebrow="Attendance"
        title="Time & attendance"
        subtitle="Clock in and out, see how many hours you've worked, and check your attendance history."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      {/* Clock In/Out Section */}
      <Card className="min-w-0 overflow-hidden lg:col-span-5">
        <SectionHeader
          tone="sky"
          icon={Timer}
          title="Today's attendance"
          subtitle="Clock in when you start, out when you finish"
        />
        <CardContent className="px-4 pb-4 pt-0">
          <div className="flex flex-col gap-4">
            <div className="lp-tone--sky rounded-2xl border border-[var(--t-border)] bg-[var(--t-soft)] px-4 py-4 text-center">
              <div className="text-2xl leading-[52px] font-semibold tracking-[-0.02em] tabular-nums text-lp-ink">
                {getCurrentTime()}
              </div>
              <p className="mt-1 text-sm font-medium text-[var(--t-ink)]">
                {format(currentDate, "EEEE, MMMM d, yyyy")}
              </p>
              <div className="mt-4 flex justify-center">
                <Badge
                  className={`inline-flex h-8 items-center gap-2 rounded-full border-transparent px-3 text-sm font-semibold shadow-none ${
                    clockedIn
                      ? "bg-lp-success-soft text-lp-success hover:bg-lp-success-soft"
                      : "bg-lp-sunken text-lp-ink-muted hover:bg-lp-sunken"
                  }`}
                >
                  <span className="h-2 w-2 rounded-full bg-current" />
                  {clockedIn ? "Clocked In" : "Clocked Out"}
                </Badge>
              </div>
            </div>

            <div className="min-w-0">
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  onClick={handleClockIn}
                  disabled={clockedIn || isLoading}
                  className="flex-1 h-10 px-4 text-[15px] font-semibold rounded-xl bg-lp-primary text-white hover:bg-lp-primary-hover"
                >
                  <Play className="h-4 w-4 mr-2" />
                  {isLoading && clockedIn === false
                    ? "Clocking In..."
                    : "Clock In"}
                </Button>
                <Button
                  onClick={handleClockOut}
                  disabled={!clockedIn || isLoading}
                  variant="outline"
                  className="flex-1 h-10 px-4 text-[15px] font-semibold rounded-xl border-transparent bg-lp-danger text-white hover:bg-lp-danger-hover hover:text-white"
                >
                  <Square className="h-4 w-4 mr-2" />
                  {isLoading && clockedIn === true
                    ? "Clocking Out..."
                    : "Clock Out"}
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 border border-lp-border bg-lp-canvas rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-lp-ink">
                    Status
                  </span>
                  <span className="text-xs text-lp-ink-subtle">Today's session</span>
                </div>
                {currentSession && (
                  <div className="mt-3 space-y-2 border-t border-lp-border pt-3 text-sm text-lp-ink-muted">
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2"><IconTile tone="green" icon={Play} size="sm" />Clock In:</span>
                      <span className="font-semibold tabular-nums text-lp-ink">
                        {currentSession.clockIn}
                      </span>
                    </div>
                    {currentSession.clockOut && (
                      <div className="flex items-center justify-between">
                        <span className="flex items-center gap-2"><IconTile tone="red" icon={Square} size="sm" />Clock Out:</span>
                        <span className="font-semibold tabular-nums text-lp-ink">
                          {currentSession.clockOut}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="flex items-center gap-2"><IconTile tone="sky" icon={Timer} size="sm" />Duration:</span>
                      <span className="font-semibold tabular-nums text-lp-ink">
                        {formatDuration(
                          currentSession.clockIn,
                          currentSession.clockOut
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Monthly Summary */}
      <Card className="min-w-0 lg:col-span-7">
        <SectionHeader
          tone="sky"
          icon={CalendarIcon}
          title="Monthly summary"
          subtitle="How this month is going so far"
        />
        <CardContent className="px-4 pb-4 pt-0">
          <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2">
            <StatTile
              tone="blue"
              icon={CalendarIcon}
              label="Days worked"
              value={monthlyStats.actualWorkedDays}
              note={<>of {monthlyStats.totalWorkingDays} required</>}
            />
            <StatTile
              tone="green"
              icon={Clock}
              label="Total hours"
              value={<>{monthlyStats.totalActualHours}h</>}
              note={<>of {monthlyStats.totalRequiredHours}h required</>}
            />
            <StatTile
              tone="amber"
              icon={Coffee}
              label="Late check-ins"
              value={monthlyStats.lateCheckins}
              note="This month"
            />
            <StatTile
              tone="violet"
              icon={Timer}
              label="Avg hours/day"
              value={<>{monthlyStats.averageHoursPerDay}h</>}
              note="This month"
            />
          </div>
        </CardContent>
      </Card>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile tone="sky" icon={Clock} label="Today's hours" value="8h 30m" note="On target" />
        <StatTile tone="green" icon={TrendingUp} label="This week" value="42h 15m" note="5 days worked" />
        <StatTile tone="violet" icon={CalendarIcon} label="This month" value="144h" note="32h remaining" />
        <StatTile tone="amber" icon={CheckCircle} label="Attendance" value="95%" note="Excellent" />
      </div>

      {/* Time Logs Table */}
      <Card className="min-w-0 overflow-hidden">
        <SectionHeader
          tone="sky"
          icon={Clock}
          title="Time log history"
          subtitle="Your clock-ins and clock-outs, day by day"
          actions={
            <>
              <Select defaultValue="this-month">
                <SelectTrigger className="h-10 w-full text-sm sm:w-[180px]">
                  <SelectValue placeholder="Select period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="this-week">This Week</SelectItem>
                  <SelectItem value="this-month">This Month</SelectItem>
                  <SelectItem value="last-month">Last Month</SelectItem>
                  <SelectItem value="custom">Custom Range</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="h-10 bg-lp-surface">
                <Download className="h-4 w-4" />
                Export
              </Button>
            </>
          }
        />
        <CardContent className="p-0">
          <div className="overflow-x-auto border-t border-lp-border">
            <Table className="min-w-[900px] text-[13px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="lp-friendly-th first:pl-4">Date</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Clock in</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Clock out</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Break time</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Working hours</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Location</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Status</TableHead>
                  <TableHead className="lp-friendly-th first:pl-4">Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {timeLogs.map((log) => (
                  <TableRow key={log.id} className="border-b border-lp-border last:border-0 hover:bg-lp-canvas">
                    <TableCell className="px-4 py-2.5 pl-4 text-sm font-semibold text-lp-ink tabular-nums whitespace-nowrap">
                      {format(parseISO(log.date), "MMM dd, yyyy")}
                    </TableCell>
                    <TableCell className="px-4 py-2.5 tabular-nums text-lp-ink">{log.clockIn}</TableCell>
                    <TableCell className="px-4 py-2.5 tabular-nums text-lp-ink">{log.clockOut || "-"}</TableCell>
                    <TableCell className="px-4 py-2.5 tabular-nums text-lp-ink-muted">{log.breakTime}</TableCell>
                    <TableCell className="px-4 py-2.5 font-semibold tabular-nums text-lp-ink">
                      {log.workingHours || "-"}
                    </TableCell>
                    <TableCell className="px-4 py-2.5">
                      <Badge
                        className="inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold shadow-none"
                        variant={
                          log.location === "Office" ? "default" : "secondary"
                        }
                      >
                        {log.location}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-2.5">
                      <Badge
                        className={`inline-flex h-6 items-center gap-1.5 rounded-full border-transparent px-2.5 text-xs font-semibold shadow-none ${
                          log.status === "completed"
                            ? "capitalize bg-lp-success-soft text-lp-success hover:bg-lp-success-soft"
                            : "capitalize bg-lp-info-soft text-lp-info hover:bg-lp-info-soft"
                        }`}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {log.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-4 py-2.5 pr-4 text-[13px] text-lp-ink-muted">
                      {log.notes}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TimeLogs;
