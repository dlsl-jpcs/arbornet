import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Icon } from "./Icon";

export type ButtonVariant = "primary" | "secondary" | "on-dark" | "on-dark-outline";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-action text-on-dark hover:bg-[#3d5430]",
  secondary: "border-[1.5px] border-action text-accent hover:bg-action/10",
  "on-dark": "bg-page text-primary hover:bg-card",
  "on-dark-outline": "border-[1.5px] border-on-dark text-on-dark hover:bg-on-dark/10",
};

type ButtonProps = {
  href?: string;
  variant?: ButtonVariant;
  arrow?: boolean;
  fullWidth?: boolean;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

export function Button({
  href,
  variant = "primary",
  arrow = true,
  fullWidth,
  children,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  const classes = [
    "inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-7 py-3.5",
    "font-heading text-base font-semibold leading-none tracking-[0.01em] transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-70",
    VARIANTS[variant],
    fullWidth ? "w-full" : "",
    className,
  ].join(" ");
  const content = (
    <>
      <span>{children}</span>
      {arrow && <Icon name="arrow-right" size={20} />}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    );
  }
  return (
    <button type={type} className={classes} {...rest}>
      {content}
    </button>
  );
}
