import { TrainingMedia } from "@/components/domain/training-media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  formatClassDate,
  formatClassTimeRange,
  formatCurrency,
  getClassCtaLabel,
  getClassStatusLabel,
  getCategory,
  isClassClosedToRequests,
  type TrainingClass,
} from "@/lib/data";

type ClassCardProps = {
  trainingClass: TrainingClass;
};

const statusTone = {
  open: "olive",
  limited: "gold",
  waitlist: "gold",
  full: "red",
  closed: "neutral",
} as const;

export function ClassCard({ trainingClass }: ClassCardProps) {
  const category = getCategory(trainingClass.categoryId);
  const ctaLabel = getClassCtaLabel(trainingClass.status);
  const disabled = isClassClosedToRequests(trainingClass.status);
  return (
    <Card className="flex h-full flex-col overflow-hidden" variant="interactive">
      <TrainingMedia
        alt={trainingClass.imageAlt || trainingClass.title}
        className="aspect-[4/3] md:aspect-[16/9]"
        image={trainingClass.image}
        label={category?.name ?? "Training"}
      />
      <div className="flex flex-1 flex-col space-y-4 p-5 md:p-6">
        <div className="flex flex-wrap gap-2">
          <Badge tone={category?.accent === "red" ? "red" : "olive"}>
            {category?.name ?? "Training"}
          </Badge>
          <Badge tone={statusTone[trainingClass.status]}>
            {getClassStatusLabel(trainingClass.status)}
          </Badge>
        </div>
        <div>
          <h3 className="text-xl font-semibold leading-tight tracking-[-0.02em] text-charcoal md:text-2xl">
            {trainingClass.title}
          </h3>
          <p className="mt-3.5 text-sm leading-relaxed text-charcoal/62">
            {trainingClass.summary}
          </p>
        </div>
        <div className="h-px bg-charcoal/10" />
        <dl className="grid gap-2.5 text-sm leading-relaxed text-charcoal/64">
          <div className="flex justify-between gap-4">
            <dt>Date</dt>
            <dd className="font-medium tabular-nums text-charcoal/82">
              {formatClassDate(trainingClass.date, { compact: true })}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Time</dt>
            <dd className="font-medium tabular-nums text-charcoal/82">
              {formatClassTimeRange(trainingClass.startTime, trainingClass.endTime)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Location</dt>
            <dd className="font-medium text-charcoal/82">
              {trainingClass.locationCity}, {trainingClass.locationState}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Price</dt>
            <dd className="font-semibold text-charcoal">
              {formatCurrency(trainingClass.price)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Status</dt>
            <dd className="font-medium text-charcoal/82">
              {getClassStatusLabel(trainingClass.status)}
            </dd>
          </div>
        </dl>
        {trainingClass.certification !== "none" ? (
          <Badge tone="neutral">{trainingClass.certification}</Badge>
        ) : null}
        <div className="mt-auto grid gap-3 pt-3 sm:grid-cols-2">
          <Button
            disabled={disabled}
            href={disabled ? undefined : `/register/${trainingClass.slug}`}
            variant="primary"
          >
            {ctaLabel}
          </Button>
          <Button href={`/classes/${trainingClass.slug}`} variant="outline">
            View Details
          </Button>
        </div>
      </div>
    </Card>
  );
}
