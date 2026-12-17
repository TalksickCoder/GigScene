import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C6FF3D]/60 cursor-pointer",
  {
    variants: {
      variant: {
        primary:
          "bg-[#C6FF3D] text-[#0B0B0D] hover:brightness-95 shadow-[0_0_24px_rgba(198,255,61,0.18)]",
        secondary:
          "bg-[#151519] text-[#F4F4EF] border border-[#26262C] hover:border-[#3A3A44] hover:bg-[#1C1C22]",
        ghost: "text-[#9A9AA3] hover:text-[#F4F4EF] hover:bg-[#151519]",
        danger:
          "bg-[#FF6B5E]/15 text-[#FF6B5E] border border-[#FF6B5E]/30 hover:bg-[#FF6B5E]/25",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-11 px-5 text-sm",
        lg: "h-12 px-6 text-base",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
