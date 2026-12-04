import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex min-h-[22px] items-center gap-1 whitespace-nowrap rounded-full border border-transparent px-2.5 py-0.5 text-xs font-medium transition-colors focus:outline-none focus-visible:outline-2 focus-visible:outline-lp-focus",
  {
    variants: {
      variant: {
        default:
          "bg-lp-primary-soft text-lp-primary-ink",
        secondary:
          "bg-lp-sunken text-lp-ink-muted",
        destructive:
          "bg-lp-danger-soft text-lp-danger",
        outline: "border-lp-border bg-lp-surface text-lp-ink-muted",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };