import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type EmptyStateProps = {
  title: string;
  body: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function EmptyState({
  title,
  body,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
}: EmptyStateProps) {
  return (
    <Card className="border-dashed p-7 text-center md:p-10">
      <div className="mx-auto h-1 w-14 rounded-full bg-medical-red" />
      <h2 className="mt-5 text-xl font-semibold text-charcoal md:text-2xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-xl leading-7 text-charcoal/62">{body}</p>
      {primaryHref && primaryLabel ? (
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button href={primaryHref}>{primaryLabel}</Button>
          {secondaryHref && secondaryLabel ? (
            <Button href={secondaryHref} variant="outline">
              {secondaryLabel}
            </Button>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
