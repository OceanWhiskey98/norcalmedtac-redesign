import Image from "next/image";
import { ClassCard } from "@/components/domain/class-card";
import { ProductCard } from "@/components/domain/product-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Section } from "@/components/ui/section";
import { categories } from "@/lib/data";
import { getUpcomingClasses } from "@/lib/sanity/classes";
import { getHomepageContent } from "@/lib/sanity/homepage";
import { getMerchProducts } from "@/lib/sanity/merch";
import { getSiteSettings } from "@/lib/sanity/site-settings";

const pathwayIds = [
  "medical-certification",
  "tactical-medicine",
  "defensive-firearms",
  "concealed-carry",
  "group-workplace",
];

export default async function Home() {
  const classes = await getUpcomingClasses();
  const homepageContent = await getHomepageContent();
  const merchandise = await getMerchProducts();
  const siteSettings = await getSiteSettings();
  const pathways = pathwayIds
    .map((id) => categories.find((category) => category.id === id))
    .filter(Boolean);
  const featuredProducts = merchandise.filter((product) => product.featured);

  return (
    <>
      <Section
        id="hero"
        tone={homepageContent.heroBackgroundImage ? "dark" : "light"}
        className={`relative overflow-hidden border-b ${
          homepageContent.heroBackgroundImage
            ? "border-black/20 bg-charcoal"
            : "border-neutral-200 bg-white"
        }`}
      >
        {homepageContent.heroBackgroundImage ? (
          <>
            <Image
              fill
              priority
              alt={homepageContent.heroBackgroundImageAlt || ""}
              className="object-cover object-center"
              sizes="100vw"
              src={homepageContent.heroBackgroundImage}
            />
            <div className="absolute inset-0 bg-black/58" />
          </>
        ) : null}
        <div className="relative grid min-h-[70vh] gap-10 lg:grid-cols-[1fr_0.82fr] lg:items-center">
          <div className="max-w-3xl">
            <Badge tone="olive">{homepageContent.heroLabel}</Badge>
            <h1
              className={`mt-5 max-w-3xl text-4xl font-semibold leading-[1.04] tracking-tight md:text-5xl lg:text-6xl ${
                homepageContent.heroBackgroundImage ? "text-white" : "text-charcoal"
              }`}
            >
              {homepageContent.heroHeadline}
            </h1>
            <p
              className={`mt-5 max-w-2xl text-lg leading-relaxed ${
                homepageContent.heroBackgroundImage
                  ? "text-white/78"
                  : "text-charcoal/62"
              }`}
            >
              {homepageContent.heroBody}
            </p>
            <p
              className={`mt-4 max-w-2xl text-sm font-medium ${
                homepageContent.heroBackgroundImage
                  ? "text-white/70"
                  : "text-charcoal/58"
              }`}
            >
              {homepageContent.heroTrustLine}
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Button href={homepageContent.primaryCtaHref} size="lg" variant="primary">
                {homepageContent.primaryCtaLabel}
              </Button>
              <Button
                className={
                  homepageContent.heroBackgroundImage
                    ? "border-white/30 text-white hover:bg-white/10"
                    : undefined
                }
                href={homepageContent.secondaryCtaHref}
                size="lg"
                variant="ghost"
              >
                {homepageContent.secondaryCtaLabel}
              </Button>
            </div>
          </div>
          <div
            className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-6 shadow-xl md:p-8"
            id="learning"
          >
            {homepageContent.sectionImage ? (
              <div className="relative mb-5 aspect-[16/9] overflow-hidden rounded-xl">
                <Image
                  fill
                  alt={homepageContent.sectionImageAlt || "Training preview image"}
                  className="object-cover object-center"
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  src={homepageContent.sectionImage}
                />
              </div>
            ) : null}
            <Badge tone="neutral">What you&apos;ll learn</Badge>
            <h2 className="text-2xl font-semibold tracking-tight text-neutral-900">
              Practical skills for high-pressure moments.
            </h2>
            <ul className="space-y-3 text-sm leading-relaxed text-charcoal/68">
              {homepageContent.learningPoints.map((point) => (
                <li className="flex gap-3" key={point}>
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-red-600" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="trusted-training" tone="light" className="bg-neutral-50">
        <div className="mb-12 max-w-3xl">
          <Badge tone="red">Trusted Training</Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight text-neutral-900 md:text-3xl">
            Trusted by professionals and first responders
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {homepageContent.trustStats.map((stat) => (
            <Card key={stat} className="rounded-xl p-6">
              <p className="text-lg font-semibold leading-tight text-neutral-900">
                {stat}
              </p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="upcoming-classes" tone="light" className="bg-white">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge tone="red">Upcoming Classes</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
              Upcoming Classes
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-charcoal/62">
              Browse scheduled training events with clear dates, locations,
              availability, and registration actions.
            </p>
          </div>
          <Button href="/classes" variant="outline">
            View Upcoming Classes
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {classes.map((trainingClass) => (
            <ClassCard key={trainingClass.id} trainingClass={trainingClass} />
          ))}
        </div>
      </Section>

      <Section id="pathways" tone="warm" className="bg-neutral-50">
        <div className="mb-12 max-w-3xl">
          <Badge tone="olive">Training Pathways</Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
            Choose the training path that fits your mission.
          </h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-charcoal/62">
            Browse by medical, defensive, certification, or group training needs
            and move quickly toward the right class or inquiry path.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-5">
          {pathways.map((category, index) =>
            category ? (
              <Card
                key={category.id}
                className="flex min-h-80 cursor-pointer flex-col overflow-hidden bg-white p-0 hover:border-neutral-400 hover:shadow-xl"
              >
                <div
                  className={`h-1.5 ${
                    index === 0 ? "bg-medical-red" : "bg-field-olive"
                  } opacity-85 transition-opacity group-hover:opacity-100`}
                />
                <div className="flex flex-1 flex-col p-6">
                  <Badge tone={index === 0 ? "red" : "olive"}>
                    {category.name}
                  </Badge>
                  <h3 className="mt-5 text-xl font-semibold leading-tight text-charcoal">
                    {category.name}
                  </h3>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal/62">
                    {category.summary}
                  </p>
                  <p className="mt-5 text-xs font-medium text-charcoal/52">
                    Classes, private instruction, or group options
                  </p>
                  <a
                    className="mt-auto inline-flex min-h-11 items-center pt-6 text-sm font-semibold text-medical-red transition-all duration-200 hover:text-[#982c28]"
                    href={`/classes?category=${category.slug}`}
                  >
                    Explore pathway →
                  </a>
                </div>
              </Card>
            ) : null,
          )}
        </div>
      </Section>

      <Section id="why-train" tone="light" className="bg-white">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <Badge tone="gold">Why Train With NorCal MedTac</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
              Practical, calm, and safety-first instruction.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {homepageContent.valuePoints.map((point) => (
              <Card key={point} className="rounded-xl p-4">
                <p className="font-semibold leading-tight">{point}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section id="credentials" tone="dark" className="bg-neutral-900">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
          <div>
            <Badge tone="gold">Credentials</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-white md:text-3xl">
              Recognized certifications and real-world experience you can trust.
            </h2>
            <p className="mt-4 max-w-xl leading-relaxed text-neutral-300">
              Our instruction aligns with nationally recognized standards and
              real field experience.
            </p>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            {homepageContent.credentials.map((credential) => (
              <div
                className="cursor-pointer rounded-xl border border-white/10 bg-white/5 p-5 text-neutral-300 transition-all duration-200 hover:bg-neutral-800"
                key={credential}
              >
                <p className="font-semibold text-white">{credential}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="group-training" tone="warm" className="bg-neutral-50">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <Badge tone="olive">Group Training</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
              {homepageContent.groupTrainingHeadline}
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-charcoal/62">
              {homepageContent.groupTrainingBody}
            </p>
          </div>
          <Button
            href={homepageContent.groupTrainingCtaHref}
            size="lg"
            variant="outline"
          >
            {homepageContent.groupTrainingCtaLabel}
          </Button>
        </div>
      </Section>

      <Section id="expectations" tone="light" className="bg-white">
        <div className="mb-12">
          <Badge tone="gold">What To Expect</Badge>
          <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
            Clear preparation before class day.
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {homepageContent.expectations.map((item) => (
            <Card key={item} className="p-6">
              <p className="text-sm leading-6 text-charcoal/68">{item}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section id="merch-preview" tone="warm" className="bg-neutral-50">
        <div className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Badge tone="neutral">Merch Preview</Badge>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight md:text-3xl">
              Merch
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-charcoal/62">
              Merchandise is shown separately from training registration.
            </p>
          </div>
          <Button href="/merch" variant="outline">
            Shop Merch
          </Button>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Section>

      <Section
        id="final-callout"
        tone="dark"
        className="relative overflow-hidden bg-neutral-900"
      >
        {homepageContent.finalCtaBackgroundImage ? (
          <>
            <Image
              fill
              alt={homepageContent.finalCtaBackgroundImageAlt || ""}
              className="object-cover object-center"
              sizes="100vw"
              src={homepageContent.finalCtaBackgroundImage}
            />
            <div className="absolute inset-0 bg-black/62" />
          </>
        ) : null}
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-white md:text-3xl">
              {homepageContent.finalCtaHeadline}
            </h2>
            <p className="mt-3 max-w-2xl leading-relaxed text-neutral-300">
              {homepageContent.finalCtaBody.replace(
                "NorCal MedTac",
                siteSettings.businessName,
              )}
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Button
              href={homepageContent.finalPrimaryCtaHref}
              size="lg"
              variant="primary"
            >
              {homepageContent.finalPrimaryCtaLabel}
            </Button>
            <Button
              href={homepageContent.finalSecondaryCtaHref}
              size="lg"
              variant="secondary"
            >
              {homepageContent.finalSecondaryCtaLabel}
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
