import Image from "next/image";
import { notFound } from "next/navigation";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { ClassRegistrationForm } from "@/components/forms/class-registration-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import {
  formatCurrency,
  getCategory,
  getClassStatusLabel,
  isClassClosedToRequests,
  isClassRegistrationOpen,
  isClassWaitlist,
  shouldShowLiveSeatCount,
} from "@/lib/data";
import { getClassBySlug, getClassStaticParams } from "@/lib/sanity/classes";
import { getRegistrationPage } from "@/lib/sanity/registration-page";

export const dynamic = "force-dynamic";

type RegisterPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getClassStaticParams();
}

function formatRemainingSeats(remainingSeats: number): string {
  if (remainingSeats === 1) {
    return "1 seat remaining";
  }

  if (remainingSeats > 1 && remainingSeats <= 3) {
    return `Only ${remainingSeats} seats remaining`;
  }

  return `${remainingSeats} seats remaining`;
}

export default async function RegisterPage({ params }: RegisterPageProps) {
  const { slug } = await params;
  const [content, trainingClass] = await Promise.all([
    getRegistrationPage(),
    getClassBySlug(slug),
  ]);

  if (!trainingClass) {
    notFound();
  }

  const category = getCategory(trainingClass.categoryId);
  const showLiveSeatCount = shouldShowLiveSeatCount(trainingClass.status);
  const isWaitlist = isClassWaitlist(trainingClass.status);
  const isUnavailable = isClassClosedToRequests(trainingClass.status);
  const remainingSeatCount = showLiveSeatCount
    ? await fetchQuery(api.submissions.getRemainingSeatsForClass, {
        classSlug: trainingClass.slug,
        classCapacity: trainingClass.capacity,
      })
    : { remainingSeats: null };

  const remainingSeats = remainingSeatCount.remainingSeats;
  const heroLabel = isWaitlist ? "Waitlist" : content.heroLabel;
  const heroHeadline = isWaitlist ? "Join Waitlist" : content.heroHeadline;
  const heroBody = isWaitlist
    ? "Submit a waitlist request for this class. No payment is collected, and the team will follow up if space becomes available or details change."
    : content.heroBody;
  const unavailableTitle =
    trainingClass.status === "full" ? "Sold Out" : "Registration Closed";
  const unavailableMessage =
    trainingClass.status === "full"
      ? "This class is currently sold out. Please contact us with questions or check upcoming classes."
      : "Registration for this class is closed. Please contact us with questions or check upcoming classes.";

  return (
    <>
      <Section id="hero" className="bg-white" tone="light">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div className="max-w-3xl">
            <Badge tone="red">{heroLabel}</Badge>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-900 md:text-5xl">
              {heroHeadline}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/62">
              {heroBody}
            </p>
          </div>
          {content.heroImage ? (
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-neutral-200">
              <Image
                fill
                alt={content.heroImageAlt || "Registration page image"}
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 40vw"
                src={content.heroImage}
              />
            </div>
          ) : null}
        </div>
      </Section>

      <Section className="bg-neutral-50" tone="light">
        <div id="registration-summary">
          <Card className="mb-8 p-6 md:p-8">
            <div className="flex flex-wrap gap-2">
              <Badge tone={category?.accent === "red" ? "red" : "olive"}>
                {category?.name ?? "Training"}
              </Badge>
              <Badge tone="neutral">
                {getClassStatusLabel(trainingClass.status)}
              </Badge>
            </div>
            <h2 className="mt-5 text-2xl font-semibold tracking-tight text-neutral-900 md:text-3xl">
              {trainingClass.title}
            </h2>
            {showLiveSeatCount && remainingSeats !== null ? (
              <p className="mt-3 text-sm font-semibold text-medical-red">
                {formatRemainingSeats(remainingSeats)}
              </p>
            ) : showLiveSeatCount ? (
              <p className="mt-3 text-sm font-semibold text-medical-red">
                {content.seatAvailabilityFallbackMessage}
              </p>
            ) : isWaitlist ? (
              <p className="mt-3 text-sm font-semibold text-medical-red">
                Waitlist requests are reviewed by the team before follow-up.
              </p>
            ) : null}
            {isUnavailable ? (
              <p className="mt-3 text-sm font-semibold text-medical-red">
                {unavailableMessage}
              </p>
            ) : (
              <p className="mt-3 text-sm font-medium text-charcoal/62">
                {content.noPaymentNote}
              </p>
            )}
            <dl className="mt-6 grid gap-4 text-sm leading-relaxed text-charcoal/62 md:grid-cols-3">
              <div>
                <dt className="font-medium text-neutral-900">Date</dt>
                <dd>{trainingClass.date}</dd>
              </div>
              <div>
                <dt className="font-medium text-neutral-900">Time</dt>
                <dd>
                  {trainingClass.startTime} - {trainingClass.endTime}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-neutral-900">Location</dt>
                <dd>
                  {trainingClass.locationCity}, {trainingClass.locationState}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-neutral-900">Price</dt>
                <dd>{formatCurrency(trainingClass.price)}</dd>
              </div>
              <div>
                <dt className="font-medium text-neutral-900">Status</dt>
                <dd>{getClassStatusLabel(trainingClass.status)}</dd>
              </div>
            </dl>
          </Card>
        </div>

        {isClassRegistrationOpen(trainingClass.status) || isWaitlist ? (
          <div id="attendee-form">
            <ClassRegistrationForm
              content={content}
              remainingSeats={remainingSeats}
              trainingClass={trainingClass}
            />
          </div>
        ) : (
          <Card className="p-6 md:p-8">
            <Badge tone="red">{unavailableTitle}</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-neutral-900">
              {unavailableTitle}
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-charcoal/62">
              {unavailableMessage}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button href="/classes">View Upcoming Classes</Button>
              <Button href="/contact" variant="outline">
                Contact Us
              </Button>
            </div>
          </Card>
        )}
      </Section>
    </>
  );
}
