import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { isLightAdmin, LIGHT_ADMIN_HIDDEN_EMPLOYEE_TABS } from "../../utility/lightAdmin";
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
import NoDataFound from "../../common/NoDataFound";
import { employeeAPI } from "../../api/employeeApi";
import { leaveApi as leaveHistoryApi } from "../../api/leave/leave";
import { leaveApi as employeeLeaveApi } from "../../api/employeeLeave/employeeLeave";
import { formatLeaveDays } from "../../utility/utility";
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
  approved: "bg-emerald-50 text-emerald-700 border border-emerald-100",
  pending: "bg-amber-50 text-amber-700 border border-amber-100",
  rejected: "bg-rose-50 text-rose-700 border border-rose-100",
  other: "bg-slate-50 text-slate-700 border border-slate-100",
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
      acc.used += availed;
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

  const { user } = useAuth();
  // light admins don't see salary: fall back to basic info for hidden tabs
  const visibleTab = (tab) =>
    isLightAdmin(user) && LIGHT_ADMIN_HIDDEN_EMPLOYEE_TABS.includes(tab) ? "basic" : tab;
  const [activeTab, setActiveTab] = useState(
    visibleTab(searchParams.get("tab") || "basic")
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
      setActiveTab(visibleTab(tabParam));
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
          (d) => d && dayjs(d).isValid() && dayjs(d).format("YYYY") === "2026"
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
      const status = (leave?.status || "").toLowerCase();
      const leaveDays = Number(leave?.total_days || 0);
      if (days.hasOwnProperty(status)) days[status] += leaveDays;
      totalDays += leaveDays;
    });
    return { days, totalDays };
  }, [historyLeaveRecords]);

  if (loading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const employeeName = employee ? `${employee.first_name || ""} ${employee.last_name || ""}`.trim() : "Employee";

  return (
    <div className="space-y-6 pb-10">
      {/* Header Card */}
      <Card className="border border-slate-200 shadow-lg rounded-md bg-slate-900 text-white">
        <CardContent className="p-5 md:p-7">
          <div className="grid grid-cols-12 items-center gap-4">
            <div className="col-span-12 md:col-span-8 space-y-2">
              <div className="flex items-center gap-3">
                <h1 className="text-3xl font-bold font-graphik text-[#FFFFFF]">{employeeName}</h1>
                <Badge className={employee?.is_active ? "bg-emerald-100 font-graphik text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"}>
                  {employee?.is_active ? "Active" : "Inactive"}
                </Badge>
              </div>
              <p className="text-[#FFFFFF] font-medium text-xl font-graphik">
                {employee?.designation?.title || "No Designation"} • {employee?.department?.name || "No Department"}
              </p>
              <p className="text-md text-[#FFFFFF] font-graphik tracking-wider">{employee?.employee_no}</p>
            </div>
            <div className="col-span-12 md:col-span-4 flex md:justify-end pb-2">
              <div onClick={() => navigate("/admin/employees")} className="rounded-xl shadow-sm border-slate-200 flex items-center border p-2 text-sm font-graphik font-medium text-slate-900 bg-[#FFFFFF] hover:bg-[#F0F0F0] cursor-pointer transition ease-in-out duration-300">
                <ArrowLeft className="h-4 w-4 mr-2" />
                <span>Back to Employees</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Card className="border border-slate-200 shadow-sm rounded-2xl overflow-hidden bg-white min-h-[600px]">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/50 pb-7">
            <TabsList className="flex flex-wrap gap-3 bg-transparent p-0">
              {[
                { id: "basic", label: "Basic Info", icon: User },
                { id: "address", label: "Address", icon: MapPin },
                { id: "documents", label: "Documents", icon: FileText },
                { id: "personal", label: "Personal", icon: Heart },
                { id: "salary", label: "Salary", icon: IndianRupee },
                { id: "leave_balance", label: "Leave Balance", icon: Calendar },
                { id: "history", label: "Leave History", icon: History },
                { id: "proof_of_work", label: "Proof of Work", icon: ClipboardCheck },
              ]
                .filter(
                  (tab) =>
                    !isLightAdmin(user) || !LIGHT_ADMIN_HIDDEN_EMPLOYEE_TABS.includes(tab.id)
                )
                .map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="group inline-flex items-center gap-2 rounded-full border border-[#e2e8f0] bg-white px-4 py-2 text-base font-medium text-slate-700 shadow-sm transition hover:border-emerald-100 hover:bg-slate-50 font-graphik data-[state=active]:border-slate-900 data-[state=active]:bg-slate-900 data-[state=active]:text-white data-[state=active]:shadow-lg"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#e2e8f0] bg-[#e2e8f0] text-[#047857] group-data-[state=active]:border-transparent group-data-[state=active]:bg-[#e2e8f0] group-data-[state=active]:text-[#047857]">
                    <tab.icon className="h-4 w-4" />
                  </span>
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="p-4">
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
            <TabsContent value="leave_balance" className="mt-0 space-y-6">
              <div className="p-6 border border-gray-100 rounded-xl shadow-sm bg-white font-graphik">
                <div className="mb-6 grid grid-cols-1 gap-4 xl:grid-cols-2">
                  {[firstCycleLeaveSummary, secondCycleLeaveSummary].map((summary) => (
                    <div
                      key={summary.cycle}
                      className="rounded-md border border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-5">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                            {summary.cycle_name}
                          </p>
                          <h3 className="text-lg font-bold text-slate-900">
                            {summary.cycle_label}-2026
                          </h3>
                        </div>
                        <div className="rounded-md border border-slate-100 bg-slate-50 p-3">
                          <p className="text-xs font-semibold text-slate-500">
                            Cycle Entitlement
                          </p>
                          <p className="text-2xl font-bold text-slate-900">
                            {formatLeaveDays(summary.total)}
                          </p>
                        </div>
                        <div className="rounded-md border border-amber-100 bg-amber-50 p-3">
                          <p className="text-xs font-semibold text-amber-700">
                            Leave In Cycle
                          </p>
                          <p className="text-2xl font-bold text-amber-700">
                            {formatLeaveDays(summary.availed ?? summary.used)}
                          </p>
                        </div>
                        <div className="rounded-md border border-rose-100 bg-rose-50 p-3">
                          <p className="text-xs font-semibold text-rose-700">
                            Deduction
                          </p>
                          <p className="text-2xl font-bold text-rose-700">
                            {formatLeaveDays(summary.deduction ?? 0)}
                          </p>
                        </div>
                        <div className="rounded-md border border-emerald-100 bg-emerald-50 p-3">
                          <p className="text-xs font-semibold text-emerald-700">
                            Remaining
                          </p>
                          <p className="text-2xl font-bold text-emerald-700">
                            {formatLeaveDays(summary.remaining)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <LeaveInfoForm ref={leaveRef} leaveInfo={leaveInfo} setLeaveInfo={setLeaveInfo} />
              </div>
            </TabsContent>

            <TabsContent value="history" className="mt-0 space-y-6">
              {/* Leave History Content */}
              <div className="p-6 border border-gray-100 rounded-xl shadow-sm bg-white font-graphik">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                  {[
                    { label: "Total Leaves", value: historySummary.totalDays, color: "bg-slate-50 text-slate-700 border-slate-100" },
                    { label: "Total Leaves Approved", value: historySummary.days.approved, color: "bg-emerald-50 text-emerald-700 border-emerald-100" },
                    { label: "Total Leaves Pending", value: historySummary.days.pending, color: "bg-amber-50 text-amber-700 border-amber-100" },
                    { label: "Total Leaves Rejected", value: historySummary.days.rejected, color: "bg-rose-50 text-rose-700 border-rose-100" },
                  ].map((stat) => (
                    <div key={stat.label} className={`p-5 rounded-xl border ${stat.color} transition-all duration-200 hover:shadow-md`}>
                      <p className="text-xs font-bold uppercase tracking-wider opacity-80 mb-1">{stat.label}</p>
                      <p className="text-3xl font-extrabold">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col md:flex-row gap-4 mb-8">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Search leaves..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 h-12 border-slate-200 focus:border-slate-900 transition-all font-graphik"
                    />
                  </div>
                  <Select value={yearFilter} onValueChange={setYearFilter}>
                    <SelectTrigger className="w-full md:w-32 h-12 border-slate-200 focus:border-slate-900 transition-all font-graphik">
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
                    <SelectTrigger className="w-full md:w-48 h-12 border-slate-200 focus:border-slate-900 transition-all font-graphik">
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
                    <SelectTrigger className="w-full md:w-48 h-12 border-slate-200 focus:border-slate-900 transition-all font-graphik">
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
                  <NoDataFound title="No leave records found" />
                ) : (
                  <div className="space-y-4">
                    {filteredLeaves.map((leave) => (
                      <div key={leave.id} className="p-6 rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all duration-200 group">
                        <div className="flex flex-col lg:flex-row justify-between gap-4">
                          <div className="flex items-center gap-5">
                            <div className={`h-14 w-14 rounded-xl flex items-center justify-center text-xl font-bold shadow-inner ${statusStyles[leave.status?.toLowerCase()] || statusStyles.other}`}>
                              {leave.leave_type?.leave_type?.[0] || "L"}
                            </div>
                            <div className="space-y-1">
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-lg text-slate-900 group-hover:text-black transition-colors">{leave.leave_type?.leave_type}</span>
                                <Badge className={`font-semibold px-2 py-0.5 rounded-md ${statusStyles[leave.status?.toLowerCase()] || statusStyles.other}`}>
                                  {leave.status}
                                </Badge>
                              </div>
                              <p className="text-sm font-medium text-slate-500 flex items-center gap-2">
                                <Calendar className="h-4 w-4" />
                                {dayjs(leave.start_date).format("D MMM YYYY")} - {dayjs(leave.end_date).format("D MMM YYYY")}
                                <span className="text-slate-900 font-bold ml-1">({leave.total_days} days)</span>
                              </p>
                            </div>
                          </div>
                          <div className="flex flex-col items-start lg:items-end justify-center text-left lg:text-right border-t lg:border-t-0 pt-4 lg:pt-0">
                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-1">Applied on {dayjs(leave.createdAt).format("D MMM YYYY")}</p>
                            {leave.reason && (
                              <div className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg max-w-md">
                                <FileText className="h-4 w-4 text-slate-400 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-slate-600 line-clamp-2 italic">{leave.reason}</p>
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

            <TabsContent value="proof_of_work" className="mt-0 space-y-6">
              <ProofOfWorkAdminTab employeeId={employeeId} />
            </TabsContent>
          </div>

          {/* Action Bar (Sticky at bottom if needed, but here simple) */}
          {activeTab !== "history" && activeTab !== "leave_balance" && activeTab !== "proof_of_work" && (
            <div className="p-6 border-t border-slate-100 bg-slate-50/30 flex justify-end gap-3 font-graphik">
              <Button onClick={() => setHit(Math.random())} disabled={saveLoading} className="rounded-xl shadow-sm border-slate-200 border text-sm font-graphik font-medium text-slate-900 bg-[#FFFFFF] hover:bg-[#F0F0F0] cursor-pointer transition ease-in-out duration-300">Reset Changes</Button>
              <Button onClick={handleSave} disabled={saveLoading} className="min-w-[120px] border-slate-900 bg-slate-800 hover:bg-slate-900 text-white shadow-xl shadow-slate-900/20 font-graphik">
                {saveLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          )}
        </Tabs>
      </Card>
    </div>
  );
};

export default EmployeeHistory;
