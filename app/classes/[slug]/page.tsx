import { notFound } from "next/navigation";
import { ClassCard } from "@/components/domain/class-card";
import { TrainingMedia } from "@/components/domain/training-media";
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
  getClassCtaLabel,
  getClassStatusLabel,
  getCategory,
  isClassClosedToRequests,
  isClassWaitlist,
  type TrainingClass,
} from "@/lib/data";
import {
  getClassBySlug,
  getClasses,
  getClassStaticParams,
} from "@/lib/sanity/classes";
import { getInstructors } from "@/lib/sanity/instructors";

type ClassDetailPageProps = {
  params: Promise<{ slug: string }>;
};

const statusTone = {
  open: "olive",
  limited: "gold",
  waitlist: "gold",
  full: "red",
  closed: "neutral",
} as const;

const skillLevelLabels: Record<TrainingClass["skillLevel"], string> = {
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  allLevels: "All Levels",
};

export function generateStaticParams() {
  return getClassStaticParams();
}

function DetailList({
  items,
  tone = "light",
}: {
  items: string[];
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";

  if (items.length === 0) {
    return (
      <p
        className={`text-sm leading-relaxed ${isDark ? "text-off-white/62" : "text-charcoal/62"}`}
      >
        No class-specific requirements listed.
      </p>
    );
  }

  return (
    <ul
      className={`grid gap-3 text-sm leading-relaxed ${isDark ? "text-off-white/68" : "text-charcoal/68"}`}
    >
      {items.map((item) => (
        <li className="flex gap-3" key={item}>
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-medical-red" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

function DetailSection({
  title,
  children,
  tone = "light",
}: {
  title: string;
  children: React.ReactNode;
  tone?: "light" | "dark";
}) {
  const isDark = tone === "dark";

  return (
    <Card className="p-6 md:p-8" variant={isDark ? "dark" : "surface"}>
      <h3
        className={`text-xl font-semibold tracking-[-0.02em] md:text-2xl ${isDark ? "text-off-white" : "text-charcoal"}`}
      >
        {title}
      </h3>
      <div className="mt-5">{children}</div>
    </Card>
  );
}

export default async function ClassDetailPage({
  params,
}: ClassDetailPageProps) {
  const { slug } = await params;
  const trainingClass = await getClassBySlug(slug);

  if (!trainingClass) {
    notFound();
  }

  const category = getCategory(trainingClass.categoryId);
  const classDetailImage = trainingClass.image;
  const classDetailImageAlt = trainingClass.imageAlt || trainingClass.title;
  const [instructorDirectory, allClasses] = await Promise.all([
    getInstructors(),
    getClasses(),
  ]);
  const instructor = instructorDirectory.find((item) =>
    trainingClass.instructorIds.includes(item.id),
  );
  const relatedClasses = allClasses.filter((item) =>
    trainingClass.relatedClassIds.includes(item.id),
  );
  const disabled = isClassClosedToRequests(trainingClass.status);
  const ctaLabel =
    trainingClass.status === "closed"
      ? "Registration Closed"
      : getClassCtaLabel(trainingClass.status);
  const policies = isClassWaitlist(trainingClass.status)
    ? [
        "Waitlist requests are saved for team follow-up if space becomes available or details change.",
        "Review class-specific attendance, waiver, and safety requirements when the team provides them.",
        "No payment is collected online for waitlist requests.",
      ]
    : [
        "Review class-specific attendance, cancellation, waiver, and safety requirements when the team provides them.",
        "Ask about any requirement that is not clear before submitting your registration request.",
        "Registration requests are saved for team follow-up. No payment is collected online.",
      ];

  return (
    <>
      <PageHero
        actions={
          <>
            <Button
              disabled={disabled}
              href={disabled ? undefined : `/register/${trainingClass.slug}`}
              size="lg"
            >
              {ctaLabel}
            </Button>
            <Button
              className="border-white/24 text-off-white hover:border-white/40 hover:bg-white/[0.08]"
              href="/contact"
              size="lg"
              variant="outline"
            >
              Ask a Question
            </Button>
          </>
        }
        body={trainingClass.summary}
        eyebrow={category?.name ?? "Training"}
        image={classDetailImage}
        imageAlt={classDetailImageAlt}
        supportingText={`${formatClassDate(trainingClass.date)} · ${formatClassTimeRange(trainingClass.startTime, trainingClass.endTime)} · ${trainingClass.locationCity}, ${trainingClass.locationState}`}
        title={trainingClass.title}
      >
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Badge
            className="border-white/14 bg-white/[0.07] text-off-white"
            tone={statusTone[trainingClass.status]}
          >
            {getClassStatusLabel(trainingClass.status)}
          </Badge>
          <span className="text-sm font-semibold text-off-white/68">
            {skillLevelLabels[trainingClass.skillLevel]}
          </span>
          {trainingClass.certification !== "none" ? (
            <span className="text-sm font-semibold text-off-white/68">
              {trainingClass.certification}
            </span>
          ) : null}
        </div>
      </PageHero>

      <Section id="class-snapshot" spacing="compact" tone="warm">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-start">
          <SectionHeading
            body="Review the schedule, location, availability, and preparation level before requesting a seat."
            eyebrow="Class Snapshot"
            title="The essential details, all in one place."
          />
          <Card className="p-6 md:p-8">
            <dl className="grid gap-x-8 gap-y-5 text-sm leading-relaxed text-charcoal/62 sm:grid-cols-2">
              {[
                ["Date", formatClassDate(trainingClass.date)],
                [
                  "Time",
                  formatClassTimeRange(
                    trainingClass.startTime,
                    trainingClass.endTime,
                  ),
                ],
                ["Duration", trainingClass.duration],
                [
                  "Location",
                  `${trainingClass.locationName}, ${trainingClass.locationCity}, ${trainingClass.locationState}`,
                ],
                ["Price", formatCurrency(trainingClass.price)],
                [
                  "Registration status",
                  getClassStatusLabel(trainingClass.status),
                ],
                ["Capacity", `${trainingClass.capacity} attendees`],
                ["Skill level", skillLevelLabels[trainingClass.skillLevel]],
                [
                  "Certification",
                  trainingClass.certification === "none"
                    ? "No certification listed"
                    : `${trainingClass.certification} (${trainingClass.certificationBody})`,
                ],
              ].map(([label, value]) => (
                <div
                  className="border-b border-charcoal/10 pb-4 last:border-b-0 sm:[&:nth-last-child(-n+2)]:border-b-0"
                  key={label}
                >
                  <dt className="font-semibold text-charcoal">{label}</dt>
                  <dd className="mt-1 tabular-nums">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>
      </Section>

      <Section tone="light">
        <SectionHeading
          body="Understand the outcomes, intended audience, and required preparation before registration."
          eyebrow="Course Details"
          title="Know what to expect before class day."
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <DetailSection title="Overview">
            <p className="leading-7 text-charcoal/68">
              {trainingClass.description}
            </p>
            <p className="mt-4 leading-7 text-charcoal/68">
              Students leave with a clearer understanding of class expectations,
              core skills, safety requirements, and practical next steps.
            </p>
          </DetailSection>
          <DetailSection title="What You'll Learn">
            <DetailList items={trainingClass.whatYouWillLearn} />
          </DetailSection>
          <DetailSection title="Who This Class Is For">
            <DetailList items={trainingClass.audience} />
          </DetailSection>
          <DetailSection title="Prerequisites">
            <DetailList
              items={[
                ...trainingClass.prerequisites,
                ...trainingClass.legalRequirements,
              ]}
            />
          </DetailSection>
          <DetailSection title="What To Bring">
            <DetailList items={trainingClass.whatToBring} />
          </DetailSection>
          <DetailSection title="Safety Requirements">
            <DetailList items={trainingClass.safetyRequirements} />
          </DetailSection>
        </div>
      </Section>

      <Section tone="dark">
        <SectionHeading
          body="Training logistics and instructor context are presented before you submit a request."
          eyebrow="Instruction & Logistics"
          title="Prepared instruction in a clearly defined environment."
          tone="dark"
        />
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {instructor ? (
            <Card className="overflow-hidden" variant="dark">
              <TrainingMedia
                alt={instructor.imageAlt || instructor.name}
                className="aspect-[16/10]"
                image={instructor.image}
                label="Instructor"
              />
              <div className="p-6">
                <h3 className="text-xl font-semibold text-off-white">
                  {instructor.name}
                </h3>
                <p className="mt-1 text-sm font-semibold text-muted-gold/88">
                  {instructor.role}
                </p>
                <p className="mt-4 text-sm leading-7 text-off-white/68">
                  {instructor.bio}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {instructor.credentials.map((credential) => (
                    <Badge
                      className="border-white/12 bg-white/[0.06] text-off-white/78"
                      key={credential}
                      tone="neutral"
                    >
                      {credential}
                    </Badge>
                  ))}
                </div>
              </div>
            </Card>
          ) : (
            <DetailSection title="Instructor" tone="dark">
              <p className="text-sm leading-7 text-off-white/68">
                Instructor details will be confirmed before registration
                completion.
              </p>
            </DetailSection>
          )}

          <DetailSection title="Location" tone="dark">
            <dl className="grid gap-4 text-sm leading-7 text-off-white/68">
              <div>
                <dt className="font-semibold text-off-white">Venue</dt>
                <dd>{trainingClass.locationName}</dd>
              </div>
              <div>
                <dt className="font-semibold text-off-white">City</dt>
                <dd>
                  {trainingClass.locationCity}, {trainingClass.locationState}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-off-white">Address</dt>
                <dd>{trainingClass.locationAddress}</dd>
              </div>
              <div>
                <dt className="font-semibold text-off-white">Arrival</dt>
                <dd>
                  Parking and arrival notes are confirmed before class day when
                  applicable.
                </dd>
              </div>
            </dl>
          </DetailSection>

          <DetailSection title="Policies" tone="dark">
            <DetailList items={policies} tone="dark" />
          </DetailSection>
        </div>
      </Section>

      <Section className="pb-24 lg:pb-0" tone="warm">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            body="Continue with a related course or browse the complete upcoming schedule."
            eyebrow="Related Classes"
            title="Next steps and similar training."
          />
          <Button href="/classes" variant="outline">
            View All Classes
          </Button>
        </div>
        {relatedClasses.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedClasses.map((relatedClass) => (
              <ClassCard key={relatedClass.id} trainingClass={relatedClass} />
            ))}
          </div>
        ) : (
          <div className="mt-10">
            <EmptyState
              body="Related classes will appear as more scheduled training is added. Browse the current schedule in the meantime."
              primaryHref="/classes"
              primaryLabel="View Upcoming Classes"
              secondaryHref="/contact"
              secondaryLabel="Ask a Question"
              title="More training is on the way."
            />
          </div>
        )}
      </Section>

      <aside
        aria-label="Class registration action"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-charcoal/96 px-4 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 shadow-[0_-12px_30px_rgba(0,0,0,0.24)] backdrop-blur lg:hidden"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-off-white">
              {formatClassDate(trainingClass.date, { compact: true })} •{" "}
              {formatCurrency(trainingClass.price)}
            </p>
            <p className="mt-0.5 text-xs font-semibold text-off-white/68">
              {getClassStatusLabel(trainingClass.status)}
            </p>
          </div>
          <Button
            className="shrink-0"
            disabled={disabled}
            href={disabled ? undefined : `/register/${trainingClass.slug}`}
            size="sm"
          >
            {ctaLabel}
          </Button>
        </div>
      </aside>
    </>
  );
}
