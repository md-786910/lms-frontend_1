import { cn } from "@/lib/utils"

function Skeleton({ className, ...props }) {
  return (
    <div
      className={cn("animate-pulse rounded-xs bg-lp-sunken", className)}
      {...props}
    />
  )
}

export { Skeleton }