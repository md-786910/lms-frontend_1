import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { DayPicker } from "react-day-picker";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

function Calendar({
  className,
  classNames,
  showOutsideDays = true,
  ...props
}) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("p-3", className)}
      classNames={{
        months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
        month: "space-y-4",
        caption: "flex justify-center pt-1 relative items-center",
        caption_label: "text-[15px] font-semibold text-lp-ink",
        nav: "space-x-1 flex items-center",
        nav_button: cn(
          buttonVariants({ variant: "outline" }),
          "h-8 w-8 rounded-sm bg-transparent p-0 text-lp-ink-muted"
        ),
        nav_button_previous: "absolute left-1",
        nav_button_next: "absolute right-1",
        table: "w-full border-collapse space-y-1",
        head_row: "flex",
        head_cell:
          "text-lp-ink-subtle rounded-md w-9 text-2xs font-semibold",
        row: "flex w-full mt-2",
        cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-lp-hover [&:has([aria-selected])]:bg-lp-primary-soft first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",
        day: cn(
          buttonVariants({ variant: "ghost" }),
          "h-9 w-9 rounded-md p-0 font-normal tabular-nums text-lp-ink aria-selected:opacity-100"
        ),
        day_range_end: "day-range-end",
        day_selected:
          "bg-lp-primary text-white hover:bg-lp-primary-hover hover:text-white",
        day_today: "border border-lp-primary font-bold text-lp-primary-ink",
        day_outside:
          "day-outside text-lp-ink-subtle opacity-50 aria-selected:bg-lp-hover aria-selected:text-lp-ink-subtle aria-selected:opacity-30",
        day_disabled: "text-lp-ink-subtle opacity-50",
        day_range_middle:
          "aria-selected:bg-lp-primary-soft aria-selected:text-lp-primary-ink",
        day_hidden: "invisible",
        ...classNames,
      }}
      components={{
        IconLeft: () => <ChevronLeft className="h-4 w-4" />,
        IconRight: () => <ChevronRight className="h-4 w-4" />,
      }}
      {...props}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };