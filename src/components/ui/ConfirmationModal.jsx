
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

const ConfirmationModal = ({
  open,
  onClose,
  onConfirm,
  message = "Are you sure you want to delete employee",
}) => {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold leading-[26px] text-left">Are you sure you want to Suspend this employee?</DialogTitle>    
        </DialogHeader>
        <div className="text-sm text-lp-ink-muted">{message}</div>
        <div className="-mx-6 -mb-6 mt-2 flex flex-col-reverse gap-2 border-t border-lp-border px-6 py-4 sm:flex-row sm:justify-end [&>button]:w-full sm:[&>button]:w-auto">
          <Button variant="outline" onClick={() => onClose(false)}>
            No
          </Button>
          <Button
            variant="destructive"
            onClick={() => {
              onConfirm();
              onClose(false);
            }}
          >
            Yes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmationModal;
