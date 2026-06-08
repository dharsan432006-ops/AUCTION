import { cn } from "@/lib/utils";

interface BadgeProps {
  variant?: "default" | "success" | "warning" | "danger" | "info";
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "default", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        {
          "bg-gray-800 text-gray-300": variant === "default",
          "bg-green-900/50 text-green-400": variant === "success",
          "bg-yellow-900/50 text-yellow-400": variant === "warning",
          "bg-red-900/50 text-red-400": variant === "danger",
          "bg-blue-900/50 text-blue-400": variant === "info",
        },
        className
      )}
    >
      {children}
    </span>
  );
}
