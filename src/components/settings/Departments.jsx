import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import "react-quill/dist/quill.snow.css";
import {
  Users,
  Settings as SettingsIcon,
  Plus,
  Edit3,
  Trash2,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import confirmFn from "../../utility/confirmFn";
import CustomeModel from "../../common/CustomeModel";
import UpdateDepartmentsModel from "./departments/UpdateDepartmentsModel";
import NoDataFound from "../../common/NoDataFound";
import { useFormValidation } from "../../hooks/useFormValidation";

function Departments({ value }) {
  const [loader, setLoader] = useState(false);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [listDepartment, setListDepartment] = useState([]);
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

  const addDepartment = async () => {
    const isValid = formValidation(["name", "description"], newDepartment);
    console.log(isValid);

    if (!isValid) {
      console.error("Please fill all required fields for the department.");
      return;
    }
    setLoader(true);
    try {
      const { name, description } = newDepartment;
      const resp = await axiosInstance.post("/setting/department", {
        name,
        description,
      });
      if (resp.status == 200) {
        getDepartmentDetails();
      } else {
        // alert
      }
    } catch (error) {
      // alert
      console.log(error);
    } finally {
      setNewDepartment({ name: "", description: "" });
      setLoader(false);
    }
  };

  const getDepartmentDetails = async () => {
    try {
      const response = await axiosInstance.get(`/setting/department`);
      if (response.status == 200) {
        const data = response.data?.data;
        setListDepartment(Array.isArray(data) ? data : []);
      } else {
        // throw alert
      }
    } catch (error) {
      console.log(error);
    } finally {
      // loader
    }
  };

  useEffect(() => {
    getDepartmentDetails();
  }, []);

  return (
    <>
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="violet"
          icon={Users}
          title="Departments"
          subtitle="The teams in your company. Every employee belongs to one."
        />
        <CardContent className="space-y-4 p-4">
          {/* Add New Department */}
          <div className={"lp-tone--violet rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] p-4"}>
            <h3 className="mb-3 text-sm font-semibold text-[var(--t-ink)]">
              Add a new department
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div className="mt-3 flex justify-end">
              <Button
                onClick={addDepartment}
                disabled={loader}
                className="w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                {loader ? "Saving..." : "Save department details"}
              </Button>
            </div>
          </div>

          {/* Existing Departments */}
          <div className="overflow-hidden rounded-lg border border-lp-border empty:hidden">
            {listDepartment?.map((dept) => (
              <div
                key={dept.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border bg-lp-surface px-4 py-2.5 last:border-b-0 hover:bg-lp-canvas"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <IconTile tone="violet" icon={Users} size="sm" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-lp-ink">{dept.name}</h4>
                    <p className="mt-0.5 text-xs text-lp-ink-subtle">{dept.description}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDepartment(dept)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-lp-danger hover:bg-lp-danger-soft hover:text-lp-danger"
                    onClick={() => {
                      confirmFn({
                        onDelete: async () => {
                          try {
                            const resp = await axiosInstance.delete(
                              `/setting/department/${dept?.id}`
                            );
                            if (resp?.status === 200) {
                              getDepartmentDetails();
                            }
                          } catch (error) {
                            console.log(error);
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

          {listDepartment?.length == 0 && (
            <FriendlyEmpty
              tone="violet"
              icon={Users}
              title="No departments yet"
              description="Add your first department above, like Sales or Engineering."
            />
          )}
        </CardContent>
      </Card>
      {/* Update Departments Dialog */}
      {selectedDepartment && (
        <CustomeModel
          open={!!selectedDepartment}
          title="Update Department"
          OnClose={(props) => {
            setSelectedDepartment(props);
          }}
        >
          <UpdateDepartmentsModel
            data={selectedDepartment}
            OnClose={(props) => {
              setSelectedDepartment(null);
              getDepartmentDetails();
            }}
          />
        </CustomeModel>
      )}
    </>
  );
}

export default Departments;
