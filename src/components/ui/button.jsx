import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  // LeanPort .lp-btn — 1px border, radius-md, weight 500, .15s colour transitions
  "lp-button inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md border border-transparent text-sm font-medium transition-[background-color,border-color,color,box-shadow] duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lp-focus disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        // .lp-btn--primary
        default:
          "bg-lp-primary text-white shadow-[0_1px_2px_rgba(37,99,235,.25)] hover:bg-lp-primary-hover",
        // .lp-btn--danger
        destructive:
          "bg-lp-danger text-white hover:bg-lp-danger-hover",
        // .lp-btn--secondary
        outline:
          "border-lp-border bg-lp-surface text-lp-ink shadow-xs hover:bg-lp-hover hover:border-lp-border-strong",
        secondary:
          "border-lp-border bg-lp-surface text-lp-ink shadow-xs hover:bg-lp-hover hover:border-lp-border-strong",
        // .lp-btn--ghost
        ghost: "bg-transparent text-lp-ink-muted hover:bg-lp-hover hover:text-lp-ink",
        // .lp-btn--link
        link: "h-auto px-0 text-lp-primary-ink hover:underline",
        danger: "bg-lp-danger text-white hover:bg-lp-danger-hover",
      },
      size: {
        default: "h-10 px-4 text-sm",          // .lp-btn--md (40px)
        sm: "lp-button--sm h-8 rounded-sm px-3 text-[13px]", // .lp-btn--sm (32px, radius-sm)
        lg: "h-11 px-5 text-[15px]",           // .lp-btn--lg (44px)
        icon: "h-10 w-10 p-0",                 // .lp-iconbtn--md
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
