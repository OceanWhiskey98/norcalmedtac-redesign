import {
  buildClassFilterOptions,
  ClassDiscoveryFilters,
  filterTrainingClasses,
  hasActiveClassFilters,
  readClassFilterValues,
} from "@/components/domain/class-discovery-filters";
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
  getClassCtaLabel,
  getClassStatusLabel,
  isClassClosedToRequests,
  shouldShowLiveSeatCount,
} from "@/lib/data";
import { getCalendarPage } from "@/lib/sanity/calendar-page";
import { getUpcomingClasses } from "@/lib/sanity/classes";

type CalendarPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const monthFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

const statusTone = {
  open: "olive",
  limited: "gold",
  waitlist: "gold",
  full: "red",
  closed: "neutral",
} as const;

function monthKey(date: string): string {
  return date.slice(0, 7);
}

function monthLabel(key: string): string {
  const date = new Date(`${key}-01T12:00:00`);
  return Number.isNaN(date.getTime()) ? key : monthFormatter.format(date);
}

export default async function CalendarPage({ searchParams }: CalendarPageProps) {
  const [content, classes, query] = await Promise.all([
    getCalendarPage(),
    getUpcomingClasses(),
    searchParams,
  ]);
  const filterOptions = buildClassFilterOptions(classes);
  const requestedFilters = readClassFilterValues(query);
  const filters = { ...requestedFilters, level: "" };
  const filteredClasses = filterTrainingClasses(classes, filters);
  const filtersActive = hasActiveClassFilters(filters);
  const grouped = filteredClasses.reduce<Record<string, typeof filteredClasses>>(
    (groups, trainingClass) => {
      const key = monthKey(trainingClass.date);
      groups[key] = [...(groups[key] ?? []), trainingClass];
      return groups;
    },
    {},
  );
  const months = Object.keys(grouped).sort();
  const resultLabel = `${filteredClasses.length} ${
    filteredClasses.length === 1 ? "class" : "classes"
  } found`;

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href="#schedule" size="lg">
              View schedule
            </Button>
            <Button
              className="border-white/24 text-off-white hover:border-white/40 hover:bg-white/[0.07]"
              href="/group-training"
              size="lg"
              variant="outline"
            >
              Request Group Training
            </Button>
          </>
        }
        body={content.heroBody}
        eyebrow={content.heroLabel}
        image={content.heroImage}
        imageAlt={content.heroImageAlt}
        title={content.heroHeadline}
      />

      <Section id="schedule" spacing="feature" tone="light">
        <div className="grid gap-9 lg:grid-cols-[18rem_1fr] lg:items-start xl:gap-12">
          <aside className="lg:sticky lg:top-28" id="filters">
            <ClassDiscoveryFilters
              action="/calendar"
              intro={content.filterIntroCopy}
              layout="stacked"
              options={filterOptions}
              showSkillLevel={false}
              values={filters}
            />
          </aside>

          <div>
            <SectionHeading
              body="Classes are grouped by month so you can compare timing, location, cost, and registration status at a glance."
              eyebrow="Upcoming schedule"
              title="Plan your next class."
            />
            <p
              aria-live="polite"
              className="mt-5 text-sm font-semibold text-charcoal/66"
            >
              {resultLabel}
              {filtersActive ? " for the selected filters" : " in the upcoming schedule"}.
            </p>

            {months.length > 0 ? (
              <div className="mt-9 space-y-12">
                {months.map((month) => (
                  <section id={`month-${month}`} key={month}>
                    <div className="flex items-center gap-4">
                      <h2 className="text-2xl font-semibold tracking-[-0.025em] text-charcoal md:text-3xl">
                        {monthLabel(month)}
                      </h2>
                      <span className="h-px flex-1 bg-charcoal/12" />
                    </div>
                    <div className="mt-6 grid gap-5">
                      {grouped[month].map((trainingClass) => {
                        const category = getCategory(trainingClass.categoryId);
                        const disabled = isClassClosedToRequests(
                          trainingClass.status,
                        );

                        return (
                          <Card className="p-5 md:p-7" key={trainingClass.id}>
                            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center">
                              <div>
                                <div className="flex flex-wrap gap-2">
                                  <Badge tone="neutral">
                                    {category?.name ?? "Training"}
                                  </Badge>
                                  <Badge tone={statusTone[trainingClass.status]}>
                                    {getClassStatusLabel(trainingClass.status)}
                                  </Badge>
                                  {trainingClass.certification !== "none" ? (
                                    <Badge tone="gold">
                                      {trainingClass.certification}
                                    </Badge>
                                  ) : null}
                                </div>
                                <h3 className="mt-4 text-xl font-semibold leading-tight tracking-[-0.02em] text-charcoal md:text-2xl">
                                  {trainingClass.title}
                                </h3>
                                <dl className="mt-4 grid gap-x-7 gap-y-3 text-sm text-charcoal/62 sm:grid-cols-2 xl:grid-cols-4">
                                  <div>
                                    <dt className="sr-only">Date</dt>
                                    <dd className="font-semibold tabular-nums text-charcoal">
                                      {formatClassDate(trainingClass.date)}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="sr-only">Time</dt>
                                    <dd className="tabular-nums">
                                      {formatClassTimeRange(
                                        trainingClass.startTime,
                                        trainingClass.endTime,
                                      )}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="sr-only">Location</dt>
                                    <dd>
                                      {trainingClass.locationCity},{" "}
                                      {trainingClass.locationState}
                                    </dd>
                                  </div>
                                  <div>
                                    <dt className="sr-only">Price</dt>
                                    <dd className="font-semibold tabular-nums text-charcoal">
                                      {formatCurrency(trainingClass.price)}
                                    </dd>
                                  </div>
                                </dl>
                                {shouldShowLiveSeatCount(trainingClass.status) ? (
                                  <p className="mt-3 text-sm text-charcoal/64">
                                    {trainingClass.seatsAvailable}{" "}
                                    {trainingClass.seatsAvailable === 1
                                      ? "seat"
                                      : "seats"}{" "}
                                    currently available
                                  </p>
                                ) : null}
                              </div>
                              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                                <Button
                                  disabled={disabled}
                                  href={
                                    disabled
                                      ? undefined
                                      : `/register/${trainingClass.slug}`
                                  }
                                >
                                  {getClassCtaLabel(trainingClass.status)}
                                </Button>
                                <Button
                                  href={`/classes/${trainingClass.slug}`}
                                  variant="outline"
                                >
                                  View Details
                                </Button>
                              </div>
                            </div>
                          </Card>
                        );
                      })}
                    </div>
                  </section>
                ))}
              </div>
            ) : (
              <div className="mt-9">
                <EmptyState
                  body={
                    filtersActive
                      ? "Try a broader month, category, location, certification, or availability selection."
                      : content.emptyStateBody
                  }
                  primaryHref={filtersActive ? "/calendar" : "/group-training"}
                  primaryLabel={filtersActive ? "Clear filters" : "Request Group Training"}
                  secondaryHref={filtersActive ? "/group-training" : "/contact"}
                  secondaryLabel={filtersActive ? "Request Group Training" : "Contact Us"}
                  title={
                    filtersActive
                      ? "No classes match these filters."
                      : content.emptyStateHeadline
                  }
                />
              </div>
            )}
          </div>
        </div>
      </Section>
    </>
  );
}
