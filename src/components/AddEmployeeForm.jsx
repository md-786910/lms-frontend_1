import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { useFormValidation } from "@/hooks/useFormValidation";
import { employeeAPI } from "../api/employeeApi";
import { generalAPI } from "../api/generalApi";
import { User, Mail, CalendarIcon, Phone, HeartHandshake, Briefcase, Info } from "lucide-react";
import { IconTile, Hint } from "@/components/kit";
import { employeePayload } from "../utility/employeePayload";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
const validationSchema = {
  firstName: [{ type: "required", message: "First name is required" }],
  lastName: [{ type: "optional", message: "Last name is required" }],
  email: [
    { type: "required", message: "Email is required" },
    { type: "email", message: "Invalid email format" },
  ],
  phone: [{ type: "phone", message: "Invalid phone number" }],
  gender: [{ type: "required", message: "Gender is required" }],
  maritalStatus: [{ type: "required", message: "Marital status is required" }],
  department: [{ type: "required", message: "Department is required" }],
  designation: [{ type: "required", message: "Designation is required" }],
  dateOfJoining: [{ type: "required", message: "Date of joining is required" }],
  dateOfBirth: [{ type: "required", message: "Date of birth is required" }],
};

const AddEmployeeForm = ({ onClose, onSuccess }) => {
  const { toast } = useToast();
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const [deptData, desigData] = await Promise.all([
          generalAPI.getDepartments(),
          generalAPI.getDesignations(),
        ]);

        setDepartments(deptData.data || []);
        setDesignations(desigData.data || []);
      } catch (err) {
        console.error("Dropdown data fetch failed:", err);
      }
    };

    fetchDropdownData();
  }, []);

  const initialValues = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    gender: "",
    maritalStatus: "",
    department: "",
    designation: "",
    dateOfJoining: "",
    dateOfBirth: "",
    employeeId: "",
  };

  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    handleSubmit,
    setFieldValue,
  } = useFormValidation(initialValues, validationSchema);

  const [dateOfBirthOpen, setDateOfBirthOpen] = useState(false);
  const [dateOfJoiningOpen, setDateOfJoiningOpen] = useState(false);

  const onSubmit = async (formData) => {
    const empId =
      formData.employeeId || `EMP${Date.now().toString().slice(-3)}`;
    try {
      const payload = employeePayload(formData);
      const result = await employeeAPI.create(payload);
      if (result.status == 201) {
        // toast({
        //   title: "Employee Added Successfully!",
        //   description: `Invitation email sent to ${
        //     result.email || formData.email
        //   }. Employee ID: ${result.employeeId || empId}`,
        // });

        onSuccess?.();
        onClose?.();
      }
    } catch (error) {
      toast({
        title: "Failed to Add Employee",
        description:
          error?.response?.data?.message ||
          "Something went wrong. Please try again.",
        variant: "destructive",
      });
    }
  };

  const renderError = (field) =>
    touched[field] && errors[field] ? (
      <p className="text-xs leading-[18px] text-lp-danger">{errors[field]}</p>
    ) : null;
  return (
    <Card className="mx-auto flex min-h-0 flex-1 w-full flex-col rounded-none border-0 bg-transparent shadow-none">
      <CardContent className="min-h-0 flex-1 overflow-y-auto px-5 pt-4 pb-0">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Hint tone="violet" icon={Info}>
            Fill in the basics below — we'll email the new employee an invitation to set up their account.
          </Hint>
          <div className="grid grid-cols-1 gap-x-4 gap-y-3 md:grid-cols-2">
          <section className="min-w-0 space-y-2">
          {/* Basic Info */}
          <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
            <IconTile tone="violet" icon={User} size="sm" />
            Basic info
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3 sm:grid-cols-2 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1.5 [&_label]:text-[13px] [&_label]:font-medium [&_label]:text-lp-ink">
            <div>
              <Label htmlFor="firstName">First name <span className="text-lp-danger">*</span></Label>
              <Input
                id="firstName"
                name="firstName"
                value={values.firstName}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {renderError("firstName")}
            </div>
            <div>
              <Label htmlFor="lastName">Last name </Label>
              <Input
                id="lastName"
                name="lastName"
                value={values.lastName}
                onChange={handleChange}
                // onBlur={handleBlur}
              />
              {/* {renderError("lastName")} */}
            </div>
          </div>
          </section>

          <section className="min-w-0 space-y-2">
          {/* Contact Info */}
          <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
            <IconTile tone="sky" icon={Phone} size="sm" />
            Contact details
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3 sm:grid-cols-2 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1.5 [&_label]:text-[13px] [&_label]:font-medium [&_label]:text-lp-ink">
            <div>
              <Label htmlFor="email">Email address <span className="text-lp-danger">*</span></Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={values.email}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {renderError("email")}
            </div>
            <div>
              <Label htmlFor="phone">Phone number <span className="text-lp-danger">*</span></Label>
              <Input
                id="phone"
                name="phone"
                value={values.phone}
                onChange={handleChange}
                onBlur={handleBlur}
              />
              {renderError("phone")}
            </div>
          </div>
          </section>

          <section className="min-w-0 space-y-2">
          {/* Personal Info */}
          <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
            <IconTile tone="pink" icon={HeartHandshake} size="sm" />
            Personal details
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3 sm:grid-cols-2 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1.5 [&_label]:text-[13px] [&_label]:font-medium [&_label]:text-lp-ink">
            <div>
              <Label htmlFor="gender">Gender <span className="text-lp-danger">*</span></Label>
              <Select
                value={values.gender}
                onValueChange={(val) =>
                  handleChange({ target: { name: "gender", value: val } })
                }
                onBlur={() => handleBlur({ target: { name: "gender" } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say">
                    Prefer not to say
                  </SelectItem>
                </SelectContent>
              </Select>
              {renderError("gender")}
            </div>
            <div>
              <Label htmlFor="maritalStatus">Marital status <span className="text-lp-danger">*</span></Label>
              <Select
                value={values.maritalStatus}
                onValueChange={(val) =>
                  handleChange({
                    target: { name: "maritalStatus", value: val },
                  })
                }
                onBlur={() => handleBlur({ target: { name: "maritalStatus" } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">Single</SelectItem>
                  <SelectItem value="married">Married</SelectItem>
                  <SelectItem value="divorced">Divorced</SelectItem>
                  <SelectItem value="widowed">Widowed</SelectItem>
                </SelectContent>
              </Select>
              {renderError("maritalStatus")}
            </div>
          </div>
          </section>

          <section className="min-w-0 space-y-2">
          {/* Work Info */}
          <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
            <IconTile tone="blue" icon={Briefcase} size="sm" />
            Role & team
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3 sm:grid-cols-2 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1.5 [&_label]:text-[13px] [&_label]:font-medium [&_label]:text-lp-ink">
            <div>
              <Label htmlFor="department">Department <span className="text-lp-danger">*</span></Label>
              <Select
                value={values.department}
                onValueChange={(val) =>
                  handleChange({ target: { name: "department", value: val } })
                }
                onBlur={() => handleBlur({ target: { name: "department" } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept, index) => (
                    <SelectItem
                      key={`${dept.id}-${index}`}
                      value={String(dept.id)}
                    >
                      {dept.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {renderError("department")}
            </div>
            <div>
              <Label htmlFor="designation">Designation <span className="text-lp-danger">*</span></Label>
              <Select
                value={values.designation}
                onValueChange={(val) =>
                  handleChange({ target: { name: "designation", value: val } })
                }
                onBlur={() => handleBlur({ target: { name: "designation" } })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select designation" />
                </SelectTrigger>
                <SelectContent>
                  {designations
                    ?.filter((a) => a?.department_id == values?.department)
                    ?.map((designation, index) => (
                      <SelectItem
                        key={`${designation.id}-${index}`}
                        value={String(designation.id)}
                      >
                        {designation.title}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
              {renderError("designation")}
            </div>
          </div>
          </section>

          <section className="min-w-0 space-y-2">
          {/* Dates + Optional ID */}
          <div className="flex items-center gap-2 text-[13px] font-semibold text-lp-ink">
            <IconTile tone="green" icon={CalendarIcon} size="sm" />
            Important dates
          </div>
          <div className="grid grid-cols-1 gap-x-3 gap-y-3 rounded-xl border border-lp-border bg-lp-canvas p-3 sm:grid-cols-2 [&>div]:flex [&>div]:min-w-0 [&>div]:flex-col [&>div]:gap-1.5 [&_label]:text-[13px] [&_label]:font-medium [&_label]:text-lp-ink">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dateOfBirth">Date of birth <span className="text-lp-danger">*</span></Label>
              <Popover open={dateOfBirthOpen} onOpenChange={setDateOfBirthOpen}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-10 w-full justify-start border-lp-border-strong text-left font-normal",
                      !values.dateOfBirth && "text-lp-ink-subtle"
                    )}
                  >
                    <CalendarIcon className="h-4 w-4 text-lp-ink-subtle" />
                    {values.dateOfBirth ? (
                      format(new Date(values.dateOfBirth), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto rounded-lg border-lp-border p-0 shadow-md" align="start">
                  <Calendar
                    mode="single"
                    selected={
                      values.dateOfBirth ? new Date(values.dateOfBirth) : null
                    }
                    onSelect={(date) => {
                      setFieldValue(
                        "dateOfBirth",
                        date ? format(date, "yyyy-MM-dd") : ""
                      );
                      setDateOfBirthOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {renderError("dateOfBirth")}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="dateOfJoining">Date of joining <span className="text-lp-danger">*</span></Label>
              <Popover
                open={dateOfJoiningOpen}
                onOpenChange={setDateOfJoiningOpen}
              >
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "h-10 w-full justify-start border-lp-border-strong text-left font-normal",
                      !values.dateOfJoining && "text-lp-ink-subtle"
                    )}
                  >
                    <CalendarIcon className="h-4 w-4 text-lp-ink-subtle" />
                    {values.dateOfJoining ? (
                      format(new Date(values.dateOfJoining), "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto rounded-lg border-lp-border p-0 shadow-md" align="start">
                  <Calendar
                    mode="single"
                    selected={
                      values.dateOfJoining
                        ? new Date(values.dateOfJoining)
                        : null
                    }
                    onSelect={(date) => {
                      setFieldValue(
                        "dateOfJoining",
                        date ? format(date, "yyyy-MM-dd") : ""
                      );
                      setDateOfJoiningOpen(false);
                    }}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
              {renderError("dateOfJoining")}
            </div>
          </div>
          </section>
          </div>

          {/* Buttons */}
          <div className="sticky bottom-0 z-10 -mx-5 mt-2 flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-surface px-5 py-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose} className="h-10 bg-lp-surface">
              Cancel
            </Button>
            <Button
              type="submit"
              className="h-10 shrink-0 px-4 font-semibold"
            >
              <Mail className="h-4 w-4" />
              Create & send invitation
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddEmployeeForm;
