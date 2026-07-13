import { Badge } from "@/components/ui/badge";

type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  body?: string;
  tone?: "light" | "dark";
  align?: "left" | "center";
  className?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  body,
  tone = "light",
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const dark = tone === "dark";

  return (
    <div
      className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}
    >
      {eyebrow ? (
        <Badge
          className={dark ? "border-white/12 bg-white/[0.06] text-off-white/78" : ""}
          tone="red"
        >
          {eyebrow}
        </Badge>
      ) : null}
      <h2
        className={`mt-4 text-2xl font-semibold leading-tight tracking-[-0.025em] md:text-4xl ${
          dark ? "text-off-white" : "text-charcoal"
        }`}
      >
        {title}
      </h2>
      {body ? (
        <p
          className={`mt-4 text-base leading-7 md:text-lg ${
            dark ? "text-off-white/66" : "text-charcoal/64"
          }`}
        >
          {body}
        </p>
      ) : null}
    </div>
  );
}
