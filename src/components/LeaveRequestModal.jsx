import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  User,
  FileText,
  Phone,
  X,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IconTile, FriendlyEmpty } from "@/components/kit";
import dayjs from "dayjs";
import { employeeLeaveApi } from "../api/employee/leaveApi";
import { useFormValidation } from "../hooks/useFormValidation";
import { formatLeaveDays } from "../utility/utility";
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
  {
    id: 1,
    name: "Full Day",
    count: 1,
  },
  {
    id: 2,
    name: "Half Day",
    count: 0.5,
  },
  {
    id: 3,
    name: "Second Half Day",
    count: 0.5,
  },
];

const LeaveRequestModal = ({
  onClose,
  onSuccess,
  leaves = [],
  extraWorkLeaveBalance = {},
  floatingSummary = null,
  readOnly = false,
  leaveRequestViewMode = {},
}) => {
  console.log({
    leaves,
    readOnly,
    leaveRequestViewMode,
  });
  const { toast } = useToast();
  const [startDate, setStartDate] = useState();
  const [endDate, setEndDate] = useState();
  const [leaveType, setLeaveType] = useState(leaves?.[0]?.leave_id);
  const [reason, setReason] = useState("");
  const [emergencyContact, setEmergencyContact] = useState("");
  const [dayCount, setDayCount] = useState(0);
  const [leaveCalculate, setLeaveCalculate] = useState(null);

  const [leaveDays, setLeaveDays] = useState([]);
  const [totalLeaveCount, setTotalLeaveCount] = useState(0);
  const [dates, setDates] = useState({
    start_date: "",
    end_date: "",
  });
  const [dayErrors, setDayErrors] = useState([]);
  const [startDateOpen, setStartDateOpen] = useState(false);
  const [endDateOpen, setEndDateOpen] = useState(false);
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
  const extraWorkBalance = Number(extraWorkLeaveBalance?.balance || 0);
  const availableBalance =
    isExtraWorkLeave
      ? extraWorkBalance
      : leaveCalculate?.cycle_leave_remaining ?? leaveCalculate?.leave_remaing ?? 0;
  const formattedAvailableBalance = formatLeaveDays(availableBalance);
  const remainingAfterRequest = availableBalance - totalLeaveCount;
  const formattedRemainingAfterRequest = formatLeaveDays(remainingAfterRequest);
  const negativeBalanceDrift =
    remainingAfterRequest < 0 ? Math.abs(remainingAfterRequest) : 0;
  const availableBalanceClass =
    availableBalance < 0 ? "text-lp-danger" : "text-lp-ink";
  const remainingAfterClass =
    remainingAfterRequest < 0 ? "text-lp-danger" : "text-lp-success";

  const initialValues = {
    leave_type: "",
    start_date: "",
    end_date: "",
    reason: "",
    emergencyContact: "",
  };

  const validationSchema = {
    leave_type: [{ type: "required", message: "Leave Type is required" }],
    start_date: [{ type: "required", message: "Start Date is required" }],
    end_date: [{ type: "required", message: "End Date is required" }],
    reason: [{ type: "required", message: "Reason is required" }],
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const validateLeaveSection = () => {
    if (isFloatingLeave) {
      const isMainValid = formValidation(["leave_type"], {
        leave_type: leaveType,
      });
      if (!selectedFestival || !String(reason || "").trim()) {
        return false;
      }
      return isMainValid;
    }

    const isMainValid = formValidation(
      ["leave_type", "start_date", "end_date", "reason", "name"],
      {
        leave_type: leaveType,
        start_date: startDate,
        end_date: endDate,
        reason: reason,
        name: name,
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
      console.error("Please fill all required fields.");
      toast({
        title: "Validation Error",
        description: isFloatingLeave
          ? "Please select a festival and enter a justification."
          : isExtraWorkLeave && totalLeaveCount > extraWorkBalance
            ? "Requested days exceed your Extra Work Leave balance."
            : "Please fill all required fields.",
        variant: "destructive",
      });
      return;
    }

    let payload;
    if (isFloatingLeave) {
      payload = {
        request_type: "floating",
        leave_type_id: null,
        festival_name: selectedFestival.name,
        festival_date: selectedFestival.date,
        justification: reason,
        start_date: selectedFestival.date,
        end_date: selectedFestival.date,
        total_days: 1,
        leave_on: JSON.stringify([
          { date: selectedFestival.date, type: 1, id: "Full Day", count: 1 },
        ]),
        reason,
        emergency_contact_person: emergencyContact,
      };
    } else if (isExtraWorkLeave) {
      payload = {
        request_type: "extra_work",
        leave_type_id: null,
        start_date: dayjs(startDate).format("YYYY-MM-DD"),
        end_date: dayjs(endDate).format("YYYY-MM-DD"),
        total_days: totalLeaveCount,
        leave_on: JSON.stringify(leaveDays),
        reason,
        emergency_contact_person: emergencyContact,
      };
    } else {
      payload = {
        request_type: "policy",
        leave_type_id: leaveCalculate?.leave_id,
        start_date: dayjs(startDate).format("YYYY-MM-DD"),
        end_date: dayjs(endDate).format("YYYY-MM-DD"),
        total_days: totalLeaveCount,
        leave_on: JSON.stringify(leaveDays),
        reason,
        emergency_contact_person: emergencyContact,
      };
    }

    const resp = await employeeLeaveApi.createNewLeaveRequest(payload);

    if (resp.status == 200) {
      toast({
        title: "Leave Request Submitted",
        description: "Your leave request has been submitted successfully.",
      });
      onSuccess();
      onClose();
    }
  };

  const calculateLeave = useCallback((leaveId = leaves?.[0]?.leave_id) => {
    const acc = leaves?.find((l) => l.leave_id == leaveId);
    setLeaveCalculate(acc);
  }, []);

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

          if (dayOfWeek === 0 || dayOfWeek === 6) {
            continue;
          }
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

  useEffect(() => {
    if (readOnly) {
      const readOnlyFloating =
        leaveRequestViewMode?.request_type === "floating";
      const readOnlyExtraWork =
        leaveRequestViewMode?.request_type === "extra_work";
      setLeaveType(
        readOnlyFloating
          ? FLOATING_LEAVE_VALUE
          : readOnlyExtraWork
            ? EXTRA_WORK_LEAVE_VALUE
            : leaveRequestViewMode?.leave_type_id
      );
      if (readOnlyFloating) {
        setSelectedFestivalKey(
          `${leaveRequestViewMode?.festival_date}|${leaveRequestViewMode?.festival_name}`
        );
      }
      setDates({
        start_date: new Date(leaveRequestViewMode?.start_date),
        end_date: new Date(leaveRequestViewMode?.end_date),
      });
      setDayCount(leaveRequestViewMode?.total_days);
      setLeaveDays(JSON.parse(leaveRequestViewMode?.leave_on));
      setReason(
        readOnlyFloating
          ? leaveRequestViewMode?.justification || leaveRequestViewMode?.reason
          : leaveRequestViewMode?.reason
      );
      setEmergencyContact(leaveRequestViewMode?.emergency_contact_person);

      const total = JSON.parse(leaveRequestViewMode?.leave_on)?.reduce(
        (sum, day) => {
          const typeObj = LEAVE.find((t) => t.id === day.type);
          return sum + (typeObj?.count || 0);
        },
        0
      );
      setTotalLeaveCount(total);
    }
  }, [leaveRequestViewMode?.leave_type_id, readOnly]);

  const disableWeekends = (date) => {
    const day = date.getDay();
    return day === 0 || day === 6;
  };

  const disableBeforeStartDate = (date) => {
    if (!startDate) return false;
    return dayjs(date).isBefore(dayjs(startDate), "day");
  };
  const getStatusBadge = (status) => {
    const statusStyles = {
      pending: "bg-lp-warning-soft text-lp-warning",
      approved: "bg-lp-success-soft text-lp-success",
      rejected: "bg-lp-danger-soft text-lp-danger",
    };
    return (
      statusStyles[status] || "bg-lp-sunken text-lp-ink-muted"
    );
  };

  useEffect(() => {
    if (isFloatingLeave) {
      setLeaveCalculate({
        leave_id: FLOATING_LEAVE_VALUE,
        leave_type: FLOATING_LEAVE_LABEL,
      });
      return;
    }
    if (isExtraWorkLeave) {
      setLeaveCalculate({
        leave_id: EXTRA_WORK_LEAVE_VALUE,
        leave_type: EXTRA_WORK_LEAVE_LABEL,
      });
      return;
    }
    const match = leaves?.find((l) => l.leave_id == Number(leaveType));
    setLeaveCalculate(match);
  }, [leaveType, leaves, isFloatingLeave, isExtraWorkLeave]);

  const handleFestivalChange = (key) => {
    const festival = restrictedHolidays.find((holiday) => holiday.key === key);
    if (festival?.isPast) return;
    setSelectedFestivalKey(key);
    if (!festival) return;
    const festivalDate = dayjs(festival.date).toDate();
    setStartDate(festivalDate);
    setEndDate(festivalDate);
    setDates({ start_date: festivalDate, end_date: festivalDate });
    setDayCount(1);
    setTotalLeaveCount(1);
    setLeaveDays([
      { date: festival.date, type: 1, id: "Full Day", count: 1 },
    ]);
    setDayErrors([]);
  };

  const formattedStart =
    startDate || dates?.start_date
      ? format(startDate || dates?.start_date, "dd MMM, yyyy")
      : "Start date";

  const formattedEnd =
    endDate || dates?.end_date
      ? format(endDate || dates?.end_date, "dd MMM, yyyy")
      : "End date";

  const leaveTypeLabel = leaveCalculate?.leave_type || "Select leave type";

  return (
    <div className="flex max-h-[90vh] w-full flex-col overflow-hidden bg-lp-surface text-lp-ink">
      {/* Premium Header */}
      <Card className="!rounded-none border-0 border-b border-lp-border bg-lp-surface text-lp-ink shadow-none">
        <CardContent className="px-4 pb-4 pt-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex items-center gap-3">
                <IconTile tone="green" icon={CalendarPlus} />
                <div className="min-w-0 space-y-0.5">
                  <h2 className="text-[15px] font-semibold leading-[26px] tracking-[-0.01em] text-lp-ink">
                    {readOnly ? "Leave request details" : "New leave request"}
                  </h2>
                  <p className="text-sm text-lp-ink-muted">
                    {readOnly
                      ? "Review what you submitted and its current status."
                      : "Pick your leave type and dates, add a short reason, and we'll send it for approval."}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex shrink-0 justify-end">
              {readOnly && leaveRequestViewMode?.status && (
                <span
                  className={cn(
                    "inline-flex h-6 items-center gap-1 whitespace-nowrap rounded-full px-2.5 text-xs font-medium capitalize [&_svg]:h-3.5 [&_svg]:w-3.5",
                    getStatusBadge(leaveRequestViewMode?.status)
                  )}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {leaveRequestViewMode?.status}
                </span>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8 rounded-md text-lp-ink-subtle hover:bg-lp-hover hover:text-lp-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto bg-lp-canvas px-4 py-3 scroll-slim">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="min-w-0 space-y-4">
              {/* Leave Details Section */}
              <div className="rounded-lg border border-lp-border bg-lp-surface p-4 shadow-xs">
                <div className="mb-4 flex items-center gap-2">
                  <IconTile tone="green" icon={FileText} size="sm" />
                  <h3 className="text-[15px] font-semibold leading-6 text-lp-ink">Leave details</h3>
                </div>

                <div className="space-y-4">
                  {/* Leave Type Selection */}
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
                          setLeaveCalculate({
                            leave_id: FLOATING_LEAVE_VALUE,
                            leave_type: FLOATING_LEAVE_LABEL,
                          });
                          setStartDate(null);
                          setEndDate(null);
                          setDates({ start_date: "", end_date: "" });
                          setDayCount(0);
                          setTotalLeaveCount(0);
                          setLeaveDays([]);
                          return;
                        }
                        if (val === EXTRA_WORK_LEAVE_VALUE) {
                          setLeaveType(EXTRA_WORK_LEAVE_VALUE);
                          setLeaveCalculate({
                            leave_id: EXTRA_WORK_LEAVE_VALUE,
                            leave_type: EXTRA_WORK_LEAVE_LABEL,
                          });
                          setStartDate(null);
                          setEndDate(null);
                          setDates({ start_date: "", end_date: "" });
                          setDayCount(0);
                          setTotalLeaveCount(0);
                          setLeaveDays([]);
                          return;
                        }
                        setLeaveType(Number(val));
                        calculateLeave(Number(val));
                      }}
                      disabled={readOnly}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Choose leave type..." className="text-sm text-lp-ink" />
                      </SelectTrigger>
                      <SelectContent className="text-sm text-lp-ink">
                        {leaves?.map((type) => (
                          <SelectItem
                            key={type?.id}
                            value={type?.leave_id.toString()}
                            className="text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-sm text-lp-ink">
                                {type?.leave_type}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                        <SelectItem
                          key={FLOATING_LEAVE_VALUE}
                          value={FLOATING_LEAVE_VALUE}
                          className="text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-lp-ink">
                              {FLOATING_LEAVE_LABEL}
                            </span>
                          </div>
                        </SelectItem>
                        <SelectItem
                          key={EXTRA_WORK_LEAVE_VALUE}
                          value={EXTRA_WORK_LEAVE_VALUE}
                          className="text-sm"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-lp-ink">
                              {EXTRA_WORK_LEAVE_LABEL}
                            </span>
                          </div>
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
                        disabled={readOnly}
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
                      {!readOnly && floatingSummary && (
                        <p className={cn("text-xs", floatingSummary.remaining > 0 ? "text-lp-ink-muted" : "text-lp-danger")}>
                          {floatingSummary.remaining > 0
                            ? `You have ${formatLeaveDays(floatingSummary.remaining)} of ${formatLeaveDays(floatingSummary.total)} floating leaves left this year. They are not deducted from your leave balance.`
                            : `You have used all ${formatLeaveDays(floatingSummary.total)} floating leaves for this year.`}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Date Selection Grid */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                      <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">Start date <span className="text-lp-danger">*</span></Label>
                      <Popover open={startDateOpen} onOpenChange={setStartDateOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "h-10 w-full justify-start gap-2 border-lp-border-strong px-3 text-left font-normal text-lp-ink hover:border-lp-border-strong hover:bg-lp-surface",
                              !startDate && !dates?.start_date && "text-lp-ink-subtle"
                            )}
                            disabled={readOnly || isFloatingLeave}
                          >
                            <span className="flex items-center justify-center text-lp-ink-subtle">
                              <CalendarIcon className="h-4 w-4" />
                            </span>
                            {startDate || dates?.start_date ? format(startDate || dates?.start_date, "dd MMM yyyy") : <span>Pick start date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto rounded-lg border-lp-border p-0 shadow-md" align="start">
                          <Calendar
                            mode="single"
                            selected={startDate || dates?.start_date}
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
                              !endDate && !dates?.end_date && "text-lp-ink-subtle"
                            )}
                            disabled={readOnly || isFloatingLeave}
                          >
                            <span className="flex items-center justify-center text-lp-ink-subtle">
                              <CalendarIcon className="h-4 w-4" />
                            </span>
                            {endDate || dates?.end_date ? format(endDate || dates?.end_date, "dd MMM yyyy") : <span>Pick end date</span>}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto rounded-lg border-lp-border p-0 shadow-md" align="start">
                          <Calendar
                            mode="single"
                            selected={endDate || dates?.end_date}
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
              </div>

              {/* Day Selection Grid */}
              {dayCount > 0 && !isFloatingLeave && (
                <div className="overflow-hidden rounded-lg border border-lp-border bg-lp-surface shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border px-4 py-4">
                    <div className="flex items-center gap-2">
                      <IconTile tone="sky" icon={Clock} size="sm" />
                      <h3 className="text-[15px] font-semibold leading-6 text-lp-ink">Daily breakdown</h3>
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
                            disabled={readOnly}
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
              {(!isFloatingLeave || selectedFestival) && (
                <div className="rounded-lg border border-lp-border bg-lp-surface p-4 shadow-xs">
                  <div className="mb-4 flex items-center gap-2">
                    <IconTile tone="orange" icon={FileText} size="sm" />
                    <h3 className="text-[15px] font-semibold leading-6 text-lp-ink">Reason</h3>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col gap-1.5">
                      <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">{isFloatingLeave ? "Justification" : "Reason for leave"} <span className="text-lp-danger">*</span></Label>
                      <Textarea
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        placeholder={isFloatingLeave ? "Why are you choosing this festival?" : "Why is this leave being requested?"}
                        rows={4}
                        disabled={readOnly}
                        className="resize-none"
                      />
                      {errors.reason && (
                        <p className="text-xs text-lp-danger">{errors.reason}</p>
                      )}
                    </div>

                    {!isFloatingLeave && (
                      <div className="flex flex-col gap-1.5">
                        <Label className="flex items-center gap-1 text-[13px] font-medium leading-[18px] text-lp-ink">Emergency contact <span className="text-xs font-normal text-lp-ink-subtle">(optional)</span></Label>
                        <Input
                          value={emergencyContact}
                          onChange={(e) => setEmergencyContact(e.target.value)}
                          placeholder="Who can be reached while you are away?"
                          disabled={readOnly}
                          className="w-full"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Premium Summary Sidebar */}
            <div className="min-w-0 space-y-4">
              {leaveCalculate ? (
                <div className="h-fit space-y-4 lg:sticky lg:top-0">
                  {/* Summary Card */}
                  <div className="lp-tone--blue relative overflow-hidden rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] p-4 text-lp-ink shadow-xs">
                    <div className="hidden">
                      <LayoutDashboard className="h-24 w-24" />
                    </div>

                    <div className="relative mb-4 flex items-center gap-2">
                      <IconTile tone="blue" icon={CheckCircle2} size="sm" />
                      <h3 className="text-[15px] font-semibold leading-6 text-lp-ink">Leave summary</h3>
                    </div>

                    <div className="relative space-y-4">
                      <div className="flex flex-col gap-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Leave type</p>
                        <p className="truncate text-sm font-semibold text-lp-ink">
                          {isFloatingLeave
                            ? FLOATING_LEAVE_LABEL
                            : isExtraWorkLeave
                              ? EXTRA_WORK_LEAVE_LABEL
                              : leaveCalculate?.leave_type || "-"}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-[var(--t-border)] pt-4">
                        <div className="flex flex-col gap-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Selected days</p>
                          <p className="text-[15px] font-semibold tabular-nums text-lp-ink">{totalLeaveCount || 0} <span className="text-[13px] font-normal text-lp-ink-muted">days</span></p>
                        </div>
                        <div className="flex flex-col gap-1 text-right">
                          <p className="text-[11px] font-semibold uppercase tracking-[.08em] text-lp-ink-subtle">Total days</p>
                          <p className="text-[15px] font-semibold tabular-nums text-lp-ink">{dayCount || 0}</p>
                        </div>
                      </div>

                      {startDate && endDate && (
                        <div className="mt-2 flex items-center justify-center gap-2 rounded-md border border-[var(--t-border)] bg-lp-surface px-3 py-2.5 text-[13px] font-medium tabular-nums text-lp-ink">
                          <CalendarIcon className="h-3.5 w-3.5" />
                          {format(startDate, "dd MMM")} {" - "} {format(endDate, "dd MMM yyyy")}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Policy Snapshot Card */}
                  {!isFloatingLeave && (
                    <div className="space-y-4 rounded-lg border border-lp-border bg-lp-surface p-4 shadow-xs">
                      <div className="flex items-center gap-2">
                        <IconTile tone="green" icon={CalendarDays} size="sm" />
                        <h3 className="text-[15px] font-semibold leading-6 text-lp-ink">
                          {isExtraWorkLeave ? "Extra work balance" : "Leave balance"}
                        </h3>
                      </div>

                      <div className="space-y-3">
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1">
                        <div className="lp-tone--green flex items-center justify-between gap-2 rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5 sm:block sm:text-center lg:flex lg:text-left">
                          <span className="block text-xs font-medium leading-4 text-[var(--t-ink)]">
                            {isExtraWorkLeave ? "Available balance" : "Cycle available balance"}
                          </span>
                          <span className={`block text-[15px] font-semibold tabular-nums sm:mt-1 lg:mt-0 ${availableBalanceClass}`}>{formattedAvailableBalance}</span>
                        </div>
                        <div className="lp-tone--blue flex items-center justify-between gap-2 rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5 sm:block sm:text-center lg:flex lg:text-left">
                          <span className="block text-xs font-medium leading-4 text-[var(--t-ink)]">Working days selected</span>
                          <span className="block text-[15px] font-semibold tabular-nums text-lp-ink sm:mt-1 lg:mt-0">{dayCount || 0}</span>
                        </div>
                        <div className="lp-tone--orange flex items-center justify-between gap-2 rounded-lg border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5 sm:block sm:text-center lg:flex lg:text-left">
                          <span className="block text-xs font-medium leading-4 text-[var(--t-ink)]">Remaining after request</span>
                          <span className={`block text-[15px] font-semibold tabular-nums sm:mt-1 lg:mt-0 ${remainingAfterClass}`}>
                            {formattedRemainingAfterRequest}
                          </span>
                        </div>
                        </div>
                        {remainingAfterRequest < 0 && (
                          <div className="flex items-center gap-2 rounded-md bg-lp-danger-soft px-3 py-2.5 text-[13px] font-medium text-lp-danger">
                            <AlertCircle className="h-3.5 w-3.5" />
                            Drops {formatLeaveDays(negativeBalanceDrift)} below zero
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-lp-border bg-lp-surface">
                  <FriendlyEmpty
                    tone="green"
                    icon={FileText}
                    title="Your summary will appear here"
                    description="Select leave type to see summary"
                  />
                </div>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Modern Action Footer */}
      <div className="flex-shrink-0 border-t border-lp-border bg-lp-canvas px-4 py-4">
        <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 w-full bg-lp-surface sm:w-auto"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
          {!readOnly && (
            <Button
              type="submit"
              onClick={handleSubmit}
              className="h-10 w-full px-4 font-semibold sm:w-auto"
            >
              <CheckCircle2 className="h-4 w-4" />
              Submit request
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default LeaveRequestModal;
