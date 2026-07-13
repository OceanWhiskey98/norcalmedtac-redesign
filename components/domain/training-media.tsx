import Image from "next/image";

type TrainingMediaProps = {
  image?: string;
  alt?: string;
  label?: string;
  className?: string;
  priority?: boolean;
};

export function TrainingMedia({
  image,
  alt = "",
  label = "Training",
  className = "",
  priority = false,
}: TrainingMediaProps) {
  if (image) {
    return (
      <div className={`relative overflow-hidden bg-charcoal ${className}`}>
        <Image
          fill
          priority={priority}
          alt={alt}
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.025]"
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          src={image}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-charcoal/68 via-transparent to-transparent" />
      </div>
    );
  }

  return (
    <div className={`public-grid relative overflow-hidden bg-charcoal ${className}`}>
      <div className="absolute -right-8 -top-12 h-40 w-40 rounded-full border border-field-olive/38" />
      <div className="absolute right-3 top-3 h-24 w-24 rounded-full border border-muted-gold/30" />
      <div className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-medical-red/80 to-transparent" />
      <div className="absolute inset-x-5 bottom-4 flex items-end justify-between gap-4">
        <p className="font-display text-xs font-semibold uppercase tracking-[0.12em] text-off-white/78">
          {label}
        </p>
        <span className="h-1 w-10 rounded-full bg-medical-red" />
      </div>
    </div>
  );
}
