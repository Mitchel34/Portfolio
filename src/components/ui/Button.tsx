import React from "react";

import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline";

const base =
  "action disabled:pointer-events-none disabled:opacity-60";

const variants: Record<ButtonVariant, string> = {
  primary: "action-primary",
  outline: "action-outline",
};

/** Class string for anchors styled as buttons. One filled (primary) button per view. */
export function buttonClass(variant: ButtonVariant = "primary", className?: string) {
  return cn(base, variants[variant], className);
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", type = "button", ...props }, ref) => {
    return <button ref={ref} type={type} className={buttonClass(variant, className)} {...props} />;
  },
);
Button.displayName = "Button";
