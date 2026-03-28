"use client";

import { cn } from "@/lib/utils";
import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  unit?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, unit, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-[11px] font-medium tracking-widest uppercase text-white/50"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            className={cn(
              "w-full bg-white/[0.03] border border-white/10 text-white placeholder:text-white/20",
              "px-4 py-3 text-sm font-light",
              "focus:outline-none focus:border-[#C9A84C]/50 focus:bg-white/[0.05]",
              "transition-colors duration-200",
              unit && "pr-12",
              error && "border-red-500/50",
              className
            )}
            {...props}
          />
          {unit && (
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/30 font-mono">
              {unit}
            </span>
          )}
        </div>
        {hint && !error && (
          <p className="text-[11px] text-white/30">{hint}</p>
        )}
        {error && (
          <p className="text-[11px] text-red-400">{error}</p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";
export default Input;
