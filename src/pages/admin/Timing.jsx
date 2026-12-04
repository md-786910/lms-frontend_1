import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Clock,
  Calendar as CalendarIcon,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  User,
  Timer,
  CalendarRange,
  ClipboardList,
} from "lucide-react";
import { PageHero, StatTile, SectionHeader } from "@/components/kit";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const Timing = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [datePickerOpen, setDatePickerOpen] = useState(false);

  const timeRecords = [
    {
      employeeId: "EMP001",
      name: "John Doe",
      department: "Engineering",
      checkIn: "09:00 AM",
      checkOut: "06:30 PM",
      workHours: "8h 30m",
      breakTime: "1h 00m",
      overtime: "0h 30m",
      status: "Present",
      location: "Office",
    },
    {
      employeeId: "EMP002",
      name: "Jane Smith",
      department: "Design",
      checkIn: "08:45 AM",
      checkOut: "05:45 PM",
      workHours: "8h 00m",
      breakTime: "1h 00m",
      overtime: "0h 00m",
      status: "Present",
      location: "Remote",
    },
    {
      employeeId: "EMP003",
      name: "Mike Johnson",
      department: "Sales",
      checkIn: "09:15 AM",
      checkOut: "07:00 PM",
      workHours: "8h 45m",
      breakTime: "1h 00m",
      overtime: "0h 45m",
      status: "Late",
      location: "Office",
    },
    {
      employeeId: "EMP004",
      name: "Sarah Wilson",
      department: "Marketing",
      checkIn: "---",
      checkOut: "---",
      workHours: "0h 00m",
      breakTime: "0h 00m",
      overtime: "0h 00m",
      status: "Absent",
      location: "N/A",
    },
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case "Present":
        return "border-transparent bg-lp-success-soft text-lp-success hover:bg-lp-success-soft";
      case "Late":
        return "border-transparent bg-lp-warning-soft text-lp-warning hover:bg-lp-warning-soft";
      case "Absent":
        return "border-transparent bg-lp-danger-soft text-lp-danger hover:bg-lp-danger-soft";
      default:
        return "border-transparent bg-lp-sunken text-lp-ink-muted hover:bg-lp-sunken";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Present":
        return <CheckCircle className="h-4 w-4 shrink-0 text-lp-success" />;
      case "Late":
        return <AlertTriangle className="h-4 w-4 shrink-0 text-lp-warning" />;
      case "Absent":
        return <User className="h-4 w-4 shrink-0 text-lp-danger" />;
      default:
        return <Clock className="h-4 w-4 shrink-0 text-lp-ink-subtle" />;
    }
  };

  const presentCount = timeRecords.filter(
    (record) => record.status === "Present"
  ).length;
  const lateCount = timeRecords.filter(
    (record) => record.status === "Late"
  ).length;
  const absentCount = timeRecords.filter(
    (record) => record.status === "Absent"
  ).length;
  const totalWorkHours = timeRecords.reduce((sum, record) => {
    const hours =
      parseFloat(
        record.workHours.replace("h", "").replace("m", "").split(" ")[0]
      ) || 0;
    return sum + hours;
  }, 0);

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <PageHero
        tone="sky"
        icon={Timer}
        eyebrow="Attendance"
        title="Time & attendance"
        subtitle="See who's in today, who's running late and how many hours your team has worked."
        actions={
          <>
            <Button className="h-10">
              <Clock className="h-4 w-4" />
              Time settings
            </Button>
            <Button variant="outline" className="h-10 bg-lp-surface">
              Export report
            </Button>
          </>
        }
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile
          tone="green"
          icon={CheckCircle}
          label="Present today"
          value={presentCount}
          note="Checked in on time"
        />

        <StatTile
          tone="orange"
          icon={AlertTriangle}
          label="Late arrivals"
          value={lateCount}
          note="Came in after start time"
        />

        <StatTile
          tone="red"
          icon={User}
          label="Absent"
          value={absentCount}
          note="Not checked in today"
        />

        <StatTile
          tone="sky"
          icon={TrendingUp}
          label="Total hours"
          value={<>{totalWorkHours.toFixed(1)}h</>}
          note="Worked by the team today"
        />
      </div>

      {/* Work surface: title + toolbar + time records table */}
      <section className="lp-card overflow-hidden">
        <SectionHeader
          tone="sky"
          icon={ClipboardList}
          title={<>Today's attendance - {new Date(selectedDate).toLocaleDateString()}</>}
          subtitle="Check-ins, hours and status for each person."
        />

        {/* Toolbar */}
        <div className="px-4 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-lp-ink-subtle" />
              <Input
                placeholder="Search by employee name or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9 pl-9 text-[13px]"
              />
            </div>
            <div className="flex items-center gap-2">
              <Popover open={datePickerOpen} onOpenChange={setDatePickerOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-9 w-full sm:w-48 justify-start text-left text-[13px] font-normal",
                      !selectedDate && "text-lp-ink-subtle"
                    )}
                  >
                    <CalendarIcon className="h-4 w-4 text-lp-ink-subtle" />
                    {selectedDate ? (
                      format(new Date(selectedDate), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={new Date(selectedDate)}
                    onSelect={(date) => {
                      if (date) {
                        setSelectedDate(date.toISOString().split("T")[0]);
                        setDatePickerOpen(false);
                      }
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <Button variant="outline" className="h-9 text-[13px]">Filter by status</Button>
          </div>
        </div>

        {/* Time Records Table */}
        <div>
          <div className="overflow-x-auto border-t border-lp-border">
            <table className="w-full min-w-[1040px] border-collapse text-[13px]">
              <thead>
                <tr>
                  <th className="lp-friendly-th">Employee</th>
                  <th className="lp-friendly-th">Department</th>
                  <th className="lp-friendly-th text-center">Check in</th>
                  <th className="lp-friendly-th text-center">Check out</th>
                  <th className="lp-friendly-th text-center">Work hours</th>
                  <th className="lp-friendly-th text-center">Break time</th>
                  <th className="lp-friendly-th text-center">Overtime</th>
                  <th className="lp-friendly-th text-center">Status</th>
                  <th className="lp-friendly-th text-center">Location</th>
                </tr>
              </thead>
              <tbody>
                {timeRecords
                  .filter((record) => {
                    if (!searchTerm.trim()) return true;
                    const q = searchTerm.toLowerCase();
                    return (
                      record.name.toLowerCase().includes(q) ||
                      record.employeeId.toLowerCase().includes(q) ||
                      record.department.toLowerCase().includes(q)
                    );
                  })
                  .map((record) => (
                  <tr
                    key={record.employeeId}
                    className="border-b border-lp-border last:border-0 hover:bg-lp-canvas transition-colors"
                  >
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-lp-ink">
                      <div className="flex items-center gap-3">
                        <span className="lp-tone--sky flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--t-soft)] ring-2 ring-[var(--t-border)]">
                          {getStatusIcon(record.status)}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-lp-ink">
                            {record.name}
                          </p>
                          <p className="text-xs text-lp-ink-subtle">
                            {record.employeeId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-lp-ink-muted">
                      {record.department}
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center text-lp-ink tabular-nums">
                      {record.checkIn}
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center text-lp-ink tabular-nums">
                      {record.checkOut}
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center font-medium text-lp-ink tabular-nums">
                      {record.workHours}
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center text-lp-ink-muted tabular-nums">
                      {record.breakTime}
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center text-lp-ink-muted tabular-nums">
                      {record.overtime}
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center">
                      <Badge className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold ${getStatusColor(record.status)}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {record.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 align-middle whitespace-nowrap text-center text-lp-ink-muted tabular-nums">
                      {record.location}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Weekly Overview */}
      <Card className="min-w-0 overflow-hidden">
        <SectionHeader
          tone="sky"
          icon={CalendarRange}
          title="Weekly overview"
          subtitle="How many people were present each day."
        />
        <CardContent className="px-4 pb-4">
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            {[
              { day: "Mon", count: 42 },
              { day: "Tue", count: 44 },
              { day: "Wed", count: 41 },
              { day: "Thu", count: 43 },
              { day: "Fri", count: 39 },
              { day: "Sat", count: 8 },
              { day: "Sun", count: 5 },
            ].map(({ day, count }) => (
                <div
                  key={day}
                  className="lp-tone--sky text-center p-4 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)]"
                >
                  <p className="text-xs font-semibold text-[var(--t-ink)]">{day}</p>
                  <p className="mt-2 text-xl font-semibold tracking-[-0.015em] tabular-nums text-lp-ink">
                    {count}
                  </p>
                  <p className="text-xs text-lp-ink-subtle">Present</p>
                </div>
              )
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Timing;
