import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader, IconTile } from "@/components/kit";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
  Building2,
  DollarSign,
  Users,
  FileText,
  Calendar,
  Settings as SettingsIcon,
  Plus,
  Edit3,
  Trash2,
  Save,
  Mail,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import axiosInstance from "../../api/axiosInstance";
import Company from "../../components/settings/Company";
import Prefix from "../../components/settings/Prefix";
import Currency from "../../components/settings/Currency";
import Departments from "../../components/settings/Departments";
import Designations from "../../components/settings/Designations";
import Leave from "../../components/settings/Leave";

function Templates({ value }) {
  const { toast } = useToast();
  // Template state management
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [templates, setTemplates] = useState({
    payslip: {
      type: "pdf",
      content: `<div style="font-family: Graphik, Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px;">
  <div style="text-align: center; border-bottom: 2px solid #3B82F6; padding-bottom: 20px; margin-bottom: 30px;">
    <h1 style="color: #1E40AF; margin: 0;">{{company_name}}</h1>
    <h2 style="color: #64748B; margin: 10px 0;">Monthly Payslip</h2>
    <p style="margin: 0;">{{company_address}}</p>
  </div>
  
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
    <div>
      <h3 style="color: #1E40AF; border-bottom: 1px solid #E2E8F0; padding-bottom: 5px;">Employee Information</h3>
      <p><strong>Name:</strong> {{employee_name}}</p>
      <p><strong>Employee ID:</strong> {{employee_id}}</p>
      <p><strong>Department:</strong> {{department}}</p>
      <p><strong>Designation:</strong> {{designation}}</p>
      <p><strong>Date of Joining:</strong> {{joining_date}}</p>
    </div>
    <div>
      <h3 style="color: #1E40AF; border-bottom: 1px solid #E2E8F0; padding-bottom: 5px;">Pay Period</h3>
      <p><strong>Month/Year:</strong> {{month_year}}</p>
      <p><strong>Pay Date:</strong> {{pay_date}}</p>
      <p><strong>Working Days:</strong> {{working_days}}</p>
      <p><strong>Days Worked:</strong> {{days_worked}}</p>
    </div>
  </div>

  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-bottom: 30px;">
    <div style="background: #F8FAFC; padding: 20px; border-radius: 8px;">
      <h3 style="color: #059669; margin-top: 0;">Earnings</h3>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Basic Salary:</span><span>{{currency}} {{basic_salary}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>House Rent Allowance:</span><span>{{currency}} {{hra}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Transport Allowance:</span><span>{{currency}} {{transport_allowance}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Medical Allowance:</span><span>{{currency}} {{medical_allowance}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Other Allowances:</span><span>{{currency}} {{other_allowances}}</span>
      </div>
      <hr style="border: 1px solid #059669;">
      <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 16px;">
        <span>Gross Salary:</span><span>{{currency}} {{gross_salary}}</span>
      </div>
    </div>
    
    <div style="background: #FEF2F2; padding: 20px; border-radius: 8px;">
      <h3 style="color: #DC2626; margin-top: 0;">Deductions</h3>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Provident Fund (EPF):</span><span>{{currency}} {{epf}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Employee State Insurance:</span><span>{{currency}} {{esi}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Professional Tax:</span><span>{{currency}} {{professional_tax}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Income Tax (TDS):</span><span>{{currency}} {{income_tax}}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin: 10px 0;">
        <span>Other Deductions:</span><span>{{currency}} {{other_deductions}}</span>
      </div>
      <hr style="border: 1px solid #DC2626;">
      <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 16px;">
        <span>Total Deductions:</span><span>{{currency}} {{total_deductions}}</span>
      </div>
    </div>
  </div>

  <div style="background: #1E40AF; color: white; padding: 20px; border-radius: 8px; text-align: center;">
    <h2 style="margin: 0; font-size: 24px;">Net Salary: {{currency}} {{net_salary}}</h2>
    <p style="margin: 10px 0 0 0; opacity: 0.9;">Amount in words: {{net_salary_words}}</p>
  </div>

  <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #E2E8F0; text-align: center; color: #64748B;">
    <p>This is a computer-generated payslip and does not require a signature.</p>
    <p>For any queries, please contact HR Department at {{hr_email}}</p>
  </div>
</div>`,
    },

    leave: {
      type: "email",
      content: `<div style="font-family: Graphik, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #1E40AF; text-align: center;">Leave Application Approved</h2>
  <p>Dear {{employee_name}},</p>
  <p>We are pleased to inform you that your leave application has been <strong style="color: #059669;">approved</strong>.</p>
  
  <div style="background: #F8FAFC; padding: 15px; border-radius: 8px; margin: 20px 0;">
    <h3 style="color: #1E40AF; margin-top: 0;">Leave Details:</h3>
    <p><strong>Leave Type:</strong> {{leave_type}}</p>
    <p><strong>From Date:</strong> {{start_date}}</p>
    <p><strong>To Date:</strong> {{end_date}}</p>
    <p><strong>Total Days:</strong> {{total_days}}</p>
    <p><strong>Reason:</strong> {{reason}}</p>
  </div>

  <p>Please ensure all pending work is completed or properly handed over before your leave begins.</p>
  <p>We wish you a pleasant time off!</p>
  
  <p>Best regards,<br>
  HR Department<br>
  {{company_name}}</p>
</div>`,
    },

    employment: {
      type: "email",
      content: `<div style="font-family: Graphik, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
  <h2 style="color: #1E40AF; text-align: center;">Employment Verification</h2>
  <p>To Whom It May Concern,</p>
  
  <p>This letter serves to verify the employment of <strong>{{employee_name}}</strong> with {{company_name}}.</p>
  
  <div style="background: #F8FAFC; padding: 15px; border-radius: 8px; margin: 20px 0;">
    <h3 style="color: #1E40AF; margin-top: 0;">Employee Details:</h3>
    <p><strong>Full Name:</strong> {{employee_name}}</p>
    <p><strong>Employee ID:</strong> {{employee_id}}</p>
    <p><strong>Designation:</strong> {{designation}}</p>
    <p><strong>Department:</strong> {{department}}</p>
    <p><strong>Date of Joining:</strong> {{joining_date}}</p>
    <p><strong>Employment Status:</strong> {{employment_status}}</p>
    <p><strong>Current Salary:</strong> {{currency}} {{salary}}</p>
  </div>

  <p>This verification is provided based on our records as of {{current_date}}.</p>
  <p>Should you require any additional information, please feel free to contact our HR department.</p>
  
  <p>Sincerely,<br>
  HR Department<br>
  {{company_name}}<br>
  {{hr_email}}</p>
</div>`,
    },

    invitation: {
      type: "email",
      content: `<div style="font-family: Graphik, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; border-radius: 10px;">
  <div style="text-align: center; margin-bottom: 30px;">
    <h1 style="margin: 0; font-size: 28px;">Welcome to {{company_name}}!</h1>
    <p style="font-size: 18px; margin: 10px 0; opacity: 0.9;">We're excited to have you on board</p>
  </div>

  <div style="background: white; color: #334155; padding: 25px; border-radius: 8px;">
    <p>Dear {{employee_name}},</p>
    <p>Congratulations! We are delighted to welcome you to our team as a <strong>{{designation}}</strong> in the {{department}} department.</p>
    
    <div style="background: #F1F5F9; padding: 15px; border-radius: 6px; margin: 20px 0;">
      <h3 style="color: #1E40AF; margin-top: 0;">Your Details:</h3>
      <p><strong>Employee ID:</strong> {{employee_id}}</p>
      <p><strong>Start Date:</strong> {{start_date}}</p>
      <p><strong>Department:</strong> {{department}}</p>
      <p><strong>Reporting Manager:</strong> {{manager_name}}</p>
      <p><strong>Office Location:</strong> {{office_location}}</p>
    </div>

    <div style="text-align: center; margin: 30px 0;">
      <p style="margin-bottom: 15px;">To complete your onboarding, please set up your account:</p>
      <a href="{{setup_link}}" style="background: #3B82F6; color: white; padding: 12px 25px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">Set Up Your Account</a>
    </div>

    <p>Your first day orientation will begin at 9:00 AM. Please bring the required documents as mentioned in the attached checklist.</p>
    
    <p>We look forward to working with you and wish you great success in your new role!</p>
    
    <p>Best regards,<br>
    HR Team<br>
    {{company_name}}<br>
    {{hr_email}}</p>
  </div>
</div>`,
    },
  });

  const [currentTemplateContent, setCurrentTemplateContent] = useState("");

  const openTemplateEditor = (templateType) => {
    setSelectedTemplate(templateType);
    setCurrentTemplateContent(templates[templateType].content);
    setTemplateDialogOpen(true);
  };

  const saveTemplate = () => {
    if (selectedTemplate) {
      setTemplates({
        ...templates,
        [selectedTemplate]: {
          ...templates[selectedTemplate],
          content: currentTemplateContent,
        },
      });
      setTemplateDialogOpen(false);
      toast({
        title: "Template Updated",
        description: `${selectedTemplate} template has been saved successfully.`,
      });
    }
  };

  return (
    <>
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="teal"
          icon={FileText}
          title="Templates"
          subtitle="Ready-made payslips and emails your company sends out."
        />
        <CardContent className="p-0">
          {/* PDF Templates Section */}
          <div>
            <h3 className="flex items-center gap-2 border-b border-lp-border bg-lp-canvas px-4 py-2.5 text-xs font-semibold text-lp-ink-muted">
              <FileText className="h-3.5 w-3.5 text-lp-ink-subtle" />
              PDF templates
            </h3>
            <div className="grid grid-cols-1">
              <Card className="rounded-none border-0 border-b border-lp-border px-4 py-3 shadow-none">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h4 className="mb-2 flex items-center gap-3 text-sm font-semibold text-lp-ink">
                      <IconTile tone="red" icon={FileText} size="sm" />
                      Payslip Template
                    </h4>
                    <p className="mb-3 max-w-[640px] text-[13px] text-lp-ink-muted">
                      PDF template for employee payslips with automatic data
                      mapping (salary, EPF, ESI, tax calculations)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Badge variant="secondary" className="whitespace-nowrap">
                        Auto-calculate EPF
                      </Badge>
                      <Badge variant="secondary" className="whitespace-nowrap">
                        Tax deductions
                      </Badge>
                      <Badge variant="secondary" className="whitespace-nowrap">
                        Salary breakdown
                      </Badge>
                    </div>
                  </div>
                  <Button
                    onClick={() => openTemplateEditor("payslip")}
                    className="w-full shrink-0 sm:w-auto"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit PDF template
                  </Button>
                </div>
              </Card>
            </div>
          </div>

          {/* Email Templates Section */}
          <div>
            <h3 className="flex items-center gap-2 border-b border-lp-border bg-lp-canvas px-4 py-2.5 text-xs font-semibold text-lp-ink-muted">
              <Mail className="h-3.5 w-3.5 text-lp-ink-subtle" />
              Email templates
            </h3>
            <div className="grid grid-cols-1 divide-y divide-lp-border">
              <Card className="grid grid-cols-1 items-center gap-x-4 gap-y-3 rounded-none border-0 px-4 py-4 shadow-none sm:grid-cols-[minmax(0,1fr)_auto]">
                <h4 className="flex items-center gap-3 text-sm font-semibold text-lp-ink sm:col-start-1">
                  <IconTile tone="green" icon={Calendar} size="sm" />
                  Leave Approval
                </h4>
                <p className="-mt-2 pl-11 text-[13px] text-lp-ink-muted sm:col-start-1">
                  Email template for leave approvals and notifications
                </p>
                <Button
                  variant="outline"
                  className="w-full sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-auto"
                  onClick={() => openTemplateEditor("leave")}
                >
                  <Edit3 className="h-4 w-4" />
                  Edit template
                </Button>
              </Card>

              <Card className="grid grid-cols-1 items-center gap-x-4 gap-y-3 rounded-none border-0 px-4 py-4 shadow-none sm:grid-cols-[minmax(0,1fr)_auto]">
                <h4 className="flex items-center gap-3 text-sm font-semibold text-lp-ink sm:col-start-1">
                  <IconTile tone="blue" icon={Building2} size="sm" />
                  Employment Letter
                </h4>
                <p className="-mt-2 pl-11 text-[13px] text-lp-ink-muted sm:col-start-1">
                  Email template for employment verification letters
                </p>
                <Button
                  variant="outline"
                  className="w-full sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-auto"
                  onClick={() => openTemplateEditor("employment")}
                >
                  <Edit3 className="h-4 w-4" />
                  Edit template
                </Button>
              </Card>

              <Card className="grid grid-cols-1 items-center gap-x-4 gap-y-3 rounded-none border-0 px-4 py-4 shadow-none sm:grid-cols-[minmax(0,1fr)_auto]">
                <h4 className="flex items-center gap-3 text-sm font-semibold text-lp-ink sm:col-start-1">
                  <IconTile tone="violet" icon={Users} size="sm" />
                  Welcome Email
                </h4>
                <p className="-mt-2 pl-11 text-[13px] text-lp-ink-muted sm:col-start-1">
                  Email template for new employee welcome and invitations
                </p>
                <Button
                  variant="outline"
                  className="w-full sm:col-start-2 sm:row-span-2 sm:row-start-1 sm:w-auto"
                  onClick={() => openTemplateEditor("invitation")}
                >
                  <Edit3 className="h-4 w-4" />
                  Edit template
                </Button>
              </Card>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
        <DialogContent className="max-h-[85vh] w-[calc(100vw-2rem)] max-w-5xl gap-0 overflow-y-auto rounded-xl p-0">
          <DialogHeader className="border-b border-lp-border px-4 pt-4 pb-4">
            <DialogTitle className="flex items-center gap-2 text-[15px] font-semibold text-lp-ink">
              {templates[selectedTemplate]?.type === "pdf" ? (
                <FileText className="h-[18px] w-[18px] text-lp-danger" />
              ) : (
                <Mail className="h-[18px] w-[18px] text-lp-primary-ink" />
              )}
              <span>
                Edit{" "}
                {selectedTemplate.charAt(0).toUpperCase() +
                  selectedTemplate.slice(1)}
                {templates[selectedTemplate]?.type === "pdf"
                  ? " PDF"
                  : " Email"}{" "}
                Template
              </span>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 px-4 pt-4">
            <div className="flex flex-col gap-1.5">
              <Label className="text-[13px] font-medium text-lp-ink">Template Content</Label>
              <div className="overflow-hidden rounded-md border border-lp-border-strong">
                <ReactQuill
                  theme="snow"
                  value={currentTemplateContent}
                  onChange={setCurrentTemplateContent}
                  modules={{
                    toolbar: [
                      [{ header: [1, 2, 3, false] }],
                      ["bold", "italic", "underline", "strike"],
                      [{ list: "ordered" }, { list: "bullet" }],
                      [{ align: [] }],
                      ["link", "image"],
                      [{ color: [] }, { background: [] }],
                      [{ font: [] }, { size: [] }],
                      ["clean"],
                    ],
                  }}
                  style={{ height: "400px" }}
                />
              </div>
            </div>

            <div className="mt-16 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-lp-border bg-lp-canvas p-4">
                <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-lp-ink">
                  <Users className="h-4 w-4" />
                  Employee Variables
                </h4>
                <div className="grid grid-cols-1 gap-1 break-all font-mono text-xs text-lp-primary-ink">
                  <code>{"{{employee_name}}"}</code>
                  <code>{"{{employee_id}}"}</code>
                  <code>{"{{department}}"}</code>
                  <code>{"{{designation}}"}</code>
                  <code>{"{{joining_date}}"}</code>
                  <code>{"{{manager_name}}"}</code>
                </div>
              </div>

              {selectedTemplate === "payslip" && (
                <div className="rounded-lg border border-lp-border bg-lp-canvas p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-lp-ink">
                    <DollarSign className="h-4 w-4" />
                    Salary & Deduction Variables
                  </h4>
                  <div className="grid grid-cols-1 gap-1 break-all font-mono text-xs text-lp-success">
                    <code>{"{{basic_salary}}"}</code>
                    <code>{"{{hra}}"}</code>
                    <code>{"{{epf}}"}</code>
                    <code>{"{{esi}}"}</code>
                    <code>{"{{professional_tax}}"}</code>
                    <code>{"{{income_tax}}"}</code>
                    <code>{"{{gross_salary}}"}</code>
                    <code>{"{{net_salary}}"}</code>
                  </div>
                </div>
              )}

              {selectedTemplate !== "payslip" && (
                <div className="rounded-lg border border-lp-border bg-lp-canvas p-4">
                  <h4 className="mb-3 flex items-center gap-2 text-sm font-semibold text-lp-ink">
                    <Building2 className="h-4 w-4" />
                    Company & Date Variables
                  </h4>
                  <div className="grid grid-cols-1 gap-1 break-all font-mono text-xs text-lp-info">
                    <code>{"{{company_name}}"}</code>
                    <code>{"{{company_address}}"}</code>
                    <code>{"{{hr_email}}"}</code>
                    <code>{"{{current_date}}"}</code>
                    <code>{"{{setup_link}}"}</code>
                    <code>{"{{leave_type}}"}</code>
                  </div>
                </div>
              )}
            </div>

            <div className="-mx-4 flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={() => setTemplateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={saveTemplate}
              >
                <Save className="h-4 w-4" />
                Save template
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default Templates;
