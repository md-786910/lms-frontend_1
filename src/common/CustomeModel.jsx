import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Users } from "lucide-react";

function CustomeModel({
  open,
  title = "Update item",
  subtitle = "Make your changes below, then save to update it.",
  OnClose,
  icon = <Users className="h-4 w-4" />,
  tone = "slate",
  children,
}) {
  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) OnClose(null);
      }}
    >
      <DialogContent
        className="max-h-[90vh] w-[calc(100vw-2rem)] max-w-[680px] gap-0 overflow-y-auto rounded-xl p-0"
        aria-describedby={undefined}
      >
        <DialogHeader className="border-b border-lp-border bg-lp-surface px-5 py-4">
          <DialogTitle className="flex items-center gap-3 text-[15px] font-semibold leading-6 text-lp-ink">
            <span
              className={`lp-icontile lp-tone--${tone} [&_svg]:!h-[18px] [&_svg]:!w-[18px]`}
              aria-hidden="true"
            >
              {icon}
            </span>
            <span className="min-w-0">
              <span className="block first-letter:uppercase">{title}</span>
              {subtitle && (
                <span className="mt-0.5 block text-[13px] font-normal leading-[18px] text-lp-ink-muted">
                  {subtitle}
                </span>
              )}
            </span>
          </DialogTitle>
        </DialogHeader>
        <div className="bg-lp-canvas/50 px-5 py-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
}

export default CustomeModel;
