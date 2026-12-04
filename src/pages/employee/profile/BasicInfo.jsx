import React from "react";
import { useOutletContext } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { SectionHeader, FriendlyEmpty } from "@/components/kit";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { LockKeyhole, UserRound } from "lucide-react";

function BasicInfo() {
  const { basicInfo, loading } = useOutletContext();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!basicInfo) {
    return <FriendlyEmpty tone="teal" icon={UserRound} title="No details yet" description="Your basic details will appear here once HR adds them." />;
  }

  return (
    <section className="space-y-4">
      <SectionHeader
        tone="teal"
        icon={UserRound}
        title="Basic information"
        subtitle="Your name, contact details and personal identifiers."
        className="!px-0 !pt-0 !pb-4 border-b border-lp-border"
      />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label htmlFor="name" className="block text-xs font-medium text-lp-ink-subtle">Full name</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {basicInfo.first_name} {basicInfo.last_name}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label htmlFor="email" className="block text-xs font-medium text-lp-ink-subtle">Email address</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {basicInfo.email}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label htmlFor="phone" className="block text-xs font-medium text-lp-ink-subtle">Phone number</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {basicInfo.phone_number}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label htmlFor="dateOfBirth" className="block text-xs font-medium text-lp-ink-subtle">Date of birth</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {basicInfo.date_of_birth
            ? new Date(basicInfo.date_of_birth).toLocaleDateString()
            : "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Gender</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
          {basicInfo.gender || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Marital status</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
          {basicInfo.martial_status || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </div>
    </section>
  );
}

export default BasicInfo;
