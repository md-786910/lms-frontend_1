import { Fragment, useEffect, useState } from "react";
import { Calendar, Filter, Users, Eye, X, CalendarCheck, SearchX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { leaveApi } from "../api/leave/leave";
import LoadingSpinner from "./LoadingSpinner";
import { SectionHeader, FriendlyEmpty } from "@/components/kit";

const MONTHS = [
  { value: "all", label: "All Months" },
  { value: "1", label: "January" },
  { value: "2", label: "February" },
  { value: "3", label: "March" },
  { value: "4", label: "April" },
  { value: "5", label: "May" },
  { value: "6", label: "June" },
  { value: "7", label: "July" },
  { value: "8", label: "August" },
  { value: "9", label: "September" },
  { value: "10", label: "October" },
  { value: "11", label: "November" },
  { value: "12", label: "December" },
];

const MONTH_KEYS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

const EmployeeLeaveTable = () => {
  const currentYear = new Date().getFullYear();

  const [loading, setLoading] = useState(true);
  const [summaryData, setSummaryData] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedEmployee, setSelectedEmployee] = useState("all");
  const [year, setYear] = useState(currentYear);
  const [showModal, setShowModal] = useState(false);

  const fetchLeaveSummary = async () => {
    setLoading(true);
    try {
      const params = { year };
      if (selectedMonth !== "all") {
        params.month = selectedMonth;
      }
      if (selectedEmployee !== "all") {
        params.employee_id = selectedEmployee;
      }

      const response = await leaveApi.getYearlySummary(params);
      if (response.data?.status) {
        setSummaryData(response.data?.data?.summary || []);
        if (response.data?.data?.employees) {
          setEmployees(response.data.data.employees);
        }
      }
    } catch (error) {
      console.error("Error fetching leave summary:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaveSummary();
  }, [year, selectedMonth, selectedEmployee]);

  const handleViewAllLeaves = () => {
    setShowModal(true);
  };

  const handleResetFilters = () => {
    setSelectedMonth("all");
    setSelectedEmployee("all");
    setYear(currentYear);
  };

  // Get columns to show based on filter
  const getColumnsToShow = () => {
    if (selectedMonth !== "all") {
      const monthIndex = parseInt(selectedMonth) - 1;
      return [MONTH_KEYS[monthIndex]];
    }
    return MONTH_KEYS;
  };

  const columnsToShow = getColumnsToShow();

  // Calculate column totals
  const columnTotals = {};
  columnsToShow.forEach((month) => {
    columnTotals[month] = summaryData.reduce(
      (sum, emp) => sum + (emp[month] ?? 0),
      0
    );
  });
  const grandTotal = summaryData.reduce(
    (sum, emp) => sum + (emp.total ?? 0),
    0
  );
  const grandTotalDeduction = summaryData.reduce(
    (sum, emp) => sum + (emp.total_deduction ?? 0),
    0
  );

  const getValueClass = (value, positiveClass = "text-lp-warning") =>
    value > 0 ? `${positiveClass} font-medium` : "text-lp-ink-subtle";

  const now = new Date();
  // Months that haven't happened yet show "-" instead of 0
  const isFutureMonth = (month) => {
    const idx = MONTH_KEYS.indexOf(month);
    if (year > now.getFullYear()) return true;
    if (year < now.getFullYear()) return false;
    return idx > now.getMonth();
  };

  const headTint = "bg-lp-canvas";
  const groupBorder = "border-l border-lp-border";
  const subHead =
    "h-8 px-1 text-center text-[11px] font-semibold normal-case tracking-normal text-lp-ink-subtle";
  const numCell = "h-10 px-1 py-0 text-center text-[13px] tabular-nums";

  return (
    <Card className="overflow-hidden">
      <SectionHeader
        tone="green"
        icon={CalendarCheck}
        title={<>Employee leave summary – {year}</>}
        subtitle="Leave and deductions per employee, month by month"
        actions={
        /* Filters */
        <div className="flex flex-wrap items-center gap-2">
          {/* Year Select */}
          <Select
            value={year.toString()}
            onValueChange={(v) => setYear(parseInt(v))}
          >
            <SelectTrigger className="h-9 w-auto min-w-[110px] gap-2 text-[13px]">
              <span className="text-lp-ink">Year</span>
              <SelectValue placeholder="Year" />
            </SelectTrigger>
            <SelectContent>
              {Array.from(
                { length: currentYear - 2025 + 1 },
                (_, i) => 2025 + i
              ).map((y) => (
                <SelectItem key={y} value={y.toString()}>
                  {y}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Month Select */}
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="h-9 w-[140px] text-[13px]">
              <SelectValue placeholder="Select Month" />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((month) => (
                <SelectItem key={month.value} value={month.value}>
                  {month.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Employee Select */}
          <Select value={selectedEmployee} onValueChange={setSelectedEmployee}>
            <SelectTrigger className="h-9 w-[180px] text-[13px]">
              <Users className="h-4 w-4 mr-2 text-lp-ink-subtle" />
              <SelectValue placeholder="Select Employee" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Employees</SelectItem>
              {employees.map((emp) => (
                <SelectItem key={emp.id} value={emp.id.toString()}>
                  {emp.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Reset Button */}
          <button
            onClick={handleResetFilters}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-md border border-lp-border bg-lp-surface px-4 text-[13px] font-medium text-lp-ink shadow-xs transition-colors hover:bg-lp-hover hover:border-lp-border-strong"
          >
            Reset
          </button>
        </div>
        }
      />

      <CardContent className="p-0">
        {loading ? (
          <div className="py-4">
            <LoadingSpinner />
          </div>
        ) : (
          <div className="border-t border-lp-border">
            <Table className="min-w-[1100px]">
              <TableHeader>
                {/* First Header Row */}
                <TableRow className={headTint}>
                  <TableHead
                    rowSpan={2}
                    className={`min-w-[140px] w-[140px] sm:min-w-[160px] sm:w-[160px] md:sticky md:left-0 z-30 align-middle px-4 pl-4 text-xs font-semibold normal-case tracking-normal text-lp-ink-muted border-r border-lp-border ${headTint}`}
                  >
                    Employee name
                  </TableHead>
                  {columnsToShow.map((month, index) => (
                    <TableHead
                      key={month}
                      colSpan={2}
                      className={`h-9 px-1 text-center text-xs font-semibold tracking-[.04em] text-lp-ink-muted ${headTint} ${index > 0 ? groupBorder : ""}`}
                    >
                      {month.slice(0, 3).toUpperCase()}
                    </TableHead>
                  ))}

                  <TableHead
                    rowSpan={2}
                    className={`align-middle md:sticky md:right-[90px] z-30 min-w-[90px] w-[90px] whitespace-normal px-2 text-center text-xs font-semibold normal-case tracking-normal text-lp-success border-l border-lp-border bg-lp-success-soft`}
                  >
                    Total leave
                  </TableHead>

                  <TableHead
                    rowSpan={2}
                    className={`align-middle md:sticky md:right-0 z-30 min-w-[90px] w-[90px] whitespace-normal px-2 text-center text-xs font-semibold normal-case tracking-normal text-lp-danger bg-lp-danger-soft`}
                  >
                    Total deduction
                  </TableHead>
                </TableRow>

                {/* Second Header Row */}
                <TableRow className={headTint}>
                  {columnsToShow.map((month, index) => (
                    <Fragment key={`${month}-sub`}>
                      <TableHead
                        className={`${subHead} min-w-[40px] ${headTint} ${index > 0 ? groupBorder : ""}`}
                      >
                        Leave
                      </TableHead>

                      <TableHead
                        className={`${subHead} min-w-[40px] ${headTint}`}
                      >
                        Ded.
                      </TableHead>
                    </Fragment>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {summaryData.length > 0 ? (
                  <>
                    {summaryData.map((employee, index) => {
                      const totalValue = employee.total ?? 0;
                      const totalClass =
                        totalValue > 0
                          ? "text-lp-success"
                          : totalValue < 0
                            ? "text-lp-danger"
                            : "text-lp-ink-subtle";
                      const totalDeduction = employee.total_deduction ?? 0;
                      return (
                        <TableRow
                          key={employee.employee_id || index}
                          className="group hover:bg-lp-canvas"
                        >
                          <TableCell className="h-11 py-0 px-4 pl-4 min-w-[140px] w-[140px] sm:min-w-[160px] sm:w-[160px] text-sm font-semibold capitalize text-lp-ink md:sticky md:left-0 bg-lp-surface group-hover:bg-lp-canvas z-20 border-r border-lp-border">
                            {String(employee.name ?? "").toLowerCase()}
                          </TableCell>
                          {columnsToShow.map((month, monthIndex) => {
                            const monthValue = employee[month] ?? 0;
                            const deductionValue = employee[`${month}_deduction`] ?? 0;
                            const future = isFutureMonth(month);

                            return (
                              <Fragment key={month}>
                                <TableCell
                                  className={`${numCell} ${monthIndex > 0 ? groupBorder : ""} ${future ? "text-lp-ink-subtle" : getValueClass(monthValue, "text-lp-ink")}`}
                                >
                                  {future ? "-" : monthValue}
                                </TableCell>

                                <TableCell
                                  className={`${numCell} ${future ? "text-lp-ink-subtle" : getValueClass(deductionValue, "text-lp-danger")}`}
                                >
                                  {future ? "-" : deductionValue}
                                </TableCell>
                              </Fragment>
                            );
                          })}
                          <TableCell
                            className={`${numCell} font-semibold bg-lp-surface group-hover:bg-lp-canvas md:sticky md:right-[90px] z-20 border-l border-lp-border ${totalClass}`}
                          >
                            {totalValue}
                          </TableCell>
                          <TableCell
                            className={`${numCell} font-semibold bg-lp-surface group-hover:bg-lp-canvas md:sticky md:right-0 z-20 ${totalDeduction > 0 ? "text-lp-danger" : "text-lp-ink-subtle"}`}
                          >
                            {totalDeduction}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </>
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={columnsToShow.length * 2 + 3}
                      className="p-0"
                    >
                      <FriendlyEmpty
                        tone="green"
                        icon={SearchX}
                        title="Nothing to show"
                        description="No leave data found for the selected filters. Try another month or press Reset."
                      />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      {/* Modal for View All Leaves */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Overlay */}
          <div
            className="absolute inset-0 bg-[var(--lp-overlay)] transition-opacity duration-300"
            onClick={() => setShowModal(false)}
          />
          {/* Modal Content */}
          <div className="relative w-full max-w-6xl max-h-[90vh] overflow-hidden rounded-xl border border-lp-border bg-lp-surface shadow-lg mx-4 flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center gap-3 px-4 pt-4 pb-4 border-b border-lp-border">
              <h2 className="text-[15px] font-semibold text-lp-ink flex items-center gap-2">
                <Calendar className="h-5 w-5 text-lp-success" />
                Employee leave summary – {year}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-lp-ink-muted transition-colors hover:bg-lp-hover hover:text-lp-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Filters in Modal */}
            <div className="flex flex-wrap items-center gap-3 p-4 border-b border-lp-border">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-lp-ink-subtle" />
                <span className="text-[13px] font-medium text-lp-ink-muted">Filters:</span>
              </div>

              <Select
                value={year.toString()}
                onValueChange={(v) => setYear(parseInt(v))}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
                <SelectContent>
                  {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Select Month" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((month) => (
                    <SelectItem key={month.value} value={month.value}>
                      {month.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={selectedEmployee}
                onValueChange={setSelectedEmployee}
              >
                <SelectTrigger className="w-[180px]">
                  <Users className="h-4 w-4 mr-2 text-lp-ink-subtle" />
                  <SelectValue placeholder="Select Employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Employees</SelectItem>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id.toString()}>
                      {emp.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <button
                onClick={handleResetFilters}
                className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-lp-border bg-lp-surface px-4 text-sm font-medium text-lp-ink shadow-xs transition-colors hover:bg-lp-hover hover:border-lp-border-strong"
              >
                Reset
              </button>
            </div>

            {/* Table Content */}
            <div className="flex-1 overflow-auto p-4">
              {loading ? (
                <div className="py-4">
                  <LoadingSpinner />
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow className="bg-lp-surface">
                      <TableHead className="sticky left-0 bg-lp-surface z-10">
                        Employee Name
                      </TableHead>
                      {MONTH_KEYS.map((month) => (
                        <Fragment key={month}>
                          <TableHead
                            className="text-center min-w-[90px]"
                          >
                            {month.slice(0, 3).toUpperCase()} Availed
                          </TableHead>
                          <TableHead
                            className="text-center min-w-[105px]"
                          >
                            {month.slice(0, 3).toUpperCase()} Deduction
                          </TableHead>
                        </Fragment>
                      ))}
                      <TableHead className="text-center bg-lp-primary-soft text-lp-primary-ink">
                        Total Availed
                      </TableHead>
                      <TableHead className="text-center bg-lp-danger-soft text-lp-danger">
                        Total Deduction
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {summaryData.length > 0 ? (
                      <>
                        {summaryData.map((employee, index) => (
                          <TableRow
                            key={employee.employee_id || index}
                            className="hover:bg-lp-canvas"
                          >
                            <TableCell className="font-medium text-lp-ink sticky left-0 bg-lp-surface z-10">
                              {employee.name}
                            </TableCell>
                            {MONTH_KEYS.map((month) => (
                              <Fragment key={month}>
                                <TableCell
                                  className={`text-center tabular-nums ${getValueClass(employee[month] ?? 0)}`}
                                >
                                  {employee[month] || 0}
                                </TableCell>
                                <TableCell
                                  className={`text-center tabular-nums ${getValueClass(
                                    employee[`${month}_deduction`] ?? 0,
                                    "text-lp-danger"
                                  )}`}
                                >
                                  {employee[`${month}_deduction`] || 0}
                                </TableCell>
                              </Fragment>
                            ))}
                            <TableCell
                              className={`text-center font-semibold tabular-nums bg-lp-primary-soft ${employee.total > 0
                                ? "text-lp-primary-ink"
                                : "text-lp-ink-subtle"
                                }`}
                            >
                              {employee.total || 0}
                            </TableCell>
                            <TableCell
                              className={`text-center font-semibold tabular-nums bg-lp-danger-soft ${getValueClass(
                                employee.total_deduction ?? 0,
                                "text-lp-danger"
                              )}`}
                            >
                              {employee.total_deduction || 0}
                            </TableCell>
                          </TableRow>
                        ))}
                        {/* Totals Row */}
                        <TableRow className="bg-lp-sunken font-semibold border-t border-lp-border hover:bg-lp-sunken">
                          <TableCell className="sticky left-0 bg-lp-sunken z-10 text-lp-ink">
                            Total
                          </TableCell>
                          {MONTH_KEYS.map((month) => {
                            const total = summaryData.reduce(
                              (sum, emp) => sum + (emp[month] ?? 0),
                              0
                            );
                            const deductionTotal = summaryData.reduce(
                              (sum, emp) =>
                                sum + (emp[`${month}_deduction`] ?? 0),
                              0
                            );
                            const totalClass =
                              total > 0
                                ? "text-lp-ink"
                                : total < 0
                                  ? "text-lp-danger"
                                  : "text-lp-ink-subtle";
                            return (
                              <Fragment key={month}>
                                <TableCell
                                  className={`text-center tabular-nums ${totalClass}`}
                                >
                                  {total}
                                </TableCell>
                                <TableCell
                                  className={`text-center tabular-nums ${getValueClass(
                                    deductionTotal,
                                    "text-lp-danger"
                                  )}`}
                                >
                                  {deductionTotal}
                                </TableCell>
                              </Fragment>
                            );
                          })}
                          <TableCell
                            className={`text-center tabular-nums bg-lp-primary-soft ${grandTotal > 0
                              ? "text-lp-primary-ink"
                              : grandTotal < 0
                                ? "text-lp-danger"
                                : "text-lp-ink-subtle"
                              }`}
                          >
                            {grandTotal}
                          </TableCell>
                          <TableCell
                            className={`text-center tabular-nums bg-lp-danger-soft ${getValueClass(
                              grandTotalDeduction,
                              "text-lp-danger"
                            )}`}
                          >
                            {grandTotalDeduction}
                          </TableCell>
                        </TableRow>
                      </>
                    ) : (
                      <TableRow>
                        <TableCell
                          colSpan={26}
                          className="text-center py-8 text-lp-ink-muted"
                        >
                          No leave data found for the selected filters
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              )}
            </div>
          </div>
        </div>
      )}
    </Card>
  );
};

export default EmployeeLeaveTable;
