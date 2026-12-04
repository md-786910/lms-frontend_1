import { useCallback, useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Download,
  DollarSign,
  TrendingUp,
  Users,
  Calendar,
  Edit3,
  Eye,
  CircleAlert,
  FilePlus,
  DownloadIcon,
  AlarmClockMinus,
  X,
  IndianRupee,
  Wallet,
  TrendingDown,
  BadgeCheck,
  Hash,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "../../components/ui/tooltip";
import { salaryAPI } from "../../api/salaryApi";
import dayjs from "dayjs";
import debounce from "lodash/debounce";
import { PageHero, StatTile, SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import axiosInstance from "../../api/axiosInstance";

const getStatusColor = (status) => {
  switch (status) {
    case "paid":
      return "bg-lp-success-soft text-lp-success hover:bg-lp-success-soft capitalize";
    case "pending":
      return "bg-lp-warning-soft text-lp-warning hover:bg-lp-warning-soft capitalize";
    case "processing":
      return "bg-lp-info-soft text-lp-info hover:bg-lp-info-soft capitalize";
    default:
      return "bg-lp-sunken text-lp-ink-muted hover:bg-lp-sunken capitalize";
  }
};
const tooltip = {
  children:
    "You can import all employees into the salary module manually by using this button if they are not imported automatically.",
};
const year = new Date().getFullYear();
const Salary = () => {
  const currentMonth = dayjs().month() + 1;
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("current");
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [salaryDatas, setSalaryDatas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dashboard, setDashboard] = useState({});
  const [editSalary, setEditSalary] = useState({
    base_salary: 0,
    bonus: 0,
    deductions: 0,
    effective_date: new Date(),
  });

  const handleExportReport = () => {
    toast({
      title: "Report Exported",
      description: "Salary report has been exported successfully.",
    });
  };

  const handleProcessPayroll = () => {
    toast({
      title: "Payroll Processed",
      description: "Monthly payroll has been processed successfully.",
    });
  };

  const handleViewEmployee = (employee) => {
    setSelectedEmployee(employee);
    setShowViewModal(true);
  };

  const handleEditEmployee = (employee) => {
    setSelectedEmployee(employee);
    setShowEditModal(true);
  };

  async function callSalaryHistory(query = "", statusFilter, month) {
    setLoading(true);
    try {
      const response = await salaryAPI.getSalaryHistory(query, {
        status: statusFilter,
        month: month == "current" ? currentMonth : month,
      });
      if (response.status === 200) {
        setSalaryDatas(response.data?.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  const getDashboard = async () => {
    try {
      const response = await salaryAPI.getDashboard();
      if (response.status === 200) {
        setDashboard(response.data?.data);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleDownloadSalary = async (
    employee_id,
    month_in_digit,
    year = new Date().getFullYear()
  ) => {
    const resp = await axiosInstance.get(
      `/adminFile/download/employee/${employee_id}/month/${month_in_digit}/year/${year}`,
      { responseType: "blob" }
    );
    const url = window.URL.createObjectURL(new Blob([resp.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "salary_slip.pdf"); // or use dynamic filename
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  // Debounced version
  const debouncedSearch = useCallback(
    debounce(
      (query, sort, month) => callSalaryHistory(query, sort, month),
      500
    ),
    []
  );
  useEffect(() => {
    callSalaryHistory();
    getDashboard();
  }, []);

  // Watch search input changes and trigger debounced fetch
  useEffect(() => {
    debouncedSearch(searchTerm, statusFilter, monthFilter);
  }, [searchTerm, statusFilter, monthFilter]);

  return (
    <div className="space-y-4 pb-4">
      {/* Header */}
      <PageHero
        tone="amber"
        icon={Wallet}
        title="Salary management"
        subtitle="Review everyone's pay for the month, check what's paid or pending, and generate payslips in a click."
        actions={
          <>
              <Tooltip delayDuration={100}>
                <TooltipTrigger asChild>
                  <CircleAlert className="h-4 w-4 shrink-0 cursor-pointer text-lp-ink-subtle hover:text-lp-ink" />
                </TooltipTrigger>
                <TooltipContent
                  side="top"
                  align="center"
                  {...tooltip}
                  className="w-64 text-xs"
                />
              </Tooltip>

              <Button
                className="h-10 border border-lp-border bg-lp-surface text-lp-ink shadow-xs hover:bg-lp-hover hover:border-lp-border-strong"
                onClick={handleExportReport}
              >
                <Download className="h-4 w-4 text-lp-ink-subtle" />
                Export report
              </Button>

              <div>
                <Button
                  className="h-10 w-full sm:w-auto"
                  onClick={async () => {
                    const resp = await salaryAPI.importCurrentSalaryManually();
                    if (resp.status == 200) {
                      callSalaryHistory();
                    }
                  }}
                >
                  Import employee
                </Button>
              </div>
          </>
        }
      />

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatTile
          tone="amber"
          icon={IndianRupee}
          label="Total payroll"
          value={<>₹{dashboard?.total_netpay?.toLocaleString()}</>}
          note="Net pay for everyone this month"
        />
        <StatTile
          tone="green"
          icon={TrendingUp}
          label="Paid amount"
          value={<>₹{dashboard?.paid_amount?.toLocaleString()}</>}
          note="Already paid out"
        />
        <StatTile
          tone="orange"
          icon={Calendar}
          label="Pending amount"
          value={<>₹{dashboard?.pending_amount?.toLocaleString()}</>}
          note="Still waiting to be paid"
        />
        <StatTile
          tone="blue"
          icon={Users}
          label="Employees"
          value={dashboard?.employee_count}
          note="People on payroll"
        />
      </div>

      {/* Work surface: title + toolbar + salary table */}
      <section className="lp-card min-w-0 overflow-hidden">
        <SectionHeader
          tone="amber"
          icon={AlarmClockMinus}
          title="Salary details"
          subtitle="Each employee's pay for the selected month"
        />

        {/* Toolbar */}
        <div className="px-4 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-lp-ink-subtle" />
              <Input
                placeholder="Search by employee name or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="h-9 pl-9 text-[13px]"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-9 w-full text-[13px] sm:w-44">
                <SelectValue placeholder="Filter by Status" className="truncate" />
              </SelectTrigger>
              <SelectContent className="font-graphik">
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
              </SelectContent>
            </Select>
            <Select value={monthFilter} onValueChange={setMonthFilter}>
              <SelectTrigger className="h-9 w-full text-[13px] sm:w-44">
                <SelectValue placeholder="Filter by Month" className="truncate" />
              </SelectTrigger>
              <SelectContent className="font-graphik">
                <SelectItem value={"current"}>Current Month</SelectItem>
                <SelectItem value={1}>January</SelectItem>
                <SelectItem value={2}>February</SelectItem>
                <SelectItem value={3}>March</SelectItem>
                <SelectItem value={4}>April</SelectItem>
                <SelectItem value={5}>May</SelectItem>
                <SelectItem value={6}>June</SelectItem>
                <SelectItem value={7}>July</SelectItem>
                <SelectItem value={8}>August</SelectItem>
                <SelectItem value={9}>September</SelectItem>
                <SelectItem value={10}>October</SelectItem>
                <SelectItem value={11}>November</SelectItem>
                <SelectItem value={12}>December</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Salary Table */}
        <div className="overflow-hidden">
          <div className="overflow-x-auto border-t border-lp-border">
            <table className="w-full min-w-[900px] border-collapse text-[13px]">
              <thead>
                <tr>
                  <th className="lp-friendly-th first:pl-4">
                    Employee
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Position
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Base salary
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Bonus
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Deductions
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Net salary
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Status
                  </th>
                  <th className="lp-friendly-th first:pl-4">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {salaryDatas?.map((salary) => {
                  const {
                    employee: {
                      first_name = "",
                      last_name = "",
                      employee_no = "",
                    },
                  } = salary;
                  return (
                    <tr
                      key={salary.id}
                      className="border-b border-lp-border last:border-0 hover:bg-lp-canvas transition-colors"
                    >
                      <td className="px-4 py-2.5 pl-4 align-middle whitespace-nowrap text-lp-ink">
                        <div>
                          <p className="text-sm font-semibold text-lp-ink">
                            {first_name + " " + last_name}
                          </p>
                          <p className="text-xs text-lp-ink-subtle">
                            {employee_no || `EMP-${salary?.employee?.id}`}
                          </p>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap text-lp-ink-muted">
                        {salary.employee?.designation?.title || "N/A"}
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap text-lp-ink tabular-nums">
                        ₹{salary.base_salary.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap text-lp-success tabular-nums">
                        ₹{salary.bonus.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap text-lp-danger tabular-nums">
                        ₹{salary.deduction.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap font-semibold text-lp-ink tabular-nums">
                        ₹{salary.net_salary.toLocaleString()}
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                        <Badge className={`inline-flex h-6 items-center gap-1.5 rounded-full border-transparent px-2.5 text-xs font-semibold shadow-none ${getStatusColor(salary.status)}`}>
                          <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          {salary.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 align-middle whitespace-nowrap">
                        <div className="flex items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleViewEmployee(salary)}
                          >
                            <FilePlus className="h-4 w-4" />
                          </Button>
                          {salary?.salary_slip && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                handleDownloadSalary(
                                  salary?.employee_id,
                                  salary?.month_in_digit
                                );
                              }}
                            >
                              <DownloadIcon className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              try {
                                const response = await axiosInstance.get(
                                  "/company/salary/view",
                                  {
                                    params: {
                                      employee_id: salary?.employee_id,
                                      month_in_digit: salary?.month_in_digit,
                                    },
                                    responseType: "blob", // important for binary data
                                    headers: {
                                      Accept: "application/pdf",
                                    },
                                  }
                                );

                                // Create a blob URL
                                const fileURL = URL.createObjectURL(
                                  new Blob([response.data], {
                                    type: "application/pdf",
                                  })
                                );

                                // Open in a new tab
                                window.open(fileURL, "_blank");
                              } catch (error) {
                                toast({
                                  title: "Error",
                                  description: error?.response?.data?.message,
                                  variant: "destructive",
                                });
                              }
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {/* <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditEmployee(salary)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button> */}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {salaryDatas?.length === 0 && (
              <FriendlyEmpty
                tone="amber"
                icon={Wallet}
                title="No salary records yet"
                description="Try a different month or status — or import employees to start this month's payroll."
              />
            )}
          </div>
        </div>
      </section>

      {/* View Employee Salary Modal */}
      {showViewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--lp-overlay)] p-4 font-graphik">
          {/* Modal */}
          <div className="relative w-full max-w-[520px] max-h-[calc(100vh-2rem)] overflow-y-auto rounded-xl border border-lp-border bg-lp-surface shadow-lg animate-in fade-in zoom-in duration-200">
            <Card className="rounded-none border-0 bg-transparent shadow-none text-lp-ink">
              <CardContent className="border-b border-lp-border px-4 pt-4 pb-4">
                <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-3">
                        <IconTile tone="amber" icon={AlarmClockMinus} />
                        <div className="min-w-0 space-y-0.5">
                          <h2 className="text-[15px] font-semibold text-lp-ink">
                            {selectedEmployee?.employee?.first_name} {selectedEmployee?.employee?.last_name}
                          </h2>
                          <p className="text-sm text-lp-ink-muted">
                            {selectedEmployee?.employee?.designation?.title || "Employee Details"}
                          </p>
                        </div>
                      </div>
                    </div>
                  <div className="flex shrink-0 justify-end">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setShowViewModal(false)}
                      className="h-8 w-8 rounded-sm bg-transparent text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {selectedEmployee && (
              <div className="px-4 py-3 flex flex-col gap-4">
                {/* Employee Quick Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-lp-canvas border border-lp-border">
                    <IconTile tone="violet" icon={Hash} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-lp-ink-subtle">Employee ID</p>
                      <p className="mt-0.5 text-sm font-semibold text-lp-ink">
                        {selectedEmployee.employee?.employee_no || `EMP-${selectedEmployee?.employee?.id}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-lp-canvas border border-lp-border">
                    <IconTile tone="sky" icon={BadgeCheck} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-lp-ink-subtle">Status</p>
                      <Badge variant="outline" className={`mt-1 inline-flex h-6 items-center gap-1.5 rounded-full border-transparent px-2.5 text-xs font-semibold ${getStatusColor(selectedEmployee.status)}`}>
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {selectedEmployee.status}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Salary Breakdown */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-lp-ink">Earnings & deductions</h3>
                  <div className="divide-y divide-lp-border rounded-lg border border-lp-border">
                    <div className="flex items-center justify-between gap-3 px-3 py-3">
                      <div className="flex items-center gap-3">
                        <IconTile tone="blue" icon={IndianRupee} size="sm" />
                        <p className="text-sm font-medium text-lp-ink">Base</p>
                      </div>
                      <p className="text-sm font-semibold text-lp-ink tabular-nums">₹{selectedEmployee.base_salary.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3 py-3">
                      <div className="flex items-center gap-3">
                        <IconTile tone="green" icon={TrendingUp} size="sm" />
                        <p className="text-sm font-medium text-lp-ink">Bonus</p>
                      </div>
                      <p className="text-sm font-semibold text-lp-success tabular-nums">₹{selectedEmployee.bonus.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-between gap-3 px-3 py-3">
                      <div className="flex items-center gap-3">
                        <IconTile tone="red" icon={TrendingDown} size="sm" />
                        <p className="text-sm font-medium text-lp-ink">Deduction</p>
                      </div>
                      <p className="text-sm font-semibold text-lp-danger tabular-nums">₹{selectedEmployee.deduction.toLocaleString()}</p>
                    </div>
                  </div>
                </div>

                {/* Net Salary Highlight */}
                <StatTile
                  tone="green"
                  icon={Wallet}
                  label="Net monthly salary"
                  value={<>₹{selectedEmployee.net_salary.toLocaleString()}</>}
                  note="What lands in the employee's account"
                />
                <IndianRupee className="hidden" />

                {/* Actions */}
                <div className="-mx-4 -mb-3 flex flex-col-reverse sm:flex-row sm:justify-end gap-2 px-4 py-4 border-t border-lp-border bg-lp-canvas">
                  <Button
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={() => setShowViewModal(false)}
                  >
                    Close
                  </Button>
                  <Button
                    className="w-full sm:w-auto"
                    disabled={loading}
                    onClick={async () => {
                      try {
                        setLoading(true);
                        const resp = await salaryAPI.generateSalary({
                          employee_id: selectedEmployee?.employee?.id,
                        });
                        if (resp.status === 200) {
                          toast({ title: "Success", description: "Payslip generated successfully." });
                          callSalaryHistory();
                          getDashboard();
                        }
                      } catch (error) {
                        console.error(error);
                      } finally {
                        setLoading(false);
                      }
                    }}
                  >
                    {loading ? "Generating..." : "Generate payslip"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Employee Salary Modal */}
      {/* <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Edit Salary - {selectedEmployee?.employee?.first_name}
            </DialogTitle>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Base Salary</label>
                  <Input defaultValue={selectedEmployee.base_salary} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Bonus</label>
                  <Input defaultValue={selectedEmployee.bonus} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Deductions</label>
                  <Input defaultValue={selectedEmployee.deduction} />
                </div>
                <div className="space-y-2 flex flex-col">
                  <label className="text-sm font-medium">Effective Date</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !effectiveDate && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {effectiveDate ? format(effectiveDate, "PPP") : <span>Pick a date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={effectiveDate}
                        onSelect={setEffectiveDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <div className="flex space-x-2">
                <Button
                  className="flex-1"
                  onClick={() => {
                    toast({
                      title: "Salary Updated",
                      description:
                        "Employee salary has been updated successfully.",
                    });
                    // setShowEditModal(false);
                  }}
                >
                  Update Salary
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setShowEditModal(false)}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog> */}
    </div>
  );
};

export default Salary;
