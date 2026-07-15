import { ClassCard } from "@/components/domain/class-card";
import {
  buildClassFilterOptions,
  ClassDiscoveryFilters,
  filterTrainingClasses,
  hasActiveClassFilters,
  readClassFilterValues,
} from "@/components/domain/class-discovery-filters";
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
  getCategory,
  getClassCtaLabel,
  getClassStatusLabel,
  isClassClosedToRequests,
} from "@/lib/data";
import { getUpcomingClasses } from "@/lib/sanity/classes";
import { getClassesPage } from "@/lib/sanity/classes-page";

type ClassesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const statusTone = {
  open: "olive",
  limited: "gold",
  waitlist: "gold",
  full: "red",
  closed: "neutral",
} as const;

export default async function ClassesPage({ searchParams }: ClassesPageProps) {
  const [content, classes, query] = await Promise.all([
    getClassesPage(),
    getUpcomingClasses(),
    searchParams,
  ]);
  const filterOptions = buildClassFilterOptions(classes);
  const filters = readClassFilterValues(query);
  const filteredClasses = filterTrainingClasses(classes, filters);
  const filtersActive = hasActiveClassFilters(filters);
  const featuredClass = filteredClasses[0];
  const remainingClasses = filteredClasses.slice(1);
  const featuredCategory = featuredClass
    ? getCategory(featuredClass.categoryId)
    : undefined;
  const featuredClassDisabled = featuredClass
    ? isClassClosedToRequests(featuredClass.status)
    : false;
  const resultLabel = `${filteredClasses.length} ${
    filteredClasses.length === 1 ? "class" : "classes"
  } found`;

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href="#class-discovery" size="lg">
              Browse classes
            </Button>
            <Button
              className="border-white/24 text-off-white hover:border-white/40 hover:bg-white/[0.07]"
              href={content.groupTrainingCtaHref}
              size="lg"
              variant="outline"
            >
              {content.groupTrainingCtaLabel}
            </Button>
          </>
        }
        body={content.heroBody}
        eyebrow={content.heroLabel}
        image={content.heroImage}
        imageAlt={content.heroImageAlt}
        title={content.heroHeadline}
      />

      <Section id="class-discovery" spacing="feature" tone="light">
        <SectionHeading
          body="Use the schedule filters to compare upcoming dates, locations, certifications, skill levels, and registration availability."
          eyebrow="Class schedule"
          title="Find the right training date."
        />

        <div className="mt-8">
          <ClassDiscoveryFilters
            action="/classes"
            intro={content.filterHelperText}
            options={filterOptions}
            values={filters}
          />
        </div>

        <p
          aria-live="polite"
          className="mt-6 text-sm font-semibold text-charcoal/66"
        >
          {resultLabel}
          {filtersActive ? " for the selected filters" : " in the upcoming schedule"}.
        </p>

        {!featuredClass ? (
          <div className="mt-8">
            <EmptyState
              body={
                filtersActive
                  ? "Try a broader category, month, location, certification, skill level, or availability selection."
                  : "New scheduled classes will appear here when upcoming dates are published."
              }
              primaryHref={filtersActive ? "/classes" : "/group-training"}
              primaryLabel={filtersActive ? "Clear filters" : "Request Group Training"}
              secondaryHref={filtersActive ? "/group-training" : "/contact"}
              secondaryLabel={filtersActive ? "Request Group Training" : "Contact Us"}
              title={
                filtersActive
                  ? "No classes match these filters."
                  : "No upcoming classes are currently published."
              }
            />
          </div>
        ) : (
          <>
            <Card className="mt-9 overflow-hidden" variant="interactive">
              <div className="grid lg:grid-cols-[0.88fr_1.12fr]">
                <TrainingMedia
                  alt={featuredClass.imageAlt || featuredClass.title}
                  className="aspect-[4/3] min-h-72 lg:aspect-auto lg:min-h-full"
                  image={featuredClass.image}
                  label={featuredCategory?.name ?? "Training"}
                  priority
                />
                <div className="p-6 sm:p-8 lg:p-10">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone="olive">{content.featuredClassLabel}</Badge>
                    <Badge tone={statusTone[featuredClass.status]}>
                      {getClassStatusLabel(featuredClass.status)}
                    </Badge>
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold leading-tight tracking-[-0.025em] text-charcoal md:text-4xl">
                    {featuredClass.title}
                  </h2>
                  <p className="mt-4 max-w-2xl leading-7 text-charcoal/64">
                    {featuredClass.summary}
                  </p>
                  <dl className="mt-7 grid gap-x-8 gap-y-4 border-y border-charcoal/10 py-6 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-charcoal/64">Date</dt>
                      <dd className="mt-1 font-semibold tabular-nums text-charcoal">
                        {formatClassDate(featuredClass.date)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-charcoal/64">Time</dt>
                      <dd className="mt-1 font-semibold tabular-nums text-charcoal">
                        {formatClassTimeRange(
                          featuredClass.startTime,
                          featuredClass.endTime,
                        )}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-charcoal/64">Location</dt>
                      <dd className="mt-1 font-semibold text-charcoal">
                        {featuredClass.locationCity}, {featuredClass.locationState}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-charcoal/64">Price</dt>
                      <dd className="mt-1 font-semibold tabular-nums text-charcoal">
                        {formatCurrency(featuredClass.price)}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                    <Button
                      disabled={featuredClassDisabled}
                      href={
                        featuredClassDisabled
                          ? undefined
                          : `/register/${featuredClass.slug}`
                      }
                    >
                      {getClassCtaLabel(featuredClass.status)}
                    </Button>
                    <Button
                      href={`/classes/${featuredClass.slug}`}
                      variant="outline"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {remainingClasses.length > 0 ? (
              <div className="mt-14 md:mt-18">
                <SectionHeading
                  body="Review practical details and registration availability before opening a class."
                  title="More matching classes"
                />
                <div className="mt-7 grid gap-7 md:grid-cols-2 md:gap-8 xl:grid-cols-3">
                  {remainingClasses.map((trainingClass) => (
                    <div id={trainingClass.slug} key={trainingClass.id}>
                      <ClassCard trainingClass={trainingClass} />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </>
        )}
      </Section>

      <Section id="group-training" tone="dark">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <SectionHeading
            body={content.groupTrainingCtaBody}
            eyebrow="Group training"
            title={content.groupTrainingCtaHeadline}
            tone="dark"
          />
          <Button href={content.groupTrainingCtaHref} variant="secondary">
            {content.groupTrainingCtaLabel}
          </Button>
        </div>
      </Section>

      <Section id="support" tone="warm">
        <SectionHeading title={content.supportSectionHeadline} />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {content.supportCards.map((item) => (
            <Card className="p-6" key={item.title}>
              <h3 className="text-lg font-semibold text-charcoal">{item.title}</h3>
              <p className="mt-3 text-sm leading-7 text-charcoal/62">
                {item.summary}
              </p>
              {item.href ? (
                <div className="mt-5">
                  <Button href={item.href} size="sm" variant="outline">
                    Learn more
                  </Button>
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}
