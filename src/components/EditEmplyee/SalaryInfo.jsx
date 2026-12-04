import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { forwardRef, useImperativeHandle, useEffect } from "react";
import { useFormValidation } from "@/hooks/useFormValidation";
import { numberToWords } from "../../config/appConfig";
import { Wallet, TrendingUp, TrendingDown, CreditCard, IndianRupee } from "lucide-react";
import { SectionHeader, StatTile } from "@/components/kit";

const validationSchema = {
  base_salary: [
    { type: "required", message: "Base salary is required" },
    { type: "number", message: "Base salary must be a valid number" },
  ],
  bonus: [{ type: "number", message: "Bonus must be a valid number" }],
  cca: [{ type: "number", message: "CCA must be a valid number" }],
  hra: [{ type: "number", message: "HRA must be a valid number" }],
  is_epf_applicable: [
    { type: "boolean", message: "EPF applicability must be true or false" },
  ],
  epf: [
    { type: "string", message: "EPF must be a valid string" },
    { type: "optional", message: "EPF is optional" },
  ],
  epf_pension: [
    { type: "number", message: "EPF Pension must be a valid number" },
    { type: "optional", message: "EPF Pension is optional" },
  ],
  epf_admin: [
    { type: "number", message: "EPF Admin must be a valid number" },
    { type: "optional", message: "EPF Admin is optional" },
  ],
  total_allowance: [
    { type: "number", message: "Total allowance must be a valid number" },
  ],
  salary_with_allowance: [
    { type: "number", message: "Salary with allowance must be a valid number" },
  ],
  total_deduction_allowance: [
    {
      type: "number",
      message: "Total deduction allowance must be a valid number",
    },
  ],
  payable_salary: [
    { type: "number", message: "Payable salary must be a valid number" },
  ],
  bank_account_number: [
    { type: "string", message: "Bank account number must be a valid string" },
  ],
  ifsc_code: [{ type: "string", message: "IFSC code must be a valid string" }],
  bank_name: [{ type: "string", message: "Bank name is required" }],
  upi_number: [
    { type: "string", message: "UPI number must be a valid string" },
  ],
};

const SalaryForm = forwardRef(({ salaryInfo, setSalaryInfo }, ref) => {
  const {
    values,
    errors,
    touched,
    handleChange,
    handleBlur,
    setFieldValue,
    validateForm,
  } = useFormValidation(salaryInfo, validationSchema, {
    validateOnChange: true,
    validateOnBlur: true,
    enableReinitialize: true,
  });

  // Auto-calculate total earnings, salary with allowance, and payable
  useEffect(() => {
    const totalAllowance =
      (Number(values.base_salary) || 0) +
      (Number(values.bonus) || 0) +
      (Number(values.cca) || 0) +
      (Number(values.hra) || 0);

    const totalDeduction = values.is_epf_applicable
      ? (Number(values.epf) || 0) +
        (Number(values.epf_pension) || 0) +
        (Number(values.epf_admin) || 0)
      : 0;

    const salaryWithAllowance = totalAllowance;
    const payableSalary = salaryWithAllowance - totalDeduction;

    setFieldValue("total_allowance", totalAllowance);
    setFieldValue("salary_with_allowance", salaryWithAllowance);
    setFieldValue("total_deduction_allowance", totalDeduction);
    setFieldValue("payable_salary", payableSalary);

    setSalaryInfo({
      ...values,
      total_allowance: totalAllowance,
      salary_with_allowance: salaryWithAllowance,
      total_deduction_allowance: totalDeduction,
      payable_salary: payableSalary,
    });
  }, [
    values.base_salary,
    values.bonus,
    values.cca,
    values.hra,
    values.epf,
    values.epf_pension,
    values.epf_admin,
    values.is_epf_applicable,
    values.upi_number,
    values.bank_account_number,
    values.ifsc_code,
    values.bank_name,
  ]);

  useImperativeHandle(ref, () => ({
    validateForm: () => validateForm(),
  }));

  const renderError = (field) =>
    touched[field] && errors[field] ? (
      <p className="text-xs text-lp-danger">{errors[field]}</p>
    ) : null;

  return (
    <div className="space-y-4 font-graphik">
      {/* === Salary Summary === */}
      <div className="bg-lp-surface text-lp-ink rounded-xl p-4 sm:p-4 border border-lp-border">
        <SectionHeader
          tone="amber"
          icon={Wallet}
          title="Salary summary"
          subtitle="Updates automatically as you type"
          className="!p-0 mb-4"
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatTile
            tone="blue"
            icon={TrendingUp}
            label="Gross earnings"
            value={<>₹{values.salary_with_allowance || 0}</>}
          />
          <StatTile
            tone="red"
            icon={TrendingDown}
            label="Total deductions"
            value={<span className="text-lp-danger">₹{values.total_deduction_allowance || 0}</span>}
          />
          <StatTile
            tone="green"
            icon={IndianRupee}
            label="Net payable"
            value={
              <span className={`${values.payable_salary < 0 ? "text-lp-danger" : "text-lp-success"}`}>
                ₹{values.payable_salary || 0}
              </span>
            }
          />
        </div>
        <div className="mt-4 rounded-lg bg-lp-canvas px-4 py-3">
          <p className="text-[13px] text-lp-ink-muted">
            <span className="mr-2 text-xs font-semibold text-lp-ink">Amount in words:</span>
            {numberToWords(values?.payable_salary || 0)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* === Earnings Section === */}
        <div className="p-4 sm:p-4 border border-lp-border rounded-xl bg-lp-surface space-y-4">
          <SectionHeader
            tone="green"
            icon={TrendingUp}
            title="Earnings"
            subtitle="Base pay plus allowances"
            className="!p-0"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            {[
              ["base_salary", "Base Salary *"],
              ["bonus", "Bonus"],
              ["cca", "CCA"],
              ["hra", "HRA"],
            ].map(([field, label]) => (
              <div key={field} className="flex flex-col gap-1.5">
                <Label htmlFor={field} className="text-[13px] font-semibold leading-[18px] text-lp-ink">{label}</Label>
                <div className="relative">
                  <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-lp-ink-subtle">₹</span>
                  <Input
                    id={field}
                    name={field}
                    type="number"
                    value={values[field]}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="pl-7 tabular-nums font-graphik"
                  />
                </div>
                {renderError(field)}
              </div>
            ))}
          </div>
        </div>

        {/* === Deductions Section === */}
        <div className="p-4 sm:p-4 border border-lp-border rounded-xl bg-lp-surface space-y-4">
          <SectionHeader
            tone="red"
            icon={TrendingDown}
            title="Deductions"
            subtitle="EPF and other amounts taken out"
            className="!p-0"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="is_epf_applicable" className="text-[13px] font-semibold leading-[18px] text-lp-ink">EPF Applicable?</Label>
              <Select
                value={values.is_epf_applicable ? "true" : "false"}
                onValueChange={(value) =>
                  setFieldValue("is_epf_applicable", value === "true")
                }
              >
                <SelectTrigger className="font-graphik">
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent className="font-graphik">
                  <SelectItem value="true">Yes</SelectItem>
                  <SelectItem value="false">No</SelectItem>
                </SelectContent>
              </Select>
              {renderError("is_epf_applicable")}
            </div>

            {values.is_epf_applicable && (
              <>
                {[
                  ["epf", "EPF"],
                  ["epf_pension", "EPF Pension"],
                  ["epf_admin", "EPF Admin"],
                ].map(([field, label]) => (
                  <div key={field} className="flex flex-col gap-1.5">
                    <Label htmlFor={field} className="text-[13px] font-semibold leading-[18px] text-lp-ink">{label}</Label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-lp-ink-subtle">₹</span>
                      <Input
                        id={field}
                        name={field}
                        type={field === "epf" ? "text" : "number"}
                        value={values[field]}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        className="pl-7 tabular-nums font-graphik"
                      />
                    </div>
                    {renderError(field)}
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* === Payment Details === */}
      <div className="p-4 sm:p-4 border border-lp-border rounded-xl bg-lp-surface space-y-4">
        <SectionHeader
          tone="sky"
          icon={CreditCard}
          title="Payment details"
          subtitle="Where the salary is paid"
          className="!p-0"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-x-4 gap-y-3">
          {[
            ["bank_account_number", "Bank Account #"],
            ["ifsc_code", "IFSC Code"],
            ["bank_name", "Bank Name"],
            ["upi_number", "UPI Number"],
          ].map(([field, label]) => (
            <div key={field} className="flex flex-col gap-1.5">
              <Label htmlFor={field} className="text-[13px] font-semibold leading-[18px] text-lp-ink">{label}</Label>
              <Input
                id={field}
                name={field}
                type="text"
                value={values[field]}
                onChange={handleChange}
                onBlur={handleBlur}
                className="font-graphik"
              />
              {renderError(field)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

export default SalaryForm;
