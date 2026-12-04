import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TabsContent } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Edit3 } from "lucide-react";
import axiosInstance from "../../../api/axiosInstance";
import { useFormValidation } from "../../../hooks/useFormValidation";

function UpdateDesignationForm(props) {
  const [loader, setLoader] = useState(false);
  const { data, OnClose } = props;

  const [departmentsList, setDepartmentsList] = useState([]);
  const [newDesignation, setNewDesignation] = useState({
    id: "",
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

  useEffect(() => {
    if (data) {
      setNewDesignation({
        id: data.id,
        title: data.title || "",
        department_id: data.department_id || "",
        department: data.department || "",
      });
    }
  }, [data]);

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const getDepartmentDetails = async () => {
    try {
      const resp = await axiosInstance.get("/setting/department");
      setDepartmentsList(resp.data?.data || []);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getDepartmentDetails();
  }, []);

  const handleSubmit = async () => {
    const isValid = formValidation(["title", "department_id"], newDesignation);
    console.log(isValid);
    if (!isValid) {
      console.error("Please fill all required fields for the designation.");
      return;
    }
    setLoader(true);
    try {
      const { id, title, department_id } = newDesignation;

      if (!department_id || !title || !id) return;

      const resp = await axiosInstance.put(`/setting/designation/${id}`, {
        title,
        department_id,
      });

      if (resp.status === 200) {
        OnClose(); // Close modal and refresh list
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            value={newDesignation.department_id?.toString()}
            onValueChange={(value) => {
              const selected = departmentsList.find(
                (dept) => dept.id.toString() === value
              );
              setNewDesignation({
                ...newDesignation,
                department_id: selected?.id,
                department: selected?.name,
              });
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select Department" className="truncate" />
            </SelectTrigger>
            <SelectContent>
              {departmentsList.map((dept) => (
                <SelectItem key={dept.id} value={dept.id.toString()}>
                  {dept.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.department_id && (
            <p className="mt-1.5 text-xs text-lp-danger">{errors.department_id}</p>
          )}
        </div>
      </div>
      <div className="-mx-4 -mb-3 mt-4 flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
        <Button type="button" className="w-full border-lp-border bg-lp-surface text-lp-ink shadow-xs hover:border-lp-border-strong hover:bg-lp-hover sm:w-auto" onClick={OnClose}>
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          disabled={loader}
          className="w-full sm:w-auto"
        >
          <Edit3 className="h-4 w-4" />
          {loader ? "Saving..." : "Update designation"}
        </Button>
      </div>
    </div>
  );
}

export default UpdateDesignationForm;
