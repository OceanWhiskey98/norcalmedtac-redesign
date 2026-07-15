import Image from "next/image";
import Link from "next/link";
import { ClassCard } from "@/components/domain/class-card";
import { ProductCard } from "@/components/domain/product-card";
import { TrainingMedia } from "@/components/domain/training-media";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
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

const proofPoints = [
  {
    number: "01",
    title: "Clear expectations",
    body: "Review prerequisites, equipment, safety requirements, and class-day details before registering.",
  },
  {
    number: "02",
    title: "Practical instruction",
    body: "Build responsible, repeatable skills through supervised hands-on training.",
  },
  {
    number: "03",
    title: "Training first",
    body: "Class registration remains separate from merchandise shopping and payment collection.",
  },
];

function removeUnsupportedPromotionalClaim(value: string) {
  return value.replace(
    /by industry-leading expertise and experience/gi,
    "with clear expectations and hands-on instruction",
  );
}

export default async function Home() {
  const [classes, homepageContent, merchandise, siteSettings] = await Promise.all([
    getUpcomingClasses(),
    getHomepageContent(),
    getMerchProducts(),
    getSiteSettings(),
  ]);
  const pathways = pathwayIds
    .map((id) => categories.find((category) => category.id === id))
    .filter(Boolean);
  const featuredProducts = merchandise.filter((product) => product.featured).slice(0, 3);
  const upcomingClasses = classes.slice(0, 3);

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href={homepageContent.primaryCtaHref} size="lg">
              {homepageContent.primaryCtaLabel}
            </Button>
            <Button
              className="border-white/25 text-off-white hover:border-white/40 hover:bg-white/[0.07]"
              href={homepageContent.secondaryCtaHref}
              size="lg"
              variant="outline"
            >
              {homepageContent.secondaryCtaLabel}
            </Button>
          </>
        }
        body={removeUnsupportedPromotionalClaim(homepageContent.heroBody)}
        backgroundImage={homepageContent.heroBackgroundImage}
        backgroundImageAlt={homepageContent.heroBackgroundImageAlt}
        eyebrow={homepageContent.heroLabel}
        image={homepageContent.heroImage}
        imageAlt={homepageContent.heroImageAlt}
        supportingText="Prepared to respond. Trained to save."
        title={homepageContent.heroHeadline}
      >
        <div className="mt-9 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
          {homepageContent.learningPoints.slice(0, 4).map((point) => (
            <div className="flex gap-3 text-sm leading-6 text-off-white/66" key={point}>
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-medical-red" />
              <span>{point}</span>
            </div>
          ))}
        </div>
      </PageHero>

      <Section className="border-b border-white/10 bg-[#111314]" spacing="compact" tone="dark">
        <div className="grid gap-8 md:grid-cols-3">
          {proofPoints.map((point) => (
            <div className="border-l border-white/12 pl-5" key={point.number}>
              <p className="font-mono text-xs tracking-[0.16em] text-muted-gold">{point.number}</p>
              <h2 className="mt-2 text-lg font-semibold text-off-white">{point.title}</h2>
              <p className="mt-2 text-sm leading-6 text-off-white/68">{point.body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section className="bg-off-white" id="upcoming-classes" tone="light">
        <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            body="Compare dates, locations, prerequisites, and availability before submitting a registration request."
            eyebrow="Upcoming Classes"
            title="Your next training opportunity."
          />
          <Button href="/classes" variant="outline">
            View all classes
          </Button>
        </div>
        {upcomingClasses.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {upcomingClasses.map((trainingClass) => (
              <ClassCard key={trainingClass.id} trainingClass={trainingClass} />
            ))}
          </div>
        ) : (
          <EmptyState
            body="No future class dates are currently published. Request group training or contact the team about the next scheduled session."
            primaryHref="/group-training"
            primaryLabel="Request Group Training"
            secondaryHref="/contact"
            secondaryLabel="Ask About Classes"
            title="New class dates are being prepared."
          />
        )}
      </Section>

      <Section className="bg-[#e9e7e1]" id="pathways" tone="warm">
        <SectionHeading
          body="Start with your goal, then review scheduled classes or request a private format."
          eyebrow="Training Pathways"
          title="Medical, defensive, and group instruction—one clear path at a time."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
          {pathways.map((category, index) =>
            category ? (
              <Link href={`/classes?category=${category.id}`} key={category.id}>
                <Card className="flex h-full min-h-64 flex-col overflow-hidden p-6" variant="interactive">
                  <div className={`h-1 w-12 rounded-full ${index === 0 ? "bg-medical-red" : "bg-field-olive"}`} />
                  <Badge className="mt-6" tone={index === 0 ? "red" : "olive"}>
                    Pathway {String(index + 1).padStart(2, "0")}
                  </Badge>
                  <h3 className="mt-5 text-xl font-semibold leading-tight text-charcoal">
                    {category.name}
                  </h3>
                  <p className="mt-3 text-sm leading-6 text-charcoal/62">{category.summary}</p>
                  <p className="mt-auto pt-6 text-sm font-semibold text-medical-red">Explore pathway →</p>
                </Card>
              </Link>
            ) : null,
          )}
        </div>
      </Section>

      <Section className="relative overflow-hidden bg-charcoal" id="why-train" tone="dark">
        <div className="pointer-events-none absolute inset-0 public-grid opacity-40" />
        <div className="relative grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionHeading
              body="The site is designed to show the information students need before they commit: the instructor, requirements, environment, and next step."
              eyebrow="Why NorCal MedTac"
              title="Calm instruction. Responsible skill development."
              tone="dark"
            />
            {homepageContent.sectionImage ? (
              <TrainingMedia
                alt={homepageContent.sectionImageAlt || "NorCal MedTac training"}
                className="mt-8 aspect-[16/10] rounded-xl border border-white/12"
                image={homepageContent.sectionImage}
                label="Practical instruction"
              />
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {homepageContent.valuePoints.map((point, index) => (
              <Card className="p-5" key={point} variant="dark">
                <p className="font-mono text-xs text-muted-gold">{String(index + 1).padStart(2, "0")}</p>
                <p className="mt-3 font-semibold leading-6 text-off-white">{point}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section className="bg-off-white" id="group-training" tone="light">
        <div className="grid gap-8 rounded-xl border border-charcoal/10 bg-white p-7 shadow-[0_18px_50px_rgba(24,26,27,0.08)] md:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
          <SectionHeading
            body={homepageContent.groupTrainingBody}
            eyebrow="Group Training"
            title={homepageContent.groupTrainingHeadline}
          />
          <Button href={homepageContent.groupTrainingCtaHref} size="lg">
            {homepageContent.groupTrainingCtaLabel}
          </Button>
        </div>
      </Section>

      <Section className="bg-[#e9e7e1]" id="expectations" tone="warm">
        <SectionHeading
          eyebrow="What To Expect"
          title="Clear preparation before class day."
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {homepageContent.expectations.map((item, index) => (
            <Card className="p-6" key={item}>
              <p className="font-mono text-xs tracking-[0.1em] text-medical-red">
                STEP {String(index + 1).padStart(2, "0")}
              </p>
              <p className="mt-4 text-sm leading-7 text-charcoal/68">{item}</p>
            </Card>
          ))}
        </div>
      </Section>

      {featuredProducts.length > 0 ? (
        <Section className="bg-off-white" id="merch-preview" tone="light">
          <div className="mb-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              body="Merchandise is presented separately from training registration and remains secondary to classes."
              eyebrow="Merch Preview"
              title="Training goods and brand items."
            />
            <Button href="/merch" variant="outline">View merch</Button>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Section>
      ) : null}

      <Section className="relative overflow-hidden border-t border-white/10 bg-[#111314]" id="final-callout" tone="dark">
        {homepageContent.finalCtaBackgroundImage ? (
          <>
            <Image
              fill
              alt={homepageContent.finalCtaBackgroundImageAlt || ""}
              className="object-cover object-center"
              sizes="100vw"
              src={homepageContent.finalCtaBackgroundImage}
            />
            <div className="pointer-events-none absolute inset-0 bg-charcoal/84" />
          </>
        ) : null}
        <div className="pointer-events-none absolute inset-0 public-grid opacity-35" />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-3xl">
            <Badge className="border-muted-gold/30 bg-muted-gold/10 text-muted-gold" tone="gold">
              Prepared to respond. Trained to save.
            </Badge>
            <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-off-white md:text-4xl">
              {homepageContent.finalCtaHeadline}
            </h2>
            <p className="mt-4 max-w-2xl leading-7 text-off-white/64">
              {homepageContent.finalCtaBody.replace("NorCal MedTac", siteSettings.businessName)}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href={homepageContent.finalPrimaryCtaHref} size="lg">
              {homepageContent.finalPrimaryCtaLabel}
            </Button>
            <Button
              className="border-white/25 text-off-white hover:border-white/40 hover:bg-white/[0.07]"
              href={homepageContent.finalSecondaryCtaHref}
              size="lg"
              variant="outline"
            >
              {homepageContent.finalSecondaryCtaLabel}
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
