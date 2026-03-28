import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "gold" | "glass";
}

export default function Card({
  className,
  variant = "default",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative overflow-hidden transition-all duration-300",
        {
          "bg-[#111111] border border-white/[0.06] hover:border-white/10":
            variant === "default",
          "bg-[#C9A84C]/[0.03] border border-[#C9A84C]/20 hover:border-[#C9A84C]/40":
            variant === "gold",
          "bg-white/[0.02] border border-white/[0.06] backdrop-blur-xl":
            variant === "glass",
        },
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
