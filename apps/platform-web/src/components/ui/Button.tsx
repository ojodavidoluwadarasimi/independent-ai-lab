import type { ButtonHTMLAttributes } from "react";
import { Link, type LinkProps } from "react-router-dom";
import { cn } from "../../utils/cn";

type Variant = "primary" | "default" | "ghost";
const cls = (variant: Variant, small?: boolean, extra?: string) => cn("btn", variant === "primary" && "primary", variant === "ghost" && "ghost", small && "small", extra);

export function Button({ variant = "default", small, className, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean }) {
  return <button type="button" className={cls(variant, small, className)} {...rest} />;
}

export function ButtonLink({ variant = "default", small, className, ...rest }: LinkProps & { variant?: Variant; small?: boolean }) {
  return <Link className={cls(variant, small, className)} {...rest} />;
}
