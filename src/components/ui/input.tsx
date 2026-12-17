import * as React from "react";
import { cn } from "@/lib/utils";

/** Dark-themed text/number/date input matching GigScene tokens. */
export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type = "text", ...props }, ref) => {
  return (
    <input
      ref={ref}
      type={type}
      className={cn(
        "flex h-11 w-full rounded-xl border border-[#26262C] bg-[#0B0B0D] px-3.5 py-2 text-sm text-[#F4F4EF] placeholder:text-[#9A9AA3]/60 transition-colors focus-visible:border-[#C6FF3D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]/25 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
});
Input.displayName = "Input";

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("text-xs font-medium text-[#9A9AA3]", className)}
      {...props}
    />
  );
}
