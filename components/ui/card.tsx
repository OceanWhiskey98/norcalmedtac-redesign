type CardProps = {
  children: React.ReactNode;
  className?: string;
  variant?: "surface" | "interactive" | "dark";
};

const variants = {
  surface: "border-charcoal/10 bg-white shadow-[0_12px_36px_rgba(24,26,27,0.06)]",
  interactive:
    "border-charcoal/10 bg-white shadow-[0_12px_36px_rgba(24,26,27,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-charcoal/20 hover:shadow-[0_18px_42px_rgba(24,26,27,0.12)]",
  dark: "border-white/12 bg-white/[0.055] text-off-white shadow-[0_18px_50px_rgba(0,0,0,0.16)]",
};

export function Card({ children, className = "", variant = "surface" }: CardProps) {
  return (
    <article
      className={`group rounded-xl border ${variants[variant]} ${className}`}
    >
      {children}
    </article>
  );
}
