import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import "react-quill/dist/quill.snow.css";
import { Settings as SettingsIcon, Edit3 } from "lucide-react";
import axiosInstance from "../../../api/axiosInstance";
import { useFormValidation } from "../../../hooks/useFormValidation";

function UpdateLeaveModel(props) {
  const [loader, setLoader] = useState(false);
  const { data, OnClose } = props;

  const [leaveTypes, setLeaveTypes] = useState([]);
  const [newLeaveType, setNewLeaveType] = useState({
    type: "",
    annual_days: "",
  });

  const initialValues = {
    // Leave Types
    type: "",
    annual_days: "",
  };

  const validationSchema = {
    type: [{ type: "required", message: "Leave type name is required" }],
    annual_days: [{ type: "required", message: "Number of days is required" }],
  };

  useEffect(() => {
    if (data) {
      setNewLeaveType({
        id: data.id,
        type: data.type || "",
        annual_days: data.annual_days || "",
      });
    }
  }, [data]);

  const getLeaveDetails = async () => {
    try {
      const response = await axiosInstance.get(`/setting/leave`);
      setLeaveTypes(response.data?.data || []);
    } catch (error) {
      console.log(error);
    } finally {
      // alert
    }
  };
  useEffect(() => {
    getLeaveDetails();
  }, []);

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const handleSubmit = async () => {
    const isValid = formValidation(["type", "annual_days"], newLeaveType);
    console.log(isValid);
    if (!isValid) {
      console.error("Please fill all required fields for the leave type.");
      return;
    }
    setLoader(true);
    try {
      const { type, annual_days } = newLeaveType;

      if (!data?.id) {
        console.error("Missing ID for update.");
        return;
      }

      const resp = await axiosInstance.put(`/setting/leave/${data.id}`, {
        type,
        annual_days,
      });

      if (resp.status === 200) {
        OnClose(); // success
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  return (
    <>
      <div className="w-full">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <Input
              className="w-full"
              placeholder="Leave Type Name"
              value={newLeaveType.type}
              onChange={(e) =>
                setNewLeaveType({ ...newLeaveType, type: e.target.value })
              }
            />
            {errors.type && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.type}</p>
            )}
          </div>
          <div>
            <Input
              className="w-full"
              type="number"
              placeholder="Annual Days"
              value={newLeaveType.annual_days}
              onChange={(e) =>
                setNewLeaveType({
                  ...newLeaveType,
                  annual_days: parseInt(e.target.value) || 0,
                })
              }
            />
            {errors.annual_days && (
              <p className="mt-1.5 text-xs text-lp-danger">{errors.annual_days}</p>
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
            {loader ? "Saving..." : "Update leave"}
          </Button>
        </div>
      </div>
    </>
  );
}

export default UpdateLeaveModel;
