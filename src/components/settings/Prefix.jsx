import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SectionHeader } from "@/components/kit";
import { Label } from "@/components/ui/label";
import "react-quill/dist/quill.snow.css";
import { Settings as SettingsIcon, Save, Hash } from "lucide-react";
import axiosInstance from "../../api/axiosInstance";

function Prefix({ value }) {
  const [errors, setErrors] = useState({});

  const [loader, setLoader] = useState(false);
  const [prefixList, setPrifixList] = useState([]);

  const handleSave = async () => {
    let isValid = true;
    const newErrors = {};

    prefixList.forEach((pre) => {
      if (!pre.name || pre.name.trim() === "") {
        isValid = false;
        newErrors[pre.id] = {
          name: "Prefix is required",
        };
      }
    });

    setErrors(newErrors);

    if (!isValid) {
      console.error("Please fill all required fields for the prefix.");
      return;
    }

    if (prefixList.length === 0) return;
    setLoader(true);
    try {
      if (prefixList?.length == 0) {
        return;
      }
      const newPrefix = prefixList?.map((pre) => ({
        prefix: pre?.prefix,
        id: pre?.id,
      }));

      const resp = await axiosInstance.put("/setting/prefix", newPrefix);
      if (resp.status == 200) {
        getPrefixDetails();
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoader(false);
    }
  };

  const handlePrefixChange = (id, newValue) => {
    const updatedPrefixList = [...prefixList];
    const index = updatedPrefixList.findIndex((pref) => pref.id === id);
    if (index !== -1) {
      updatedPrefixList[index].prefix = newValue;
      console.log(updatedPrefixList);
      setPrifixList(updatedPrefixList);
    } else {
      console.error("Prefix with given id not found");
    }
  };

  const getPrefixDetails = async () => {
    try {
      const response = await axiosInstance.get("/setting/prefix");
      if (response.status === 200) {
        const data = response.data?.data;
        setPrifixList(data);
      } else {
        // Handle error response
      }
    } catch (error) {}
  };

  useEffect(() => {
    getPrefixDetails();
  }, []);

  return (
    <>
      {/* Prefix & Currency Settings */}
      <Card className="overflow-hidden shadow-xs">
        <SectionHeader
          className="border-b border-lp-border"
          tone="sky"
          icon={Hash}
          title="Employee ID prefix"
          subtitle="The letters each department's employee numbers start with."
        />
        <CardContent className="space-y-3 p-4">
          {prefixList?.map((pref, index) => (
              <div
                key={pref?.id ?? index}
                className="grid grid-cols-1 gap-4 rounded-lg border border-lp-border bg-lp-surface p-4 sm:grid-cols-2"
              >
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`empPrefix-${pref?.id ?? index}`} className="text-[13px] font-medium text-lp-ink">Department</Label>
                  <Input id={`empPrefix-${pref?.id ?? index}`} className="w-full bg-lp-canvas" readOnly value={pref?.name || ""} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={`salaryPrefix-${pref?.id ?? index}`} className="text-[13px] font-medium text-lp-ink">Prefix</Label>
                  <Input
                    className="w-full"
                    id={`salaryPrefix-${pref?.id ?? index}`}
                    value={pref?.prefix || ""}
                    name="prefix"
                    onChange={(e) =>
                      handlePrefixChange(pref?.id, e.target.value)
                    }
                  />
                  {errors[pref?.id]?.name && (
                    <p className="mt-1.5 text-xs text-lp-danger">
                      {errors[pref?.id].name}
                    </p>
                  )}
                </div>
              </div>
          ))}
        </CardContent>
        <div className="flex flex-col-reverse gap-2 border-t border-lp-border bg-lp-canvas px-4 py-4 sm:flex-row sm:justify-end">
          <Button
            onClick={() => handleSave("Prefix")}
            disabled={loader}
            className="w-full sm:w-auto"
          >
            <Save className="h-4 w-4" />
            {loader ? "Saving..." : "Save prefix settings"}
          </Button>
        </div>
      </Card>
    </>
  );
}

export default Prefix;
