import { notFound } from "next/navigation";
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";
import { ClassRegistrationForm } from "@/components/forms/class-registration-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  formatClassDate,
  formatClassTimeRange,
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

const statusTone = {
  open: "olive",
  limited: "gold",
  waitlist: "gold",
  full: "red",
  closed: "neutral",
} as const;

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
  let remainingSeatCount: { remainingSeats: number | null } = {
    remainingSeats: null,
  };
  if (showLiveSeatCount) {
    try {
      remainingSeatCount = await fetchQuery(
        api.submissions.getRemainingSeatsForClass,
        {
          classSlug: trainingClass.slug,
          classCapacity: trainingClass.capacity,
        },
      );
    } catch (error) {
      console.error("Live registration availability is unavailable.", {
        errorName: error instanceof Error ? error.name : "UnknownError",
      });
    }
  }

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
      <PageHero
        actions={
          <Button
            className="border-white/24 text-off-white hover:border-white/40 hover:bg-white/[0.08]"
            href={`/classes/${trainingClass.slug}`}
            variant="outline"
          >
            Back to Class Details
          </Button>
        }
        body={heroBody}
        compact
        eyebrow={heroLabel}
        image={content.heroImage}
        imageAlt={content.heroImageAlt || "Registration page image"}
        supportingText={content.noPaymentNote}
        title={heroHeadline}
      />

      <Section id="registration-summary" spacing="compact" tone="warm">
        <div className="grid gap-8 lg:grid-cols-[0.65fr_1.35fr] lg:items-start">
          <SectionHeading
            body="Confirm the class details and current availability before entering attendee information."
            eyebrow={isWaitlist ? "Waitlist Request" : "Registration Request"}
            title="Review your training selection."
          />
          <Card className="overflow-hidden">
            <div className="border-b border-charcoal/10 bg-charcoal/[0.035] p-6 md:p-8">
              <div className="flex flex-wrap gap-2">
                <Badge tone={category?.accent === "red" ? "red" : "olive"}>
                  {category?.name ?? "Training"}
                </Badge>
                <Badge tone={statusTone[trainingClass.status]}>
                  {getClassStatusLabel(trainingClass.status)}
                </Badge>
              </div>
              <h2 className="mt-5 text-2xl font-semibold tracking-[-0.025em] text-charcoal md:text-3xl">
                {trainingClass.title}
              </h2>
              <div aria-live="polite">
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
              </div>
              {isUnavailable ? (
                <p
                  className="mt-3 text-sm font-semibold text-medical-red"
                  role="alert"
                >
                  {unavailableMessage}
                </p>
              ) : (
                <p className="mt-3 text-sm font-medium text-charcoal/62">
                  {content.noPaymentNote}
                </p>
              )}
            </div>
            <dl className="grid gap-x-8 gap-y-5 p-6 text-sm leading-7 text-charcoal/62 sm:grid-cols-2 md:p-8 lg:grid-cols-3">
              <div>
                <dt className="font-semibold text-charcoal">Date</dt>
                <dd className="mt-1 tabular-nums">
                  {formatClassDate(trainingClass.date)}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Time</dt>
                <dd className="mt-1 tabular-nums">
                  {formatClassTimeRange(
                    trainingClass.startTime,
                    trainingClass.endTime,
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Location</dt>
                <dd className="mt-1">
                  {trainingClass.locationCity}, {trainingClass.locationState}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Price</dt>
                <dd className="mt-1">{formatCurrency(trainingClass.price)}</dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Status</dt>
                <dd className="mt-1">
                  {getClassStatusLabel(trainingClass.status)}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-charcoal">Duration</dt>
                <dd className="mt-1">{trainingClass.duration}</dd>
              </div>
            </dl>
          </Card>
        </div>
      </Section>

      <Section tone="light">
        {isClassRegistrationOpen(trainingClass.status) || isWaitlist ? (
          <div id="attendee-form">
            <ClassRegistrationForm
              content={content}
              remainingSeats={remainingSeats}
              trainingClass={trainingClass}
            />
          </div>
        ) : (
          <EmptyState
            body={unavailableMessage}
            primaryHref="/classes"
            primaryLabel="View Upcoming Classes"
            secondaryHref="/contact"
            secondaryLabel="Contact Us"
            title={unavailableTitle}
          />
        )}
      </Section>
    </>
  );
}
