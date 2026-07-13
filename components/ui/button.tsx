import Link from "next/link";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

type ButtonProps = {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  className?: string;
};

const variants: Record<ButtonVariant, string> = {
  primary:
    "border-medical-red bg-medical-red text-off-white shadow-[0_10px_30px_rgba(178,51,47,0.2)] hover:border-[#c8403b] hover:bg-[#c8403b]",
  secondary:
    "border-field-olive bg-field-olive text-off-white hover:border-[#60724d] hover:bg-[#60724d]",
  outline:
    "border-charcoal/20 bg-transparent text-charcoal hover:border-charcoal/35 hover:bg-charcoal/[0.06]",
  ghost:
    "border-transparent bg-transparent text-charcoal hover:bg-charcoal/[0.06]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "min-h-10 px-4 text-sm",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-base",
};

export function Button({
  children,
  href,
  onClick,
  type = "button",
  variant = "primary",
  size = "md",
  disabled = false,
  className = "",
}: ButtonProps) {
  const classes = [
    "inline-flex items-center justify-center rounded-lg border font-semibold transition-colors duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted-gold",
    variants[variant],
    sizes[size],
    disabled ? "pointer-events-none cursor-not-allowed opacity-55" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  if (href) {
    if (disabled) {
      return (
        <span aria-disabled="true" className={classes}>
          {children}
        </span>
      );
    }

    return (
      <Link className={classes} href={href}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} disabled={disabled} type={type} onClick={onClick}>
      {children}
    </button>
  );
}
