import { useTheme } from "next-themes"
import { Toaster as Sonner, toast } from "sonner"

const Toaster = ({ ...props }) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:rounded-lg group-[.toaster]:border-lp-border group-[.toaster]:bg-lp-surface group-[.toaster]:p-4 group-[.toaster]:text-lp-ink group-[.toaster]:shadow-md group-[.toaster]:font-sans [&_[data-title]]:font-semibold",
          description: "group-[.toast]:text-[13px] group-[.toast]:leading-[18px] group-[.toast]:text-lp-ink-muted",
          actionButton:
            "group-[.toast]:rounded-sm group-[.toast]:bg-lp-primary group-[.toast]:text-white",
          cancelButton:
            "group-[.toast]:rounded-sm group-[.toast]:bg-lp-sunken group-[.toast]:text-lp-ink-muted",
        },
      }}
      {...props}
    />
  )
}

export { Toaster, toast }