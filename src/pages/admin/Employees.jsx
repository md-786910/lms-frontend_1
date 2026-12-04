import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Search,
  Plus,
  Edit3,
  Trash2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  IndianRupee,
  User,
  UserRoundX,
  Loader2,
  Pencil,
  Users,
  UserCheck,
  UserMinus,
  Briefcase,
  Building2,
  Clock,
  UserPlus,
  SlidersHorizontal,
  CircleCheck,
  Star,
  Info,
} from "lucide-react";
import AddEmployeeForm from "@/components/AddEmployeeForm";
import { employeeAPI } from "../../api/employeeApi";
import { useToast } from "@/hooks/use-toast";
import ConfirmationModal from "@/components/ui/ConfirmationModal";
import LoadingSpinner from "../../components/LoadingSpinner";
import NoDataFound from "../../common/NoDataFound";
import { Label } from "@/components/ui/label";
import { capitalizeFirstLetter, formatLeaveDays } from "../../utility/utility";
import { PageHero, StatTile, SectionHeader, IconTile, Hint, FriendlyEmpty } from "@/components/kit";
import axiosInstance from "../../api/axiosInstance";
const Employees = ({
  filterByStatus = [],
  showAddButton = true,
  readOnly = false,
  customTitle = "Employee management",
  customSubtitle = "Add new people, find anyone in seconds and keep every employee record up to date.",
}) => {
  const { toast } = useToast();
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState("all");
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [employeeToDelete, setEmployeeToDelete] = useState(null);
  const [showResendConfirm, setShowResendConfirm] = useState(false);
  const [resendTarget, setResendTarget] = useState(null);
  const [resendingInvite, setResendingInvite] = useState(false);
  const [employeeActiveStatus, setEmployeActiveStatus] = useState(false);
  const [avatarLoadingId, setAvatarLoadingId] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Sidebar "Add Employee" quick action opens the form
  useEffect(() => {
    if (location.state?.openAddEmployee) {
      setShowAddForm(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state]);

  const goToEmployeeHistory = (id) => {
    if (readOnly) return;
    navigate(`/admin/employees/${id}/history`);
  };
  const fetchEmployees = async () => {
    try {
      const params = {
        is_suspended: employeeActiveStatus,
      };
      const response = await employeeAPI.getAll(params);
      setEmployees(response.data);
    } catch (error) {
      console.error("Error fetching employees:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [employeeActiveStatus]);

  // Company contact shown in the page hero
  const [companyContact, setCompanyContact] = useState(null);
  const searchInputRef = useRef(null);
  useEffect(() => {
    axiosInstance
      .get("/company")
      .then((response) => {
        const user = response.data?.data?.user;
        setCompanyContact({ email: user?.email, phone: user?.phone_number });
      })
      .catch((error) => console.error("Error fetching company:", error));
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  const departments = [
    "all",
    ...new Set(employees.map((emp) => emp.department?.name).filter(Boolean)),
  ];

  const filteredEmployees = employees.filter((employee) => {
    const nameMatches =
      employee.name &&
      String(employee.name).toLowerCase().includes(searchTerm.toLowerCase());
    const emailMatches =
      employee.email &&
      String(employee.email).toLowerCase().includes(searchTerm.toLowerCase());
    const departmentMatches =
      employee.department?.name &&
      String(employee.department.name)
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesSearch = nameMatches || emailMatches || departmentMatches;
    const matchesDepartment =
      selectedDepartment === "all" ||
      employee.department?.name === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  // const getStatusColor = (status) => {
  //   switch (status) {
  //     case 'true':
  //       return 'bg-green-100 text-green-800';
  //     case 'On Leave':
  //       return 'bg-orange-100 text-orange-800';
  //     case 'false':
  //       return 'bg-red-100 text-red-800';
  //     default:
  //       return 'bg-gray-100 text-gray-800';
  //   }
  // };

  const handleEditEmployee = (employee) => {
    navigate(`/admin/employees/${employee.id}/history`);
  };

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((emp) => emp.is_active).length;
  const suspendedEmployees = employees.filter((emp) => !emp.is_active).length;
  const uniqueDepartments = new Set(
    employees.map((emp) => emp.department?.name).filter(Boolean)
  ).size;

  // Right-rail snapshot data (from the currently loaded list)
  const countBy = (getKey) => {
    const counts = {};
    employees.forEach((emp) => {
      const key = getKey(emp);
      if (key) counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([label, value]) => ({ label, value }));
  };
  const departmentMix = countBy((emp) => emp.department?.name);
  const roleCoverage = countBy((emp) => emp.designation?.title);
  const pendingInvites = employees.filter((emp) => !emp.is_password_created).length;
  const statusSnapshot = employeeActiveStatus
    ? [
        { label: "Suspended", value: totalEmployees },
        { label: "Departments", value: uniqueDepartments },
      ]
    : [
        { label: "Active", value: activeEmployees },
        { label: "Not active", value: suspendedEmployees },
        { label: "Pending invite", value: pendingInvites },
      ];

  const joinedWithin = (days) => {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
    return employees.filter((emp) => {
      const t = new Date(emp.date_of_joining).getTime();
      return Number.isFinite(t) && t >= cutoff && t <= Date.now();
    }).length;
  };
  const headlineStats = [
    {
      label: employeeActiveStatus ? "Suspended" : "Total headcount",
      value: totalEmployees,
      note: `+${joinedWithin(90)} this quarter`,
      icon: Users,
      tone: "violet",
    },
    {
      label: "Active",
      value: activeEmployees,
      note: totalEmployees
        ? `${((activeEmployees / totalEmployees) * 100).toFixed(1)}% of headcount`
        : "No employees yet",
      icon: CircleCheck,
      tone: "green",
    },
    {
      label: "New joiners",
      value: String(joinedWithin(30)).padStart(2, "0"),
      note: "Last 30 days",
      icon: Star,
      tone: "orange",
    },
    {
      label: "Pending invites",
      value: pendingInvites,
      note: "Account not set up yet",
      icon: Mail,
      tone: "blue",
    },
  ];

  const getLeaveSummary = (employee) => {
    const fallbackLeaveSummary = employee.employee_leaves?.reduce(
      (acc, leave) => {
        acc.total += (Number(leave.leave_count) || 0) / 2;
        acc.used += Number(leave.cycle_leave_used ?? leave.cycle_availed ?? 0) || 0;
        return acc;
      },
      { total: 0, used: 0, remaining: 0 }
    ) || { total: 0, used: 0, remaining: 0 };
    fallbackLeaveSummary.remaining = Math.max(
      0,
      Number(fallbackLeaveSummary.total || 0) - Number(fallbackLeaveSummary.used || 0)
    );
    const sourceLeaveSummary = employee.cycle_leave_summary || fallbackLeaveSummary;
    const calculatedRemaining =
      Number(sourceLeaveSummary.total || 0) -
      Number(sourceLeaveSummary.used ?? sourceLeaveSummary.availed ?? 0) -
      Number(sourceLeaveSummary.deduction || 0);
    const summaryRemaining = Number(sourceLeaveSummary.remaining);
    return {
      ...sourceLeaveSummary,
      used: sourceLeaveSummary.used ?? sourceLeaveSummary.availed ?? 0,
      remaining: Number.isFinite(summaryRemaining)
        ? summaryRemaining
        : Math.max(0, calculatedRemaining),
    };
  };

  const handleDeleteEmployee = async () => {
    try {
      await employeeAPI.delete(employeeToDelete.id);
      setEmployees((prevEmployees) =>
        prevEmployees.filter((emp) => emp.id !== employeeToDelete.id)
      );
      setShowConfirmDelete(false);
      setEmployeeToDelete(null);
      toast({
        title: "Employee Deleted Successfully!",
        description: `The employee has been removed from the system.`,
      });
    } catch (error) {
      toast({
        title: "Failed to Delete Employee",
        description:
          "There was an issue deleting the employee. Please try again.",
        variant: "destructive",
      });
      console.error("Error deleting employee:", error);
    }
  };

  const handleResendInvite = async () => {
    if (!resendTarget) return;
    try {
      setResendingInvite(true);
      const resp = await employeeAPI.resendInvite(resendTarget.id);
      if (resp?.status) {
        toast({
          title: "Success",
          description: resp?.data?.message,
          variant: "success",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description:
          error?.response?.data?.message || "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setResendingInvite(false);
      setShowResendConfirm(false);
      setResendTarget(null);
    }
  };
  const handleAddSuccess = () => {
    fetchEmployees();
    setShowAddForm(false);
  };

  const handleEditSuccess = () => {
    fetchEmployees();
    setShowEditForm(false);
  };

  const handleEditClose = () => {
    setShowEditForm(false);
  };

  const handleAvatarChange = async (event, employeeId) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("file", file);
      setAvatarLoadingId(employeeId);
      const uploaded = await employeeAPI.uploadFile(formData);
      if (uploaded?.fileIds[0]?.file_path) {
        const updatePayload = {
          profile: uploaded?.fileIds[0]?.file_path,
        };
        await employeeAPI.profilePic(employeeId, updatePayload);
      }

      fetchEmployees();
    } catch (error) {
      console.error("Error uploading avatar:", error);
      toast({
        title: "Upload Failed",
        description: "There was an issue uploading the avatar.",
        variant: "destructive",
      });
      setAvatarLoadingId(null);
    } finally {
      setAvatarLoadingId(null);
    }
  };

  const handleDeleteAvatar = async (employeeId) => {
    try {
      setAvatarLoadingId(employeeId);
      const updatePayload = {
        profile: null,
      };
      await employeeAPI.profilePic(employeeId, updatePayload);

      setEmployees((prevEmployees) =>
        prevEmployees.map((emp) =>
          emp.id === employeeId ? { ...emp, profile: null } : emp
        )
      );

      toast({
        title: "Avatar Removed",
        description: "Employee profile picture has been removed.",
      });
    } catch (error) {
      console.error("Error deleting avatar:", error);
      toast({
        title: "Delete Failed",
        description: "There was an issue removing the avatar.",
        variant: "destructive",
      });
    } finally {
      setAvatarLoadingId(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* <div className="relative overflow-hidden rounded-md border border-slate-200 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-white shadow-xl">
        <div className="absolute inset-0 opacity-40 bg-[radial-gradient(circle_at_15%_20%,rgba(94,234,212,0.18),transparent_25%),radial-gradient(circle_at_82%_0%,rgba(59,130,246,0.22),transparent_23%),radial-gradient(circle_at_58%_85%,rgba(99,102,241,0.16),transparent_22%)]" />
        <div className="relative p-4 md:p-4 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-3 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold capitalize tracking-[0.2em] text-slate-100 shadow-sm">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                People Operations
              </span>
              <div className="space-y-2">
                <h1 className="text-2xl md:text-2xl font-semibold leading-tight text-white">
                  {customTitle}
                </h1>
                <p className="text-sm md:text-[15px] text-slate-200 max-w-2xl">
                  {customSubtitle}
                </p>
              </div>
            </div>
            {showAddButton && (
              <Button
                onClick={() => setShowAddForm(true)}
                className="bg-white text-slate-900 hover:bg-slate-100 shadow-lg border border-white/60 rounded-xl px-4 py-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Employee
              </Button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Total employees",
                value: totalEmployees,
                tone: "primary",
              },
              { label: "Active", value: activeEmployees, tone: "emerald" },
              { label: "Suspended", value: suspendedEmployees, tone: "amber" },
              { label: "Departments", value: uniqueDepartments, tone: "indigo" },
            ].map((stat) => (
              <Card
                key={stat.label}
                className="border border-white/10 bg-white/10 text-white shadow-lg rounded-md backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl"
              >
                <CardContent className="p-4 space-y-2">
                  <p className="text-[11px] font-semibold capitalize tracking-[0.18em] text-slate-200">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-semibold leading-tight text-white">
                    {stat.value}
                  </p>
                  <div
                    className={`mt-3 h-1.5 w-16 rounded-full ${
                      stat.tone === "primary"
                        ? "bg-primary"
                        : stat.tone === "emerald"
                        ? "bg-emerald-400"
                        : stat.tone === "amber"
                        ? "bg-amber-400"
                        : "bg-indigo-400"
                    }`}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
      <Card className="border border-slate-200 shadow-sm rounded-md">
        <CardContent className="p-4 space-y-4">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-semibold text-slate-900">
                Find and filter employees
              </p>
              <p className="text-xs text-slate-500">
                Search by name, email, department or toggle suspended staff.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search employees by name, email, or department..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select
              value={selectedDepartment}
              onValueChange={setSelectedDepartment}
            >
              <SelectTrigger className="w-72">
                <SelectValue placeholder="Filter by Department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept === "all" ? "All Departments" : dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-3 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 w-96">
              <div className="flex-1">
                <span className="text-xs font-semibold text-slate-700">
                  {employeeActiveStatus ? "Suspended" : "Active"}
                </span>
                <span className="text-[11px] text-slate-500 pl-2">
                  Toggle to view suspended records
                </span>
              </div>
              <Switch
                className="relative top-0.5 w-12"
                title="suspended employees"
                defaultChecked={true}
                onCheckedChange={(val) => {
                  setEmployeActiveStatus(!val);
                }}
              />
            </div>
          </div>
        </CardContent>
      </Card> */}
      {/* Hero */}
      <PageHero
        tone="violet"
        icon={Users}
        title={customTitle}
        subtitle={customSubtitle}
        actions={
          <>
            {showAddButton && (
              <Button onClick={() => setShowAddForm(true)} className="h-10">
                <UserPlus className="h-4 w-4" />
                Add new employee
              </Button>
            )}
            <Button
              variant="outline"
              className="h-10 bg-lp-surface"
              onClick={() => {
                searchInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
                searchInputRef.current?.focus({ preventScroll: true });
              }}
            >
              <SlidersHorizontal className="h-4 w-4" />
              Manage filters
            </Button>
          </>
        }
      />

      {/* Headline stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {headlineStats.map((stat) => (
          <StatTile
            key={stat.label}
            tone={stat.tone}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            note={stat.note}
          />
        ))}
      </div>

      {/* Directory table + snapshot rail */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="min-w-0 overflow-hidden">
          {/* Header + filters */}
          <SectionHeader
            tone="violet"
            icon={Users}
            title="Team directory"
            subtitle="Everyone on your team, in one list."
            actions={
            <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-lp-ink-subtle" />
                <Input
                  ref={searchInputRef}
                  placeholder="Search name, email or department"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="h-9 pl-9 text-[13px]"
                />
              </div>
              <Select value={selectedDepartment} onValueChange={setSelectedDepartment}>
                <SelectTrigger className="h-9 w-[170px] text-[13px]">
                  <SelectValue placeholder="All Departments" />
                </SelectTrigger>
                <SelectContent className="font-graphik">
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept === "all" ? "All Departments" : dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={employeeActiveStatus ? "suspended" : "active"}
                onValueChange={(v) => setEmployeActiveStatus(v === "suspended")}
              >
                <SelectTrigger className="h-9 w-[130px] text-[13px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
            </div>
            }
          />
          {!readOnly && (
            <div className="px-4 pb-4">
              <Hint tone="violet" icon={Info}>
                Click any employee to open their full profile and leave history.
              </Hint>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto border-t border-lp-border">
            <table className="w-full min-w-[960px] border-collapse text-[13px]">
              <thead>
                <tr>
                  {["Employee", "Department", "Contact", ...(readOnly ? [] : ["Leave balance"]), "Status", "Joined on"].map((h) => (
                    <th
                      key={h}
                      className="lp-friendly-th first:pl-4"
                    >
                      {h}
                    </th>
                  ))}
                  {!readOnly && <th className="lp-friendly-th w-[1%] pr-4" aria-label="Actions" />}
                </tr>
              </thead>
              <tbody>
                {filteredEmployees.map((employee) => {
                  const leaveSummary = getLeaveSummary(employee);
                  const remainingBalance = leaveSummary.remaining ?? 0;
                  const city = employee.address?.city;
                  return (
                    <tr
                      key={employee.id}
                      onClick={() => goToEmployeeHistory(employee.id)}
                      role={readOnly ? undefined : "button"}
                      tabIndex={readOnly ? undefined : 0}
                      className={`border-b border-lp-border transition-colors last:border-0 hover:bg-lp-canvas ${readOnly ? "" : "cursor-pointer"}`}
                    >
                      {/* Employee */}
                      <td className="py-2.5 pl-4 pr-4 align-middle">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="lp-tone--violet relative group h-10 w-10 shrink-0 overflow-hidden rounded-full bg-[var(--t-soft)] ring-2 ring-[var(--t-border)]">
                            {employee.profile ? (
                              <img
                                src={employee.profile}
                                alt={`${employee.first_name} ${employee.last_name}`}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[13px] font-semibold uppercase text-[var(--t-ink)]">
                                {avatarLoadingId === employee.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <>
                                    {employee?.first_name?.charAt(0)}
                                    {employee?.last_name?.charAt(0)}
                                  </>
                                )}
                              </div>
                            )}
                            {!readOnly && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                                <label
                                  className="inline-flex cursor-pointer items-center justify-center rounded-xs p-0.5 text-white hover:bg-white/20"
                                  onClick={(event) => event.stopPropagation()}
                                  title="Change photo"
                                >
                                  <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => handleAvatarChange(e, employee.id)}
                                    className="hidden"
                                  />
                                  <Pencil className="h-3.5 w-3.5" />
                                </label>
                                {employee.profile && (
                                  <button
                                    className="inline-flex items-center justify-center rounded-xs p-0.5 text-white hover:bg-lp-danger"
                                    title="Remove photo"
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      handleDeleteAvatar(employee.id);
                                    }}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-lp-ink">
                              {employee.first_name} {employee.last_name}
                            </p>
                            <p className="truncate text-xs text-lp-ink-subtle">
                              {employee?.employee_no || employee.id} | {employee.designation?.title || "Role not set"}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="px-4 py-2.5 align-middle">
                        <p className="text-lp-ink">{employee.department?.name || "—"}</p>
                        {city && <p className="text-xs text-lp-ink-subtle">{city}</p>}
                      </td>

                      {/* Contact */}
                      <td className="px-4 py-2.5 align-middle">
                        <p className="max-w-[240px] truncate text-lp-ink">{employee.email}</p>
                        {employee.phone_number && (
                          <p className="text-xs tabular-nums text-lp-ink-subtle">{employee.phone_number}</p>
                        )}
                      </td>

                      {/* Leave balance */}
                      {!readOnly && (
                        <td className="px-4 py-2.5 align-middle">
                          <p className={`inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold tabular-nums ${remainingBalance < 0 ? "bg-lp-danger-soft text-lp-danger" : "bg-lp-success-soft text-lp-success"}`}>
                            {formatLeaveDays(remainingBalance)}
                            <span className="pl-1 font-normal text-lp-ink-muted"> / {formatLeaveDays(leaveSummary.total ?? 0)}</span>
                          </p>
                          <p className="mt-1 text-xs text-lp-ink-subtle">
                            {leaveSummary.cycle_name || "Current cycle"} · Used {formatLeaveDays(leaveSummary.used ?? 0)}
                          </p>
                        </td>
                      )}

                      {/* Status */}
                      <td className="px-4 py-2.5 align-middle">
                        {employeeActiveStatus ? (
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-lp-danger-soft px-2.5 text-xs font-semibold text-lp-danger">
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            Suspended
                          </span>
                        ) : employee.is_active === true ? (
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-lp-success-soft px-2.5 text-xs font-semibold text-lp-success">
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            Active
                          </span>
                        ) : (
                          <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-lp-sunken px-2.5 text-xs font-semibold text-lp-ink-muted">
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                            Not active
                          </span>
                        )}
                      </td>

                      {/* DOJ */}
                      <td className="whitespace-nowrap px-4 py-2.5 align-middle tabular-nums text-lp-ink">
                        {employee.date_of_joining
                          ? new Date(employee.date_of_joining).toLocaleDateString("en-GB", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      {/* Actions */}
                      {!readOnly && (
                        <td className="py-2.5 pl-4 pr-4 align-middle">
                          <div className="flex items-center justify-end gap-2">
                            {!employee?.is_password_created && !employeeActiveStatus && (
                              <Button
                                title="Resend invite"
                                variant="outline"
                                size="sm"
                                className="h-8 whitespace-nowrap px-3 text-xs"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setResendTarget(employee);
                                  setShowResendConfirm(true);
                                }}
                              >
                                Resend invite
                              </Button>
                            )}
                            {!employeeActiveStatus ? (
                              <Button
                                title="Suspend"
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-sm text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
                                onClick={(event) => {
                                  event.stopPropagation();
                                  setEmployeeToDelete(employee);
                                  setShowConfirmDelete(true);
                                }}
                              >
                                <UserRoundX className="h-4 w-4" />
                              </Button>
                            ) : (
                              <Button
                                title="Revoke suspend"
                                variant="outline"
                                size="sm"
                                className="h-8 whitespace-nowrap px-3 text-xs text-lp-danger hover:text-lp-danger"
                                onClick={async (event) => {
                                  event.stopPropagation();
                                  const resp = await employeeAPI.activateSuspendedEmployee(employee.id);
                                  if (resp?.status) {
                                    fetchEmployees();
                                  }
                                }}
                              >
                                Revoke suspend
                              </Button>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredEmployees.length === 0 && (
              <FriendlyEmpty
                tone="violet"
                icon={Users}
                title="No employees found"
                description="Try a different search or filter — or add a new employee to get started."
              />
            )}
          </div>
        </Card>

        {/* Snapshot rail */}
        <div className="flex min-w-0 flex-col gap-4">
          {[
            { title: "Department mix", icon: Building2, rows: departmentMix, unit: "employees", tone: "violet", subtitle: "Biggest teams by headcount" },
            { title: "Role coverage", icon: Briefcase, rows: roleCoverage, unit: "total", tone: "blue", subtitle: "Most common job titles" },
            { title: "Team status", icon: Clock, rows: statusSnapshot, unit: "", tone: "green", subtitle: "Quick team snapshot" },
          ].map((panel) => (
            <Card key={panel.title} className="min-w-0 overflow-hidden">
              <SectionHeader tone={panel.tone} icon={panel.icon} title={panel.title} subtitle={panel.subtitle} />
              <CardContent className="space-y-2 px-4 pb-3 pt-0">
                {panel.rows.length ? (
                  panel.rows.map((row) => (
                    <div
                      key={row.label}
                      className={`lp-tone--${panel.tone} flex items-center gap-3 rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] px-3 py-2.5`}
                    >
                      <IconTile tone={panel.tone} icon={panel.icon} size="sm" className="bg-lp-surface" />
                      <p className="min-w-0 flex-1 truncate text-[13px] font-medium text-lp-ink">
                        {row.label}
                      </p>
                      <p className="shrink-0 text-[15px] font-semibold tabular-nums text-[var(--t-ink)]">
                        {row.value}
                        <span className="text-xs font-medium text-lp-ink-subtle">{panel.unit ? ` ${panel.unit}` : ""}</span>
                      </p>
                    </div>
                  ))
                ) : (
                  <p className="rounded-xl bg-lp-canvas px-4 py-3 text-[13px] text-lp-ink-muted">Nothing to show yet — this fills in as you add employees.</p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Dialogs & Modals */}
      <Dialog open={showAddForm} onOpenChange={setShowAddForm}>
        <DialogContent className="w-[calc(100vw-32px)] max-w-[960px] flex max-h-[94vh] flex-col gap-0 overflow-hidden p-0">
          <div className="shrink-0 border-b border-lp-border bg-lp-surface px-5 py-4 pr-12">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3 text-[15px] font-semibold text-lp-ink">
                <span className="border-transparent bg-lp-primary-soft text-lp-primary-ink flex h-10 w-10 items-center justify-center rounded-full">
                  <User className="h-5 w-5" />
                </span>
                <span>Add New Employee</span>
              </DialogTitle>
            </DialogHeader>
          </div>
          <div className="flex min-h-0 flex-1 flex-col">
            <AddEmployeeForm onClose={() => setShowAddForm(false)} onSuccess={() => handleAddSuccess()} />
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmationModal open={showConfirmDelete} onClose={() => setShowConfirmDelete(false)} onConfirm={() => handleDeleteEmployee()} employee={employeeToDelete} />
      {showResendConfirm && resendTarget && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--lp-overlay)] p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-[400px] overflow-hidden rounded-3xl border border-lp-border bg-lp-surface shadow-lg">
            <div className="flex items-center gap-3 px-4 pt-4">
              <Mail className="h-5 w-5 shrink-0 text-lp-primary-ink" />
              <h3 className="text-[15px] font-semibold text-lp-ink">Resend Invite</h3>
            </div>
            <div className="space-y-4 px-4 pt-2 pb-4">
              <p className="text-sm text-lp-ink-muted">
                Send a new onboarding invitation to <span className="break-all font-medium text-lp-ink">{resendTarget.email}</span>?
              </p>
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button variant="outline" className="w-full sm:w-auto" onClick={() => { setShowResendConfirm(false); setResendTarget(null); }}>CANCEL</Button>
                <Button className="w-full sm:w-auto" onClick={handleResendInvite} disabled={resendingInvite}>
                  {resendingInvite ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                  CONFIRM SEND
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
