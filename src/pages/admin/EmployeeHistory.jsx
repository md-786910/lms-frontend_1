import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import {
  ArrowLeft,
  Loader2,
  Search,
  User,
  MapPin,
  FileText,
  Heart,
  IndianRupee,
  Calendar,
  History,
  ClipboardCheck,
  Briefcase,
  Building2,
  Hash,
  CalendarRange,
  CalendarDays,
  CalendarClock,
  CalendarX,
  CalendarCheck,
  Lightbulb,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StatTile, IconTile, Hint, FriendlyEmpty } from "@/components/kit";
import { employeeAPI } from "../../api/employeeApi";
import { leaveApi as leaveHistoryApi } from "../../api/leave/leave";
import { leaveApi as employeeLeaveApi } from "../../api/employeeLeave/employeeLeave";
import { formatLeaveDays, formatDeductionMonths } from "../../utility/utility";
import { useToast } from "@/hooks/use-toast";

// Sub-forms from Edit Employee
import BasicInfoForm from "../../components/EditEmplyee/Basicinfo";
import AddressForm from "../../components/EditEmplyee/AddressInfo";
import DocumentsForm from "../../components/EditEmplyee/DocumentsInfo";
import PersonalInfoForm from "../../components/EditEmplyee/PersonalInfo";
import SalaryForm from "../../components/EditEmplyee/SalaryInfo";
import LeaveInfoForm from "../../components/EditEmplyee/LeaveInfoForm";
import ProofOfWorkAdminTab from "../../components/ProofOfWorkAdminTab";

// Utilities
import { getTabPayload, validateTabForm } from "../../utility/employeeUpdate";
import { formatPersonalInfo } from "../../utility/destructure/personalInfo";
import { formatBasicInfo } from "../../utility/destructure/basicInfo";
import { formatAddressInfo } from "../../utility/destructure/addressInfo";
import { formatSalaryInfo } from "../../utility/destructure/formatSalaryInfo";
import { buildDocumentUploadPayload } from "../../utility/document";
import { mapLeaveFormToDeltaPayload } from "../../utility/leaveMapper";
import { generalAPI } from "../../api/generalApi";
import axiosInstance from "../../api/axiosInstance";

const statusStyles = {
  approved: "bg-lp-success-soft text-lp-success",
  pending: "bg-lp-warning-soft text-lp-warning",
  rejected: "bg-lp-danger-soft text-lp-danger",
  other: "bg-lp-sunken text-lp-ink-muted",
};

const parseLeaveDays = (leave) => {
  if (!leave?.leave_on) return [];
  try {
    return JSON.parse(leave.leave_on);
  } catch (error) {
    console.warn("Failed to parse leave_on payload", error);
    return [];
  }
};

const getInitials = (employee) => {
  if (!employee) return "EE";
  const firstInitial = employee.first_name?.[0] ?? "";
  const lastInitial = employee.last_name?.[0] ?? "";
  const initials = `${firstInitial}${lastInitial}`.toUpperCase().trim();
  return initials || "EE";
};

const getCycleSummaryFromLeaveInfo = (leaveInfo, cycle) => {
  const prefix = cycle === "first" ? "first_cycle" : "second_cycle";
  const defaultLabel = cycle === "first" ? "Jan-Jun" : "Jul-Dec";
  const defaultName = cycle === "first" ? "First Cycle" : "Second Cycle";
  const totals = (leaveInfo || []).reduce(
    (acc, leave) => {
      const explicitTotal = leave?.[`${prefix}_total`];
      const total =
        explicitTotal === null || explicitTotal === undefined
          ? (Number(leave?.leave_count) || 0) / 2
          : Number(explicitTotal) || 0;
      const availed =
        Number(leave?.[`${prefix}_availed`] ?? leave?.[`${prefix}_used`]) || 0;
      const deduction = Number(leave?.[`${prefix}_deduction`]) || 0;
      const explicitRemaining = leave?.[`${prefix}_remaining`];

      acc.total += total;
      acc.availed += availed;
      acc.used += Math.max(0, availed - deduction); // deducted days are paid, not leave
      acc.deduction += deduction;
      acc.remaining +=
        explicitRemaining === null || explicitRemaining === undefined
          ? Math.max(0, total - availed - deduction)
          : Number(explicitRemaining) || 0;
      acc.cycle_label = acc.cycle_label || leave?.[`${prefix}_label`];
      acc.cycle_name = acc.cycle_name || leave?.[`${prefix}_name`];
      return acc;
    },
    {
      cycle,
      cycle_label: "",
      cycle_name: "",
      total: 0,
      availed: 0,
      used: 0,
      remaining: 0,
      deduction: 0,
    }
  );

  return {
    ...totals,
    cycle_label: totals.cycle_label || defaultLabel,
    cycle_name: totals.cycle_name || defaultName,
  };
};

const EmployeeHistory = () => {
  const { employeeId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState(
    searchParams.get("tab") || "basic"
  );
  const [employee, setEmployee] = useState(null);
  const [leaveRecords, setLeaveRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [error, setError] = useState("");

  // Tab-specific data
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [documentType, setDocumentType] = useState([]);
  const [hit, setHit] = useState(Math.random());

  // Form states
  const [basicInfo, setBasicInfo] = useState({});
  const [addressInfo, setAddressInfo] = useState({});
  const [documents, setDocuments] = useState([]);
  const [newDocs, setNewDocs] = useState([]);
  const [personalInfo, setPersonalInfo] = useState({});
  const [salaryInfo, setSalaryInfo] = useState({});
  const [leaveInfo, setLeaveInfo] = useState([]);
  const [leaveSummaryMeta, setLeaveSummaryMeta] = useState({
    firstCycle: null,
    secondCycle: null,
    floating: null,
  });

  // Refs for validation
  const basicInfoRef = useRef();
  const addressInfoRef = useRef();
  const documentsRef = useRef();
  const personalRef = useRef();
  const salaryRef = useRef();
  const leaveRef = useRef();

  // Filters for Leave History
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [leaveTypeFilter, setLeaveTypeFilter] = useState("all");
  const [yearFilter, setYearFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("all");

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam) {
      setActiveTab(tabParam);
    }

    if (!employeeId) {
      setError("Employee ID is missing from the URL.");
      setLoading(false);
      return;
    }

    const fetchInitialData = async () => {
      setLoading(true);
      try {
        const [employeeResp, leaveResp] = await Promise.all([
          employeeAPI.getById(employeeId),
          leaveHistoryApi.getLeaveRequest("", { employee_id: employeeId }),
        ]);
        setEmployee(employeeResp?.data ?? null);
        setLeaveRecords(leaveResp?.data?.data ?? []);
      } catch (err) {
        console.error(err);
        setError("Failed to load employee data.");
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, [employeeId]);

  useEffect(() => {
    const fetchTabData = async () => {
      if (!employeeId) return;
      try {
        if (activeTab === "basic") {
          const [basicRes, deptData, desigData] = await Promise.all([
            employeeAPI.getBasicInfo(employeeId),
            generalAPI.getDepartments(),
            generalAPI.getDesignations(),
          ]);
          setBasicInfo(formatBasicInfo(basicRes.data));
          setDepartments(deptData.data || []);
          setDesignations(desigData.data || []);
        } else if (activeTab === "address") {
          const res = await employeeAPI.getAddressInfo(employeeId);
          setAddressInfo(formatAddressInfo(res.data));
        } else if (activeTab === "documents") {
          const res = await employeeAPI.getDocumentsInfo(employeeId);
          setDocuments(res.data);
          const resp1 = await axiosInstance.get(`/setting/document-category`);
          if (resp1.status === 200) {
            setDocumentType(Array.isArray(resp1.data?.data) ? resp1.data.data : []);
          }
        } else if (activeTab === "personal") {
          const res = await employeeAPI.getPersonalInfo(employeeId);
          setPersonalInfo(formatPersonalInfo(res.data));
        } else if (activeTab === "salary") {
          const res = await employeeAPI.getSalaryInfo(employeeId);
          setSalaryInfo(formatSalaryInfo(res.data));
        } else if (activeTab === "leave_balance") {
          const res = await employeeLeaveApi.getAllLeave(employeeId);
          setLeaveInfo(Array.isArray(res.data) ? res.data : []);
          setLeaveSummaryMeta({
            firstCycle: res.first_cycle_leave_summary ?? null,
            secondCycle: res.second_cycle_leave_summary ?? null,
            floating: res.floating_leave_summary ?? null,
          });
        }
      } catch (error) {
        console.error(`Error loading ${activeTab} data:`, error);
      }
    };

    fetchTabData();
  }, [activeTab, employeeId, hit]);

  const handleSave = async () => {
    setSaveLoading(true);
    const isValid = await validateTabForm(activeTab === "leave_balance" ? "leave" : activeTab, {
      basicInfoRef,
      addressInfoRef,
      documentsRef,
      personalRef,
      salaryRef,
      leaveRef,
    });

    if (!isValid && !["documents", "leave_balance"].includes(activeTab)) {
      setSaveLoading(false);
      toast({
        title: "Please fill all required fields.",
        variant: "destructive",
        duration: 800,
      });
      return;
    }

    const payload = getTabPayload({
      activeTab: activeTab === "leave_balance" ? "leave" : activeTab,
      employeeId,
      basicInfo,
      addressInfo,
      documents,
      personalInfo,
      salaryInfo,
    });

    try {
      switch (activeTab) {
        case "basic":
          await employeeAPI.updateBasicInfo(employeeId, payload);
          break;
        case "address":
          await employeeAPI.updateAddressInfo(employeeId, payload);
          break;
        case "documents":
          if (newDocs?.length === 0) {
            toast({
              title: "Please add document",
              variant: "destructive",
              duration: 800,
            });
            setSaveLoading(false);
            return;
          }
          const documentPayload = await buildDocumentUploadPayload(newDocs);
          await employeeAPI.updateDocumentsInfo(employeeId, documentPayload);
          setNewDocs([]);
          break;
        case "personal":
          await employeeAPI.updatePersonalInfo(employeeId, payload);
          break;
        case "salary":
          await employeeAPI.updateSalaryInfo(employeeId, payload);
          break;
        case "leave_balance":
          const leavePayload = mapLeaveFormToDeltaPayload(leaveInfo);
          await employeeLeaveApi.updateLeave(employeeId, leavePayload);
          break;
        default:
          break;
      }
      toast({
        title: "Update Successful",
        description: `${activeTab.replace("_", " ")} information has been updated.`,
      });
      setHit(Math.random());
    } catch (error) {
      toast({
        title: "Error updating employee",
        description: error?.response?.data?.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setSaveLoading(false);
    }
  };

  // Leave History logic
  const leaveTypeOptions = useMemo(() => {
    const types = new Set();
    leaveRecords.forEach((leave) => {
      const typeLabel = leave?.leave_type?.leave_type;
      if (typeLabel) types.add(typeLabel);
    });
    return Array.from(types);
  }, [leaveRecords]);

  const firstCycleLeaveSummary = useMemo(
    () =>
      leaveSummaryMeta.firstCycle || getCycleSummaryFromLeaveInfo(leaveInfo, "first"),
    [leaveInfo, leaveSummaryMeta.firstCycle]
  );

  const secondCycleLeaveSummary = useMemo(
    () =>
      leaveSummaryMeta.secondCycle || getCycleSummaryFromLeaveInfo(leaveInfo, "second"),
    [leaveInfo, leaveSummaryMeta.secondCycle]
  );

  const historyLeaveRecords = useMemo(
    () =>
      leaveRecords.filter((leave) =>
        [leave?.start_date, leave?.end_date].some(
          (d) => d && dayjs(d).isValid() && dayjs(d).format("YYYY") === dayjs().format("YYYY")
        )
      ),
    [leaveRecords]
  );

  const yearOptions = useMemo(() => {
    const years = new Set();
    historyLeaveRecords.forEach((leave) => {
      if (leave?.start_date) years.add(dayjs(leave.start_date).format("YYYY"));
      if (leave?.end_date) years.add(dayjs(leave.end_date).format("YYYY"));
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [historyLeaveRecords]);

  const monthOptions = [
    { value: "0", label: "January" },
    { value: "1", label: "February" },
    { value: "2", label: "March" },
    { value: "3", label: "April" },
    { value: "4", label: "May" },
    { value: "5", label: "June" },
    { value: "6", label: "July" },
    { value: "7", label: "August" },
    { value: "8", label: "September" },
    { value: "9", label: "October" },
    { value: "10", label: "November" },
    { value: "11", label: "December" },
  ];

  const filteredLeaves = useMemo(() => {
    let results = historyLeaveRecords;

    if (statusFilter !== "all") {
      results = results.filter(
        (leave) =>
          (leave?.status ?? "").toLowerCase() === statusFilter.toLowerCase()
      );
    }

    if (leaveTypeFilter !== "all") {
      results = results.filter(
        (leave) =>
          (leave?.leave_type?.leave_type ?? "").toLowerCase() ===
          leaveTypeFilter.toLowerCase()
      );
    }

    if (yearFilter !== "all") {
      results = results.filter((leave) => {
        return [leave?.start_date, leave?.end_date].some(
          (d) =>
            d &&
            dayjs(d).isValid() &&
            dayjs(d).format("YYYY") === yearFilter
        );
      });
    }

    if (monthFilter !== "all") {
      results = results.filter((leave) => {
        return [leave?.start_date, leave?.end_date].some(
          (d) =>
            d &&
            dayjs(d).isValid() &&
            dayjs(d).month().toString() === monthFilter
        );
      });
    }

    if (searchTerm.trim()) {
      const s = searchTerm.toLowerCase();

      results = results.filter((leave) => {
        return (
          leave.leave_type?.leave_type?.toLowerCase().includes(s) ||
          leave.reason?.toLowerCase().includes(s)
        );
      });
    }

    return results.sort(
      (a, b) => new Date(b.start_date) - new Date(a.start_date)
    );
  }, [historyLeaveRecords, statusFilter, leaveTypeFilter, yearFilter, monthFilter, searchTerm]);

  const historySummary = useMemo(() => {
    const days = { approved: 0, pending: 0, rejected: 0 };
    let totalDays = 0;
    historyLeaveRecords.forEach((leave) => {
      // Floating (restricted holiday) and extra-work leave are not policy leave.
      if (leave?.request_type && leave.request_type !== "policy") return;
      const status = (leave?.status || "").toLowerCase();
      const leaveDays = Number(leave?.total_days || 0);
      if (days.hasOwnProperty(status)) days[status] += leaveDays;
      totalDays += leaveDays;
    });
    return { days, totalDays };
  }, [historyLeaveRecords]);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin text-lp-primary" /></div>;

  const employeeName = employee ? `${employee.first_name || ""} ${employee.last_name || ""}`.trim() : "Employee";

  return (
    <div className="space-y-4 pb-8">
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[300px_minmax(0,1fr)]">
      {/* Profile summary (sticky on lg+) */}
      <Card className="min-w-0 overflow-hidden xl:sticky xl:top-[calc(var(--lp-header-height)+24px)]">
        <div className="lp-tone--violet h-20 bg-[linear-gradient(115deg,var(--t-soft)_0%,var(--t-border)_100%)]" />
        <CardContent className="-mt-12 p-4 sm:p-4">
          <div className="flex flex-col items-center gap-4 text-center">
            <div className="lp-tone--violet flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-lp-surface bg-[var(--t-strong)] text-2xl font-semibold text-lp-surface shadow-md">
              {getInitials(employee)}
            </div>
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-col items-center gap-2">
                <h1 className="text-xl font-semibold leading-7 tracking-[-0.015em] text-lp-ink break-words">{employeeName}</h1>
                <Badge className={`inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-xs font-semibold shadow-none ${employee?.is_active ? "border-transparent bg-lp-success-soft text-lp-success hover:bg-lp-success-soft" : "border-transparent bg-lp-sunken text-lp-ink-muted hover:bg-lp-sunken"}`}>
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                  {employee?.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
            </div>
          </div>
          <div className="mt-4 space-y-2 border-t border-lp-border pt-4 text-left">
            <div className="flex items-center gap-3">
              <IconTile tone="violet" icon={Briefcase} size="sm" />
              <div className="min-w-0">
                <p className="text-xs text-lp-ink-subtle">Role</p>
                <p className="truncate text-sm font-semibold text-lp-ink">{employee?.designation?.title || "No Designation"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IconTile tone="sky" icon={Building2} size="sm" />
              <div className="min-w-0">
                <p className="text-xs text-lp-ink-subtle">Department</p>
                <p className="truncate text-sm font-semibold text-lp-ink">{employee?.department?.name || "No Department"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <IconTile tone="amber" icon={Hash} size="sm" />
              <div className="min-w-0">
                <p className="text-xs text-lp-ink-subtle">Employee ID</p>
                <p className="truncate text-sm font-semibold tabular-nums text-lp-ink">{employee?.employee_no}</p>
              </div>
            </div>
          </div>
          <div className="mt-4 border-t border-lp-border pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/admin/employees")}
              className="h-10 w-full gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to employees</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Card className="min-h-[600px] min-w-0 overflow-hidden">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="lp-tone--violet border-b border-lp-border bg-lp-canvas px-3 py-3 sm:px-4">
            <TabsList className="flex h-auto w-full justify-start gap-1.5 overflow-x-auto rounded-none bg-transparent p-0">
              {[
                { id: "basic", label: "Basic Info", icon: User },
                { id: "address", label: "Address", icon: MapPin },
                { id: "documents", label: "Documents", icon: FileText },
                { id: "personal", label: "Personal", icon: Heart },
                { id: "salary", label: "Salary", icon: IndianRupee },
                { id: "leave_balance", label: "Leave Balance", icon: Calendar },
                { id: "history", label: "Leave History", icon: History },
                { id: "proof_of_work", label: "Proof of Work", icon: ClipboardCheck },
              ].map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="group inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none transition-colors hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-md text-lp-ink-subtle group-data-[state=active]:bg-[var(--t-soft)] group-data-[state=active]:text-[var(--t-strong)]">
                    <tab.icon className="h-4 w-4" />
                  </span>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="px-4 py-4 sm:px-4">
            <TabsContent value="basic" className="mt-0">
              <BasicInfoForm ref={basicInfoRef} initialValues={basicInfo} onChange={setBasicInfo} departments={departments} designations={designations} />
            </TabsContent>

            <TabsContent value="address" className="mt-0">
              <AddressForm ref={addressInfoRef} addressInfo={addressInfo} setAddressInfo={setAddressInfo} />
            </TabsContent>

            <TabsContent value="documents" className="mt-0">
              <DocumentsForm ref={documentsRef} documents={documents} employeeId={employeeId} setDocuments={setDocuments} documentType={documentType} setNewDocs={setNewDocs} />
            </TabsContent>

            <TabsContent value="personal" className="mt-0">
              <PersonalInfoForm ref={personalRef} personalInfo={personalInfo} setPersonalInfo={setPersonalInfo} />
            </TabsContent>

            <TabsContent value="salary" className="mt-0">
              <SalaryForm ref={salaryRef} salaryInfo={salaryInfo} setSalaryInfo={setSalaryInfo} />
            </TabsContent>
            {/* Leave Balance - Top Section */}
            <TabsContent value="leave_balance" className="mt-0 space-y-4">
              <div className="min-w-0">
                <div className="mb-4 grid grid-cols-1 gap-4">
                  {[firstCycleLeaveSummary, secondCycleLeaveSummary].map((summary) => (
                    <div
                      key={summary.cycle}
                      className="rounded-xl border border-lp-border bg-lp-surface p-4"
                    >
                      <div className="mb-4 flex items-center gap-3">
                        <IconTile tone="green" icon={CalendarRange} />
                        <div>
                          <p className="text-xs font-semibold text-lp-ink-subtle">
                            {summary.cycle_name}
                          </p>
                          <h3 className="text-[15px] font-semibold text-lp-ink">
                            {summary.cycle_label}-2026
                          </h3>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatTile
                          tone="violet"
                          icon={CalendarDays}
                          label="Cycle entitlement"
                          value={formatLeaveDays(summary.total)}
                        />
                        <StatTile
                          tone="orange"
                          icon={CalendarClock}
                          label="Leave in cycle"
                          value={formatLeaveDays(summary.used ?? summary.availed)}
                        />
                        <StatTile
                          tone="red"
                          icon={CalendarX}
                          label="Deduction"
                          value={formatLeaveDays(summary.deduction ?? 0)}
                          note={formatDeductionMonths(summary.deduction_months, summary.year) || undefined}
                        />
                        <StatTile
                          tone="green"
                          icon={CalendarCheck}
                          label="Remaining"
                          value={formatLeaveDays(summary.remaining)}
                        />
                      </div>
                    </div>
                  ))}
                </div>
                <LeaveInfoForm ref={leaveRef} leaveInfo={leaveInfo} setLeaveInfo={setLeaveInfo} floatingSummary={leaveSummaryMeta.floating} />
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-0 space-y-4">
              {/* Leave History Content */}
              <div className="min-w-0">
                <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                  {[
                    { label: "Total Leaves", value: historySummary.totalDays, tone: "blue", icon: CalendarDays },
                    { label: "Total Leaves Approved", value: historySummary.days.approved, tone: "green", icon: CalendarCheck },
                    { label: "Total Leaves Pending", value: historySummary.days.pending, tone: "amber", icon: CalendarClock },
                    { label: "Total Leaves Rejected", value: historySummary.days.rejected, tone: "red", icon: CalendarX },
                  ].map((stat) => (
                    <StatTile key={stat.label} tone={stat.tone} icon={stat.icon} label={stat.label} value={stat.value} />
                  ))}
                </div>

                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-lp-ink-subtle" />
                    <Input
                      placeholder="Search leaves..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="h-10 pl-9 text-sm"
                    />
                  </div>
                  <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger className="h-10 w-full text-sm sm:w-32">
                      <SelectValue placeholder="Year" />
                    </SelectTrigger>
                    <SelectContent className="font-graphik">
                      <SelectItem value="all">All Years</SelectItem>
                      {yearOptions.map((y) => (
                        <SelectItem key={y} value={y}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={monthFilter} onValueChange={setMonthFilter}>
                    <SelectTrigger className="h-10 w-full text-sm sm:w-44">
                      <SelectValue placeholder="Month" />
                    </SelectTrigger>
                    <SelectContent className="font-graphik">
                      <SelectItem value="all">All Months</SelectItem>
                      {monthOptions.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-10 w-full text-sm sm:w-44">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="font-graphik">
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="rejected">Rejected</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {filteredLeaves.length === 0 ? (
                  <FriendlyEmpty
                    tone="green"
                    icon={CalendarDays}
                    title="No leave records found"
                    description="Try another year, month or status — leave this employee takes will show up here."
                  />
                ) : (
                  <div className="overflow-hidden rounded-xl border border-lp-border">
                    {filteredLeaves.map((leave) => (
                      <div key={leave.id} className="group border-b border-lp-border bg-lp-surface px-4 py-2.5 transition-colors last:border-b-0 hover:bg-lp-canvas sm:px-4">
                        <div className="flex flex-col lg:flex-row justify-between gap-4">
                          <div className="flex min-w-0 items-center gap-4">
                            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${statusStyles[leave.status?.toLowerCase()] || statusStyles.other}`}>
                              {leave.leave_type?.leave_type?.[0] || "L"}
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-lp-ink">{leave.leave_type?.leave_type}</span>
                                <Badge className={`inline-flex h-6 items-center gap-1.5 rounded-full border-transparent px-2.5 text-xs font-semibold capitalize shadow-none ${statusStyles[leave.status?.toLowerCase()] || statusStyles.other}`}>
                                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                                  {leave.status}
                                </Badge>
                              </div>
                              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] tabular-nums text-lp-ink-muted">
                                <Calendar className="h-4 w-4 shrink-0 text-lp-ink-subtle" />
                                {dayjs(leave.start_date).format("D MMM YYYY")} - {dayjs(leave.end_date).format("D MMM YYYY")}
                                <span className="font-medium text-lp-ink">({leave.total_days} days)</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-start justify-center gap-1 border-t border-lp-border pt-3 text-left lg:items-end lg:border-t-0 lg:pt-0 lg:text-right">
                            <p className="text-xs text-lp-ink-subtle">Applied on {dayjs(leave.createdAt).format("D MMM YYYY")}</p>
                            {leave.reason && (
                              <div className="flex max-w-md items-start gap-2">
                                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-lp-ink-subtle" />
                                <p className="text-[13px] text-lp-ink-muted line-clamp-2">{leave.reason}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="proof_of_work" className="mt-0 space-y-4">
              <ProofOfWorkAdminTab employeeId={employeeId} />
            </TabsContent>
          </div>

          {/* Action Bar (Sticky at bottom if needed, but here simple) */}
          {activeTab !== "history" && activeTab !== "leave_balance" && activeTab !== "proof_of_work" && (
            <div className="flex flex-col gap-3 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-4">
              <Hint tone="violet" icon={Lightbulb} className="sm:max-w-md">
                Make your changes in any tab, then click Save changes.
              </Hint>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button type="button" variant="outline" onClick={() => setHit(Math.random())} disabled={saveLoading} className="h-10">Reset changes</Button>
              <Button onClick={handleSave} disabled={saveLoading} className="h-10 min-w-[140px]">
                {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save changes
              </Button>
              </div>
            </div>
          )}
        </Tabs>
      </Card>
      </div>
    </div>
  );
};

export default EmployeeHistory;
