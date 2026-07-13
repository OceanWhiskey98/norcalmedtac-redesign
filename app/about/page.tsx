import Image from "next/image";
import { TrainingMedia } from "@/components/domain/training-media";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { getAboutPage } from "@/lib/sanity/about";
import { getInstructors } from "@/lib/sanity/instructors";

export default async function AboutPage() {
  const [content, instructors] = await Promise.all([
    getAboutPage(),
    getInstructors(),
  ]);

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href="/classes" size="lg">
              View Upcoming Classes
            </Button>
            <Button
              className="border-white/22 text-off-white hover:bg-white/10"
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
        image={content.heroImage || undefined}
        imageAlt={content.heroImageAlt}
        title={content.heroHeadline}
      />

      <Section id="mission" tone="light">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14">
          <div>
            <SectionHeading
              body={content.missionBody}
              eyebrow={content.missionLabel}
              title={content.missionHeadline}
            />
            <div className="mt-8 h-1 w-20 rounded-full bg-medical-red" />
          </div>
          <TrainingMedia
            alt={content.missionImageAlt || "NorCal MedTac training"}
            className="aspect-[16/10] rounded-xl border border-charcoal/10"
            image={content.missionImage || undefined}
            label="Practical instruction"
          />
        </div>
      </Section>

      <Section id="audiences" tone="warm">
        <SectionHeading
          eyebrow={content.audiencesLabel}
          title={content.audiencesHeadline}
        />
        <div className="mt-10 grid border-y border-charcoal/12 md:grid-cols-2 lg:grid-cols-5">
          {content.audiences.map((audience, index) => (
            <div
              className="border-b border-charcoal/12 px-5 py-6 last:border-b-0 md:[&:nth-last-child(-n+2)]:border-b-0 lg:border-b-0 lg:border-r lg:last:border-r-0"
              key={audience.text}
            >
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-medical-red">
                {String(index + 1).padStart(2, "0")}
              </p>
              <p className="mt-3 text-sm font-semibold leading-6 text-charcoal/76">
                {audience.text}
              </p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="philosophy" tone="dark">
        <SectionHeading
          body="The training experience is built around clear expectations, responsible practice, and useful repetition."
          eyebrow="Instructional approach"
          title="Calm, capable training without theatrics."
          tone="dark"
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {content.philosophyPoints.map((item, index) => (
            <Card className="p-6" key={item.title} variant="dark">
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-muted-gold">
                {String(index + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-4 text-lg font-semibold text-off-white">
                {item.title}
              </h3>
              {item.summary ? (
                <p className="mt-3 text-sm leading-6 text-off-white/64">
                  {item.summary}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      </Section>

      <Section id="instructors" tone="light">
        <SectionHeading
          body="Review each instructor's role, background, and class-relevant credentials before choosing a course."
          eyebrow={content.instructorLabel}
          title={content.instructorHeadline}
        />

        {content.instructorImage ? (
          <TrainingMedia
            alt={content.instructorImageAlt || "Instructor demonstration"}
            className="mt-10 aspect-[21/8] rounded-xl border border-charcoal/10"
            image={content.instructorImage}
            label="Instructor demonstration"
          />
        ) : null}

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {instructors.map((instructor) => (
            <Card className="overflow-hidden" key={instructor.id}>
              <div className="grid h-full sm:grid-cols-[11rem_1fr]">
                <TrainingMedia
                  alt={instructor.imageAlt || instructor.name}
                  className="min-h-48 sm:min-h-full"
                  image={instructor.image || undefined}
                  label="Instructor"
                />
                <div className="p-6">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-medical-red">
                    {instructor.role}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-charcoal">
                    {instructor.name}
                  </h3>
                  <p className="mt-4 text-sm leading-6 text-charcoal/64">
                    {instructor.bio}
                  </p>
                  {instructor.credentials.length > 0 ? (
                    <ul className="mt-5 grid gap-2 border-t border-charcoal/10 pt-4 text-sm text-charcoal/72">
                      {instructor.credentials.map((credential) => (
                        <li className="flex gap-2" key={credential}>
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-field-olive" />
                          <span>{credential}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </Section>

      <Section className="relative overflow-hidden" id="final-callout" tone="dark">
        {content.finalCtaBackgroundImage ? (
          <>
            <Image
              fill
              alt={content.finalCtaBackgroundImageAlt || ""}
              className="object-cover object-center"
              sizes="100vw"
              src={content.finalCtaBackgroundImage}
            />
            <div className="pointer-events-none absolute inset-0 bg-charcoal/84" />
          </>
        ) : null}
        <div className="relative grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <SectionHeading
            body={content.finalCtaBody}
            eyebrow={content.finalCtaLabel}
            title={content.finalCtaHeadline}
            tone="dark"
          />
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button href="/classes" size="lg">
              View Upcoming Classes
            </Button>
            <Button
              className="border-white/22 text-off-white hover:bg-white/10"
              href="/contact"
              size="lg"
              variant="outline"
            >
              Contact Us
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
