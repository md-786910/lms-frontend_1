import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { empProfileApi } from "../../../api/employee/profile";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { SectionHeader, FriendlyEmpty } from "@/components/kit";
import { LockKeyhole, HeartPulse } from "lucide-react";

function PersonalInfo() {
  const [personalInfo, setPersonalInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPersonalInfo = async () => {
      try {
        const resp = await empProfileApi.getPersonal();
        if (resp?.status === 200) {
          setPersonalInfo(resp.data?.data || {});
        }
      } catch (error) {
        console.error("Error fetching personal info:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPersonalInfo();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!personalInfo) {
    return <FriendlyEmpty tone="pink" icon={HeartPulse} title="No personal details yet" description="Emergency contact and health details will appear here once added." />;
  }

  return (
    <section className="space-y-4">
      <SectionHeader
        tone="pink"
        icon={HeartPulse}
        title="Personal information"
        subtitle="Emergency contact and health details."
        className="!px-0 !pt-0 !pb-4 border-b border-lp-border"
      />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Emergency contact name</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {personalInfo.emergency_contact_person || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Emergency contact phone</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {personalInfo.emergency_contact_number || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Relationship</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {personalInfo.emergency_contact_relationship || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Blood group</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {personalInfo.blood_group || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Medical conditions</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
          {personalInfo.medical_conditions || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Hobbies & interests</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
          {personalInfo.hobbies || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </div>
    </section>
  );
}

export default PersonalInfo;
