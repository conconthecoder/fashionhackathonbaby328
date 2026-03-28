"use client";

import { cn } from "@/lib/utils";
import { type ButtonHTMLAttributes, forwardRef } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost" | "gold";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", loading, children, disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          "relative inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed",
          {
            // variants
            "bg-white text-black hover:bg-gray-100 active:scale-[0.98]":
              variant === "primary",
            "bg-transparent border border-white/20 text-white hover:border-white/40 hover:bg-white/5":
              variant === "secondary",
            "bg-transparent text-white/60 hover:text-white":
              variant === "ghost",
            "bg-[#C9A84C] text-black hover:bg-[#E8C97A] active:scale-[0.98] font-semibold tracking-wide":
              variant === "gold",
          },
          {
            // sizes
            "text-xs px-4 py-2 tracking-widest uppercase": size === "sm",
            "text-sm px-6 py-3 tracking-wider uppercase": size === "md",
            "text-sm px-8 py-4 tracking-widest uppercase": size === "lg",
          },
          className
        )}
        {...props}
      >
        {loading && (
          <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
export default Button;
