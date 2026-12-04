import { useState, useEffect, useRef, use } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  MapPin,
  FileText,
  Heart,
  DollarSign,
  Calendar,
  IndianRupee,
} from "lucide-react";

import BasicInfoForm from "./EditEmplyee/Basicinfo";
import AddressForm from "./EditEmplyee/AddressInfo";
import DocumentsForm from "./EditEmplyee/DocumentsInfo";
import PersonalInfoForm from "./EditEmplyee/PersonalInfo";
import SalaryForm from "./EditEmplyee/SalaryInfo";
import { employeeAPI } from "../api/employeeApi";
import { getTabPayload, validateTabForm } from "../utility/employeeUpdate";
import { formatPersonalInfo } from "../utility/destructure/personalInfo";
import { formatBasicInfo } from "../utility/destructure/basicInfo";
import { formatAddressInfo } from "../utility/destructure/addressInfo";
import { formatSalaryInfo } from "../utility/destructure/formatSalaryInfo";
import { getCategoryIdFromType } from "../utility/getCategory";
import { buildDocumentUploadPayload } from "../utility/document";
import LeaveInfoForm from "./EditEmplyee/LeaveInfoForm";
import { leaveApi } from "../api/employeeLeave/employeeLeave";
import {
  mapApiToLeaveForm,
  mapLeaveFormToDeltaPayload,
} from "../utility/leaveMapper";
import { generalAPI } from "../api/generalApi";
import axiosInstance from "../api/axiosInstance";

const EditEmployeeForm = ({
  employeeId,
  onClose,
  onSuccess,
  handleTabActive,
}) => {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("basic");
  const [employee, setEmployee] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [documentType, setDocumentType] = useState([]);
  const [hit, setHit] = useState(Math.random());
  const [loader, setLoader] = useState(false);
  const basicInfoRef = useRef();
  const addressInfoRef = useRef();
  const documentsRef = useRef();
  const personalRef = useRef();
  const salaryRef = useRef();
  const leaveRef = useRef();

  const [basicInfo, setBasicInfo] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    gender: "",
    martial_status: "",
    date_of_joining: "",
    date_of_birth: "",
    department_id: "",
    designation_id: "",
    nationality: "",
  });

  const [addressInfo, setAddressInfo] = useState({
    street: "",
    city: "",
    state: "",
    zip_code: "",
    permanent_address: "",
    country: "",
  });

  const [documents, setDocuments] = useState([]);

  const [newDocs, setNewDocs] = useState([]);

  const [personalInfo, setPersonalInfo] = useState({
    emergency_contact_person: "",
    emergency_contact_number: "",
    emergency_contact_relationship: "",
    blood_group: "",
    medical_conditions: "",
    hobbies: "",
    epf_no: "",
    esic_no: "",
    pan_no: "",
    aadhaar_no: "",
    passport_no: "",
    uan_no: "",
  });

  const [salaryInfo, setSalaryInfo] = useState({
    bank_account_number: "",
    bank_name: "",
    base_salary: 0,
    bonus: 0,
    cca: 0,
    epf: "",
    epf_admin: 0,
    epf_pension: 0,
    hra: 0,
    ifsc_code: "",
    is_epf_applicable: false,
    payable_salary: 0,
    salary_with_allowance: 0,
    total_allowance: 0,
    total_deduction_allowance: 0,
  });

  const [leaveInfo, setLeaveInfo] = useState([]);

  // Flags to ensure one-time fetch per tab
  const [loadedTabs, setLoadedTabs] = useState({
    basic: false,
    address: false,
    documents: false,
    personal: false,
    salary: false,
    leave: false,
  });

  useEffect(() => {
    const fetchTabData = async () => {
      try {
        if (activeTab === "basic") {
          const [basicRes, deptData, desigData] = await Promise.all([
            employeeAPI.getBasicInfo(employeeId),
            generalAPI.getDepartments(),
            generalAPI.getDesignations(),
          ]);

          setEmployee(basicRes.data);
          setBasicInfo(formatBasicInfo(basicRes.data));
          setDepartments(deptData.data || []);
          setDesignations(desigData.data || []);
          setLoadedTabs((prev) => ({ ...prev, basic: true }));
        }

        if (activeTab === "address") {
          const res = await employeeAPI.getAddressInfo(employeeId);
          setAddressInfo(formatAddressInfo(res.data));
          setLoadedTabs((prev) => ({ ...prev, address: true }));
        }

        if (activeTab === "documents") {
          const res = await employeeAPI.getDocumentsInfo(employeeId);
          setDocuments(res.data); // Use formatting function if needed
          setLoadedTabs((prev) => ({ ...prev, documents: true }));

          const resp1 = await axiosInstance.get(`/setting/document-category`);
          if (resp1.status == 200) {
            const data = resp1.data?.data;
            setDocumentType(Array.isArray(data) ? data : []);
          }
        }

        if (activeTab === "personal") {
          const res = await employeeAPI.getPersonalInfo(employeeId);
          setPersonalInfo(formatPersonalInfo(res.data));
          setLoadedTabs((prev) => ({ ...prev, personal: true }));
        }

        if (activeTab === "salary") {
          const res = await employeeAPI.getSalaryInfo(employeeId);
          setSalaryInfo(formatSalaryInfo(res.data));
          setLoadedTabs((prev) => ({ ...prev, salary: true }));
        }

        if (activeTab === "leave") {
          const res = await leaveApi.getAllLeave(employeeId);
          setLeaveInfo(res.data);
          setLoadedTabs((prev) => ({ ...prev, leave: true }));
        }
      } catch (error) {
        console.error(`Error loading ${activeTab} data:`, error);
      }
    };

    fetchTabData();
  }, [activeTab, employeeId, hit]);

  const handleSave = async () => {
    setLoader(true);
    const isValid = await validateTabForm(activeTab, {
      basicInfoRef,
      addressInfoRef,
      documentsRef,
      personalRef,
      salaryRef,
      leaveRef,
    });

    if (!isValid) {
      if (!["documents", "leave"].includes(activeTab)) {
        setLoader(false);
        toast({
          title: "Please fill all required fields.",
          variant: "destructive",
          duration: 800,
          isClosable: true,
        });
        return;
      }
    }

    const payload = getTabPayload({
      activeTab,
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
              description: "Please add at least one document",
              variant: "destructive",
              duration: 800,
              isClosable: true,
            });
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
        case "leave":
          const leavePayload = mapLeaveFormToDeltaPayload(leaveInfo);
          await leaveApi.updateLeave(employeeId, leavePayload);
          break;
        default:
          break;
      }

      // toast({
      //   title: "Employee Updated Successfully!",
      //   description: `${employee?.first_name || ""} ${
      //     employee?.last_name || ""
      //   }'s ${activeTab} information has been updated.`,
      // });
      setHit(Math.random());
      setLoader(false);
      // onSuccess();
      // onClose();
    } catch (error) {
      toast({
        title: "Error updating employee",
        description:
          error?.response?.data?.message ||
          "Something went wrong. Please try again.",
        variant: "destructive",
      });
      console.error("Error updating employee:", error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <Card className="mx-auto flex min-h-[80vh] max-h-[80vh] w-full flex-col overflow-hidden">
      <CardContent className="flex-1 overflow-y-auto px-4 pb-4 sm:px-4">
        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val);
            handleTabActive(val);
          }}
          className="w-full"
        >
          <div className="lp-tone--violet sticky top-0 z-10 -mx-4 mb-4 border-b border-lp-border bg-lp-canvas px-3 py-2.5 sm:-mx-4 sm:px-4">
            <TabsList className="flex h-auto w-full justify-start gap-1.5 overflow-x-auto rounded-none bg-transparent p-0">
              <TabsTrigger
                value="basic"
                className="h-10 shrink-0 gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">Basic Info</span>
              </TabsTrigger>
              <TabsTrigger
                value="address"
                className="h-10 shrink-0 gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
              >
                <MapPin className="h-4 w-4" />
                <span className="hidden sm:inline">Address</span>
              </TabsTrigger>
              <TabsTrigger
                value="documents"
                className="h-10 shrink-0 gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
              >
                <FileText className="h-4 w-4" />
                <span className="hidden sm:inline">Documents</span>
              </TabsTrigger>
              <TabsTrigger
                value="personal"
                className="h-10 shrink-0 gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
              >
                <Heart className="h-4 w-4" />
                <span className="hidden sm:inline">Personal</span>
              </TabsTrigger>
              <TabsTrigger
                value="salary"
                className="h-10 shrink-0 gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
              >
                <IndianRupee className="h-4 w-4" />
                <span className="hidden sm:inline">Salary</span>
              </TabsTrigger>
              <TabsTrigger
                value="leave"
                className="h-10 shrink-0 gap-2 rounded-lg border border-transparent bg-transparent px-3 text-sm font-semibold text-lp-ink-muted shadow-none hover:bg-lp-surface hover:text-lp-ink data-[state=active]:border-[var(--t-border)] data-[state=active]:bg-lp-surface data-[state=active]:text-[var(--t-ink)] data-[state=active]:shadow-xs"
              >
                <Calendar className="h-4 w-4" />
                <span className="hidden sm:inline">Leave</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="basic" className="mt-0">
            <BasicInfoForm
              key={activeTab} //Prop to Force Re-render with Updated data
              ref={basicInfoRef}
              initialValues={basicInfo}
              onChange={setBasicInfo}
              departments={departments}
              designations={designations}
            />
          </TabsContent>

          <TabsContent value="address" className="mt-0">
            <AddressForm
              key={activeTab} //Prop to Force Re-render with Updated data
              ref={addressInfoRef}
              addressInfo={addressInfo}
              setAddressInfo={setAddressInfo}
            />
          </TabsContent>

          <TabsContent value="documents" className="mt-0">
            <DocumentsForm
              key={activeTab}
              ref={documentsRef}
              documents={documents}
              employeeId={employeeId}
              setDocuments={setDocuments}
              documentType={documentType}
              setNewDocs={setNewDocs}
            />
          </TabsContent>

          <TabsContent value="personal" className="mt-0">
            <PersonalInfoForm
              key={activeTab} //Prop to Force Re-render with Updated data
              ref={personalRef}
              personalInfo={personalInfo}
              setPersonalInfo={setPersonalInfo}
            />
          </TabsContent>

          <TabsContent value="salary" className="mt-0">
            <SalaryForm
              key={activeTab} //Prop to Force Re-render with Updated data
              ref={salaryRef}
              salaryInfo={salaryInfo}
              setSalaryInfo={setSalaryInfo}
            />
          </TabsContent>

          <TabsContent value="leave" className="mt-0">
            <LeaveInfoForm
              key={activeTab} //Prop to Force Re-render with Updated data
              ref={leaveRef}
              leaveInfo={leaveInfo}
              setLeaveInfo={setLeaveInfo}
            />
          </TabsContent>
        </Tabs>
      </CardContent>
      <div className="flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end sm:px-4">
        <Button type="button" variant="outline" className="h-10 bg-lp-surface" onClick={onClose}>
          Cancel
        </Button>
        {activeTab !== "leave" && (
          <Button
            onClick={handleSave}
            className="h-10 min-w-[140px]"
            disabled={loader}
          >
            {loader ? "Saving..." : "Save changes"}
          </Button>
        )}
      </div>
    </Card>
  );
};

export default EditEmployeeForm;
