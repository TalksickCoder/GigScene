import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium tracking-wide",
  {
    variants: {
      variant: {
        neutral: "bg-[#1C1C22] text-[#9A9AA3] border border-[#26262C]",
        lime: "bg-[#C6FF3D]/12 text-[#C6FF3D] border border-[#C6FF3D]/30",
        coral: "bg-[#FF6B5E]/12 text-[#FF6B5E] border border-[#FF6B5E]/30",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant, className }))} {...props} />;
}
