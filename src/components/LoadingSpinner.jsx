import { Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const LoadingSpinner = ({ fullScreen = false, label = "Loading..." }) => {
  return (
    <div
      className={
        fullScreen
          ? "flex min-h-screen items-center justify-center bg-lp-canvas"
          : "flex min-h-[240px] w-full items-center justify-center py-12"
      }
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-lp-border bg-lp-surface shadow-xs">
          <Loader2 className="h-5 w-5 animate-spin text-lp-primary" />
        </div>
        <p className="text-[13px] font-medium text-lp-ink-muted">{label}</p>
      </div>
    </div>
  );
};

export const TableSkeleton = ({ rows = 5, columns = 5 }) => (
  <div className="space-y-2.5 p-4" role="status" aria-label="Loading table data">
    {Array.from({ length: rows }).map((_, rIdx) => (
      <div key={rIdx} className="flex items-center gap-4 py-1.5">
        {Array.from({ length: columns }).map((_, cIdx) => (
          <Skeleton
            key={cIdx}
            className={`h-4 rounded-md bg-lp-sunken ${
              cIdx === 0 ? "w-1/4" : cIdx === columns - 1 ? "w-16 ml-auto" : "flex-1"
            }`}
          />
        ))}
      </div>
    ))}
  </div>
);

export const CardGridSkeleton = ({ count = 4, className = "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" }) => (
  <div className={className} role="status" aria-label="Loading summary">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="rounded-lg border border-lp-border bg-lp-surface p-4 shadow-xs"
      >
        <div className="flex items-center justify-between">
          <Skeleton className="h-3.5 w-24 bg-lp-sunken" />
          <Skeleton className="h-9 w-9 rounded-md bg-lp-sunken" />
        </div>
        <Skeleton className="mt-3 h-7 w-16 bg-lp-sunken" />
        <Skeleton className="mt-2 h-3 w-28 bg-lp-sunken" />
      </div>
    ))}
  </div>
);

export default LoadingSpinner;
