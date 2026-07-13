import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Section } from "@/components/ui/section";

type PageHeroProps = {
  eyebrow: string;
  title: string;
  body: string;
  supportingText?: string;
  image?: string;
  imageAlt?: string;
  backgroundImage?: string;
  backgroundImageAlt?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
  compact?: boolean;
};

function BrandMediaFallback() {
  return (
    <div className="public-grid public-noise relative flex aspect-[4/3] min-h-72 overflow-hidden rounded-xl border border-white/12 bg-[#111314] p-6 sm:p-8">
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-field-olive/35" />
      <div className="absolute -right-6 -top-6 h-44 w-44 rounded-full border border-muted-gold/28" />
      <div className="absolute inset-x-8 top-1/2 h-px bg-gradient-to-r from-transparent via-medical-red/80 to-transparent" />
      <div className="relative mt-auto grid w-full gap-3 sm:grid-cols-3">
        {[
          ["01", "Medical"],
          ["02", "Firearms"],
          ["03", "Preparedness"],
        ].map(([number, label]) => (
          <div className="border-l border-white/16 pl-3" key={number}>
            <p className="font-mono text-[0.65rem] tracking-[0.16em] text-muted-gold">{number}</p>
            <p className="mt-1 font-display text-sm font-semibold uppercase tracking-[0.08em] text-off-white/82">
              {label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PageHero({
  eyebrow,
  title,
  body,
  supportingText,
  image,
  imageAlt,
  backgroundImage,
  backgroundImageAlt,
  actions,
  children,
  compact = false,
}: PageHeroProps) {
  return (
    <Section
      className="relative overflow-hidden border-b border-white/10 bg-charcoal"
      id="hero"
      spacing={compact ? "compact" : "feature"}
      tone="dark"
    >
      {backgroundImage ? (
        <>
          <Image
            fill
            priority
            alt={backgroundImageAlt || ""}
            className="object-cover object-center"
            sizes="100vw"
            src={backgroundImage}
          />
          <div className="pointer-events-none absolute inset-0 bg-charcoal/82" />
        </>
      ) : null}
      <div className="pointer-events-none absolute inset-0 public-grid opacity-50" />
      <div className="pointer-events-none absolute -left-28 top-12 h-72 w-72 rounded-full bg-field-olive/12 blur-3xl" />
      <div className="relative grid gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-14">
        <div className="max-w-3xl">
          <Badge className="border-medical-red/45 bg-medical-red/14 text-off-white" tone="red">
            {eyebrow}
          </Badge>
          <h1 className="mt-6 text-4xl font-semibold leading-[1.02] tracking-[-0.045em] text-off-white sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-off-white/70 md:text-xl">
            {body}
          </p>
          {supportingText ? (
            <p className="mt-4 max-w-2xl text-sm font-semibold leading-6 text-muted-gold/90">
              {supportingText}
            </p>
          ) : null}
          {actions ? <div className="mt-8 flex flex-col gap-3 sm:flex-row">{actions}</div> : null}
          {children}
        </div>
        {image ? (
          <div className="relative aspect-[4/3] min-h-72 overflow-hidden rounded-xl border border-white/12 bg-black/20">
            <Image
              fill
              priority
              alt={imageAlt || ""}
              className="object-cover object-center"
              sizes="(max-width: 1024px) 100vw, 44vw"
              src={image}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/72 via-transparent to-transparent" />
          </div>
        ) : (
          <BrandMediaFallback />
        )}
      </div>
    </Section>
  );
}
