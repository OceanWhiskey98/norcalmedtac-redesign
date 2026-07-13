type SectionTone = "light" | "warm" | "dark";
type SectionSpacing = "compact" | "default" | "feature";

type SectionProps = {
  children: React.ReactNode;
  id?: string;
  tone?: SectionTone;
  spacing?: SectionSpacing;
  className?: string;
};

const tones: Record<SectionTone, string> = {
  light: "bg-off-white text-charcoal",
  warm: "bg-charcoal/[0.035] text-charcoal",
  dark: "bg-charcoal text-off-white",
};

const spacingClasses: Record<SectionSpacing, string> = {
  compact: "py-12 md:py-16",
  default: "py-16 md:py-22 lg:py-24",
  feature: "py-20 md:py-28 lg:py-32",
};

export function Section({
  children,
  id,
  tone = "light",
  spacing = "default",
  className = "",
}: SectionProps) {
  return (
    <section id={id} className={`${tones[tone]} ${className}`}>
      <div className={`mx-auto w-full max-w-7xl px-5 sm:px-6 md:px-8 lg:px-10 ${spacingClasses[spacing]}`}>
        {children}
      </div>
    </section>
  );
}
