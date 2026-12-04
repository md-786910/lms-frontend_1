import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[96px] w-full rounded-md border border-lp-border-strong bg-lp-surface px-3 py-2.5 text-sm leading-5 text-lp-ink shadow-xs outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-lp-ink-subtle focus:border-lp-focus focus:shadow-[0_0_0_3px_var(--lp-primary-soft)] disabled:cursor-not-allowed disabled:bg-lp-sunken disabled:opacity-70",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }