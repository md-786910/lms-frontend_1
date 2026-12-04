import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit3, Trash2, BookA } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import NoDataFound from "../../common/NoDataFound";
import ConfirmFn from "../../utility/confirmFn";
import CustomeModel from "../../common/CustomeModel";
import UpdateDesignationModel from "./departments/UpdateDesignationModel";
import { useFormValidation } from "../../hooks/useFormValidation";

function Designations({ value }) {
  const [loader, setLoader] = useState(false);
  const [departmentsList, setDepartmentsList] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [newDesignation, setNewDesignation] = useState({
    title: "",
    department_id: "",
    department: "",
  });

  const initialValues = {
    title: "",
    department_id: "",
  };

  const validationSchema = {
    title: [{ type: "required", message: "Designation name is required" }],
    department_id: [
      { type: "required", message: "Department name is required" },
    ],
  };

  const [selectedDesignation, setSelectedDesignation] = useState(null);
  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const addDesignation = async () => {
    const isValid = formValidation(["title", "department_id"], newDesignation);
    console.log(isValid);
    if (!isValid) {
      console.error("Please fill all required fields for the designation.");
      return;
    }
    setLoader(true);
    try {
      if (!newDesignation?.department_id) return;

      const { title, department_id } = newDesignation;

      const resp = await axiosInstance.post("/setting/designation", {
        title,
        department_id,
      });

      if (resp.status === 200) {
        getDesignationDetails();
        setNewDesignation({ title: "", department_id: "", department: "" });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  const getDesignationDetails = async () => {
    try {
      const response = await axiosInstance.get(`/setting/designation`);
      if (response.status === 200) {
        const data = Array.isArray(response.data?.data)
          ? response.data.data
          : [];

        const designationsList = data.map((item) => ({
          id: item.id,
          title: item.title,
          department_id: item.department?.id,
          department_name: item.department?.name,
        }));
        setDesignations(designationsList);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const getDepartmentDetails = async () => {
    try {
      const resp = await axiosInstance.get("/setting/department");
      setDepartmentsList(resp.data?.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getDesignationDetails();
    getDepartmentDetails();
  }, []);

  return (
    <>
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="pink"
          icon={BookA}
          title="Designations"
          subtitle="Job titles your employees can have, linked to a department."
        />
        <CardContent className="space-y-4 p-4">
          {/* Add New Designation */}
          <div className={"lp-tone--pink rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] p-4"}>
            <h3 className="mb-3 text-sm font-semibold text-[var(--t-ink)]">
              Add a new designation
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <Input
                  className="w-full"
                  placeholder="Designation Name"
                  value={newDesignation.title}
                  onChange={(e) =>
                    setNewDesignation({
                      ...newDesignation,
                      title: e.target.value,
                    })
                  }
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-lp-danger">{errors.title}</p>
                )}
              </div>
              <div>
                <Select
                  onValueChange={(value) => {
                    const selected = departmentsList.find(
                      (dept) => dept.id.toString() === value
                    );
                    setNewDesignation({
                      ...newDesignation,
                      department_id: selected.id,
                      department: selected.name,
                    });
                  }}
                  value={newDesignation.department_id?.toString()}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Department" className="truncate" />
                  </SelectTrigger>
                  <SelectContent>
                    {departmentsList?.map((dept) => (
                      <SelectItem key={dept.id} value={dept.id.toString()}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.department_id && (
                  <p className="mt-1.5 text-xs text-lp-danger">
                    {errors.department_id}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-3 flex justify-end">
              <Button
                onClick={addDesignation}
                disabled={loader}
                className="w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                {loader ? "Saving..." : "Save designation details"}
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border border-lp-border empty:hidden">
          {designations.map((designation) => (
            <div
              key={designation.id}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border bg-lp-surface px-4 py-2.5 last:border-b-0 hover:bg-lp-canvas"
            >
              <div className="flex min-w-0 items-center gap-3">
                <IconTile tone="pink" icon={BookA} size="sm" />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-lp-ink">
                    {designation.title}
                  </h4>
                  <div className="mt-0.5 text-xs text-lp-ink-subtle">
                    <span>{designation.department_name}</span>
                  </div>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedDesignation(designation)}
                >
                  <Edit3 className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
                  onClick={() => {
                    ConfirmFn({
                      onDelete: async () => {
                        try {
                          const resp = await axiosInstance.delete(
                            `/setting/designation/${designation.id}`
                          );
                          if (resp.status === 200) {
                            getDesignationDetails();
                          }
                        } catch (error) {
                          console.error(error);
                        }
                      },
                      text_no: "Cancel",
                      text_yes: "Delete",
                    });
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
          </div>

          {designations.length === 0 && (
            <FriendlyEmpty
              tone="pink"
              icon={BookA}
              title="No designations yet"
              description="Add a job title above and link it to a department."
            />
          )}
        </CardContent>
      </Card>

      {/* Update Designation Dialog */}
      {selectedDesignation && (
        <CustomeModel
          open={!!selectedDesignation}
          title="Update Designation"
          OnClose={() => setSelectedDesignation(null)}
        >
          <UpdateDesignationModel
            data={selectedDesignation}
            OnClose={() => {
              setSelectedDesignation(null);
              getDesignationDetails();
            }}
          />
        </CustomeModel>
      )}
    </>
  );
}

export default Designations;
