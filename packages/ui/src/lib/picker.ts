import { popupMotion } from "./motion";
import { cn } from "./utils";

/** The popover surface for pickers that open a panel (DatePicker, DateRangePicker, ColorPicker). */
export const pickerPopoverClass = cn(
  "z-50 w-auto origin-(--kb-popover-content-transform-origin) frame-lg frame-inset-1 bg-popover p-1 text-popover-foreground shadow-surface outline-none",
  popupMotion,
);
