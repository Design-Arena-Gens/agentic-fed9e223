import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition-all focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-white hover:bg-accent/90 focus-visible:outline-accent shadow-[0_12px_30px_rgba(255,51,102,0.35)]",
        secondary:
          "bg-white/10 text-white hover:bg-white/15 focus-visible:outline-white/40 border border-white/10",
        ghost: "bg-transparent text-white/70 hover:bg-white/5 focus-visible:outline-white/20",
        outline:
          "border border-white/20 bg-transparent text-white hover:border-accent hover:text-accent focus-visible:outline-accent"
      },
      size: {
        default: "h-10 px-5",
        sm: "h-9 px-4 text-xs",
        lg: "h-12 px-6 text-base"
      }
    },
    defaultVariants: {
      variant: "primary",
      size: "default"
    }
  }
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
