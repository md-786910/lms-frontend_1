import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TabsContent } from "@/components/ui/tabs";
import "react-quill/dist/quill.snow.css";
import { Settings as SettingsIcon, Edit3 } from "lucide-react";
import axiosInstance from "../../../api/axiosInstance";
import { useFormValidation } from "../../../hooks/useFormValidation";

function UpdateDepartmentsForm(props) {
  const [loader, setLoader] = useState(false);
  const {
    data: { id, name, description },
    OnClose,
  } = props;
  const [newDepartment, setNewDepartment] = useState({
    name: "",
    description: "",
  });

  const initialValues = {
    name: "",
    description: "",
  };

  const validationSchema = {
    name: [{ type: "required", message: "Department name is required" }],
    description: [{ type: "optional", message: "Description is required" }],
  };

  const handleChange = (e) => {
    const name = e.target.name;
    const value = e.target.value;
    setNewDepartment({
      ...newDepartment,
      [name]: value,
    });
  };

  const { values, errors, touched, handleBlur, formValidation } =
    useFormValidation(initialValues, validationSchema);

  const handleSubmit = async () => {
    const isValid = formValidation(["name", "description"], newDepartment);
    console.log(isValid);

    if (!isValid) {
      console.error("Please fill all required fields for the department.");
      return;
    }
    setLoader(true);
    try {
      const { name, description } = newDepartment;
      if (!id) {
        throw new Error("Id is required");
      }
      const resp = await axiosInstance.put(`/setting/department/${id}`, {
        name,
        description,
      });
      if (resp.status == 200) {
        OnClose();
      } else {
        // alert
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  useEffect(() => {
    setNewDepartment({
      name,
      description,
    });
  }, [props]);

  return (
    <>
      <div className="w-full">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Input
              className="w-full"
              placeholder="Department Name"
              name="name"
              value={newDepartment?.name ?? ""}
              onChange={handleChange}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.name}</p>
            )}
          </div>
          <div>
            <Input
              className="w-full"
              placeholder="Description"
              name="description"
              value={newDepartment?.description ?? ""}
              onChange={handleChange}
            />
            {errors.description && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.description}</p>
            )}
          </div>
        </div>
      </div>
      <div className="-mx-4 -mb-3 mt-4 flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
        <Button type="button" onClick={() => OnClose()} className="w-full border-lp-border bg-lp-surface text-lp-ink shadow-xs hover:border-lp-border-strong hover:bg-lp-hover sm:w-auto">
          Cancel
        </Button>
        <Button
          onClick={() => handleSubmit()}
          disabled={loader}
          className="w-full sm:w-auto"
        >
          <Edit3 className="h-4 w-4" />
          {loader ? "Saving..." : "Update department"}
        </Button>
      </div>
    </>
  );
}

export default UpdateDepartmentsForm;
