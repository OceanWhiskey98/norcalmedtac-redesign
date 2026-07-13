type BadgeTone = "olive" | "red" | "gold" | "graphite" | "neutral";

type BadgeProps = {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
};

const tones: Record<BadgeTone, string> = {
  olive: "border-field-olive/20 bg-field-olive/10 text-field-olive",
  red: "border-medical-red/20 bg-medical-red/10 text-medical-red",
  gold: "border-muted-gold/35 bg-muted-gold/18 text-charcoal",
  graphite: "border-graphite bg-graphite text-white",
  neutral: "border-charcoal/12 bg-charcoal/[0.055] text-charcoal",
};

export function Badge({ children, tone = "neutral", className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex w-fit items-center rounded-md border px-2.5 py-1 text-xs font-semibold tracking-[0.06em] ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
