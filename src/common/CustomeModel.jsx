import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users, Settings as SettingsIcon } from "lucide-react";
function CustomeModel({
  open,
  title = "update document",
  OnClose,
  icon = <Users className="h-5 w-5" />,
  children,
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(open) => {
        if (!open) OnClose(null);
      }}
    >
      <DialogContent
        className="max-h-[90vh] w-[calc(100vw-2rem)] max-w-[720px] gap-0 overflow-y-auto rounded-xl p-0"
        aria-describedby={undefined}
      >
        <DialogHeader className="border-b border-lp-border bg-lp-canvas px-4 pt-4 pb-4">
          <DialogTitle className="flex items-center gap-3 text-[15px] font-semibold leading-6 text-lp-ink">
            <span className="lp-icontile lp-tone--slate [&_svg]:!h-[18px] [&_svg]:!w-[18px]" aria-hidden="true">
              {icon}
            </span>
            <span className="min-w-0">
              <span className="block first-letter:uppercase">{title}</span>
              <span className="mt-0.5 block text-[13px] font-normal leading-[18px] text-lp-ink-muted">
                Make your changes below, then save to update it.
              </span>
            </span>
          </DialogTitle>
        </DialogHeader>
        <div className="px-4 py-3">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default CustomeModel;
