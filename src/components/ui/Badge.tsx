import React from "react";

export type BadgeVariant =
  | "neutral"
  | "success"
  | "warning"
  | "critical";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  neutral: "bg-fundo text-grafite border-borda",
  success: "bg-primaria-light text-primaria border-primaria/25",
  warning: "bg-alerta-light text-alerta border-alerta/30",
  critical: "bg-critico-light text-critico border-critico/30",
};

export function Badge({
  variant = "neutral",
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-md border ${variantStyles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}
