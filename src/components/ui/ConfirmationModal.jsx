import { AlertTriangle, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const ConfirmationModal = ({
  open,
  onClose,
  onConfirm,
  title = "Confirm action",
  message = "Are you sure you want to proceed with this action?",
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "destructive",
  tone = "red",
  icon: Icon = AlertTriangle,
  loading = false,
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-xl p-0">
        <DialogHeader className="border-b border-lp-border bg-lp-surface px-5 py-4">
          <div className="flex items-start gap-3">
            <span
              className={`lp-icontile lp-tone--${tone} mt-0.5`}
              aria-hidden="true"
            >
              <Icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="text-[15px] font-semibold leading-[22px] text-lp-ink">
                {title}
              </DialogTitle>
              <DialogDescription className="mt-1 text-[13px] leading-[19px] text-lp-ink-muted">
                {message}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <DialogFooter className="bg-lp-canvas px-5 py-3.5 sm:justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9"
            disabled={loading}
            onClick={() => onClose(false)}
          >
            {cancelText}
          </Button>
          <Button
            type="button"
            variant={variant}
            size="sm"
            className="h-9 gap-1.5"
            disabled={loading}
            onClick={() => {
              onConfirm();
              onClose(false);
            }}
          >
            {loading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            {confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmationModal;
