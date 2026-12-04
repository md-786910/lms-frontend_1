import { Loader2 } from "lucide-react";

const LoadingSpinner = () => {
  return (
    <div className="flex min-h-screen items-center justify-center bg-lp-canvas">
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="h-7 w-7 animate-spin text-lp-primary" />
        <p className="text-sm text-lp-ink-muted">Loading...</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
