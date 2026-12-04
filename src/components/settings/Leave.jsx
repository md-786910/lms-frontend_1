import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader, IconTile, FriendlyEmpty } from "@/components/kit";
import "react-quill/dist/quill.snow.css";
import {
  CalendarClock,
  Settings as SettingsIcon,
  Plus,
  Edit3,
  Trash2,
  PartyPopper,
} from "lucide-react";
import axiosInstance from "../../api/axiosInstance";
import ConfirmFn from "../../utility/confirmFn";
import CustomeModel from "../../common/CustomeModel";
import UpdateLeaveModel from "./departments/UpdateLeaveModel";
import { useFormValidation } from "../../hooks/useFormValidation";
import NoDataFound from "../../common/NoDataFound";

// Floating leave (restricted holidays) allowed per year; matches FLOATING_LEAVE_LIMIT in the backend.
const FLOATING_LEAVE_DAYS_PER_YEAR = 2;

function Leave({ value }) {
  const [loader, setLoader] = useState(false);
  const [leaveTypes, setLeaveTypes] = useState([]);

  const [newLeaveType, setNewLeaveType] = useState({
    type: "",
    annual_days: "",
  });

  const [selectedDesignation, setSelectedDesignation] = useState(null);

  const initialValues = {
    // Leave Types
    type: "",
    annual_days: "",
  };

  const validationSchema = {
    type: [{ type: "required", message: "Leave type name is required" }],
    annual_days: [{ type: "required", message: "Number of days is required" }],
  };

  const { errors, formValidation } = useFormValidation(
    initialValues,
    validationSchema
  );

  const addLeaveType = async () => {
    const isValid = formValidation(["type", "annual_days"], newLeaveType);
    console.log(isValid);
    if (!isValid) {
      console.error("Please fill all required fields for the leave type.");
      return;
    }
    setLoader(true);
    try {
      const { type, annual_days } = newLeaveType;
      const resp = await axiosInstance.post("/setting/leave", {
        type,
        annual_days,
      });

      if (resp.status === 200) {
        getLeaveDetails();
        setNewLeaveType({ type: "", annual_days: "" });
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  const getLeaveDetails = async () => {
    try {
      const response = await axiosInstance.get(`/setting/leave`);
      if (response.status === 200) {
        setLeaveTypes(response.data?.data || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      // alert
    }
  };
  useEffect(() => {
    getLeaveDetails();
  }, []);

  return (
    <>
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="green"
          icon={CalendarClock}
          title="Leave types"
          subtitle="The kinds of leave people can take and how many days a year."
        />
        <CardContent className="space-y-4 p-4">
          {/* Add New Leave Type */}
          <div className={"lp-tone--green rounded-xl border border-[var(--t-border)] bg-[var(--t-soft)] p-4"}>
            <h3 className="mb-3 text-sm font-semibold text-[var(--t-ink)]">
              Add a new leave type
            </h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
            <div className="mt-3 flex justify-end">
              <Button
                onClick={addLeaveType}
                disabled={loader}
                className="w-full sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                {loader ? "Saving..." : "Save leave type"}
              </Button>
            </div>
          </div>

          {/* Existing Leave Types */}
          <div className="overflow-hidden rounded-lg border border-lp-border empty:hidden">
            {leaveTypes.map((leave) => (
              <div
                key={leave.id}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-lp-border bg-lp-surface px-4 py-2.5 last:border-b-0 hover:bg-lp-canvas"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <IconTile tone="green" icon={CalendarClock} size="sm" />
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-lp-ink">{leave.type}</h4>
                    <div className="mt-0.5 text-xs text-lp-ink-subtle">
                      <span>Annual Days: {leave.annual_days}</span>
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedDesignation(leave)}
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
                              `/setting/leave/${leave.id}`
                            );
                            if (resp.status === 200) {
                              getLeaveDetails();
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
            <div className="flex flex-wrap items-center justify-between gap-3 bg-lp-surface px-4 py-2.5 hover:bg-lp-canvas">
              <div className="flex min-w-0 items-center gap-3">
                <IconTile tone="violet" icon={PartyPopper} size="sm" />
                <div className="min-w-0">
                  <h4 className="text-sm font-semibold text-lp-ink">Floating Leave</h4>
                  <div className="mt-0.5 text-xs text-lp-ink-subtle">
                    <span>Annual Days: {FLOATING_LEAVE_DAYS_PER_YEAR}</span>
                    <span> · Restricted holidays · not deducted from leave balance</span>
                  </div>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-lp-sunken px-2.5 py-1 text-xs font-medium text-lp-ink-muted">
                Fixed by policy
              </span>
            </div>
          </div>
          {leaveTypes?.length == 0 && (
            <FriendlyEmpty
              tone="green"
              icon={CalendarClock}
              title="No leave types yet"
              description="Add a leave type above, like Casual or Sick leave, with its yearly days."
            />
          )}
        </CardContent>
      </Card>

      {/* Update Designation Dialog */}
      {selectedDesignation && (
        <CustomeModel
          open={!!selectedDesignation}
          title="Update Leave"
          OnClose={() => setSelectedDesignation(null)}
        >
          <UpdateLeaveModel
            data={selectedDesignation}
            OnClose={() => {
              setSelectedDesignation(null);
              getLeaveDetails();
            }}
          />
        </CustomeModel>
      )}
    </>
  );
}

export default Leave;
