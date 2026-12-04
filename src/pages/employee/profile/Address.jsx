import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { empProfileApi } from "../../../api/employee/profile";
import LoadingSpinner from "../../../components/LoadingSpinner";
import { SectionHeader, FriendlyEmpty } from "@/components/kit";
import { LockKeyhole, MapPin } from "lucide-react";

function Address() {
  const [addressInfo, setAddressInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAddressInfo = async () => {
      try {
        const resp = await empProfileApi.getAddress();
        if (resp?.status === 200) {
          setAddressInfo(resp.data?.data || {});
        }
      } catch (error) {
        console.error("Error fetching address info:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAddressInfo();
  }, []);

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!addressInfo) {
    return <FriendlyEmpty tone="sky" icon={MapPin} title="No address on file" description="Your address will appear here once HR adds it." />;
  }
  console.log("====================================");
  console.log(addressInfo);
  console.log("====================================");
  return (
    <section className="space-y-4">
      <SectionHeader
        tone="sky"
        icon={MapPin}
        title="Address"
        subtitle="Current and permanent address on record."
        className="!px-0 !pt-0 !pb-4 border-b border-lp-border"
      />
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Street address</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {addressInfo.street || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">City</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {addressInfo.city || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">State</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {addressInfo.state || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">ZIP code</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-all text-sm font-medium tabular-nums text-lp-ink">
          {addressInfo.zip_code || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Country</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
          {/* {addressInfo.country || "N/A"} */}
          India
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-1 rounded-lg border border-lp-border bg-lp-canvas px-3 py-2.5">
        <label className="block text-xs font-medium text-lp-ink-subtle">Permanent address</label>
        <div className="group flex min-h-5 w-full items-center justify-between gap-2 break-words text-sm font-medium capitalize text-lp-ink">
           {addressInfo.permanent_address || "N/A"}
          <LockKeyhole className="h-3.5 w-3.5 shrink-0 text-lp-ink-subtle opacity-0 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </div>
    </section>
  );
}

export default Address;
