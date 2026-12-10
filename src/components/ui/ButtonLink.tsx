import { Link, type LinkProps } from "react-router-dom";
import type { ButtonProps } from "./Button";

type ButtonLinkProps = LinkProps & Pick<ButtonProps, "variant" | "size">;

export function ButtonLink({ variant = "primary", size = "md", className = "", ...props }: ButtonLinkProps) {
  return <Link {...props} className={`button button-${variant} button-${size} ${className}`} />;
}
