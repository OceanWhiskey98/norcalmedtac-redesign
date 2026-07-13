import { TrainingMedia } from "@/components/domain/training-media";
import { GroupInquiryForm } from "@/components/forms/group-inquiry-form";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PageHero } from "@/components/ui/page-hero";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { getGroupTrainingPage } from "@/lib/sanity/group-training";

export default async function GroupTrainingPage() {
  const content = await getGroupTrainingPage();

  return (
    <>
      <PageHero
        actions={
          <>
            <Button href="#inquiry-form" size="lg">
              Request Group Training
            </Button>
            <Button
              className="border-white/22 text-off-white hover:bg-white/10"
              href="/contact"
              size="lg"
              variant="outline"
            >
              Ask a Question
            </Button>
          </>
        }
        body={content.heroBody}
        eyebrow={content.heroLabel}
        image={content.heroImage || undefined}
        imageAlt={content.heroImageAlt}
        title={content.heroHeadline}
      />

      <Section id="use-cases" tone="light">
        <div className="grid gap-10 lg:grid-cols-[0.76fr_1.24fr] lg:items-start lg:gap-14">
          <SectionHeading
            body="Start with the audience, location, and desired outcome. The inquiry form captures the practical details needed to plan the next conversation."
            eyebrow="Who we work with"
            title="Training structured around the group."
          />
          <div className="border-y border-charcoal/12">
            {content.useCases.map((item, index) => (
              <div
                className="grid gap-2 border-b border-charcoal/12 py-5 last:border-b-0 sm:grid-cols-[3rem_0.72fr_1.28fr] sm:gap-5"
                key={item.title}
              >
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-medical-red">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h2 className="font-semibold leading-6 text-charcoal">
                  {item.title}
                </h2>
                {item.summary ? (
                  <p className="text-sm leading-6 text-charcoal/62">
                    {item.summary}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
        </div>

        {content.privateClassImage || content.teamTrainingImage ? (
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {content.privateClassImage ? (
              <TrainingMedia
                alt={content.privateClassImageAlt || "Private group training"}
                className="aspect-[16/10] rounded-xl border border-charcoal/10"
                image={content.privateClassImage}
                label="Private training"
              />
            ) : null}
            {content.teamTrainingImage ? (
              <TrainingMedia
                alt={content.teamTrainingImageAlt || "Team training"}
                className="aspect-[16/10] rounded-xl border border-charcoal/10"
                image={content.teamTrainingImage}
                label="Team training"
              />
            ) : null}
          </div>
        ) : null}
      </Section>

      <Section id="training-options" tone="warm">
        <SectionHeading
          eyebrow={content.trainingOptionsLabel}
          title={content.trainingOptionsHeadline}
        />
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {content.trainingOptions.map((item) => (
            <Card className="border-t-4 border-t-field-olive p-6" key={item.title}>
              <h3 className="text-lg font-semibold text-charcoal">
                {item.title}
              </h3>
              {item.summary ? (
                <p className="mt-3 text-sm leading-6 text-charcoal/62">
                  {item.summary}
                </p>
              ) : null}
            </Card>
          ))}
        </div>
      </Section>

      <Section id="how-it-works" tone="light">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14">
          <SectionHeading
            eyebrow={content.stepsLabel}
            title={content.stepsHeadline}
          />
          <ol className="relative grid gap-4 before:absolute before:bottom-6 before:left-[1.45rem] before:top-6 before:w-px before:bg-charcoal/15">
            {content.steps.map((step, index) => (
              <li
                className="relative grid grid-cols-[3rem_1fr] gap-4 rounded-xl border border-charcoal/10 bg-white p-5 shadow-[0_10px_30px_rgba(24,26,27,0.05)]"
                key={step.title}
              >
                <span className="relative z-10 inline-flex h-10 w-10 items-center justify-center rounded-full bg-charcoal font-mono text-xs font-semibold text-off-white">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-semibold text-charcoal">{step.title}</h3>
                  {step.summary ? (
                    <p className="mt-2 text-sm leading-6 text-charcoal/62">
                      {step.summary}
                    </p>
                  ) : null}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      <Section id="credentials" tone="dark">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-center lg:gap-14">
          <SectionHeading
            body={content.credentialsBody}
            eyebrow={content.credentialsLabel}
            title={content.credentialsHeadline}
            tone="dark"
          />
          <TrainingMedia
            alt={content.credentialsBackgroundImageAlt || "Group training preparation"}
            className="aspect-[4/3] rounded-xl border border-white/12"
            image={content.credentialsBackgroundImage || undefined}
            label="Training standards"
          />
        </div>
      </Section>

      <Section id="inquiry-form" tone="light">
        <div className="grid gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-start lg:gap-14">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              body={content.formBody}
              eyebrow={content.formLabel}
              title={content.formHeadline}
            />
            <p className="mt-6 border-l-2 border-medical-red pl-4 text-sm leading-6 text-charcoal/62">
              Share the group size, location, training interests, and preferred timing. No payment is collected through this inquiry.
            </p>
          </div>
          <GroupInquiryForm />
        </div>
      </Section>
    </>
  );
}
