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
import { forwardRef, useImperativeHandle, useEffect } from "react";
import { useFormValidation } from "@/hooks/useFormValidation";
import { BLOOD_GROUPS } from "../../data/bloodgroup";
import { HeartPulse } from "lucide-react";
import { SectionHeader } from "@/components/kit";

const validationSchema = {
  emergency_contact_person: [],
  emergency_contact_number: [
    { type: "optional", message: "Invalid phone number" },
  ],
  emergency_contact_relationship: [],
  blood_group: [{ type: "required", message: "Blood group is required" }],
  medical_conditions: [], // Optional, so no validation
  hobbies: [], // Optional, so no validation
  epf_no: [],
  esic_no: [],
  pan_no: [],
  aadhaar_no: [],
  passport_no: [],
  uan_no: [],
};

const PersonalInfoForm = forwardRef(
  ({ personalInfo, setPersonalInfo }, ref) => {
    const {
      values,
      errors,
      touched,
      handleChange,
      handleBlur,
      setFieldValue,
      validateForm,
    } = useFormValidation(personalInfo, validationSchema, {
      validateOnChange: true,
      validateOnBlur: true,
      enableReinitialize: true,
    });

    useEffect(() => {
      setPersonalInfo(values);
    }, [values, setPersonalInfo]);

    useImperativeHandle(ref, () => ({
      validateForm: () => validateForm(),
    }));

    const renderError = (field) =>
      touched[field] && errors[field] ? (
        <p className="text-xs text-lp-danger">{errors[field]}</p>
      ) : null;

    return (
      <div className="font-graphik text-lp-ink">
        <div className="overflow-hidden rounded-xl border border-lp-border bg-lp-surface">
          <SectionHeader tone="pink" icon={HeartPulse} title="Personal info" subtitle="Emergency contact, health and ID numbers" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 px-4 pb-4 pt-1 sm:px-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emergency_contact_person" className="text-[13px] font-semibold leading-[18px] text-lp-ink">
              Emergency contact name
            </Label>
            <Input
              id="emergency_contact_person"
              name="emergency_contact_person"
              value={values.emergency_contact_person}
              onChange={handleChange}
              onBlur={handleBlur}
              className="font-graphik"
            />
            {renderError("emergency_contact_person")}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emergency_contact_number" className="text-[13px] font-semibold leading-[18px] text-lp-ink">
              Emergency contact phone
            </Label>
            <Input
              id="emergency_contact_number"
              name="emergency_contact_number"
              value={values.emergency_contact_number}
              onChange={handleChange}
              onBlur={handleBlur}
              className="font-graphik"
            />
            {renderError("emergency_contact_number")}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="emergency_contact_relationship" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Relationship</Label>
            <Input
              id="emergency_contact_relationship"
              name="emergency_contact_relationship"
              value={values.emergency_contact_relationship}
              onChange={handleChange}
              onBlur={handleBlur}
              className="font-graphik"
            />
            {renderError("emergency_contact_relationship")}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="blood_group" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Blood group *</Label>
            <Select
              value={values.blood_group}
              onValueChange={(value) => setFieldValue("blood_group", value)}
            >
              <SelectTrigger className="font-graphik">
                <SelectValue placeholder="Select blood group" />
              </SelectTrigger>
              <SelectContent className="font-graphik">
                {BLOOD_GROUPS.map((group) => (
                  <SelectItem key={group} value={group}>
                    {group}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {renderError("blood_group")}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="epf_no" className="text-[13px] font-semibold leading-[18px] text-lp-ink">EPF number</Label>
            <Input
              id="epf_no"
              name="epf_no"
              value={values.epf_no}
              onChange={handleChange}
              onBlur={handleBlur}
              className="font-graphik"
            />
            {renderError("epf_no")}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="pan_no" className="text-[13px] font-semibold leading-[18px] text-lp-ink">PAN number</Label>
            <Input
              id="pan_no"
              name="pan_no"
              value={values.pan_no}
              onChange={handleChange}
              onBlur={handleBlur}
              className="font-graphik"
            />
            {renderError("pan_no")}
          </div>

          <div className="col-span-full flex flex-col gap-1.5">
            <Label htmlFor="medical_conditions" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Medical conditions</Label>
            <Textarea
              id="medical_conditions"
              name="medical_conditions"
              value={values.medical_conditions}
              onChange={handleChange}
              onBlur={handleBlur}
              className="min-h-[96px] font-graphik"
            />
          </div>

          <div className="col-span-full flex flex-col gap-1.5">
            <Label htmlFor="hobbies" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Hobbies & interests</Label>
            <Textarea
              id="hobbies"
              name="hobbies"
              value={values.hobbies}
              onChange={handleChange}
              onBlur={handleBlur}
              className="min-h-[96px] font-graphik"
            />
          </div>
          </div>
        </div>
      </div>
    );
  }
);

export default PersonalInfoForm;
