import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { forwardRef, useImperativeHandle, useEffect } from "react";
import { useFormValidation } from "@/hooks/useFormValidation";
import { MapPin } from "lucide-react";
import { SectionHeader } from "@/components/kit";

const validationSchema = {
  street: [{ type: "required", message: "Street address is required" }],
  city: [{ type: "required", message: "City is required" }],
  state: [{ type: "required", message: "State is required" }],
  zip_code: [
    { type: "required", message: "ZIP Code is required" },
    { type: "zip", message: "Invalid ZIP Code" },
  ],
  country: [{ type: "optional", message: "Country is required" }],
  permanent_address: [
    { type: "optional", message: "Permanent address is required" },
  ],
};

const AddressForm = forwardRef(({ addressInfo, setAddressInfo }, ref) => {
  const { values, errors, touched, handleChange, handleBlur, validateForm } =
    useFormValidation(addressInfo, validationSchema, {
      validateOnChange: true,
      validateOnBlur: true,
      enableReinitialize: true,
    });

  useEffect(() => {
    setAddressInfo(values);
  }, [values, setAddressInfo]);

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
          <SectionHeader tone="sky" icon={MapPin} title="Address" subtitle="Where the employee lives" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 px-4 pb-4 pt-1 sm:px-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="street" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Street address *</Label>
          <Input
            id="street"
            name="street"
            value={values.street}
            onChange={handleChange}
            onBlur={handleBlur}
            className="font-graphik"
          />
          {renderError("street")}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="city" className="text-[13px] font-semibold leading-[18px] text-lp-ink">City *</Label>
          <Input
            id="city"
            name="city"
            value={values.city}
            onChange={handleChange}
            onBlur={handleBlur}
            className="font-graphik"
          />
          {renderError("city")}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="state" className="text-[13px] font-semibold leading-[18px] text-lp-ink">State *</Label>
          <Input
            id="state"
            name="state"
            value={values.state}
            onChange={handleChange}
            onBlur={handleBlur}
            className="font-graphik"
          />
          {renderError("state")}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="zip_code" className="text-[13px] font-semibold leading-[18px] text-lp-ink">ZIP code *</Label>
          <Input
            id="zip_code"
            name="zip_code"
            value={values.zip_code}
            onChange={handleChange}
            onBlur={handleBlur}
            className="font-graphik"
          />
          {renderError("zip_code")}
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="country" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Country</Label>
          <Input
            id="country"
            name="country"
            value={values.country}
            onChange={handleChange}
            onBlur={handleBlur}
            className="font-graphik"
          />
          {renderError("country")}
        </div>
        
        <div className="col-span-full flex flex-col gap-1.5">
          <Label htmlFor="permanent_address" className="text-[13px] font-semibold leading-[18px] text-lp-ink">Permanent address</Label>
          <Textarea
            id="permanent_address"
            name="permanent_address"
            value={values.permanent_address}
            onChange={handleChange}
            onBlur={handleBlur}
            rows={3}
            className="min-h-[96px] font-graphik"
          />
          {renderError("permanent_address")}
        </div>
        </div>
      </div>
    </div>
  );
});

export default AddressForm;
