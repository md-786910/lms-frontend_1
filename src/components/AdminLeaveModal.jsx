import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import {
  CalendarIcon,
  CalendarPlus,
  Clock,
  Users,
  Briefcase,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  Loader2,
  X,
  FileText,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IconTile, FriendlyEmpty } from "@/components/kit";
import dayjs from "dayjs";
import { leaveApi } from "../api/leave/leave";
import { employeeAPI } from "../api/employeeApi";
import { useFormValidation } from "../hooks/useFormValidation";
import holidayJsonData from "../data/holiday.json";

// Fixed public holidays are non-working days: like weekends, they are never
// counted as leave (the server rejects them too).
const FIXED_HOLIDAY_DATES = new Set(
  (holidayJsonData.holiday_data || []).flatMap((year) =>
    (year.fixed_holidays || []).map((holiday) => holiday.date)
  )
);

const FLOATING_LEAVE_VALUE = "floating_leave";
const FLOATING_LEAVE_LABEL = "Floating Leave";
const EXTRA_WORK_LEAVE_VALUE = "extra_work_leave";
const EXTRA_WORK_LEAVE_LABEL = "Extra Work Leave";

const LEAVE = [
  { id: 1, name: "Full Day", count: 1 },
  { id: 2, name: "Half Day", count: 0.5 },
  { id: 3, name: "Second Half Day", count: 0.5 },
];

const AdminLeaveModal = ({ onClose, onSuccess }) => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [leaveTypes, setLeaveTypes] = useState([]);
  const [startDate, setStartDate] = useState();
  const [endDate, setEndDate] = useState();
  const [leaveType, setLeaveType] = useState(null);
  const [reason, setReason] = useState("");
  const [dayCount, setDayCount] = useState(0);
  const [leaveDays, setLeaveDays] = useState([]);
  const [totalLeaveCount, setTotalLeaveCount] = useState(0);
  const [dayErrors, setDayErrors] = useState([]);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedFestivalKey, setSelectedFestivalKey] = useState("");
  const today = dayjs().startOf("day");
  const currentYear = today.year();
  const restrictedHolidays = (
    (holidayJsonData.holiday_data || []).find(
      (yearData) => Number(yearData.year) === currentYear
    )?.restricted_holidays || []
  )
    .map((holiday) => ({
      ...holiday,
      year: currentYear,
      key: `${holiday.date}|${holiday.name}`,
      isPast: dayjs(holiday.date).isBefore(today, "day"),
    }))
    .sort((a, b) =>
      dayjs(a.date).valueOf() - dayjs(b.date).valueOf()
  );
  const selectedFestival = restrictedHolidays.find(
    (holiday) => holiday.key === selectedFestivalKey
  );
  const isFloatingLeave = leaveType === FLOATING_LEAVE_VALUE;
  const isExtraWorkLeave = leaveType === EXTRA_WORK_LEAVE_VALUE;

  const sortedEmployees = useMemo(() => {
    const list = [...employees];
    const getFullName = (employee) =>
      `${employee?.first_name ?? ""} ${employee?.last_name ?? ""}`.trim();
    return list.sort((a, b) => {
      const nameA = getFullName(a).toLowerCase();
      const nameB = getFullName(b).toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [employees]);

  const sortedLeaveTypes = useMemo(() => {
    const list = [...leaveTypes];
    return list.sort((a, b) => {
      const nameA = (a?.leave_type ?? "").toLowerCase();
      const nameB = (b?.leave_type ?? "").toLowerCase();
      return nameA.localeCompare(nameB);
    });
  }, [leaveTypes]);

  const initialValues = {
    employee_id: "",
    leave_type: "",
    start_date: "",
    end_date: "",
    reason: "",
  };

  const validationSchema = {
    employee_id: [{ type: "required", message: "Employee is required" }],
    leave_type: [{ type: "required", message: "Leave Type is required" }],
    start_date: [{ type: "required", message: "Start Date is required" }],
    end_date: [{ type: "required", message: "End Date is required" }],
    reason: [{ type: "required", message: "Reason is required" }],
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  useEffect(() => {
    const fetchData = async () => {
      try {
        const empResponse = await employeeAPI.getAll();
        if (empResponse.data) {
          setEmployees(empResponse.data);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
        toast({
          title: "Error",
          description: "Failed to load data",
          variant: "destructive",
        });
      }
    };
    fetchData();
  }, []);

  const handleEmployeeChange = (empId) => {
    const emp = employees.find((e) => e.id.toString() === empId);
    setSelectedEmployee(empId);
    setLeaveTypes(emp?.employee_leaves || []);
    setLeaveType(null);
    setLeaveDays([]);
    setStartDate(null);
    setEndDate(null);
    setTotalLeaveCount(0);
    setSelectedFestivalKey("");
    setReason("");
  };

  const validateLeaveSection = () => {
    if (isFloatingLeave) {
      const isMainValid = formValidation(["employee_id", "leave_type"], {
        employee_id: selectedEmployee,
        leave_type: leaveType,
      });
      return isMainValid && Boolean(selectedFestival) && Boolean(reason.trim());
    }

    const isMainValid = formValidation(
      ["employee_id", "leave_type", "start_date", "end_date", "reason"],
      {
        employee_id: selectedEmployee,
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason: reason,
      }
    );

    const tempErrors = [];
    leaveDays.forEach((day, index) => {
      if (!day.type || day.type.toString() === "0") {
        tempErrors[index] = "Leave type is required";
      } else {
        tempErrors[index] = "";
      }
    });
    setDayErrors(tempErrors);

    if (isExtraWorkLeave && totalLeaveCount > extraWorkBalance) {
      return false;
    }

    return isMainValid && tempErrors.every((err) => !err);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const isValid = validateLeaveSection();
    if (!isValid) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields correctly.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await leaveApi.adminCreateLeave({
        employee_id: parseInt(selectedEmployee),
        ...(isFloatingLeave
          ? {
              request_type: "floating",
              leave_type_id: null,
              festival_name: selectedFestival.name,
              festival_date: selectedFestival.date,
              justification: reason,
              start_date: selectedFestival.date,
              end_date: selectedFestival.date,
              total_days: 1,
              leave_on: JSON.stringify([
                {
                  date: selectedFestival.date,
                  type: 1,
                  id: "Full Day",
                  count: 1,
                },
              ]),
            }
          : {
              request_type: isExtraWorkLeave ? "extra_work" : "policy",
              leave_type_id: isExtraWorkLeave ? null : parseInt(leaveType),
              start_date: dayjs(startDate).format("YYYY-MM-DD"),
              end_date: dayjs(endDate).format("YYYY-MM-DD"),
              total_days: totalLeaveCount,
              leave_on: JSON.stringify(leaveDays),
            }),
        reason,
        emergency_contact_person: "",
      });

      if (response.status === 201 || response.status === 200) {
        toast({
          title: "Success",
          description: "Leave request created",
        });
        onSuccess();
        onClose();
      }
    } catch (error) {
      console.error("Error creating leave:", error);
      toast({
        title: "Error",
        description:
          error?.response?.data?.message ||
          "Failed to create leave request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLeaveTypeChange = (index, selectedId) => {
    const updated = [...leaveDays];

    const selectedType = parseInt(selectedId);
    const typeObj = LEAVE.find((t) => t.id === selectedType);
    updated[index].type = selectedType;
    updated[index].count = typeObj?.count || 0;
    updated[index].id = typeObj?.name;

    setLeaveDays(updated);

    const total = updated.reduce((sum, day) => sum + (day.count || 0), 0);
    setTotalLeaveCount(total);
  };

  useEffect(() => {
    if (isFloatingLeave) return;

    if (startDate && endDate && dayjs(endDate).isBefore(dayjs(startDate), "day")) {
      setEndDate(null);
      return;
    }

    if (startDate && endDate) {
      const start = dayjs(startDate);
      const end = dayjs(endDate);
      const diffInDays = end.diff(start, "day");

      if (diffInDays >= 0) {
        const tempLeaveDays = [];
        let validDayCount = 0;

        for (let i = 0; i <= diffInDays; i++) {
          const currentDate = start.add(i, "day");
          const dayOfWeek = currentDate.day();

          if (dayOfWeek === 0 || dayOfWeek === 6) continue;
          if (FIXED_HOLIDAY_DATES.has(currentDate.format("YYYY-MM-DD"))) continue;

          validDayCount += 1;

          tempLeaveDays.push({
            date: currentDate.format("YYYY-MM-DD"),
            type: 0,
            id: "full_day",
            count: 1,
          });
        }

        setDayCount(validDayCount);
        setLeaveDays(tempLeaveDays);
        setTotalLeaveCount(validDayCount);
      } else {
        setDayCount(0);
        setLeaveDays([]);
        setTotalLeaveCount(0);
      }
    }
  }, [startDate, endDate, isFloatingLeave]);

  const handleFestivalChange = (key) => {
    const festival = restrictedHolidays.find((holiday) => holiday.key === key);
    if (festival?.isPast) return;
    setSelectedFestivalKey(key);
    if (!festival) return;
    const festivalDate = dayjs(festival.date).toDate();
    setStartDate(festivalDate);
    setEndDate(festivalDate);
    setDayCount(1);
    setTotalLeaveCount(1);
    setLeaveDays([
      { date: festival.date, type: 1, id: "Full Day", count: 1 },
    ]);
    setDayErrors([]);
  };

  const disableWeekends = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const disableBeforeStartDate = (date) => {
    if (!startDate) return false;
    return dayjs(date).isBefore(dayjs(startDate), "day");
  };

  const selectedEmployeeData = employees.find(
    (emp) => emp.id === parseInt(selectedEmployee)
  );
  const extraWorkBalance = Number(
    selectedEmployeeData?.extra_work_leave_balance?.balance || 0
  );

  return (
    <div className="flex max-h-[90vh] w-full flex-col overflow-hidden bg-lp-surface text-lp-ink">
      {/* Premium Header */}
      <Card className="!rounded-none border-0 border-b border-lp-border bg-lp-surface text-lp-ink shadow-none">
        <CardContent className="px-5 py-4">
          <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <IconTile tone="green" icon={CalendarPlus} />
                  <div className="min-w-0 space-y-0.5">
                    <h2 className="text-[15px] font-semibold leading-[26px] tracking-[-0.01em] text-lp-ink">
                      Create leave request
                    </h2>
                    <p className="text-[13px] text-lp-ink-muted">
                      Book leave on behalf of an employee — choose who, which days and why.
                    </p>
                  </div>
                </div>
            </div>
            <div className="flex shrink-0 justify-end">
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-md text-lp-ink-subtle hover:bg-lp-hover hover:text-lp-ink"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-lp-surface px-5 py-4 scroll-slim">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 space-y-3">
              {/* Employee Selection Section */}
              <div className="rounded-xl border border-lp-border bg-lp-canvas p-3">
                <div className="mb-3 flex items-center gap-2">
                  <IconTile tone="violet" icon={Users} size="sm" />
                  <h3 className="text-[13px] font-semibold leading-5 text-lp-ink">Who is taking leave?</h3>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">
                    Select employee <span className="text-lp-danger">*</span>
                  </Label>
                  <Select
                    value={selectedEmployee || ""}
                    onValueChange={handleEmployeeChange}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose an employee..." className="text-sm text-lp-ink" />
                    </SelectTrigger>
                    <SelectContent className="text-sm text-lp-ink">
                      {sortedEmployees.map((emp) => (
                        <SelectItem
                          key={emp.id}
                          value={emp.id.toString()}
                          className="text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-lp-ink">
                              {emp.first_name} {emp.last_name || ""}
                            </span>
                            <span className="rounded-full bg-lp-sunken px-2 py-0.5 font-mono text-xs text-lp-ink-muted">
                              #{emp.employee_no}
                            </span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.employee_id && (
                    <p className="flex items-center gap-1.5 text-xs text-lp-danger">
                      <AlertCircle className="h-3.5 w-3.5" />
                      {errors.employee_id}
                    </p>
                  )}
                </div>
              </div>

              {/* Leave Details Section */}
              {selectedEmployee && (
                <div className="space-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3">
                  <div className="flex items-center gap-2">
                    <IconTile tone="green" icon={Briefcase} size="sm" />
                    <h3 className="text-[13px] font-semibold leading-5 text-lp-ink">Leave details</h3>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">
                      Leave type <span className="text-lp-danger">*</span>
                    </Label>
                    <Select
                      value={leaveType ? leaveType.toString() : ""}
                      onValueChange={(val) => {
                        setSelectedFestivalKey("");
                        setReason("");
                        if (val === FLOATING_LEAVE_VALUE) {
                          setLeaveType(FLOATING_LEAVE_VALUE);
                          setStartDate(null);
                          setEndDate(null);
                          setDayCount(0);
                          setTotalLeaveCount(0);
                          setLeaveDays([]);
                          return;
                        }
                        if (val === EXTRA_WORK_LEAVE_VALUE) {
                          setLeaveType(EXTRA_WORK_LEAVE_VALUE);
                          setStartDate(null);
                          setEndDate(null);
                          setDayCount(0);
                          setTotalLeaveCount(0);
                          setLeaveDays([]);
                          return;
                        }
                        setLeaveType(parseInt(val));
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select leave type..." className="text-sm text-lp-ink" />
                      </SelectTrigger>
                      <SelectContent className="text-sm text-lp-ink">
                        {sortedLeaveTypes?.map((type) => (
                          <SelectItem
                            key={type?.leave_id}
                            value={type?.leave_id.toString()}
                            className="text-sm text-lp-ink"
                          >
                            {type?.leave_type}
                          </SelectItem>
                        ))}
                        <SelectItem
                          key={FLOATING_LEAVE_VALUE}
                          value={FLOATING_LEAVE_VALUE}
                          className="text-sm text-lp-ink"
                        >
                          {FLOATING_LEAVE_LABEL}
                        </SelectItem>
                        <SelectItem
                          key={EXTRA_WORK_LEAVE_VALUE}
                          value={EXTRA_WORK_LEAVE_VALUE}
                          className="text-sm text-lp-ink"
                        >
                          {EXTRA_WORK_LEAVE_LABEL}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.leave_type && (
                      <p className="flex items-center gap-1.5 text-xs text-lp-danger">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {errors.leave_type}
                      </p>
                    )}
                  </div>

                  {isFloatingLeave && (
                    <div className="flex flex-col gap-1.5">
                      <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">
                        Festival <span className="text-lp-danger">*</span>
                      </Label>
                      <Select
                        value={selectedFestivalKey}
                        onValueChange={handleFestivalChange}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Choose restricted holiday..." />
                        </SelectTrigger>
                        <SelectContent className="text-sm text-lp-ink">
                          {restrictedHolidays.map((holiday) => (
                            <SelectItem
                              key={holiday.key}
                              value={holiday.key}
                              disabled={holiday.isPast}
                            >
                              {holiday.name} - {dayjs(holiday.date).format("DD MMM YYYY")}
                              {holiday.isPast ? " (Past)" : ""}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">Start date <span className="text-lp-danger">*</span></Label>
                      <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "h-10 w-full justify-start gap-2 border-lp-border-strong px-3 text-left font-normal text-lp-ink hover:border-lp-border-strong hover:bg-lp-surface",
                              !startDate && "text-lp-ink-subtle"
                            )}
                            disabled={isFloatingLeave}
                          >
                            <span className="flex items-center justify-center text-lp-ink-subtle">
                              <CalendarIcon className="h-4 w-4" />
                            </span>
                            {startDate ? format(startDate, "dd MMM yyyy") : <span>Pick start date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto rounded-lg border-lp-border p-0 shadow-md" align="start">
                          <Calendar
                            mode="single"
                            selected={startDate}
                            onSelect={(date) => {
                              setStartDate(date);
                              setStartDateOpen(false);
                            }}
                            initialFocus
                            className="pointer-events-auto"
                            disabled={[disableWeekends]}
                          />
                        </PopoverContent>
                      </Popover>
                      {errors.start_date && (
                        <p className="text-xs text-lp-danger">{errors.start_date}</p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">End date <span className="text-lp-danger">*</span></Label>
                      <Popover open={endDateOpen} onOpenChange={setEndDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "h-10 w-full justify-start gap-2 border-lp-border-strong px-3 text-left font-normal text-lp-ink hover:border-lp-border-strong hover:bg-lp-surface",
                              !endDate && "text-lp-ink-subtle"
                            )}
                            disabled={isFloatingLeave}
                          >
                            <span className="flex items-center justify-center text-lp-ink-subtle">
                              <CalendarIcon className="h-4 w-4" />
                            </span>
                            {endDate ? format(endDate, "dd MMM yyyy") : <span>Pick end date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto rounded-lg border-lp-border p-0 shadow-md" align="start">
                          <Calendar
                            mode="single"
                            selected={endDate}
                            onSelect={(date) => {
                              setEndDate(date);
                              setEndDateOpen(false);
                            }}
                            initialFocus
                            className="pointer-events-auto"
                            disabled={[disableWeekends, disableBeforeStartDate]}
                            fromDate={startDate}
                          />
                        </PopoverContent>
                      </Popover>
                      {errors.end_date && (
                        <p className="text-xs text-lp-danger">{errors.end_date}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Day Selection Grid */}
              {dayCount > 0 && selectedEmployee && !isFloatingLeave && (
                <div className="overflow-hidden rounded-xl border border-lp-border bg-lp-surface">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border bg-lp-canvas px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <IconTile tone="sky" icon={Clock} size="sm" />
                      <h3 className="text-[13px] font-semibold leading-5 text-lp-ink">Daily breakdown</h3>
                    </div>
                    <Badge className="lp-tone--sky h-6 rounded-full border-transparent bg-[var(--t-soft)] px-2.5 text-xs font-medium tabular-nums text-[var(--t-ink)] shadow-none">
                      {dayCount} {dayCount === 1 ? "working day" : "working days"}
                    </Badge>
                  </div>

                  <div className="max-h-64 divide-y divide-lp-border overflow-y-auto scroll-slim md:max-h-80">
                    {leaveDays?.map((day, index) => (
                      <div
                        key={day.date}
                        className="flex flex-col gap-3 px-4 py-2.5 transition-colors hover:bg-lp-canvas sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-md border border-lp-border bg-lp-canvas text-lp-ink">
                            <span className="mb-0.5 text-[11px] font-semibold uppercase leading-none tracking-[.08em] text-lp-primary-ink">
                              {dayjs(day.date).format("MMM")}
                            </span>
                            <span className="text-[15px] font-semibold leading-none tabular-nums">
                              {dayjs(day.date).format("DD")}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold leading-5 text-lp-ink">
                              {dayjs(day.date).format("dddd")}
                            </p>
                            <p className="flex items-center gap-1 text-xs leading-[18px] text-lp-ink-subtle">
                              {dayjs(day.date).format("DD MMMM YYYY")}
                            </p>
                          </div>
                        </div>

                        <div className="w-full sm:w-48">
                          <Select
                            value={day?.type?.toString()}
                            onValueChange={(val) => handleLeaveTypeChange(index, val)}
                          >
                            <SelectTrigger
                              className={cn(
                                "w-full",
                                dayErrors[index] && "border-lp-danger"
                              )}
                            >
                              <SelectValue placeholder="Select duration" />
                            </SelectTrigger>
                            <SelectContent className="text-sm">
                              {LEAVE?.map((type) => (
                                <SelectItem
                                  key={type?.id}
                                  value={type?.id.toString()}
                                  className="text-sm"
                                >
                                  {type?.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {dayErrors[index] && (
                            <p className="mt-1.5 text-xs text-lp-danger">
                              {dayErrors[index]}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reason Section */}
              {selectedEmployee && (!isFloatingLeave || selectedFestival) && (
                <div className="rounded-xl border border-lp-border bg-lp-canvas p-3">
                  <div className="mb-3 flex items-center gap-2">
                    <IconTile tone="orange" icon={FileText} size="sm" />
                    <h3 className="text-[13px] font-semibold leading-5 text-lp-ink">Justification</h3>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">{isFloatingLeave ? "Justification" : "Reason for leave"} <span className="text-lp-danger">*</span></Label>
                    <Textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder={isFloatingLeave ? "Why are you choosing this festival?" : "Why is this leave being requested?"}
                      rows={4}
                      className="resize-none"
                    />
                    {errors.reason && (
                      <p className="text-xs text-lp-danger">{errors.reason}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Premium Summary Sidebar */}
            <div className="min-w-0 space-y-3">
              {selectedEmployee ? (
                <div className="h-fit space-y-4 lg:sticky lg:top-0">
                  {/* Summary Card */}
                  <div className="lp-tone--blue relative overflow-hidden rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] p-3 text-lp-ink">
                    <div className="hidden">
                      <LayoutDashboard className="h-24 w-24" />
                    </div>
                    
                    <div className="relative mb-3 flex items-center gap-2">
                      <IconTile tone="blue" icon={CheckCircle2} size="sm" />
                      <h3 className="text-[13px] font-semibold leading-5 text-lp-ink">Request summary</h3>
                    </div>

                    <div className="relative space-y-3">
                      <div className="flex flex-col gap-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Employee</p>
                        <p className="truncate text-sm font-semibold text-lp-ink">{selectedEmployeeData?.first_name} {selectedEmployeeData?.last_name}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-[var(--t-border)] pt-3">
                        <div className="flex flex-col gap-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Type</p>
                          <p className="text-sm font-semibold text-lp-ink">
                            {isFloatingLeave
                              ? FLOATING_LEAVE_LABEL
                              : isExtraWorkLeave
                                ? EXTRA_WORK_LEAVE_LABEL
                              : leaveTypes.find((t) => t.leave_id === leaveType)?.leave_type || "Not set"}
                          </p>
                        </div>
                        <div className="flex flex-col gap-1 text-right">
                          <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Count</p>
                          <p className="text-[15px] font-semibold tabular-nums text-lp-ink">{totalLeaveCount || 0} <span className="text-[13px] font-normal text-lp-ink-muted">days</span></p>
                        </div>
                      </div>

                      {startDate && endDate && (
                        <div className="mt-2 flex items-center justify-center gap-2 rounded-md border border-[var(--t-border)] bg-lp-surface px-3 py-2.5 text-[13px] font-medium tabular-nums text-lp-ink">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {format(startDate, "dd MMM")} <ArrowRight className="h-3 w-3" /> {format(endDate, "dd MMM yyyy")}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Policy Snapshot Card */}
                  {leaveType && !isFloatingLeave && (
                    <div className="space-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3">
                      <div className="flex items-center gap-2">
                        <IconTile tone="green" icon={CalendarDays} size="sm" />
                        <h3 className="text-[13px] font-semibold leading-5 text-lp-ink">
                          {isExtraWorkLeave ? "Extra work balance" : "Leave balance"}
                        </h3>
                      </div>
                      
                      {(() => {
                        if (isExtraWorkLeave) {
                          return (
                            <div className="grid grid-cols-3 gap-2">
                              <div className="lp-tone--blue rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-2 py-2.5 text-center">
                                <span className="block text-[11px] font-medium text-[var(--t-ink)]">Earned</span>
                                <span className="mt-1 block text-lg font-semibold tabular-nums text-lp-ink">{selectedEmployeeData?.extra_work_leave_balance?.total_earned ?? 0}</span>
                              </div>
                              <div className="lp-tone--orange rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-2 py-2.5 text-center">
                                <span className="block text-[11px] font-medium text-[var(--t-ink)]">Used</span>
                                <span className="mt-1 block text-lg font-semibold tabular-nums text-lp-ink">{selectedEmployeeData?.extra_work_leave_balance?.total_used ?? 0}</span>
                              </div>
                              <div className="lp-tone--green rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-2 py-2.5 text-center">
                                <span className="block text-[11px] font-medium text-[var(--t-ink)]">Available</span>
                                <span className="mt-1 block text-lg font-semibold tabular-nums text-lp-ink">{extraWorkBalance}</span>
                              </div>
                            </div>
                          );
                        }
                        const policy = leaveTypes.find((t) => t.leave_id === leaveType);
                        if (!policy) return null;
                        return (
                          <div className="grid grid-cols-3 gap-2">
                            <div className="lp-tone--blue rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-2 py-2.5 text-center">
                              <span className="block text-[11px] font-medium text-[var(--t-ink)]">Annual</span>
                              <span className="mt-1 block text-lg font-semibold tabular-nums text-lp-ink">{policy.leave_count ?? 0}</span>
                            </div>
                            <div className="lp-tone--orange rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-2 py-2.5 text-center">
                              <span className="block text-[11px] font-medium text-[var(--t-ink)]">Used</span>
                              <span className="mt-1 block text-lg font-semibold tabular-nums text-lp-ink">{policy.leave_used ?? 0}</span>
                            </div>
                            <div className="lp-tone--green rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-2 py-2.5 text-center">
                              <span className="block text-[11px] font-medium text-[var(--t-ink)]">Left</span>
                              <span className="mt-1 block text-lg font-semibold tabular-nums text-lp-ink">{policy.leave_remaing ?? 0}</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-lp-border bg-lp-surface">
                  <FriendlyEmpty
                    tone="violet"
                    icon={Users}
                    title="No employee selected yet"
                    description="Select an employee to see summary"
                  />
                </div>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Modern Action Footer */}
      <div className="flex-shrink-0 border-t border-lp-border bg-lp-surface px-5 py-3">
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 w-full bg-lp-surface sm:w-auto"
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            className="h-10 w-full px-4 font-semibold sm:w-auto"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4" />
                Submit request
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AdminLeaveModal;
