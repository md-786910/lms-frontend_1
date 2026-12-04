import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/kit";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import "react-quill/dist/quill.snow.css";
import { Building2, Save } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import { useFormValidation } from "../../hooks/useFormValidation";
import { employeeAPI } from "../../api/employeeApi";
import { useSocketContext } from "../../contexts/SocketContext";
function Company({ value }) {
  const { setUpdateDashboard } = useSocketContext();
  const [loader, setLoader] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [companyLogo, setCompanyLogo] = useState(null);
  const [companyData, setCompanyData] = useState({
    company_name: "",
    email: "",
    phone_number: "",
    address: "",
    company_website: "",
    tax_no: "",
    logo: "",
  });

  const initialValues = {
    // Company section
    company_name: "",
    email: "",
    phone_number: "",
    company_website: "",
    address: "",
    tax_no: "",
  };

  const validationSchema = {
    // Company validation rules
    company_name: [{ type: "required", message: "Company name is required" }],
    email: [
      { type: "required", message: "Email is required" },
      { type: "email", message: "Invalid email format" },
    ],
    phone_number: [{ type: "required", message: "Phone number is required" }],
    company_website: [{ type: "required", message: "Website is required" }],
    address: [{ type: "optional", message: "Address is required" }],
    tax_no: [{ type: "optional", message: "Tax ID is required" }],
  };

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setCompanyData({
      ...companyData,
      [name]: value,
    });
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const validateCompanySection = () => {
    return formValidation(
      [
        "company_name",
        "email",
        "phone_number",
        "company_website",
        "address",
        "tax_no",
      ],
      companyData
    );
  };

  const handleSave = async () => {
    const isValid = validateCompanySection();
    if (!isValid) {
      console.error("Please fill all required fields.");
      return;
    }

    setLoader(true);
    try {
      const {
        address,
        company_website,
        tax_no,
        logo, // ⬅️ Include this
        phone_number,
        company_name,
      } = companyData;

      const resp = await axiosInstance.put("/company", {
        address,
        company_website,
        tax_no,
        logo, // ⬅️ Save logo too
        phone_number,
        company_name,
      });

      if (resp.status === 200) {
        getCompanyDetails();
        setUpdateDashboard(Math.random());
      }
    } catch (error) {
      console.log("Save failed:", error);
    } finally {
      setLoader(false);
    }
  };

  const getCompanyDetails = async () => {
    try {
      const response = await axiosInstance.get("/company");
      if (response.status == 200) {
        const data = response.data?.data;
        const {
          company_name,
          user: { email, phone_number },
          address = "",
          company_website = "",
          tax_no = "",
          logo = null,
        } = data;

        setCompanyData({
          company_name,
          email,
          phone_number,
          address,
          company_website,
          tax_no,
          logo,
        });

        if (logo) setCompanyLogo(logo);
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handleLogoChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLogoUploading(true); // Start loader

    try {
      const formData = new FormData();
      formData.append("logo", file);

      const uploaded = await employeeAPI.uploadFile(formData); // Or companyAPI

      const filePath = uploaded?.fileIds?.[0]?.file_path;
      if (!filePath) {
        console.error("Upload failed: No file path returned");
        return;
      }

      // Store in companyData
      setCompanyData((prev) => ({
        ...prev,
        logo: filePath,
      }));

      // Preview
      setCompanyLogo(filePath);
    } catch (error) {
      console.error("Error uploading logo:", error);
    } finally {
      setLogoUploading(false); // Stop loader
    }
  };

  useEffect(() => {
    getCompanyDetails();
  }, []);

  return (
    <>
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="blue"
          icon={Building2}
          title="Company details"
          subtitle="Your company name, contact info and logo, shown across the app."
        />
        <CardContent className="space-y-4 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="companyName" className="text-[13px] font-medium text-lp-ink">Company Name</Label>
              <Input
                id="companyName"
                name="company_name"
                value={companyData?.company_name ?? ""}
                onChange={handleChange}
                className="w-full"
              />
              {errors.company_name && (
                <p className="mt-1.5 text-xs text-lp-danger">{errors.company_name}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="companyEmail" className="text-[13px] font-medium text-lp-ink">Email</Label>
              <Input
                id="companyEmail"
                type="email"
                name="email"
                value={companyData?.email ?? ""}
                onChange={handleChange}
                className="w-full"
                disabled
              />
              {errors.email && (
                <p className="mt-1.5 text-xs text-lp-danger">{errors.email}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="companyPhone" className="text-[13px] font-medium text-lp-ink">Phone</Label>
              <Input
                id="companyPhone"
                name="phone_number"
                value={companyData?.phone_number ?? ""}
                onChange={handleChange}
                className="w-full"
              />
              {errors.phone_number && (
                <p className="mt-1.5 text-xs text-lp-danger">{errors.phone_number}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="companyWebsite" className="text-[13px] font-medium text-lp-ink">Website</Label>
              <Input
                id="companyWebsite"
                name="company_website"
                value={companyData?.company_website ?? ""}
                onChange={handleChange}
                className="w-full"
              />
              {errors.company_website && (
                <p className="mt-1.5 text-xs text-lp-danger">{errors.company_website}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="taxId" className="text-[13px] font-medium text-lp-ink">CIN Number</Label>
              <Input
                id="taxId"
                name="tax_no"
                value={companyData?.tax_no ?? ""}
                onChange={handleChange}
                className="w-full"
              />
              {errors.tax_no && (
                <p className="mt-1.5 text-xs text-lp-danger">{errors.tax_no}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="companyLogo" className="text-[13px] font-medium text-lp-ink">Logo</label>
              <div className="flex items-center gap-3">
                <input
                  className="h-10 w-full min-w-0 rounded-md border border-lp-border-strong bg-lp-surface px-3 py-1.5 text-sm text-lp-ink-muted shadow-xs file:mr-3 file:h-7 file:rounded-sm file:border-0 file:bg-lp-sunken file:px-3 file:text-[13px] file:font-medium file:text-lp-ink focus:outline-none focus:border-lp-focus focus:shadow-[0_0_0_3px_var(--lp-primary-soft)]"
                  id="companyLogo"
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                />
                {companyLogo && (
                  <img
                    src={companyLogo}
                    alt="Company Logo"
                    className="h-10 w-10 shrink-0 rounded-sm border border-lp-border object-cover"
                  />
                )}
              </div>
              {logoUploading && (
                <div className="text-[13px] leading-[18px] text-lp-ink-subtle">Uploading...</div>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="companyAddress" className="text-[13px] font-medium text-lp-ink">Address</Label>
            <Textarea
              id="companyAddress"
              name="address"
              value={companyData?.address ?? ""}
              onChange={handleChange}
              className="w-full"
              rows={3}
            />
            {errors.address && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.address}</p>
            )}
          </div>
        </CardContent>
        <div className="flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
          <Button
            onClick={() => handleSave()}
            disabled={loader}
            className="w-full sm:w-auto"
          >
            <Save className="h-4 w-4" />
            {loader ? "Saving..." : "Save company details"}
          </Button>
        </div>
      </Card>
    </>
  );
}

export default Company;
