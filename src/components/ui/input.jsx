import * as React from "react"

import { cn } from "@/lib/utils"

const Input = React.forwardRef(({ className, type, ...props }, ref) => {
  return (
    <input
      type={type}
      className={cn(
        "flex h-10 w-full rounded-md border border-lp-border-strong bg-lp-surface px-3 py-2 text-sm text-lp-ink shadow-xs transition-[border-color,box-shadow] duration-150 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-lp-ink placeholder:text-lp-ink-subtle focus-visible:outline-none focus:border-lp-focus focus:shadow-[0_0_0_3px_var(--lp-primary-soft)] disabled:cursor-not-allowed disabled:bg-lp-sunken disabled:opacity-70",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Input.displayName = "Input"

export { Input }