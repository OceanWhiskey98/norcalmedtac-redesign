import Image from "next/image";
import { ClassCard } from "@/components/domain/class-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import {
  getCategory,
  getClassCtaLabel,
  getClassStatusLabel,
  isClassClosedToRequests,
} from "@/lib/data";
import { getClassesPage } from "@/lib/sanity/classes-page";
import { getUpcomingClasses } from "@/lib/sanity/classes";

const filters = [
  "Category",
  "Date range",
  "Location",
  "Certification",
  "Skill level",
  "Availability",
];

export default async function ClassesPage() {
  const [content, classes] = await Promise.all([
    getClassesPage(),
    getUpcomingClasses(),
  ]);
  const featuredClass = classes[0];
  const featuredCategory = featuredClass
    ? getCategory(featuredClass.categoryId)
    : undefined;
  const featuredClassDisabled = featuredClass
    ? isClassClosedToRequests(featuredClass.status)
    : false;

  return (
    <>
      <Section id="hero" className="bg-white" tone="light">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div className="max-w-3xl">
            <Badge tone="red">{content.heroLabel}</Badge>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight text-neutral-900 md:text-5xl">
              {content.heroHeadline}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-charcoal/62">
              {content.heroBody}
            </p>
            {content.filterHelperText ? (
              <p className="mt-3 text-sm leading-relaxed text-charcoal/58">
                {content.filterHelperText}
              </p>
            ) : null}
          </div>
          {content.heroImage ? (
            <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-neutral-200">
              <Image
                fill
                alt={content.heroImageAlt || "Classes page image"}
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 40vw"
                src={content.heroImage}
              />
            </div>
          ) : null}
        </div>
      </Section>

      <Section id="class-discovery" className="bg-neutral-50" tone="light">
        <div className="mb-12 grid gap-4 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm md:mb-14 md:grid-cols-3 xl:grid-cols-6">
          {filters.map((filter) => (
            <label
              className="grid gap-2 text-sm font-medium text-neutral-900"
              key={filter}
            >
              {filter}
              <select className="min-h-11 rounded-xl border border-neutral-300 bg-white px-3 text-sm text-charcoal/62">
                <option>{filter}</option>
              </select>
            </label>
          ))}
        </div>

        {featuredClass ? (
          <div className="mb-14 grid gap-8 lg:mb-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
            <div>
              <Badge tone="olive">{content.featuredClassLabel}</Badge>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-neutral-900 md:text-3xl">
                {featuredClass.title}
              </h2>
              <p className="mt-3 leading-relaxed text-charcoal/62">
                {featuredClass.summary}
              </p>
              <dl className="mt-6 grid gap-3 text-sm text-charcoal/62 sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-neutral-900">Date</dt>
                  <dd>{featuredClass.date}</dd>
                </div>
                <div>
                  <dt className="font-medium text-neutral-900">Location</dt>
                  <dd>
                    {featuredClass.locationCity}, {featuredClass.locationState}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-neutral-900">Category</dt>
                  <dd>{featuredCategory?.name}</dd>
                </div>
                <div>
                  <dt className="font-medium text-neutral-900">
                    Registration status
                  </dt>
                  <dd>{getClassStatusLabel(featuredClass.status)}</dd>
                </div>
                <div>
                  <dt className="font-medium text-neutral-900">Capacity</dt>
                  <dd>{featuredClass.capacity}</dd>
                </div>
              </dl>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  disabled={featuredClassDisabled}
                  href={
                    featuredClassDisabled
                      ? "#"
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
            <ClassCard trainingClass={featuredClass} />
          </div>
        ) : (
          <Card className="mb-14 p-6 lg:mb-16">
            <h2 className="font-semibold text-neutral-900">
              No scheduled classes are published.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-charcoal/62">
              Published classes from Sanity Studio will appear here.
            </p>
          </Card>
        )}

        <div className="grid gap-7 md:grid-cols-2 md:gap-8 xl:grid-cols-4">
          {classes.map((trainingClass) => (
            <div id={trainingClass.slug} key={trainingClass.id}>
              <ClassCard trainingClass={trainingClass} />
            </div>
          ))}
        </div>
      </Section>

      <Section id="group-training" className="bg-white" tone="light">
        <div className="grid gap-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-6 md:p-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Badge tone="olive">Group Training</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-neutral-900">
              {content.groupTrainingCtaHeadline}
            </h2>
            <p className="mt-3 leading-relaxed text-charcoal/62">
              {content.groupTrainingCtaBody}
            </p>
          </div>
          <Button href={content.groupTrainingCtaHref} variant="outline">
            {content.groupTrainingCtaLabel}
          </Button>
        </div>
      </Section>

      <Section id="support" className="bg-neutral-50" tone="light">
        <div className="mb-6 max-w-3xl">
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
            {content.supportSectionHeadline}
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {content.supportCards.map((item) => (
            <Card className="p-6" key={item.title}>
              <h3 className="font-semibold text-neutral-900">{item.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-charcoal/62">
                {item.summary}
              </p>
              {item.href ? (
                <div className="mt-4">
                  <Button href={item.href} size="sm" variant="outline">
                    Open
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
